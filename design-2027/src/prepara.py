# python src/prepara.py  -> confere se está tudo pronto neste computador e diz o que falta
import importlib.util as u,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
falta=[n for n,m in(('numpy','numpy'),('pillow','PIL'),('playwright','playwright')) if not u.find_spec(m)]
if falta:sys.exit('Falta instalar. Corre: python -m pip install '+' '.join(falta))
import comum;print('ffmpeg:',comum.ffmpeg())
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=comum.navegador(p);print('navegador:',b.version);b.close()
print('núcleos:',os.cpu_count());print('Tudo pronto.')
