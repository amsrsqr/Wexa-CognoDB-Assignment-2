@echo off
setlocal
if not exist .env (
  echo ERROR: .env not found. Copy .env.example to .env and add your CognoDB credentials.
  exit /b 1
)
call npm install
call npm run install:all
call npm run seed
call npm run dev
