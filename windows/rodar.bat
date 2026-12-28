@echo off
rem Mantem o bot ligado: se cair, abre de novo em 30 segundos.
cd /d "%~dp0.."
:loop
node bot.js >> bot.log 2>&1
timeout /t 30 /nobreak >nul 2>&1 || ping -n 31 127.0.0.1 >nul
goto loop
