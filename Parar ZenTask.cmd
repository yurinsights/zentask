@echo off
setlocal
cd /d "%~dp0"
if exist sistema\compose.yaml cd sistema
docker compose stop
if errorlevel 1 (
  echo Verifique se o Docker Desktop esta aberto e tente novamente.
  pause
  exit /b 1
)
echo ZenTask encerrado. Seus dados continuam salvos no Docker.
pause
