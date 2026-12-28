#!/bin/sh
# Faz o bot rodar em segundo plano e iniciar junto com o Mac.
set -e
PASTA="$(cd "$(dirname "$0")/.." && pwd)"
NODE="$(command -v node)" || { echo "Instale o Node.js 18 ou mais novo primeiro."; exit 1; }
PLIST="$HOME/Library/LaunchAgents/com.botagua.whatsapp.plist"
mkdir -p "$HOME/Library/LaunchAgents"

# O macOS não deixa serviços lerem Documentos, Mesa ou Downloads
case "$PASTA" in
    "$HOME/Documents/"*|"$HOME/Desktop/"*|"$HOME/Downloads/"*)
        echo "Mova a pasta do bot para fora de Documentos/Mesa/Downloads (ex.: $HOME/bot-whatsapp) e rode de novo."
        exit 1 ;;
esac

cat > "$PLIST" <<FIM
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
    <key>Label</key><string>com.botagua.whatsapp</string>
    <key>ProgramArguments</key><array>
        <string>/usr/bin/caffeinate</string><string>-i</string>
        <string>$NODE</string><string>$PASTA/bot.js</string>
    </array>
    <key>WorkingDirectory</key><string>$PASTA</string>
    <key>RunAtLoad</key><true/>
    <key>KeepAlive</key><true/>
    <key>ThrottleInterval</key><integer>30</integer>
    <key>StandardOutPath</key><string>$PASTA/bot.log</string>
    <key>StandardErrorPath</key><string>$PASTA/bot.log</string>
</dict></plist>
FIM

launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Pronto. O bot está rodando em segundo plano. Registro: $PASTA/bot.log"
