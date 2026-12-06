@echo off
cd /d "%~dp0"
if not exist node_modules (
  npm ci
)
npm run dev
