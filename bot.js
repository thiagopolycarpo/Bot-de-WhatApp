// Liga o WhatsApp à conversa definida em fluxo.js
const fs = require('fs');
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const { responder } = require('./fluxo');

// Usa o Google Chrome já instalado, se houver
const chrome = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
].find(caminho => fs.existsSync(caminho));

const client = new Client({
    authStrategy: new LocalAuth({ dataPath: __dirname + '/.wwebjs_auth' }), // não pede QR Code toda vez
    puppeteer: { executablePath: chrome },
});

const log = (...partes) => console.log(new Date().toLocaleString('pt-BR'), ...partes);
const delay = ms => new Promise(res => setTimeout(res, ms));

// Se algo cair, encerra com erro para o serviço em segundo plano reiniciar o bot
const reiniciar = motivo => {
    log('Reiniciando:', motivo);
    process.exit(1);
};

client.on('qr', qr => {
    log('Leia o QR Code: WhatsApp > Aparelhos conectados > Conectar aparelho');
    qrcode.generate(qr, { small: true });
});
client.on('ready', () => log('Tudo certo! WhatsApp conectado.'));
client.on('auth_failure', reiniciar);
client.on('disconnected', reiniciar);

const inicio = Date.now() / 1000;
const clientes = new Map(); // em que passo cada cliente está
const filas = new Map(); // atende uma mensagem por vez de cada cliente

async function atender(msg) {
    const { estado, respostas } = responder(clientes.get(msg.from), msg.body);
    const chat = respostas.length ? await msg.getChat() : null;
    for (const resposta of respostas) {
        await chat.sendStateTyping(); // Simulando Digitação
        await delay(2000);
        await client.sendMessage(msg.from, resposta);
    }
    clientes.set(msg.from, estado);
}

client.on('message', msg => {
    // só conversas individuais: ignora grupos, status e canais
    if (!msg.from.endsWith('@c.us') && !msg.from.endsWith('@lid')) return;
    if (msg.from === 'status@broadcast' || msg.timestamp < inicio - 60) return;

    const fila = (filas.get(msg.from) || Promise.resolve())
        .then(() => atender(msg))
        .catch(erro => log('Erro ao responder:', erro.message));
    filas.set(msg.from, fila);
});

client.initialize().catch(erro => reiniciar(erro.message));
