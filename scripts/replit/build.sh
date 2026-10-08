#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

node -e 'const [a,b]=process.versions.node.split(".").map(Number); if(a<20||(a===20&&b<9)){console.error("Node.js >=20.9 required");process.exit(1)}'
python3 -c 'import sys; assert sys.version_info >= (3, 12), "Python >=3.12 required"'
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install --no-cache-dir -r backend/requirements.txt

cd frontend
npm ci --no-audit --no-fund
export NEXT_TELEMETRY_DISABLED=1
export RAYON_NUM_THREADS=1
# Build and runtime heap limits differ; total RSS also includes native memory.
export NODE_OPTIONS="--max-old-space-size=384"
npm run build
