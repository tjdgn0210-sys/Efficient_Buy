@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
if not exist dist\index.html call npm run build
start "" "http://127.0.0.1:5173/"
node server.js
if errorlevel 1 pause
