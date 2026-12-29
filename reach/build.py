"""Junta tudo num único ficheiro que abre sem internet: reach-proposta.html"""
import base64, pathlib
SITE = 'https://reach-proposta.pages.dev/'  # endereço final, por exemplo 'https://exemplo.com/reach/': a imagem do link no WhatsApp precisa dele
d = pathlib.Path(__file__).parent
r = lambda n: (d / n).read_text(encoding='utf-8')
font = 'data:font/woff2;base64,' + base64.b64encode((d / 'fonts/hanken.woff2').read_bytes()).decode()
def swap(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)
h = r('index.html')
h = swap(h, '<link rel="preload" href="fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>\n', '')
h = swap(h, '<link rel="stylesheet" href="style.css">', '<style>' + swap(r('style.css'), 'fonts/hanken.woff2', font) + '</style>')
for js in ('icons.js', 'fx.js', 'dots.js', 'coins.js', 'app.js'):
    h = swap(h, f'<script src="{js}"></script>', '<script>' + r(js) + '</script>')
if SITE: h = swap(h, 'content="partilha.jpg"', f'content="{SITE.rstrip("/")}/partilha.jpg"><meta property="og:url" content="{SITE}"')
(d / 'reach-proposta.html').write_text(h, encoding='utf-8')
print(round(len(h.encode()) / 1024), 'KB')
