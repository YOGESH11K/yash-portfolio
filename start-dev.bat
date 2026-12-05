@echo off
cd /d "%~dp0"
echo Starting Yogesh Kumar portfolio dev server...
start "" /B node node_modules\vite\bin\vite.js
timeout /t 4 /nobreak >nul
echo Open http://localhost:5175/ in your browser.
