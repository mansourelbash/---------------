@echo off
cd /d "%~dp0"
set "PATH=%CD%\runtime;%PATH%"
node runtime/package/bin/npm-cli.js ci --no-fund --no-audit
