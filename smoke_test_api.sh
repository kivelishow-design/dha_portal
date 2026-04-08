#!/usr/bin/env bash
set -euo pipefail

BASE="${BASE_URL:-http://localhost:5000}"

echo "== Health check =="
curl -sS "$BASE/api/health" | cat
echo
echo

echo "== Register (will fail if email already exists) =="
curl -sS -X POST "$BASE/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test.user@example.com",
    "password":"Password123",
    "firstName":"Test",
    "surname":"User",
    "idNo":"12345678",
    "phone":"+254700000000",
    "county":"Nairobi",
    "gender":"Male"
  }' | cat
echo
echo

echo "== Login (should return JSON with token) =="
curl -sS -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test.user@example.com",
    "password":"Password123"
  }' | cat
echo
