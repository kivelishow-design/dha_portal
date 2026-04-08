#!/bin/bash
cd "$(dirname "$0")"
echo "Current directory: $(pwd)"
echo "Installing dependencies..."
npm install 2>&1
echo "Starting server on port 5000..."
echo "Test with: curl http://localhost:5000/api/health"
node server.js
