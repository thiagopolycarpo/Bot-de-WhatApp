const test = require('node:test');
const assert = require('node:assert');
const { responder } = require('./fluxo');

function conversar(...textos) {
    let estado, respostas;
    for (const texto of textos) ({ estado, respostas } = responder(estado, texto, 1000));
    return { estado, respostas, tudo: respostas.join('\n') };
}

test('primeira mensagem mostra o menu', () => {
    assert.match(conversar('quanto é?').tudo, /\[1\] Cristal 20L - R\$ 12,00/);
});

test('pedido em dinheiro com troco calcula o total', () => {
    const r = conversar('Oi', '1', 'Dois', '2024', 'Rua das Flores, 10', '1', 'Sim', '50');
    assert.match(r.tudo, /2x Cristal 20L/);
    assert.match(r.tudo, /troco para 50/);
    assert.match(r.tudo, /Total: R\$ 24,00/);
    assert.strictEqual(r.estado.passo, 'finalizado');
});

test('pix pede o comprovante ou chama um atendente', () => {
    assert.match(conversar('oi', '3', '1', '2025', 'Av Brasil 200', 'PIX').tudo, /comprovante para seu pedido|atendente vai enviar a chave Pix/);
});

test('resposta inválida repete a pergunta sem avançar', () => {
    assert.strictEqual(conversar('oi', '5').estado.passo, 'produto');
    assert.strictEqual(conversar('oi', '1', 'muitos').estado.passo, 'quantidade');
});

test('depois do pedido, "obrigado" não reabre o menu', () => {
    const feito = ['oi', '2', '1', '2024', 'Rua A, 1', '2'];
    assert.deepStrictEqual(conversar(...feito, 'obrigado').respostas, []);
    assert.match(conversar(...feito, 'Bom dia').tudo, /\[1\]/);
});

test('atendente silencia o bot até pedirem o menu', () => {
    assert.deepStrictEqual(conversar('oi', 'atendente', 'tem alguém?').respostas, []);
    assert.match(conversar('oi', 'atendente', 'menu').tudo, /\[1\]/);
});

test('pedido abandonado recomeça', () => {
    const { estado } = responder(undefined, 'oi', 0);
    assert.match(responder(estado, '1', 3 * 60 * 60 * 1000).respostas[0], /Seja bem vindo/);
});
