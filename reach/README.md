# REACH: proposta de redesign

`reach-proposta.html` é o ficheiro para apresentar: abre com dois cliques, sem internet.

| Ficheiro | O que é |
|---|---|
| `index.html`, `style.css` | Conteúdo e aspecto |
| `dots.js` | Os pontos animados (WebGL, sem bibliotecas) |
| `coins.js` | As 200 moedas da secção de prova |
| `fx.js`, `icons.js` | Botões animados e ícones |
| `app.js` | Painéis, simulador e formulário |
| `comparacao.html` | Comparação com o site actual, para a reunião (`comparacao.src.html` é a fonte) |
| `guiao-video.html` | Guião para gravar o vídeo do site (texto em `apresentacao/guiao.py`) |
| `apresentacao/` | Apresentação institucional em PowerPoint e PDF, com os tipos de letra a instalar |
| `partilha.jpg` | Imagem que aparece ao partilhar o link. O endereço final escreve-se em `SITE`, no `build.py` |
| `video/` | Vídeo de apresentação do site (`reach-video-v01.mp4`), capa e, em `fonte/`, o código que o gera |
| `build.py` | Volta a gerar `reach-proposta.html` depois de uma alteração (`python3 build.py`) |

## Antes de publicar no domínio do cliente

1. Em `app.js`, pôr `endpoint: '/send-email.php'` para o formulário usar o servidor actual. Falta testar com o servidor verdadeiro.
2. Em `index.html`, retirar a linha `noindex` e, no rodapé, "Proposta de redesign".
3. Voltar a colocar o Meta Pixel do cliente e as etiquetas de partilha (Open Graph).
4. Acrescentar Termos e Política de Privacidade (no site actual os links não abrem nada).

5. Manter no rodapé o crédito "UIcons by Flaticon": é condição da licença gratuita. Com uma subscrição Premium da Flaticon pode sair.

Tipo de letra: Hanken Grotesk, licença SIL OFL (`fonts/LICENSE-hanken.txt`). Ícones: UIcons by Flaticon.
