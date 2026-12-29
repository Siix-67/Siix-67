# corta pausas, acelera um pouco e engrossa a voz; guarda o novo tempo de cada palavra
import json,re,sys,subprocess,numpy as np,soundfile as sf
T=sys.argv[1]; GID={'A':'BWFn5LUSqNmWhWuBNefB','B':'O0lsZ5DCKHJkolsJlMXM'}[T]
words=None
def acha(o):
    global words
    if isinstance(o,dict):
        if o.get('generation_id')==GID and 'words' in o: words=o['words']
        for v in o.values(): acha(v)
    elif isinstance(o,list): [acha(v) for v in o]
    elif isinstance(o,str) and GID in o and o.lstrip()[:1]=='{':
        try: acha(json.loads(o))
        except ValueError: pass
for l in open('/root/.claude/projects/-home-user-Siix-67/d705997f-723f-5478-8526-098a0c1d5195.jsonl'):
    if GID in l: acha(json.loads(l))
W=[w for w in words if not re.fullmatch(r'\[\w+\]?|\w+\]',w['text'])]
GID={'A':'SoGtyPgYWYzjoXywYQT2','B':'7HXDvP1R7hU3xyKhPhOi'}[T]; words=None
for l in open('/root/.claude/projects/-home-user-Siix-67/d705997f-723f-5478-8526-098a0c1d5195.jsonl'):
    if GID in l: acha(json.loads(l))
assert len(words)==len(W),(len(words),len(W)); W=[dict(w,start=v['start'],end=v['end']) for w,v in zip(W,words)]
y,sr=sf.read(f'voz{T}.wav')
h=int(sr*.005); e=np.array([np.sqrt((y[i:i+h*4]**2).mean()) for i in range(0,len(y)-h*4,h)]); db=20*np.log10(e+1e-7)
lim=np.percentile(db,95)-34; q=db<lim
runs=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        runs.append((i*.005,j*.005)); i=j
    else: i+=1
SEC=('Descemos,','E aqui','Agora,','Antes de','Os benef','No site','Lado a','Este site')
starts=[]
for k in range(len(W)):
    s=' '.join(w['text'] for w in W[k:k+2])
    if any(s.startswith(x) for x in SEC): starts.append(k)
cuts=[]
for a,b in runs:
    d=b-a
    if d<.13: continue
    if a<=.02: cuts.append((0,b-.03)); continue
    if b>=len(y)/sr-.05: cuts.append((a+.12,len(y)/sr)); continue
    prev=max((w for w in W if w['start']<a),key=lambda w:w['start']); k=W.index(prev)
    keep=.36 if k+1 in starts else .19 if prev['text'][-1] in '.!?' else .13 if prev['text'][-1] in ',:' else .10
    if d>keep: m=a+keep*.45; cuts.append((m,m+d-keep))
out=[];p=0;f=int(.006*sr)
for a,b in cuts:
    s=y[int(p*sr):int(a*sr)].copy()
    if len(s)>2*f: s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    out.append(s); p=b
out.append(y[int(p*sr):]); z=np.concatenate(out); sf.write('corte.wav',z,sr)
TEMPO=1.08
def novo(t): return (t-sum(min(max(t-a,0),b-a) for a,b in cuts))/TEMPO
# início verdadeiro da palavra: a transcrição mete a pausa dentro da palavra anterior
R=[dict(t=w['text'],a=round(novo(w['start']),3),b=round(novo(w['end']),3)) for w in W]
json.dump(R,open('palavras.json','w'),ensure_ascii=False)
subprocess.run(['ffmpeg','-v','error','-y','-i','corte.wav','-af',f'rubberband=tempo={TEMPO}:pitch={2**(-.8/12):.5f}:formant=shifted:pitchq=quality,highpass=f=70,equalizer=f=130:t=q:w=1:g=2.2,equalizer=f=350:t=q:w=1.2:g=-1.5,equalizer=f=3600:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.6:attack=8:release=110:makeup=2,deesser=i=0.25','voz.wav'],check=True)
print(T,'de',round(len(y)/sr,1),'para',round(len(z)/sr/TEMPO,1),'s;',round(len(W)/(len(z)/sr/TEMPO)*60),'palavras/min; cortes',len(cuts))
for k in [0]+starts+[len(W)-1]: print(R[k]['a'],R[k]['t'],end=' | ')
print()
