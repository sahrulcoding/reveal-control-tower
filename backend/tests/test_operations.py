import base64
import copy
import unittest
from fastapi import HTTPException
from operations.datasets import fixture, ACCOUNT_IDS, PERIOD_IDS
from operations.intake import (
    upload,
    remap,
    commit,
    history,
    PREVIEWS,
    REQUIRED,
    MAX_BYTES,
)
from operations.models import UploadRequest, CommitRequest
from demo.service import SESSIONS, get_state, action, snapshot
from portfolio.catalog import catalog
from portfolio.service import read_cycle, apply_cycle_action, portfolio
from portfolio.models import PortfolioFilters

HEADER = "policy_id,standard_premium,extra_premium,reinsured_amount,rate_per_mille,period_factor,age,sex\n"
VALID = (
    HEADER
    + "CSV-001,100000,10000,100000000,1.2,1,31,F\nCSV-002,200000,0,200000000,1,1,42,M\n"
)
A, B = ACCOUNT_IDS
Q = "2026-Q2"



# Pure domain tests use explicit working copies; HTTP tests use PostgreSQL.
from state_context import isolated_state

def setUpModule():
    global _working_copy
    _working_copy = isolated_state()
    _working_copy.__enter__()

def tearDownModule():
    _working_copy.__exit__(None, None, None)


class OperationsTest(unittest.TestCase):
    def setUp(self):
        self.session = "ops-" + self._testMethodName

    def tearDown(self):
        for k in list(SESSIONS):
            if k == self.session or isinstance(k, tuple) and k[0] == self.session:
                SESSIONS.pop(k)
        for k, v in list(PREVIEWS.items()):
            if v["session"] == self.session:
                PREVIEWS.pop(k)

    def upload(self, text=VALID, account=A, period=Q, **kwargs):
        return upload(
            self.session,
            account,
            period,
            UploadRequest(
                file_name=kwargs.get("name", "premium.csv"),
                media_type=kwargs.get("mime", "text/csv"),
                content_base64=base64.b64encode(
                    text.encode() if isinstance(text, str) else text
                ).decode(),
            ),
        )

    def accept(self, p, account=A, period=Q, revision=None):
        return commit(
            self.session,
            account,
            period,
            p.id,
            CommitRequest(
                expected_revision=p.base_revision if revision is None else revision,
                confirmed=True,
                reason="Explicit test source acceptance",
            ),
        )

    def do(self, name, account=A, period=Q, record_id=None):
        return apply_cycle_action(
            self.session,
            account,
            period,
            name,
            read_cycle(self.session, account, period).revision,
            "Test controlled operation",
            record_id,
        )

    def release(self, account=A, period=Q):
        for issue in read_cycle(self.session, account, period).validation:
            if issue.status == "blocked":
                self.do("correct", account, period, issue.record_id)
        if read_cycle(self.session, account, period).claim.review_required:
            self.do("claim-review", account, period)
        for name in ["recon-review", "sign-off", "release"]:
            self.do(name, account, period)

    def test_deterministic_distinct_fixtures(self):
        fixtures = [fixture(a, q) for a in ACCOUNT_IDS for q in PERIOD_IDS]
        self.assertEqual(len({f["source_hash"] for f in fixtures}), 12)
        for a in ACCOUNT_IDS:
            for q in PERIOD_IDS:
                self.assertEqual(fixture(a, q), fixture(a, q))
        for q in PERIOD_IDS:
            self.assertNotEqual(fixture(A, q)["records"], fixture(B, q)["records"])

    def test_dates_match_period_and_no_historical_auto_release(self):
        for a in ACCOUNT_IDS:
            for q in PERIOD_IDS:
                f = fixture(a, q)
                s = read_cycle(self.session, a, q)
                self.assertTrue(s.provenance.cutoff_date.startswith(q[:4]))
                self.assertGreater(s.provenance.as_of[:10], s.provenance.cutoff_date)
                self.assertIsNone(s.release.recorded_at)
                self.assertIsNone(s.financial.bank_received)
                self.assertTrue(
                    all(
                        e.recorded_at is None
                        and e.timestamp[:4] == s.provenance.as_of[:4]
                        for e in s.audit
                    )
                )

    def test_canonical_regression_17500(self):
        s = read_cycle(self.session, A, Q)
        self.assertEqual(
            (
                s.financial.draft_statement,
                s.financial.expected_statement,
                s.financial.net_adjustment,
            ),
            ("425000", "442500", "17500"),
        )
        self.assertEqual(self.do("correct").financial.controlled_statement, "442500")

    def test_period_isolation_and_reset_fixture(self):
        before = read_cycle(self.session, A, "2025-Q1")
        self.do("correct")
        self.do("reset")
        self.assertEqual(read_cycle(self.session, A, "2025-Q1"), before)
        self.assertEqual(
            read_cycle(self.session, A, Q).records[0].source_standard_premium, "100000"
        )
        other = read_cycle(self.session, B, "2025-Q1")
        self.do("correct", B, "2025-Q1")
        self.do("reset", B, "2025-Q1")
        self.assertEqual(
            [
                r.source_standard_premium
                for r in read_cycle(self.session, B, "2025-Q1").records
            ],
            [r.source_standard_premium for r in other.records],
        )

    def test_multicycle_money_and_stock_conservation(self):
        for q in PERIOD_IDS:
            v = portfolio(self.session, PortfolioFilters(period=q))
            self.assertEqual(
                v.financial.controlled_statement,
                str(sum(int(c.controlled_statement) for c in v.cycles)),
            )
            self.assertEqual(
                sum(s.count + s.held_count for s in v.processing),
                v.included_premium_records,
            )
            for s in [read_cycle(self.session, a, q) for a in ACCOUNT_IDS]:
                f = s.financial
                self.assertEqual(
                    int(f.controlled_premium)
                    - int(f.controlled_commission)
                    - int(f.claim),
                    int(f.controlled_statement),
                )
                self.assertEqual(
                    int(f.premium_correction) + int(f.commission_effect),
                    int(f.net_adjustment),
                )

    def test_unsupported_products_stay_empty(self):
        for b in ["personal-accident", "credit-life", "individual-bancassurance"]:
            p = portfolio(self.session, PortfolioFilters(business_line=b))
            self.assertFalse(p.cycles)
            self.assertIsNone(p.financial.controlled_statement)
            self.assertTrue(all(t.source_premium is None for t in p.trends))

    def test_preview_does_not_change_finance_revision_or_audit(self):
        before = copy.deepcopy(read_cycle(self.session, A, Q))
        p = self.upload()
        self.assertTrue(p.can_commit)
        self.assertEqual(p.accepted_rows, 2)
        self.assertEqual(read_cycle(self.session, A, Q), before)

    def test_confirmed_acceptance_updates_all_authoritative_views(self):
        p = self.upload()
        s = self.accept(p)
        self.assertEqual(s.revision, 1)
        self.assertEqual(s.premium_classification, "IMPORTED DATA")
        self.assertEqual(s.financial.source_premium, "310000")
        self.assertEqual(s.financial.source_commission, "37500")
        self.assertEqual(s.financial.expected_premium, "330000")
        self.assertEqual(s.blocking_count, 1)
        v = portfolio(self.session, PortfolioFilters())
        self.assertEqual(
            v.cycles[0].controlled_statement, s.financial.controlled_statement
        )
        self.assertEqual(v.coverage.imported_cycles, 1)
        self.assertTrue(any(w.entity == "CSV-001" for w in v.work_queue))
        self.assertEqual(s.audit[-1].current["sourceHash"], p.sha256)
        self.assertEqual(s.audit[-1].cycle_id, f"{A}@{Q}")
        self.assertEqual(s.imports[-1]["accepted_rows"], 2)

    def test_configurable_header_mapping(self):
        p = self.upload(
            "Polis,Premi,Extra,Amount,Rate,Factor\nID-1,100000,0,100000000,1,1\n"
        )
        self.assertFalse(p.can_commit)
        self.assertEqual(p.mapped_required, 0)
        mapping = dict(
            zip(
                [
                    "policy_id",
                    "standard_premium",
                    "extra_premium",
                    "reinsured_amount",
                    "rate_per_mille",
                    "period_factor",
                ],
                ["Polis", "Premi", "Extra", "Amount", "Rate", "Factor"],
            )
        )
        p = remap(self.session, A, Q, p.id, mapping)
        self.assertTrue(p.can_commit)
        self.assertEqual(self.accept(p).financial.controlled_premium, "100000")

    def test_invalid_rows_missing_formats_duplicate_detection(self):
        p = self.upload(
            HEADER
            + "DUP,100,0,100000,1,1,,\nDUP,200,0,100000,1,1,,\nMISSING,,0,100000,1,1,,\nBAD,1.2,0,100000,NaN,1,,\n"
        )
        self.assertFalse(p.can_commit)
        self.assertEqual(p.accepted_rows, 0)
        self.assertEqual(p.duplicates, 2)
        self.assertEqual(p.missing_values, 1)
        self.assertGreaterEqual(p.invalid_formats, 2)
        before = copy.deepcopy(read_cycle(self.session, A, Q))
        with self.assertRaises(HTTPException):
            self.accept(p)
        self.assertEqual(read_cycle(self.session, A, Q), before)

    def test_duplicate_mapping_and_invalid_shape(self):
        p = self.upload(VALID + "EXTRA,100,0\n")
        self.assertFalse(p.can_commit)
        self.assertEqual(p.rejected_rows, 1)
        m = dict(p.mapping)
        m["extra_premium"] = m["standard_premium"]
        p = remap(self.session, A, Q, p.id, m)
        self.assertFalse(p.can_commit)
        self.assertTrue(any(e.code == "duplicate_mapping" for e in p.errors))

    def test_utf8_bom_preserves_original_hash(self):
        raw = b"\xef\xbb\xbf" + VALID.encode()
        p = self.upload(raw)
        from hashlib import sha256

        self.assertEqual(p.sha256, sha256(raw).hexdigest())
        self.assertEqual(p.size_bytes, len(raw))
        self.assertTrue(p.can_commit)

    def test_malformed_binary_types_and_size_rejected(self):
        for raw in [b"\xff\xfe\0\0", b"\0csv", b"a,a\n1,2\n", b'a,b\n"not closed']:
            with self.assertRaises(HTTPException):
                self.upload(raw)
        with self.assertRaises(HTTPException):
            self.upload(VALID, name="data.xlsx")
        with self.assertRaises(HTTPException):
            self.upload(VALID, mime="application/octet-stream")
        with self.assertRaises((HTTPException, ValueError)):
            self.upload(b"a" * (MAX_BYTES + 1))

    def test_formula_content_rejected_without_execution(self):
        for row in [
            "=SUM(A1),1,0,1000,1,1,,",
            "FORMULA,=1+1,0,1000,1,1,,",
            "FORMULA,1,0,1000,1,0,,",
        ]:
            p = self.upload(HEADER + row + "\n")
            self.assertFalse(p.can_commit)
            self.assertGreater(p.invalid_formats, 0)

    def test_cross_session_account_period_preview_access_rejected(self):
        p = self.upload()
        for session, account, period in [
            ("not-own-session", A, Q),
            (self.session, B, Q),
            (self.session, A, "2025-Q1"),
        ]:
            with self.assertRaises(HTTPException):
                commit(
                    session,
                    account,
                    period,
                    p.id,
                    CommitRequest(
                        expected_revision=0,
                        confirmed=True,
                        reason="Should reject another scope",
                    ),
                )

    def test_stale_preview_rejects_and_does_not_replay(self):
        p = self.upload()
        self.do("validate")
        before = copy.deepcopy(read_cycle(self.session, A, Q))
        with self.assertRaises(HTTPException):
            self.accept(p, revision=1)
        self.assertEqual(read_cycle(self.session, A, Q), before)

    def test_explicit_confirmation_required(self):
        with self.assertRaises(ValueError):
            CommitRequest(
                expected_revision=0, confirmed=False, reason="Cannot implicitly accept"
            )

    def test_source_bytes_and_rows_immutable_after_correction(self):
        p = self.upload()
        self.accept(p)
        state = get_state(self.session)
        saved = copy.deepcopy(state.imports[-1])
        self.do("correct", record_id="CSV-001")
        self.assertEqual(state.imports[-1], saved)
        self.assertEqual(state.records[0]["source_standard_premium"], "100000")
        self.assertEqual(
            snapshot(state).records[0].controlled_standard_premium, "120000"
        )
        with self.assertRaises(HTTPException):
            remap(self.session, A, Q, p.id, p.mapping)

    def test_import_invalidates_prior_reviews_and_signoff(self):
        for name in ["correct", "recon-review", "claim-review", "sign-off"]:
            self.do(name)
        p = self.upload()
        s = self.accept(p)
        self.assertFalse(s.financial.reconciliation_reviewed)
        self.assertTrue(s.claim.review_required)
        with self.assertRaises(HTTPException):
            self.do("release")

    def test_released_version_frozen_import_blocked_and_reset_retains(self):
        self.release()
        before = copy.deepcopy(read_cycle(self.session, A, Q).released_versions)
        p = self.upload()
        with self.assertRaises(HTTPException):
            self.accept(p)
        self.do("advance-bank")
        self.do("allocate")
        self.assertEqual(read_cycle(self.session, A, Q).released_versions, before)
        self.do("reset")
        self.assertEqual(read_cycle(self.session, A, Q).released_versions, before)
        self.assertEqual(read_cycle(self.session, A, Q).release.status, "blocked")

    def test_unmatched_bank_never_reconciled(self):
        self.release(B, "2026-Q1")
        self.do("advance-bank", B, "2026-Q1")
        s = self.do("allocate", B, "2026-Q1")
        self.assertEqual(s.financial.residual, "5000")
        self.assertEqual(s.settlement.status, "allocation_pending")
        self.assertLess(s.settlement.satisfied, s.settlement.required)

    def test_deadline_rules_and_assumption_convention(self):
        s = read_cycle(self.session, A, Q)
        self.assertEqual(
            [t.due_date for t in s.timelines],
            ["2026-07-30", "2026-08-14", "2026-08-29"],
        )
        self.assertTrue(
            all(
                t.rule_classification == "CASE RULE" and "ASSUMPTION" in t.convention
                for t in s.timelines
            )
        )

    def test_import_history_survives_reset_without_reusing_source(self):
        p = self.upload()
        self.accept(p)
        self.do("reset")
        s = read_cycle(self.session, A, Q)
        self.assertEqual(s.premium_classification, "SYNTHETIC SANDBOX DATA")
        self.assertEqual(history(self.session, A, Q).accepted[0]["sha256"], p.sha256)
        self.assertEqual(s.financial.net_adjustment, "17500")

    def test_operational_register_all_quarters_conserves_scope_and_bank_nulls(self):
        from operations.register import register

        all_periods = register(self.session, PortfolioFilters(period="all"))
        self.assertEqual(all_periods.observed_cycles, 12)
        self.assertEqual(all_periods.financial.contributing_cycles, 12)
        self.assertEqual(all_periods.financial.bank_received, None)
        self.assertEqual(sum(s.count for s in all_periods.release_statuses), 12)
        self.assertEqual(
            int(all_periods.financial.controlled_statement),
            sum(int(c.controlled_statement) for c in all_periods.cycles),
        )
        selected = register(
            self.session, PortfolioFilters(period="all", cedant="cakrawala")
        )
        self.assertEqual(selected.observed_cycles, 6)
        self.assertTrue(all(c.account_id == B for c in selected.cycles))
        empty = register(
            self.session, PortfolioFilters(period="all", business_line="credit-life")
        )
        self.assertEqual(empty.observed_cycles, 0)
        self.assertIsNone(empty.financial.controlled_statement)
        self.assertEqual(empty.work_items, [])

    def test_applied_bridge_conservation_and_imported_provenance(self):
        p = self.upload()
        self.accept(p)
        self.do("correct", record_id="CSV-001")
        s = read_cycle(self.session, A, Q)
        f = s.financial
        self.assertEqual(
            int(f.draft_statement)
            + int(f.applied_premium_effect)
            + int(f.applied_commission_effect)
            + int(f.claims_adjustment),
            int(f.controlled_statement),
        )
        self.assertEqual(f.claims_adjustment, "0")
        self.assertEqual(
            portfolio(self.session, PortfolioFilters()).financial.source_classification,
            "IMPORTED DATA",
        )
        self.assertIn("User-supplied", s.validation[0].evidence[1])
        self.assertNotIn("synthetic rate calculation", s.validation[0].reason)

    def test_reset_retains_source_but_marks_it_inactive(self):
        p = self.upload()
        self.accept(p)
        self.do("reset")
        self.assertFalse(history(self.session, A, Q).accepted[0]["active"])

    def test_bank_difference_is_unavailable_until_release_and_receipt(self):
        s = read_cycle(self.session, A, Q)
        self.assertIsNone(s.financial.bank_statement_difference)
        self.release(B, "2026-Q1")
        self.assertIsNone(
            read_cycle(self.session, B, "2026-Q1").financial.bank_statement_difference
        )
        s = self.do("advance-bank", B, "2026-Q1")
        self.assertEqual(s.financial.bank_statement_difference, "5000")
