@echo off
title SENTINEL-OS - Industrial Safety Intelligence
echo.
echo  Starting SENTINEL-OS local server...
echo.
start "" http://localhost:3000
node server.js
pause
