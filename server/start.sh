#!/bin/bash
cd "$(dirname "$0")"
echo "Installing dependencies..."
npm install
echo "Starting server..."
node server.js
