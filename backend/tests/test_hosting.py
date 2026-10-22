import base64
import os
import unittest
from unittest.mock import patch
from fastapi import HTTPException
from fastapi.testclient import TestClient
from main import app
from hosting import api_key, session_secret
from database import database_url
from demo.service import SESSIONS, get_state
from operations.intake import PREVIEWS, upload, commit
from operations.models import UploadRequest, CommitRequest
from state_context import isolated_state, CURRENT


class HostingTest(unittest.TestCase):
    def setUp(self):
        self.fixture = isolated_state()
        self.fixture.__enter__()

    def tearDown(self):
        self.fixture.__exit__(None, None, None)

    def test_public_health_and_private_operations(self):
        with patch.dict(os.environ, {"REVEAL_API_KEY": "x" * 32}):
            client = TestClient(app)
            self.assertEqual(client.get("/health").status_code, 200)
            for path in ("/portfolio", "/portfolio/catalog", "/operations/register", "/demo/audit", "/accounts/DEMO-ACCT-01/cycles/2026-Q2/snapshot"):
                self.assertEqual(client.get(path).status_code, 401, path)
                self.assertEqual(client.get(path, headers={"X-Reveal-Api-Key": "wrong"}).status_code, 401)
                self.assertEqual(client.get(path, headers={"X-Reveal-Api-Key": "x" * 32}).status_code, 401)
            self.assertEqual(client.post("/demo/release", content="malformed-json", headers={"Content-Type": "application/json"}).status_code, 401)

    def test_production_configuration_fails_closed(self):
        with patch.dict(os.environ, {"REVEAL_ENV": "production", "REVEAL_API_KEY": "", "REVEAL_SESSION_SECRET": "", "DATABASE_URL": ""}):
            for check in (api_key, session_secret, database_url):
                with self.assertRaises(RuntimeError):
                    check()
        with patch.dict(os.environ, {"VERCEL": "1", "REVEAL_ENV": "development", "REVEAL_API_KEY": ""}):
            with self.assertRaises(RuntimeError):
                api_key()

    def test_neon_production_connection_requires_pooler_and_tls(self):
        with patch.dict(os.environ, {"REVEAL_ENV": "production"}):
            for value in ("postgresql://user:dummy@ep-test.neon.tech/db?sslmode=require", "postgresql://user:dummy@ep-test-pooler.neon.tech/db", "postgresql://user:dummy@localhost/db?sslmode=require"):
                with patch.dict(os.environ, {"DATABASE_URL": value}):
                    with self.assertRaises(RuntimeError):
                        database_url()
            with patch.dict(os.environ, {"DATABASE_URL": "postgresql://user:dummy@ep-test-pooler.neon.tech/db?sslmode=require"}):
                self.assertIn("-pooler", database_url())

    def test_no_implicit_memory_store(self):
        token = CURRENT.set(None)
        try:
            with self.assertRaises(RuntimeError):
                get_state("missing-transaction")
        finally:
            CURRENT.reset(token)

    def request(self):
        text = "policy_id,standard_premium,extra_premium,reinsured_amount,rate_per_mille,period_factor\nSYN-HOST-001,1000,0,1000000,1,1\n"
        return UploadRequest(file_name="synthetic-hosting.csv", media_type="text/csv", content_base64=base64.b64encode(text.encode()).decode())

    def test_input_budget_preserves_existing_state(self):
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
                commit("hosting-inputs", "DEMO-ACCT-01", "2026-Q2", preview.id, CommitRequest(expected_revision=0, confirmed=True, reason="Hosting byte budget test"))
        self.assertEqual(error.exception.status_code, 503)
        self.assertIn(preview.id, PREVIEWS)
        self.assertEqual(state.revision, 0)

    def test_row_budget_rejects_commit_without_discarding_preview(self):
        preview = upload("hosting-rows", "DEMO-ACCT-01", "2026-Q2", self.request())
        with patch("operations.intake.MAX_RETAINED_IMPORT_ROWS", 0):
            with self.assertRaises(HTTPException) as error:
                commit("hosting-rows", "DEMO-ACCT-01", "2026-Q2", preview.id, CommitRequest(expected_revision=0, confirmed=True, reason="Hosting row budget test"))
        self.assertEqual(error.exception.status_code, 503)
        self.assertIn(preview.id, PREVIEWS)
        self.assertEqual(get_state("hosting-rows").revision, 0)


if __name__ == "__main__":
    unittest.main()
