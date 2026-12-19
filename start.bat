@echo off
REM Installs the packages once, then starts BioSpread at http://localhost:5173
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js is needed: install the LTS version from nodejs.org & pause & exit /b 1)
if not exist node_modules (call npm install || (pause & exit /b 1))
call npm run dev
