@echo off
setlocal
title ZenTask
cd /d "%~dp0"
if exist sistema\compose.yaml cd sistema
if not exist compose.yaml (
  echo Extraia a pasta inteira do ZIP antes de abrir o ZenTask.
  goto erro
)
where docker >nul 2>&1
if errorlevel 1 (
  echo Instale o Docker Desktop para Windows e abra-o antes de continuar.
  echo https://www.docker.com/products/docker-desktop/
  goto erro
)
echo Verificando o Docker Desktop...
docker info >nul 2>&1
if errorlevel 1 (
  echo Abra o Docker Desktop, espere o mecanismo Linux iniciar e tente novamente.
  goto erro
)
echo Preparando o ZenTask. Na primeira vez, mantenha a internet conectada.
echo O download e a instalacao podem levar varios minutos.
set "BUILD=--build"
if exist "%~dp0instalado-v2.local" (
  docker image inspect zentask-pc:local >nul 2>&1
  if not errorlevel 1 set "BUILD=--no-build"
)
docker compose up -d %BUILD% --wait > "%~dp0instalacao.log" 2>&1
if errorlevel 1 (
  echo Nao foi possivel iniciar. Verifique a internet e se a porta 31370 esta livre.
  echo Consulte o arquivo instalacao.log nesta pasta.
  goto erro
)
echo ZenTask>"%~dp0instalado-v2.local"
echo.
echo ZenTask pronto em http://127.0.0.1:31370
echo No primeiro acesso, crie sua conta no navegador. Pode fechar esta janela.
start "" "http://127.0.0.1:31370/authentication"
pause
exit /b 0
:erro
pause
exit /b 1
