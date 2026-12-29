"""Junta tudo num único ficheiro que abre sem internet: reach-proposta.html"""
import base64, pathlib
d = pathlib.Path(__file__).parent
r = lambda n: (d / n).read_text(encoding='utf-8')
font = 'data:font/woff2;base64,' + base64.b64encode((d / 'fonts/archivo.woff2').read_bytes()).decode()
def swap(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)
h = r('index.html')
h = swap(h, '<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>\n', '')
h = swap(h, '<link rel="stylesheet" href="style.css">', '<style>' + swap(r('style.css'), 'fonts/archivo.woff2', font) + '</style>')
for js in ('dots.js', 'app.js'):
    h = swap(h, f'<script src="{js}"></script>', '<script>' + r(js) + '</script>')
(d / 'reach-proposta.html').write_text(h, encoding='utf-8')
print(round(len(h.encode()) / 1024), 'KB')
