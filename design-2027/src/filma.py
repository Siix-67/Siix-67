# python src/filma.py folha [t1 t2 ...] | rascunho [segundos] | video      (correr dentro da pasta do vídeo)
import sys,os,io,json,glob,hashlib,pathlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
from comum import ff,navegador
FPS=30;SUB=4
def abre(p,esc=1):
    g=navegador(p).new_page(viewport={'width':1080,'height':1920},device_scale_factor=esc);erros=[]
    g.on('pageerror',lambda e:erros.append(str(e)));g.on('console',lambda m:'GL Driver' in m.text or print(m.text))
    g.goto(pathlib.Path('site/index.html').resolve().as_uri())
    try:g.evaluate('window.pronto')
    except Exception as e:erros.append(str(e))
    if erros or not g.evaluate('!!window.resumo'):raise SystemExit('ERRO no filme: '+(' | '.join(erros) or 'motor não arrancou'))
    return g
def parte(a):
    n,k,N,sub,esc=a
    with sync_playwright() as p:
        g=abre(p,esc)
        for i in range(k,N,n):
            f=f'tmp/{i:05d}.jpg'
            if os.path.exists(f):continue
            q=[]
            for s in range(sub):g.evaluate(f'seek({i/FPS+s/sub/2/FPS+1e-4})');q.append(g.screenshot(type='jpeg',quality=95))
            if len(set(q))>1: # arrasto de movimento: média de vários instantes
                m=sum(np.asarray(Image.open(io.BytesIO(x))).astype(np.uint16) for x in q);b=io.BytesIO();Image.fromarray(((m+sub//2)//sub).astype(np.uint8)).save(b,'jpeg',quality=95);q=[b.getvalue()]
            with open(f+'.x','wb') as h:h.write(q[0])
            os.replace(f+'.x',f)
if __name__=='__main__':
    modo=sys.argv[1] if len(sys.argv)>1 else ''
    if modo not in('folha','rascunho','video'):raise SystemExit('Usa: folha | rascunho [segundos] | video')
    os.makedirs('tmp',exist_ok=True)
    with sync_playwright() as p:
        g=abre(p);r=g.evaluate('resumo()');json.dump(r,open('resumo.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
        for c in r['cenas']:print(f"{c['t']:6.2f}-{c['ate']:6.2f} {c['mundo']:7}{c['troca']:7}{c['texto']}")
        print('duração',round(r['dur'],2),'| palavras sem tempo:',r['fora'])
        if modo=='folha':
            ts=[float(x) for x in sys.argv[2:]] or [x for c in r['cenas'] for x in(c['t']+.08,(c['t']+c['ate'])/2,c['ate']-.06)]
            n=min(9,len(ts));W,H=216,384;f=Image.new('RGB',(n*(W+4),-(-len(ts)//n)*(H+4)),'#555');d=ImageDraw.Draw(f)
            for i,t in enumerate(ts):
                g.evaluate(f'seek({t})');x,y=i%n*(W+4),i//n*(H+4);f.paste(Image.open(io.BytesIO(g.screenshot(type='jpeg'))).resize((W,H)),(x,y));d.text((x+5,y+4),f'{t:.2f}',fill='#0c0')
            f.save('folha.jpg',quality=90);print('folha.jpg')
    if modo in('video','rascunho'): # rascunho: metade do tamanho e sem arrasto
        sub,esc=(1,.5) if modo=='rascunho' else (SUB,1)
        # se o comando for interrompido, corre-o outra vez: continua onde ficou, desde que nada em site/ tenha mudado
        ch=hashlib.md5((modo+''.join(hashlib.md5(open(x,'rb').read()).hexdigest() for x in sorted(glob.glob('site/**/*',recursive=True)) if os.path.isfile(x))).encode()).hexdigest()
        if not os.path.exists('tmp/chave') or open('tmp/chave').read()!=ch:
            for x in glob.glob('tmp/*.jpg*'):os.remove(x)
            open('tmp/chave','w').write(ch)
        N=round(min(r['dur'],float(sys.argv[2]) if len(sys.argv)>2 else 1e9)*FPS);k=min(4,os.cpu_count() or 2)
        with ProcessPoolExecutor(k) as ex:list(ex.map(parte,[(k,i,N,sub,esc) for i in range(k)]))
        som=['-i','mix.wav','-c:a','aac','-b:a','256k'] if os.path.exists('mix.wav') else []
        ff('-framerate',FPS,'-i','tmp/%05d.jpg',*som,'-c:v','libx264','-crf',16,'-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','-t',N/FPS,modo+'.mp4');print(modo+'.mp4',N,'imagens',"com som" if som else "SEM SOM (corre src/som.py antes)")
