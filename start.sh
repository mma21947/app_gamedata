#!/bin/bash
set -e

# Limpa cache do Metro para garantir que o bundle seja regenerado
npx expo start --web --port 8082 --clear &
EXPO_PID=$!

sleep 4

node proxy-server.js
