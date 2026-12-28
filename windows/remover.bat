@echo off
rem Tira o bot da inicializacao do Windows.
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\bot-whatsapp.vbs" 2>nul
echo Removido. Reinicie o computador para parar o bot que ja esta rodando.
pause
