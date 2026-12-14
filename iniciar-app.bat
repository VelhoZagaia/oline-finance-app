@echo off
rem Abre o app no navegador: instala dependencias se necessario, sobe o servidor
rem local e abre http://localhost:3000. Basta dar duplo-clique.
rem Para encerrar o servidor, feche esta janela ou pressione Ctrl+C.
title financas - servidor local
cd /d "%~dp0"
setlocal

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js nao encontrado neste computador.
  echo  Instale em https://nodejs.org e rode este arquivo novamente.
  echo.
  pause
  exit /b 1
)

if not exist ".env.local" (
  echo.
  echo  Falta o arquivo .env.local com as credenciais do Turso.
  echo  Copie .env.example para .env.local e preencha TURSO_DATABASE_URL e TURSO_AUTH_TOKEN.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo  Primeira execucao: instalando dependencias...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo  Falha ao instalar dependencias. Verifique sua conexao e tente de novo.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo  Abrindo o app em http://localhost:3000
echo  (o navegador abre sozinho em alguns segundos)
echo  Para parar o servidor, feche esta janela ou pressione Ctrl+C.
echo.

rem abre o navegador depois de dar tempo do servidor subir
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 10; Start-Process 'http://localhost:3000'"

call npm run dev
pause
