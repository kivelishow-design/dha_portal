#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "== DHA Portal Frontend =="
echo "Project: $SCRIPT_DIR"
echo

cd "$SCRIPT_DIR"
npm install
npm start
