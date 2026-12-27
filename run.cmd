@echo off
cd /d "%~dp0"
set "PATH=%CD%\runtime;%PATH%"
node node_modules/next/dist/bin/next dev --webpack -H 127.0.0.1 -p 3100
