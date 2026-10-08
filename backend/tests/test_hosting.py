import base64
import os
import unittest
from unittest.mock import patch
from fastapi import HTTPException
from fastapi.testclient import TestClient
from main import app
from hosting import api_key
from demo.service import SESSIONS, LAST_ACCESS, get_state, SESSION_IDLE_SECONDS
from portfolio.catalog import CYCLES
from portfolio.service import portfolio
from portfolio.models import PortfolioFilters
from operations.intake import PREVIEWS, upload, commit
from operations.models import UploadRequest, CommitRequest


class HostingTest(unittest.TestCase):
    def setUp(self):
        self.saved = (dict(SESSIONS), dict(LAST_ACCESS), dict(PREVIEWS))
        SESSIONS.clear()
        LAST_ACCESS.clear()
        PREVIEWS.clear()

    def tearDown(self):
        for target, previous in zip((SESSIONS, LAST_ACCESS, PREVIEWS), self.saved):
            target.clear()
            target.update(previous)

    def test_public_health_and_private_operations(self):
        with patch.dict(os.environ, {"REVEAL_ENV": "production", "REVEAL_API_KEY": "x" * 32}):
            client = TestClient(app)
            self.assertEqual(client.get("/health").status_code, 200)
            for path in ("/portfolio", "/portfolio/catalog", "/operations/register", "/demo/audit", "/accounts/DEMO-ACCT-01/cycles/2026-Q2/snapshot"):
                self.assertEqual(client.get(path).status_code, 401, path)
                self.assertEqual(client.get(path, headers={"X-Reveal-Api-Key": "wrong"}).status_code, 401)
            self.assertEqual(client.get("/portfolio", headers={"X-Reveal-Api-Key": "x" * 32, "X-Demo-Session": "hosting-session"}).status_code, 200)
            self.assertEqual(client.post("/demo/release", json={"expectedRevision": 0, "reason": "Hosting test"}).status_code, 401)
            self.assertEqual(client.post("/demo/release", content="malformed-json", headers={"Content-Type": "application/json"}).status_code, 401)
            self.assertEqual(client.get("/openapi.json", headers={"X-Reveal-Api-Key": "x" * 32}).status_code, 404)
            self.assertEqual(client.get("/docs", headers={"X-Reveal-Api-Key": "x" * 32}).status_code, 404)

    def test_production_configuration_fails_closed(self):
        with patch.dict(os.environ, {"REVEAL_ENV": "production", "REVEAL_API_KEY": ""}):
            with self.assertRaises(RuntimeError):
                api_key()

    def test_replit_configuration_fails_closed_without_production_flag(self):
        for settings in ({"REPLIT_DEPLOYMENT": "1"}, {"REVEAL_HOSTING_MODE": "replit"}):
            with patch.dict(os.environ, {**settings, "REVEAL_API_KEY": ""}, clear=True):
                with self.assertRaises(RuntimeError):
                    api_key()

    def test_full_portfolio_admission_is_atomic(self):
        for index in range(100 // len(CYCLES)):
            portfolio(f"hosting-browser-{index}", PortfolioFilters())
        self.assertEqual(len(SESSIONS), 96)
        previous = dict(SESSIONS)
        with self.assertRaises(HTTPException) as error:
            portfolio("hosting-ninth-browser", PortfolioFilters())
        self.assertEqual(error.exception.status_code, 503)
        self.assertEqual(error.exception.headers["Retry-After"], "60")
        self.assertEqual(SESSIONS, previous)

    def test_expiry_reclaims_whole_session_and_owned_inputs(self):
        with patch("demo.service.monotonic", return_value=100):
            portfolio("hosting-inactive", PortfolioFilters())
            active = get_state("hosting-active")
        PREVIEWS["inactive-preview"] = {"session": "hosting-inactive"}
        with patch("demo.service.monotonic", return_value=100 + SESSION_IDLE_SECONDS - 1):
            self.assertIs(get_state("hosting-active"), active)
        with patch("demo.service.monotonic", return_value=100 + SESSION_IDLE_SECONDS):
            get_state("hosting-new")
        self.assertNotIn("hosting-inactive", LAST_ACCESS)
        self.assertNotIn("inactive-preview", PREVIEWS)
        self.assertIs(SESSIONS["hosting-active"], active)
        self.assertFalse(any((key[0] if isinstance(key, tuple) else key) == "hosting-inactive" for key in SESSIONS))

    def request(self):
        text = "policy_id,standard_premium,extra_premium,reinsured_amount,rate_per_mille,period_factor\nHOST-001,1000,0,1000000,1,1\n"
        return UploadRequest(file_name="hosting.csv", media_type="text/csv", content_base64=base64.b64encode(text.encode()).decode())

    def test_input_memory_budget_preserves_existing_state(self):
        state = get_state("hosting-inputs")
        with patch("operations.intake.MAX_RETAINED_INPUT_BYTES", 1):
            with self.assertRaises(HTTPException) as error:
                upload("hosting-inputs", "DEMO-ACCT-01", "2026-Q2", self.request())
        self.assertEqual(error.exception.status_code, 503)
        self.assertEqual(state.revision, 0)
        self.assertFalse(PREVIEWS)
        preview = upload("hosting-inputs", "DEMO-ACCT-01", "2026-Q2", self.request())
        with patch("operations.intake.MAX_RETAINED_INPUT_BYTES", len(PREVIEWS[preview.id]["raw"])):
            with self.assertRaises(HTTPException) as error:
                commit("hosting-inputs", "DEMO-ACCT-01", "2026-Q2", preview.id,
                       CommitRequest(expected_revision=0, confirmed=True, reason="Hosting byte budget test"))
        self.assertEqual(error.exception.status_code, 503)
        self.assertIn(preview.id, PREVIEWS)
        self.assertEqual(state.revision, 0)

    def test_global_row_budget_rejects_commit_without_discarding_preview(self):
        preview = upload("hosting-rows", "DEMO-ACCT-01", "2026-Q2", self.request())
        self.assertTrue(preview.can_commit)
        with patch("operations.intake.MAX_RETAINED_IMPORT_ROWS", 0):
            with self.assertRaises(HTTPException) as error:
                commit("hosting-rows", "DEMO-ACCT-01", "2026-Q2", preview.id,
                       CommitRequest(expected_revision=0, confirmed=True, reason="Hosting row budget test"))
        self.assertEqual(error.exception.status_code, 503)
        self.assertIn(preview.id, PREVIEWS)
        self.assertEqual(get_state("hosting-rows").revision, 0)


if __name__ == "__main__":
    unittest.main()
