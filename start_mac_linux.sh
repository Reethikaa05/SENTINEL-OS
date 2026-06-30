#!/bin/bash
# SENTINEL-OS - Industrial Safety Intelligence — local launcher
echo ""
echo " Starting SENTINEL-OS local server..."
echo ""

# Try to auto-open the browser after a short delay (cross-platform)
( sleep 1.2 && \
  { command -v open >/dev/null 2>&1 && open http://localhost:3000; } || \
  { command -v xdg-open >/dev/null 2>&1 && xdg-open http://localhost:3000; } \
) &

node server.js
