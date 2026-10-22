import copy
import unittest
from fastapi import HTTPException
from demo.calculations import (
    calculate,
    commission,
    contestability_window,
    expected_premium,
)
from demo.source_data import RECORDS, CLAIM_AMOUNT, BANK_AMOUNT, INITIAL_CLOCK
from demo.service import action, initial_state, snapshot, get_state, SESSIONS



# Pure domain tests use explicit working copies; HTTP tests use PostgreSQL.
from state_context import isolated_state

def setUpModule():
    global _working_copy
    _working_copy = isolated_state()
    _working_copy.__enter__()

def tearDownModule():
    _working_copy.__exit__(None, None, None)


class CalculationsTest(unittest.TestCase):
    def test_financial_invariants(self):
        self.assertEqual(commission(600000), 75000)
        self.assertEqual(commission(620000), 77500)
        f = snapshot(initial_state()).financial
        for key, amount in [
            ("draft_statement", "425000"),
            ("expected_statement", "442500"),
            ("net_adjustment", "17500"),
            ("premium_correction", "20000"),
            ("commission_effect", "-2500"),
        ]:
            self.assertEqual(getattr(f, key), amount)
        self.assertEqual(int(f.premium_correction) + int(f.commission_effect), 17500)

    def test_extra_premium_excluded_from_commission(self):
        records = copy.deepcopy(RECORDS)
        records[0]["extra_premium"] = "10000"
        f = calculate(records, {}, CLAIM_AMOUNT, None, None, False)
        self.assertEqual(f.source_premium, "610000")
        self.assertEqual(f.source_commission_base, "600000")
        self.assertEqual(f.source_commission, "75000")
        self.assertEqual(f.expected_commission, "77500")

    def test_decimal_safe_demo_rounding(self):
        record = copy.deepcopy(RECORDS[0])
        record["reinsured_amount"] = "100000001"
        self.assertEqual(expected_premium(record), 120000)
        self.assertEqual(commission(4), 1)

    def test_24_calendar_month_window(self):
        self.assertEqual(
            contestability_window("2025-07-01", "2026-06-10"), (True, "2027-07-01")
        )
        self.assertFalse(contestability_window("2025-07-01", "2027-07-01")[0])
        self.assertEqual(
            contestability_window("2024-02-29", "2025-03-01")[1], "2026-02-28"
        )


class WorkflowTest(unittest.TestCase):
    def setUp(self):
        self.state = initial_state()

    def do(self, name):
        return action(self.state, name, self.state.revision)

    def reject(self, name):
        before = copy.deepcopy(self.state)
        with self.assertRaises(HTTPException) as caught:
            self.do(name)
        self.assertEqual(caught.exception.status_code, 409)
        self.assertEqual(self.state, before)

    def to_bank(self):
        for name in [
            "correct",
            "claim-review",
            "recon-review",
            "sign-off",
            "release",
            "advance-bank",
        ]:
            self.do(name)

    def test_initial_gates_and_missing_bank_are_separate(self):
        v = snapshot(self.state)
        self.assertEqual(
            (v.release.status, v.release.satisfied, v.release.required),
            ("blocked", 2, 6),
        )
        self.assertEqual((v.settlement.satisfied, v.settlement.required), (0, 5))
        self.assertEqual(v.provenance.sources_available, 3)
        self.assertTrue(
            all(s.available for s in v.sources if s.required_for == "release")
        )
        self.assertIsNone(v.financial.bank_received)
        self.assertIsNone(v.financial.residual)

    def test_blocked_release_rejected(self):
        self.reject("release")

    def test_correction_alone_does_not_bypass_reviews(self):
        self.do("correct")
        self.reject("release")
        self.reject("sign-off")
        self.assertEqual(snapshot(self.state).release.satisfied, 3)

    def test_unresolved_premium_prevents_reconciliation_review(self):
        self.reject("recon-review")

    def test_settlement_requires_release_even_when_release_ready(self):
        self.reject("advance-bank")
        self.reject("allocate")
        for name in ["correct", "claim-review", "recon-review", "sign-off"]:
            self.do(name)
        self.reject("advance-bank")
        self.reject("allocate")

    def test_correction_preserves_source_and_reruns_results(self):
        v = self.do("correct")
        self.assertEqual(v.records[0].source_standard_premium, "100000")
        self.assertEqual(v.records[0].controlled_standard_premium, "120000")
        self.assertEqual(v.validation[0].difference, "0")
        self.assertEqual(v.financial.controlled_statement, "442500")
        self.assertEqual(v.financial.reconciliation_difference, "0")

    def test_complete_journey_zero_residual_and_history(self):
        self.to_bank()
        v = self.do("allocate")
        self.assertEqual(v.release.status, "released")
        self.assertEqual(v.settlement.status, "reconciled")
        self.assertEqual(
            (v.financial.bank_received, v.financial.allocated, v.financial.residual),
            ("442500", "442500", "0"),
        )
        self.assertEqual(BANK_AMOUNT - int(v.financial.controlled_statement), 0)
        self.assertEqual(len(v.audit), 9)
        self.assertTrue(
            all(
                e.actor == "TA Analyst — Demo"
                and e.recorded_at
                and e.previous
                and e.current
                for e in v.audit[2:]
            )
        )
        self.assertIn("2026-07-12", v.provenance.demo_clock)
        self.assertEqual(v.provenance.cutoff_date, "2026-06-30")
        self.assertIn("does not approve", v.claim.adjudication)

    def test_stock_conservation_and_bottleneck_moves(self):
        for name in [None, "correct", "claim-review", "recon-review", "sign-off"]:
            if name:
                self.do(name)
            stock = snapshot(self.state).pipeline[0]
            self.assertEqual(
                sum(s.count + s.held_count for s in stock.stages), stock.included
            )
        self.assertEqual(stock.stages[-1].count, 3)

    def test_duplicate_actions_do_not_add_events(self):
        self.do("correct")
        self.reject("correct")
        self.do("claim-review")
        self.reject("claim-review")

    def test_stale_revision_is_atomic(self):
        self.do("correct")
        before = copy.deepcopy(self.state)
        with self.assertRaises(HTTPException):
            action(self.state, "claim-review", 0)
        self.assertEqual(self.state, before)

    def test_validation_rerun_is_audited_without_source_mutation(self):
        v = self.do("validate")
        self.assertEqual(v.blocking_count, 1)
        self.assertEqual(v.audit[-1].actor, "System")
        self.assertEqual(v.revision, 1)
        self.assertEqual(v.records[0].source_standard_premium, "100000")

    def test_reset_restores_scenario_and_retains_audit(self):
        self.do("correct")
        self.do("claim-review")
        old = list(self.state.events)
        v = self.do("reset")
        self.assertEqual(v.financial.controlled_statement, "425000")
        self.assertEqual(v.release.satisfied, 2)
        self.assertEqual(self.state.clock, INITIAL_CLOCK)
        self.assertIsNone(self.state.claim_reviewed_at)
        self.assertIsNone(v.financial.bank_received)
        self.assertEqual(v.audit[:-1], old)
        self.assertEqual(v.provenance.run_id, "demo-run-02")
        self.assertEqual(v.audit[-1].action, "Demo reset to canonical scenario")

    def test_sessions_isolated(self):
        a, b = get_state("unittest-first"), get_state("unittest-second")
        action(a, "correct", a.revision)
        self.assertEqual(snapshot(b).financial.controlled_statement, "425000")
        SESSIONS.pop("unittest-first")
        SESSIONS.pop("unittest-second")

    def test_unmatched_residual_does_not_complete_settlement(self):
        self.to_bank()
        self.state.bank_amount += 100
        v = self.do("allocate")
        self.assertEqual(v.financial.residual, "100")
        self.assertNotEqual(v.settlement.status, "reconciled")
        self.assertEqual(v.settlement.satisfied, 3)

    def test_insufficient_bank_rejects_allocation(self):
        self.to_bank()
        self.state.bank_amount -= 1
        self.reject("allocate")

    def test_response_contract_money_is_string(self):
        payload = snapshot(self.state).model_dump(by_alias=True)
        self.assertEqual(payload["financial"]["expectedStatement"], "442500")
        self.assertEqual(payload["provenance"]["runId"], "demo-run-01")
        self.assertIsInstance(payload["validation"][0]["expectedValue"], str)


if __name__ == "__main__":
    unittest.main()
