// Conversa do atendimento. Para mudar preços, textos ou a chave Pix, edite aqui.
// Este arquivo não fala com o WhatsApp: recebe o texto do cliente e devolve as respostas.

const fs = require('fs');
const path = require('path');

const PRODUTOS = {
    1: { nome: 'Cristal 20L', preco: 12 },
    2: { nome: 'Cristal 10L', preco: 11 },
    3: { nome: 'Viva Leve 20L', preco: 18 },
    4: { nome: 'Viva Leve 10L', preco: 15 },
};
const EM_BREVE = { 5: 'Serra Negra 20L', 6: 'Serra Negra 10L' };

// Os dados do Pix ficam em pix.txt, que não vai para o GitHub
const ARQUIVO_PIX = path.join(__dirname, 'pix.txt');
const PIX = fs.existsSync(ARQUIVO_PIX) ? fs.readFileSync(ARQUIVO_PIX, 'utf8').trim() : '';
const PRAZO = 'Tempo para entrega é de 30 a 40 minutos, podendo ser entregue antes.\n\nObrigada pela preferência!!';

const HORA = 60 * 60 * 1000;
const EXPIRA_PEDIDO = 2 * HORA; // pedido abandonado recomeça do zero
const SILENCIO_APOS_PEDIDO = 1 * HORA; // não reenvia o menu para "obrigado", comprovante etc.
const SILENCIO_ATENDENTE = 4 * HORA; // tempo que o bot fica quieto quando pedem atendente

const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 };
const SAUDACOES = /^(menu|oi+|ola|bom dia|boa tarde|boa noite)\b/;

// minúsculas, sem acento e sem pontuação nas pontas
const limpar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/^[\s\[\(]+|[\s\]\)!?.,]+$/g, '');

const dinheiro = valor => 'R$ ' + valor.toFixed(2).replace('.', ',');

const menu = () => 'Olá! Seja bem vindo!\n\nVamos iniciar o atendimento digital.\nDigite apenas o número da opção:\n\n'
    + Object.entries(PRODUTOS).map(([n, p]) => `[${n}] ${p.nome} - ${dinheiro(p.preco)}`).join('\n')
    + '\n' + Object.entries(EM_BREVE).map(([n, nome]) => `[${n}] ${nome} (em breve)`).join('\n')
    + '\n\nA qualquer momento: *cancelar* para recomeçar ou *atendente* para falar com uma pessoa.';

function resumo(p) {
    const produto = PRODUTOS[p.produto];
    let pagamento = p.pagamento;
    if (p.troco) pagamento += ` (troco para ${p.troco})`;
    return '*Resumo do pedido*\n'
        + `${p.quantidade}x ${produto.nome}\n`
        + `Ano do galão: ${p.ano}\n`
        + `Endereço: ${p.endereco}\n`
        + `Pagamento: ${pagamento}\n`
        + `Total: ${dinheiro(produto.preco * p.quantidade)}`;
}

// estado: o que o bot lembra do cliente (undefined na primeira mensagem)
// retorna { estado, respostas }
function responder(estado, texto, agora = Date.now()) {
    const bruto = (texto || '').trim();
    const t = limpar(bruto);

    if (estado && agora > estado.expira) estado = undefined;

    const passo = (nome, dados, ...respostas) =>
        ({ estado: { passo: nome, pedido: dados, expira: agora + EXPIRA_PEDIDO }, respostas });
    const quieto = (nome, duracao, ...respostas) =>
        ({ estado: { passo: nome, expira: agora + duracao }, respostas });
    const repetir = aviso => ({ estado, respostas: [aviso] });
    const finalizar = pedido => {
        const final = pedido.pagamento === 'Pix'
            ? [PIX ? `${PIX}\nPor favor, enviar o comprovante para seu pedido ser liberado!`
                : 'Um atendente vai enviar a chave Pix em instantes.',
                PRAZO.replace('antes.', 'antes. O prazo conta a partir do envio do comprovante.')]
            : [PRAZO];
        return quieto('finalizado', SILENCIO_APOS_PEDIDO, resumo(pedido), ...final);
    };

    if (estado?.passo === 'atendente') {
        return t === 'menu' ? passo('produto', {}, menu()) : { estado, respostas: [] };
    }
    if (t === 'atendente') {
        return quieto('atendente', SILENCIO_ATENDENTE, 'Certo! Um atendente vai falar com você em instantes.');
    }
    if (t === 'cancelar') return passo('produto', {}, menu());
    if (estado?.passo === 'finalizado') {
        return SAUDACOES.test(t) ? passo('produto', {}, menu()) : { estado, respostas: [] };
    }
    if (!estado) return passo('produto', {}, menu());

    const pedido = estado.pedido;
    switch (estado.passo) {
        case 'produto': {
            if (PRODUTOS[t]) {
                const p = PRODUTOS[t];
                return passo('quantidade', { produto: t },
                    `Perfeito, você selecionou ${p.nome} - ${dinheiro(p.preco)}\n\nQuantos galões?`);
            }
            if (EM_BREVE[t]) return repetir(`${EM_BREVE[t]} estará disponível em breve. Escolha uma opção de 1 a 4.`);
            return SAUDACOES.test(t) ? passo('produto', {}, menu()) : repetir('Digite apenas o número da opção, de 1 a 4.');
        }
        case 'quantidade': {
            const achado = t.match(/^(\d{1,2}|[a-z]+)( galao| galoes)?$/);
            const quantidade = achado && (NUMEROS[achado[1]] || Number(achado[1]));
            if (!quantidade) return repetir('Não entendi. Quantos galões? (por exemplo: 1, 2, 3)');
            return passo('ano', { ...pedido, quantidade }, 'Qual o ano do galão? (por exemplo: 2024)');
        }
        case 'ano': {
            if (!/20\d\d/.test(t)) return repetir('Digite o ano do galão com 4 números (por exemplo: 2024).');
            return passo('endereco', { ...pedido, ano: bruto }, 'Qual o endereço de entrega? (rua, número e bairro)');
        }
        case 'endereco': {
            if (bruto.length < 5) return repetir('Pode mandar o endereço completo? (rua, número e bairro)');
            return passo('pagamento', { ...pedido, endereco: bruto },
                'Qual a forma de pagamento?\n\n[1] Dinheiro\n[2] Cartão\n[3] Pix');
        }
        case 'pagamento': {
            if (t === '1' || t === 'dinheiro' || t === 'em especie') {
                return passo('troco', { ...pedido, pagamento: 'Dinheiro' }, 'Vai precisar de troco? Sim ou não?');
            }
            if (t === '2' || t === 'cartao') return finalizar({ ...pedido, pagamento: 'Cartão' });
            if (t === '3' || t === 'pix') return finalizar({ ...pedido, pagamento: 'Pix' });
            return repetir('Escolha 1 (Dinheiro), 2 (Cartão) ou 3 (Pix).');
        }
        case 'troco': {
            if (t === 'sim' || t === 's') return passo('valorTroco', pedido, 'Troco para quanto?');
            if (t === 'nao' || t === 'n') return finalizar(pedido);
            return repetir('Vai precisar de troco? Responda sim ou não.');
        }
        case 'valorTroco': {
            if (!/\d/.test(t)) return repetir('Digite o valor em números (por exemplo: 50).');
            return finalizar({ ...pedido, troco: bruto });
        }
        default:
            return passo('produto', {}, menu());
    }
}

module.exports = { responder };
