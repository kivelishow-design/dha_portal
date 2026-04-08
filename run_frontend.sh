#!/usr/bin/env bash
set -euo pipefail

PROJECT="/home/omanwa/PortalDha.bak/dha-portal"

echo "== Frontend =="
echo "Project: $PROJECT"
echo

cd "$PROJECT"
npm install
npm start
