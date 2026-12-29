# REACH: proposta de redesign

`reach-proposta.html` é o ficheiro para apresentar: abre com dois cliques, sem internet.

| Ficheiro | O que é |
|---|---|
| `index.html`, `style.css` | Conteúdo e aspecto |
| `dots.js` | Os pontos animados (WebGL, sem bibliotecas) |
| `app.js` | Painéis, simulador e formulário |
| `build.py` | Volta a gerar `reach-proposta.html` depois de uma alteração (`python3 build.py`) |

## Antes de publicar no domínio do cliente

1. Em `app.js`, pôr `endpoint: '/send-email.php'` para o formulário usar o servidor actual. Falta testar com o servidor verdadeiro.
2. Em `index.html`, retirar a linha `noindex` e, no rodapé, "Proposta de redesign".
3. Voltar a colocar o Meta Pixel do cliente, as etiquetas de partilha (Open Graph) e o favicon.
4. Acrescentar Termos e Política de Privacidade (no site actual os links não abrem nada).

Tipo de letra: Archivo, licença SIL OFL (`fonts/LICENSE-archivo.txt`).
