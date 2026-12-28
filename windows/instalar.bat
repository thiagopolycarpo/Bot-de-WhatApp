@echo off
rem Faz o bot iniciar escondido junto com o Windows.
where node >nul 2>&1 || (echo Instale o Node.js 18 ou mais novo primeiro. & pause & exit /b 1)
set "VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\bot-whatsapp.vbs"
> "%VBS%" echo CreateObject("WScript.Shell").Run """%~dp0rodar.bat""", 0, False
wscript "%VBS%"
echo Pronto. O bot esta rodando em segundo plano.
pause
