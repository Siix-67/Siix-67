# python src/voz.py voz.mp3 [palavras.json] [--guiao guiao.txt] [--acelera 1.0]   -> voz.f32 e site/tempos.js
# palavras.json: lista com cada palavra e o seu início em segundos ({"text"|"word","start"} ou [palavra, início]); src/transcreve.py cria-o.
# Com --guiao, o texto do guião manda e a transcrição só dá os tempos (corrige números e palavras mal ouvidas).
# Só com --guiao, sem palavras.json, os tempos são ESTIMADOS a partir das pausas da voz. Confirma-os no rascunho.
import json,argparse,difflib,re,unicodedata
import numpy as np
from comum import ff
a=argparse.ArgumentParser();a.add_argument('audio');a.add_argument('palavras',nargs='?');a.add_argument('--guiao');a.add_argument('--acelera',type=float,default=1);a=a.parse_args()
if not(a.palavras or a.guiao):raise SystemExit('Dá palavras.json, --guiao guiao.txt, ou os dois.')
norm=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
ff('-i',a.audio,'-af',f'atempo={a.acelera}','-f','f32le','-ar',48000,'-ac',1,'voz.f32')
G=[w for w in open(a.guiao,encoding='utf-8').read().split() if norm(w)] if a.guiao else None
if a.palavras:
    d=json.load(open(a.palavras,encoding='utf-8'));d=d.get('words',d) if isinstance(d,dict) else d
    o=[(w.get('text') or w.get('word'),w['start']) if isinstance(w,dict) else w[:2] for w in d]
    o=[[w.strip(),round(t/a.acelera,3)] for w,t in o if w and norm(w)]
    if G:
        T=[None]*len(G);igual=0
        for tag,i,j,k,l in difflib.SequenceMatcher(None,[norm(x) for x in G],[norm(x[0]) for x in o],autojunk=False).get_opcodes():
            if tag=='equal':
                igual+=j-i
                for n in range(j-i):T[i+n]=o[k+n][1]
            elif tag=='replace': # reparte o espaço das palavras ouvidas de outra forma
                for n in range(j-i):T[i+n]=o[k+n*(l-k)//(j-i)][1] if l-k>=j-i else o[k][1]+(((o[l][1] if l<len(o) else o[k][1]+.35*(j-i))-o[k][1])*n/(j-i))
        for i,t in enumerate(T): # palavras que a transcrição não ouviu
            if t is None:
                p=T[i-1] if i else 0;s=next(((x,n) for n,x in enumerate(T[i:],0) if x is not None),None);T[i]=round(p+(s[0]-p)/(s[1]+1),3) if s else p+.3
        o=[[w,round(t,3)] for w,t in zip(G,T)];print(f'{igual} de {len(G)} palavras do guião confirmadas na transcrição')
        if igual<.7*len(G):print('ATENÇÃO: poucas palavras coincidem. Confirma se o guião é o que foi dito, ou transcreve com um modelo maior (medium).')
else:
    x=np.fromfile('voz.f32',np.float32);h=480;e=np.sqrt(np.mean(x[:len(x)//h*h].reshape(-1,h)**2,1));fala=np.convolve(e>max(.004,np.percentile(e,95)*.08),np.ones(13),'same')>0
    # cada frase acaba numa pausa: escolhe as pausas que melhor batem certo com o tamanho das frases; dentro da frase, reparte pelo tamanho das palavras
    c=np.cumsum(fala).astype(float);tam=lambda w:4 if norm(w).isdigit() else 2.2+len(norm(w))
    P=[];i=0
    while i<len(fala): # pausas: (posição em tempo falado, início da fala seguinte, duração)
        j=i
        while j<len(fala) and not fala[j]:j+=1
        if j-i>=5 and i>0 and j<len(fala):P.append((c[i],j,(j-i)*.01))
        i=max(j,i+1)
    F=[[]]
    for w in G:
        F[-1].append(w)
        if re.search('[.!?…:,;]$',w):F.append([])
    F=[f for f in F if f]
    while len(F)>len(P)+1: # menos pausas do que frases: junta as mais curtas
        k=min(range(len(F)-1),key=lambda k:sum(map(tam,F[k]+F[k+1])));F[k:k+2]=[F[k]+F[k+1]]
    tot=sum(map(tam,G));esp=[sum(map(tam,f))/tot*c[-1] for f in F];pos=[0.]+[q[0] for q in P]+[c[-1]];ini=[int(np.argmax(fala))]+[q[1] for q in P];n=len(P)
    D=np.full((len(F)+1,n+2),np.inf);V=np.zeros(D.shape,int);D[0,0]=0
    for k in range(1,len(F)+1):
        for j in (range(k,n+1) if k<len(F) else [n+1]):
            ganho=0 if j>n else 40*min(P[j-1][2],.8)*(1 if re.search('[.!?…]$',F[k-1][-1]) else .5)
            for l in range(k-1,j):
                v=D[k-1,l]+(pos[j]-pos[l]-esp[k-1])**2/(esp[k-1]+8)-ganho
                if v<D[k,j]:D[k,j]=v;V[k,j]=l
    j=n+1;cortes=[]
    for k in range(len(F),0,-1):l=V[k,j];cortes.append((l,j));j=l
    o=[]
    for f,(l,j) in zip(F,cortes[::-1]):
        q=np.concatenate([[0],np.cumsum([tam(w) for w in f])]);q=q/q[-1]*(pos[j]-pos[l])
        for m,w in enumerate(f):o.append([w,round((ini[l] if m==0 else float(np.searchsorted(c,pos[l]+q[m]+1)))*h/48000,3)])
    print('ATENÇÃO: tempos estimados, sem transcrição')
if any(b[1]<c[1] for b,c in zip(o[1:],o)):print('ATENÇÃO: há tempos fora de ordem')
open('site/tempos.js','w',encoding='utf-8').write('window.TEMPOS='+json.dumps(o,ensure_ascii=False));print(len(o),'palavras, a última aos',o[-1][1],'s')
