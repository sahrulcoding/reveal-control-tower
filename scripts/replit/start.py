"""One public Next.js process and one loopback FastAPI process; no reloaders."""
import os
from pathlib import Path
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[2]


def ready(url: str) -> bool:
    try:
        # Loopback health probes must never use an environment HTTP proxy.
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(url, timeout=1) as response:
            return response.status == 200
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


def stop(children: list[subprocess.Popen]) -> None:
    for child in children:
        if child.poll() is None:
            child.terminate()
    deadline = time.monotonic() + 8
    for child in children:
        try:
            child.wait(timeout=max(0.1, deadline - time.monotonic()))
        except subprocess.TimeoutExpired:
            child.kill()
            child.wait()


def main() -> int:
    env = dict(os.environ)
    # These are hosting invariants, not credentials. No dev-mode bypass on Run.
    if env.get("REVEAL_HOSTING_MODE", "replit") != "replit":
        print("Replit launcher requires REVEAL_HOSTING_MODE=replit", file=sys.stderr)
        return 1
    env.update(REVEAL_HOSTING_MODE="replit", NODE_ENV="production", REVEAL_ENV="production",
               NEXT_TELEMETRY_DISABLED="1", NODE_OPTIONS="--max-old-space-size=256")
    env.setdefault("REVEAL_BACKEND_URL", "http://127.0.0.1:8000")
    # Match the sole public mapping. Never allow an inherited PORT=8000.
    if env.get("PORT", "3000") != "3000":
        print("Public PORT must be 3000 to match .replit", file=sys.stderr)
        return 1
    env["PORT"] = "3000"
    python = ROOT / "backend/.venv/bin/python"
    if not python.is_file() or not (ROOT / "frontend/.next/BUILD_ID").is_file():
        print("Build first: bash scripts/replit/build.sh", file=sys.stderr)
        return 1
    if subprocess.run(["node", str(ROOT / "scripts/replit/check-env.mjs")], env=env, cwd=ROOT).returncode:
        return 1

    children = []
    stopping = False

    def request_stop(_signum, _frame):
        nonlocal stopping
        stopping = True

    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    try:
        backend = subprocess.Popen([str(python), "-m", "uvicorn", "main:app", "--host", "127.0.0.1",
                                    "--port", "8000", "--workers", "1", "--limit-concurrency", "20",
                                    "--timeout-keep-alive", "5", "--timeout-graceful-shutdown", "5"],
                                   cwd=ROOT / "backend", env=env)
        children.append(backend)
        deadline = time.monotonic() + 30
        while not ready("http://127.0.0.1:8000/health"):
            if stopping:
                return 0
            if backend.poll() is not None or time.monotonic() >= deadline:
                raise RuntimeError("Backend startup failed or timed out")
            time.sleep(0.1)
        frontend = subprocess.Popen(["node", "node_modules/next/dist/bin/next", "start", "--hostname", "0.0.0.0",
                                     "--port", "3000"], cwd=ROOT / "frontend", env=env)
        children.append(frontend)
        deadline = time.monotonic() + 30
        while not ready("http://127.0.0.1:3000/healthz"):
            if stopping:
                return 0
            if any(child.poll() is not None for child in children) or time.monotonic() >= deadline:
                raise RuntimeError("Frontend startup failed or timed out")
            time.sleep(0.1)
        print("REVEAL ready: frontend public 3000; backend loopback 8000; one worker", flush=True)
        while not stopping:
            if any(child.poll() is not None for child in children):
                raise RuntimeError("A server exited; stopping the entire instance")
            time.sleep(0.2)
        return 0
    except (RuntimeError, OSError) as error:
        # Avoid printing configuration or subprocess environments.
        print(str(error), file=sys.stderr)
        return 1
    finally:
        stop(children)


if __name__ == "__main__":
    sys.exit(main())
