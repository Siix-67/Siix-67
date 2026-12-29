# Como o vídeo é gerado

O site verdadeiro (`reach/index.html`) corre dentro de `film.html`, com um relógio controlado (`clock.js`).
`film.js` tem as cenas: câmara 3D, montagem das peças, cursor, cliques, formulário e legendas, presas aos tempos das palavras (`palavras.json`).

1. Numa pasta de trabalho, junta estes ficheiros e uma cópia do site chamada `site/`. Nessa cópia, `dots.js` lê `window.__intro` e `coins.js` expõe `window.__coins()`.
2. Serve a pasta: `python3 -m http.server 8099`.
3. `pre.js` e `pre2.js` tiram as imagens de `img/` (faltam aqui as páginas da apresentação e as capturas do site atual, que estão em `comparacao.html`).
4. `voz.py` corta as pausas e acelera a voz. Lê os tempos da transcrição da ElevenLabs; o resultado está em `palavras.json`.
5. `node filma.js filma <n> out/<nn>.mp4` filma cada cena; `som.py` faz a mistura; `junta.sh` monta o vídeo.

Voz: clone "Afonso Fernandes" na ElevenLabs (o áudio isolado não está aqui, porque este repositório é público). Música e efeitos: gerados na ElevenLabs.
