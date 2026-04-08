#!/bin/bash
cd "$(dirname "$0")"
echo "Starting server on port 5002..."
echo "Test with: curl http://localhost:5002/api/health"
PORT=5002 node server.js
