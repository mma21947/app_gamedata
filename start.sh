#!/bin/bash
set -e

# Start Expo Metro bundler on internal port 8082
npx expo start --web --port 8082 &
EXPO_PID=$!

# Give Metro a few seconds to start before the proxy is hit
sleep 3

# Start proxy server on port 5000 (forwards /api to backend, rest to Metro)
node proxy-server.js
