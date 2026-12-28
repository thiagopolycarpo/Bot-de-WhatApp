#!/bin/sh
# Para o bot e tira da inicialização.
PLIST="$HOME/Library/LaunchAgents/com.botagua.whatsapp.plist"
launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null
rm -f "$PLIST"
echo "Bot desligado."
