@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
if not exist dist\index.html call npm run build
node mobile.js
if errorlevel 1 pause
