"""Real PostgreSQL integration tests. Use a disposable database, never production.

REVEAL_TEST_DATABASE_URL=postgresql://... python -m unittest discover -s tests -v
The suite creates and drops its own randomly named schema, not public tables.
"""
import base64
import concurrent.futures
import hashlib
import hmac
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import time
import unittest
from unittest.mock import patch
from uuid import uuid4
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode, quote
import psycopg
from psycopg import sql
from fastapi.testclient import TestClient
from main import app
from database import Transaction
from persistence_codec import load_state, dump_state


@unittest.skipUnless(os.environ.get("REVEAL_TEST_DATABASE_URL"), "Set REVEAL_TEST_DATABASE_URL to a disposable PostgreSQL database")
class PostgresTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base_url = os.environ["REVEAL_TEST_DATABASE_URL"]
        cls.schema = "reveal_test_" + uuid4().hex
        with psycopg.connect(cls.base_url, autocommit=True) as c:
            c.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(cls.schema)))
        u = urlsplit(cls.base_url)
        cls.url = urlunsplit(u._replace(query=urlencode([*parse_qsl(u.query), ("options", f"-c search_path={cls.schema}")], quote_via=quote)))
        cls.migration = Path("migrations/001_demo_state.sql").read_text()
        with psycopg.connect(cls.url, autocommit=True) as c:
            c.execute(cls.migration)
            c.execute(cls.migration)

    @classmethod
    def tearDownClass(cls):
        with psycopg.connect(cls.base_url, autocommit=True) as c:
            c.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(cls.schema)))

    def setUp(self):
        self.env = patch.dict(os.environ, {"DATABASE_URL": self.url, "REVEAL_ENV": "development", "VERCEL": "", "RENDER": "", "REVEAL_API_KEY": "test-key-" * 5, "REVEAL_SESSION_SECRET": "test-signing-" * 4})
        self.env.start()
        with psycopg.connect(self.url) as c:
            c.execute("DELETE FROM reveal_demo_sessions")
        self.owner = str(uuid4())
        self.headers = self.auth(self.owner)
        self.client = TestClient(app)

    def tearDown(self):
        self.client.close()
        self.env.stop()

    def auth(self, owner, expiry=None):
        value = f"{owner}.{expiry or int(time.time()) + 28800}"
        signature = base64.urlsafe_b64encode(hmac.new(os.environ["REVEAL_SESSION_SECRET"].encode(), value.encode(), hashlib.sha256).digest()).decode().rstrip("=")
        return {"X-Reveal-Api-Key": os.environ["REVEAL_API_KEY"], "X-Demo-Session": owner, "X-Reveal-Session": f"{value}.{signature}"}

    def get(self, path="/demo/snapshot", headers=None):
        r = self.client.get(path, headers=headers or self.headers)
        self.assertEqual(r.status_code, 200, r.text)
        return r.json()

    def do(self, name, snapshot=None):
        view = snapshot or self.get()
        paths = {"correct": "exceptions/DEMO-EX-01/apply-correction", "claim-review": "claims/SYN-CLM-001/review", "recon-review": "reconciliation/review", "advance-bank": "scenario/advance-bank", "allocate": "reconciliation/allocate", "validate": "validation/run"}
        r = self.client.post("/demo/" + paths.get(name, name), headers=self.headers, json={"expectedRevision": view["revision"], "reason": "Synthetic database integration test"})
        self.assertEqual(r.status_code, 200, r.text)
        return r.json()

    def payload(self):
        with psycopg.connect(self.url) as c:
            return c.execute("SELECT payload, version FROM reveal_demo_sessions WHERE session_id=%s", (self.owner,)).fetchone()

    def fresh_process(self, path="/demo/snapshot"):
        script = "import json,sys;from fastapi.testclient import TestClient;from main import app;r=TestClient(app).get(sys.argv[1],headers=json.load(sys.stdin));assert r.status_code==200,r.text;print(r.text)"
        result = subprocess.run([sys.executable, "-c", script, path], input=json.dumps(self.headers), text=True, capture_output=True, check=True)
        return json.loads(result.stdout)

    def test_guided_demo_persists_across_processes_and_reset(self):
        view = self.get()
        self.assertEqual(view["financial"]["draftStatement"], "425000")
        rejected = self.client.post("/demo/release", headers=self.headers, json={"expectedRevision": 0})
        self.assertEqual(rejected.status_code, 409)
        self.assertEqual(self.get(), view)
        view = self.do("correct", view)
        self.assertEqual(view["records"][0]["sourceStandardPremium"], "100000")
        self.assertEqual(view["records"][0]["controlledStandardPremium"], "120000")
        self.assertEqual(view["financial"]["controlledPremium"], "620000")
        self.assertEqual(self.fresh_process(), view)
        for name in ("claim-review", "recon-review", "sign-off", "release", "advance-bank", "allocate"):
            view = self.do(name, view)
            self.assertEqual(self.fresh_process(), view)
        self.assertEqual(view["financial"]["controlledStatement"], "442500")
        self.assertEqual(view["financial"]["allocated"], "442500")
        self.assertEqual(view["financial"]["residual"], "0")
        self.assertEqual(view["settlement"]["status"], "reconciled")
        self.assertEqual(len(view["audit"]), 9)
        self.assertEqual(self.get("/accounts/DEMO-ACCT-01/cycles/2026-Q2/snapshot")["revision"], view["revision"])
        view = self.do("reset", view)
        self.assertEqual(view["financial"]["controlledStatement"], "425000")
        state = load_state(self.payload()[0], self.owner).cycles[self.owner]
        self.assertEqual(len(state.released_versions), 1)
        self.assertEqual(state.released_versions[0]["financial"]["controlled_statement"], "442500")
        self.assertEqual(len(state.events), 10)
        self.assertEqual(self.fresh_process(), view)

    def test_csv_preview_mapping_acceptance_and_evidence_roundtrip(self):
        raw = b"policy_id,standard_premium,extra_premium,reinsured_amount,rate_per_mille,period_factor\nSYN-CSV-001,100000,10000,100000000,1.2,1\n"
        prefix = "/accounts/DEMO-ACCT-01/cycles/2026-Q2/imports"
        r = self.client.post(prefix + "/preview", headers=self.headers, json={"fileName": "synthetic.csv", "mediaType": "text/csv", "contentBase64": base64.b64encode(raw).decode()})
        self.assertEqual(r.status_code, 200, r.text)
        preview = r.json()
        history = self.fresh_process(prefix)
        self.assertEqual(history["previews"][0], preview)
        r = self.client.post(prefix + f"/{preview['id']}/mapping", headers=self.headers, json={"mapping": preview["mapping"]})
        self.assertEqual(r.status_code, 200, r.text)
        body = {"expectedRevision": 0, "confirmed": True, "reason": "Accept synthetic demonstration source"}
        r = self.client.post(prefix + f"/{preview['id']}/commit", headers=self.headers, json=body)
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self.client.post(prefix + f"/{preview['id']}/commit", headers=self.headers, json=body).status_code, 409)
        state = load_state(self.payload()[0], self.owner).cycles[self.owner]
        self.assertEqual(state.imports[0]["raw"], raw)
        self.assertEqual(state.source_hash, hashlib.sha256(raw).hexdigest())
        self.assertEqual(self.fresh_process(), self.get())
        self.assertEqual(state.records[0]["source_standard_premium"], "100000")
        view = self.do("correct")
        self.assertEqual(view["records"][0]["controlledStandardPremium"], "120000")
        view = self.do("reset", view)
        state = load_state(self.payload()[0], self.owner).cycles[self.owner]
        self.assertFalse(state.imports[0]["active"])
        self.assertEqual(state.imports[0]["raw"], raw)

    def test_account_period_browser_isolation_and_register(self):
        before = self.get("/operations/register?period=all")
        self.assertEqual(before["observedCycles"], 12)
        self.do("correct")
        other = self.auth(str(uuid4()))
        self.assertEqual(self.get(headers=other)["revision"], 0)
        self.assertEqual(self.get("/accounts/DEMO-ACCT-01/cycles/2026-Q1/snapshot")["revision"], 0)
        self.assertEqual(self.get("/accounts/SANDBOX-CK-TL/cycles/2026-Q2/snapshot")["revision"], 0)
        self.assertEqual(self.get()["revision"], 1)
        self.assertEqual(self.get("/operations/register?period=all")["observedCycles"], 12)

    def test_concurrent_mutations_yield_one_success_one_stale_revision(self):
        self.get()
        gate = threading.Barrier(2)
        def mutate(path):
            gate.wait()
            with TestClient(app) as client:
                return client.post(path, headers=self.headers, json={"expectedRevision": 0, "reason": "Concurrent synthetic action"}).status_code
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            statuses = list(pool.map(mutate, ["/demo/exceptions/DEMO-EX-01/apply-correction", "/demo/validation/run"]))
        self.assertEqual(sorted(statuses), [200, 409])
        self.assertEqual(self.get()["revision"], 1)
        self.assertEqual(len(self.get()["audit"]), 3)

    def test_concurrent_first_access_creates_one_session(self):
        def read(_):
            with TestClient(app) as client:
                return client.get("/demo/snapshot", headers=self.headers).status_code
        with patch("database.MAX_SESSIONS", 1):
            with concurrent.futures.ThreadPoolExecutor(3) as pool:
                self.assertEqual(list(pool.map(read, range(3))), [200] * 3)
        with psycopg.connect(self.url) as c:
            self.assertEqual(c.execute("SELECT count(*) FROM reveal_demo_sessions").fetchone()[0], 1)

    def test_failed_commit_and_connection_outage_never_return_success(self):
        before = self.get()
        with patch("database.dump_state", side_effect=RuntimeError("synthetic commit failure")):
            r = self.client.post("/demo/exceptions/DEMO-EX-01/apply-correction", headers=self.headers, json={"expectedRevision": 0})
        self.assertEqual(r.status_code, 503)
        self.assertEqual(self.get(), before)
        with patch("database.connect", side_effect=psycopg.OperationalError("test outage")):
            self.assertEqual(self.client.get("/demo/snapshot", headers=self.headers).status_code, 503)
            self.assertEqual(self.client.get("/health").status_code, 200)
        self.assertEqual(self.get(), before)

    def test_bad_signatures_sessions_and_missing_keys_reject_before_database(self):
        invalid = [dict(self.headers, **{"X-Reveal-Session": self.headers["X-Reveal-Session"] + "!"}), dict(self.headers, **{"X-Demo-Session": str(uuid4())}), self.auth(self.owner, int(time.time()) - 1), {"X-Reveal-Api-Key": os.environ["REVEAL_API_KEY"]}, dict(self.headers, **{"X-Reveal-Api-Key": "wrong"})]
        with patch("state_middleware.Transaction", side_effect=AssertionError("must not connect")):
            for headers in invalid:
                self.assertEqual(self.client.get("/demo/snapshot", headers=headers).status_code, 401)
        for path in ("/docs", "/openapi.json"):
            self.assertEqual(self.client.get(path, headers=self.headers).status_code, 404)

    def test_capacity_and_payload_limits_preserve_existing_state(self):
        before = self.get()
        with patch("database.MAX_SESSIONS", 1):
            self.assertEqual(self.client.get("/demo/snapshot", headers=self.auth(str(uuid4()))).status_code, 503)
            self.assertEqual(self.get(), before)
        with patch("database.MAX_PAYLOAD_BYTES", 1):
            self.assertEqual(self.client.post("/demo/validation/run", headers=self.headers, json={"expectedRevision": 0}).status_code, 503)
        self.assertEqual(self.get(), before)
        content = (b"x" * 1048576 for _ in range(3))
        self.assertEqual(self.client.post("/demo/validation/run", headers=self.headers, content=content).status_code, 413)
        self.assertEqual(self.get(), before)

    def test_migration_is_idempotent_and_codec_is_lossless(self):
        self.do("correct")
        before = self.get()
        payload, version = self.payload()
        self.assertEqual(dump_state(load_state(payload, self.owner)), payload)
        with psycopg.connect(self.url, autocommit=True) as c:
            c.execute(self.migration)
        self.assertEqual(self.payload(), (payload, version))
        self.assertEqual(self.get(), before)

    def test_database_lock_and_compare_swap_guards(self):
        self.get()
        tx = Transaction(self.owner)
        tx.version += 1
        tx.state.cycles[self.owner].notice = "should never persist"
        with self.assertRaises(Exception) as caught:
            tx.finish(True)
        self.assertEqual(caught.exception.status_code, 409)
        self.assertNotEqual(self.get()["notice"], "should never persist")
        # Holding this browser's row must not block a separate browser.
        tx = Transaction(self.owner)
        try:
            self.assertEqual(self.client.get("/demo/snapshot", headers=self.auth(str(uuid4()))).status_code, 200)
        finally:
            tx.close()
