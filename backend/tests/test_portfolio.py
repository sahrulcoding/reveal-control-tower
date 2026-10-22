import copy
import unittest
from fastapi import HTTPException
from portfolio.catalog import catalog, validate_catalog
from portfolio.models import PortfolioFilters
from portfolio.service import apply_cycle_action, portfolio, read_cycle
from demo.service import get_state, snapshot, SESSIONS

A = "DEMO-ACCT-01"
B = "SANDBOX-CK-TL"
Q = "2026-Q2"



# Pure domain tests use explicit working copies; HTTP tests use PostgreSQL.
from state_context import isolated_state

def setUpModule():
    global _working_copy
    _working_copy = isolated_state()
    _working_copy.__enter__()

def tearDownModule():
    _working_copy.__exit__(None, None, None)


class PortfolioTest(unittest.TestCase):
    def setUp(self):
        self.session = "unittest-v2-" + self._testMethodName

    def tearDown(self):
        for key in list(SESSIONS):
            if key == self.session or isinstance(key, tuple) and key[0] == self.session:
                SESSIONS.pop(key)

    def view(self, **filters):
        return portfolio(self.session, PortfolioFilters(**filters))

    def do(self, name, account=A):
        return apply_cycle_action(
            self.session,
            account,
            Q,
            name,
            read_cycle(self.session, account, Q).revision,
            "Unit-test sandbox action",
        )

    def to_bank(self, account=A):
        for name in [
            "correct",
            "recon-review",
            "claim-review",
            "sign-off",
            "release",
            "advance-bank",
        ]:
            self.do(name, account)

    def test_scope_is_not_48_statements(self):
        c = catalog()
        self.assertEqual(
            (len(c.cedants), len(c.business_lines), len(c.periods)), (2, 4, 6)
        )
        self.assertEqual((len(c.accounts), len(c.cycles)), (2, 12))
        self.assertIsNone(c.actual_account_total)
        self.assertTrue(
            all(a.classification == "SYNTHETIC SANDBOX DATA" for a in c.accounts)
        )

    def test_period_calendar_and_default(self):
        c = catalog()
        self.assertEqual(c.default_period, Q)
        self.assertEqual(
            [p.id for p in c.periods],
            ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4", "2026-Q1", Q],
        )
        self.assertEqual(str(c.periods[0].end), "2025-03-31")
        self.assertEqual(str(c.periods[-1].end), "2026-06-30")

    def test_source_inventory_does_not_claim_imports(self):
        sources = catalog().sources
        refs = [s for s in sources if s.category == "reference_document"]
        missing = [s for s in sources if s.category == "operational_source"]
        self.assertEqual(len(refs), 2)
        self.assertEqual(len(missing), 7)
        self.assertTrue(all(s.bytes_accessible and not s.in_repository for s in refs))
        self.assertTrue(
            all(
                not s.bytes_accessible and s.classification == "DATA NOT AVAILABLE"
                for s in missing
            )
        )
        self.assertFalse(any(s.imported for s in sources))
        coverage = catalog().source_coverage
        self.assertEqual(
            (coverage.reference_documents_available, coverage.reference_documents),
            (2, 2),
        )
        self.assertEqual(
            (
                coverage.original_groups_available,
                coverage.original_groups,
                coverage.imported_groups,
            ),
            (0, 7, 0),
        )

    def test_referential_integrity_and_unsupported_product(self):
        c = catalog().model_copy(deep=True)
        c.accounts[0].treaty_id = c.treaties[1].id
        with self.assertRaises(ValueError):
            validate_catalog(c)
        c = catalog().model_copy(deep=True)
        c.accounts[0].business_line_id = "credit-life"
        c.treaties[0].business_line_id = "credit-life"
        with self.assertRaises(ValueError):
            validate_catalog(c)

        c = catalog().model_copy(deep=True)
        c.cycles[0].classification = "IMPORTED DATA"
        with self.assertRaises(ValueError):
            validate_catalog(c)
        c = catalog().model_copy(deep=True)
        c.cycles.append(c.cycles[0].model_copy(update={"id": "duplicate-observation"}))
        with self.assertRaises(ValueError):
            validate_catalog(c)

    def test_cedant_and_line_filters(self):
        self.assertEqual(len(self.view().cycles), 2)
        self.assertEqual(
            [c.account_id for c in self.view(cedant="bahtera").cycles], [A]
        )
        self.assertEqual(
            [c.account_id for c in self.view(cedant="cakrawala").cycles], [B]
        )
        self.assertEqual(len(self.view(business_line="term-life").cycles), 2)
        for line in ["personal-accident", "credit-life", "individual-bancassurance"]:
            v = self.view(business_line=line)
            self.assertEqual(v.coverage.observed_cycles, 0)
            self.assertIsNone(v.financial.controlled_statement)

    def test_treaty_context_cannot_cross_cedants(self):
        v = self.view(cedant="cakrawala", treaty="sandbox-ck-tl")
        self.assertEqual([t.id for t in v.available_treaties], ["sandbox-ck-tl"])
        for filters in [
            {"cedant": "bahtera", "treaty": "sandbox-ck-tl"},
            {"business_line": "credit-life", "treaty": "demo-tl"},
        ]:
            with self.assertRaises(HTTPException) as error:
                self.view(**filters)
            self.assertEqual(error.exception.status_code, 422)

    def test_invalid_filters_rejected(self):
        for field, value in [
            ("cedant", "unknown"),
            ("business_line", "unknown"),
            ("period", "2027-Q1"),
            ("treaty", "unknown"),
        ]:
            with self.assertRaises(HTTPException):
                self.view(**{field: value})

    def test_no_data_is_not_zero_money_or_fabricated_history(self):
        for line in ["personal-accident", "credit-life", "individual-bancassurance"]:
            v = self.view(business_line=line)
            self.assertEqual(v.coverage.configured_accounts, 0)
            self.assertEqual(v.cycles, [])
            self.assertIsNone(v.financial.draft_statement)
            self.assertIsNone(v.financial.bank_received)
            self.assertEqual(v.work_queue, [])
        self.assertEqual(
            [r.observed_cycles for r in self.view().period_coverage], [2, 2, 2, 2, 2, 2]
        )

    def test_missing_cycle_cannot_mutate_or_create_state(self):
        before = copy.deepcopy(SESSIONS)
        for account, period in [(A, "2027-Q1"), ("UNKNOWN", Q)]:
            with self.assertRaises(HTTPException):
                apply_cycle_action(self.session, account, period, "correct", 0, "")
        self.assertEqual(SESSIONS, before)

    def test_monetary_aggregation_matches_underlying_cycles(self):
        v = self.view()
        f = v.financial
        self.assertEqual(
            (f.draft_statement, f.controlled_statement, f.expected_statement),
            ("774050", "774050", "791550"),
        )
        self.assertEqual(f.expected_net_adjustment, "17500")
        self.assertEqual(f.unresolved_difference, "17500")
        self.assertEqual(
            int(f.expected_statement) - int(f.draft_statement),
            int(f.expected_net_adjustment),
        )
        self.do("correct")
        v = self.view()
        self.assertEqual(v.financial.controlled_statement, "791550")
        self.assertEqual(v.financial.unresolved_difference, "0")
        self.assertEqual(
            v.financial.controlled_statement,
            str(sum(int(c.controlled_statement) for c in v.cycles)),
        )
        self.assertEqual(
            self.view(cedant="bahtera").financial.controlled_statement, "442500"
        )

    def test_account_state_validation_audit_and_reset_isolation(self):
        before = read_cycle(self.session, B, Q)
        changed = self.do("correct")
        self.assertEqual(changed.blocking_count, 0)
        self.assertEqual(read_cycle(self.session, B, Q), before)
        self.assertTrue(
            all(e.account_id == A and e.cycle_id == f"{A}@{Q}" for e in changed.audit)
        )
        self.do("validate", B)
        a = read_cycle(self.session, A, Q)
        reset = self.do("reset", B)
        self.assertEqual(read_cycle(self.session, A, Q), a)
        self.assertTrue(
            all(e.account_id == B and e.cycle_id == f"{B}@{Q}" for e in reset.audit)
        )
        self.assertTrue(all(r.account_id == B for r in reset.records))

    def test_legacy_demo_and_original_cycle_share_state(self):
        self.do("correct")
        self.assertEqual(
            snapshot(get_state(self.session)).financial.controlled_statement, "442500"
        )

    def test_stale_revision_cannot_change_other_account(self):
        self.do("correct")
        before = read_cycle(self.session, A, Q)
        with self.assertRaises(HTTPException):
            apply_cycle_action(self.session, A, Q, "claim-review", 0, "")
        self.assertEqual(read_cycle(self.session, A, Q), before)
        self.assertEqual(read_cycle(self.session, B, Q).revision, 0)

    def test_work_queue_and_processing_are_derived(self):
        v = self.view()
        self.assertEqual(len(v.work_queue), 3)
        self.assertEqual(v.blocking_records, 1)
        self.assertEqual(
            sum(s.count + s.held_count for s in v.processing),
            v.included_premium_records,
        )
        self.do("correct")
        v = self.view()
        self.assertEqual(v.blocking_records, 0)
        self.assertEqual(len(v.work_queue), 3)
        self.assertEqual([r.count for r in v.release_statuses], [0, 2, 0, 0])

    def test_partial_bank_coverage_does_not_imply_portfolio_settled(self):
        self.to_bank()
        v = self.view()
        self.assertEqual(v.financial.bank_received, "442500")
        self.assertEqual(v.financial.bank_evidenced_cycles, 1)
        self.do("allocate")
        v = self.view()
        self.assertEqual(v.financial.bank_residual, "0")
        self.assertEqual([s.count for s in v.settlement_statuses], [1, 0, 0, 1])
        self.assertEqual(v.financial.unreleased_statement, "349050")
