# Bot de WhatsApp para venda de água

Atendimento automático para uma loja de água: o cliente manda uma mensagem, escolhe o produto, informa o endereço e a forma de pagamento, e recebe o resumo do pedido.

Usa a biblioteca [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js), que não é oficial do WhatsApp. Há risco de o número ser bloqueado.

## Como é a conversa

1. O cliente manda qualquer mensagem e recebe o menu.
2. Escolhe o produto (1 a 4).
3. Informa a quantidade, o ano do galão e o endereço.
4. Escolhe Dinheiro, Cartão ou Pix (no dinheiro, o bot pergunta sobre o troco).
5. Recebe o resumo com o total e o prazo de entrega.

| O cliente escreve | O que acontece |
|---|---|
| `cancelar` | O pedido recomeça |
| `atendente` | O bot fica quieto por 4 horas nessa conversa |
| `menu` | Mostra o menu, inclusive depois de `atendente` |

Pedido parado por 2 horas recomeça do zero. Depois de um pedido, o bot passa 1 hora sem reabrir o menu, a não ser que o cliente cumprimente ou peça `menu`.

O bot responde só conversas individuais, nunca grupos.

## O que você precisa

- [Node.js](https://nodejs.org) 18 ou mais novo
- Google Chrome
- O celular com o WhatsApp da loja
- Um computador ligado e com internet enquanto a loja atende

## Instalação

**1. Baixe o projeto**

```
git clone https://github.com/thiagopolycarpo/Bot-de-WhatApp.git
cd Bot-de-WhatApp
```

**2. Instale as dependências**

```
npm install
```

**3. Configure o Pix**

Copie `pix.exemplo.txt` para um arquivo chamado `pix.txt` e preencha com a chave e o nome do titular. Esse arquivo não vai para o GitHub. Sem ele, o bot avisa que um atendente vai enviar a chave.

**4. Conecte o WhatsApp**

```
npm start
```

No celular: **Aparelhos conectados > Conectar aparelho** e leia o QR Code. Quando aparecer `Tudo certo! WhatsApp conectado.`, teste mandando mensagem de outro número. Depois aperte `Ctrl+C`. O login fica salvo.

## Deixar rodando sozinho

Não precisa de VS Code nem de janela aberta. O bot inicia quando você entra no computador e reabre se cair. Desative a suspensão automática nas configurações de energia.

### Windows

- Ligar: dois cliques em `windows\instalar.bat`
- Desligar: dois cliques em `windows\remover.bat` e reinicie o computador

### Mac

A pasta precisa estar fora de Documentos, Mesa e Downloads.

- Ligar: `sh mac/instalar.sh`
- Desligar: `sh mac/remover.sh`

Deixe só uma cópia do bot rodando por vez.

## Mudar preços e textos

Tudo está em [fluxo.js](fluxo.js). Os produtos ficam no começo do arquivo:

```js
1: { nome: 'Cristal 20L', preco: 12 },
```

Depois de mudar, rode `npm test` e reinicie o computador.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| O bot parou de responder | Abra o `bot.log` e veja as últimas linhas |
| Pede o QR Code de novo | Desligue o segundo plano, rode `npm start` e leia o código |
| Erro dizendo que o navegador já está em uso | Há outra cópia do bot rodando. Desligue uma delas |
| Parou depois de uma atualização do WhatsApp | Rode `npm install whatsapp-web.js@latest` e reinicie |

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `bot.js` | Conecta ao WhatsApp |
| `fluxo.js` | Conversa, preços e textos |
| `fluxo.test.js` | Testes da conversa |
| `windows/`, `mac/` | Ligar e desligar o segundo plano |
| `testeUM.js`, `teste.js`, `qualquermsg.js` | Versões antigas. Não use junto com o `bot.js` |

Os pedidos em andamento ficam só na memória: se o bot reiniciar, o cliente recomeça pelo menu.

## Créditos

Base do código: Jardel.
