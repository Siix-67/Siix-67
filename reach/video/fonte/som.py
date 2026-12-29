# mistura: voz à frente, música que baixa quando há voz, efeitos nos gestos
import json,re,numpy as np,soundfile as sf,subprocess,pyloudnorm as pl
from scipy.signal import butter,sosfiltfilt,resample_poly
SR=48000;LEAD=.4;W=json.load(open('palavras.json'));I=json.load(open('cenas.json'));DUR=I['dur'];N=round(DUR*SR)
cl=lambda s:re.sub('[.,:!?]','',s.lower());w=lambda s,n=0:[x['a'] for x in W if cl(x['t'])==s][n]+LEAD
sc={s['id']:s for s in I['sc']}
subprocess.run('ffmpeg -v error -y -i voz.wav -ar 48000 -ac 1 v48.wav; ffmpeg -v error -y -i musica.mp3 -ar 48000 -ac 2 m48.wav',shell=True,check=True)
v,_=sf.read('v48.wav');v=v*10**((-15.5-pl.Meter(SR).integrated_loudness(v))/20)
V=np.zeros(N);o=int(LEAD*SR);V[o:o+len(v)]=v[:N-o]
m,_=sf.read('m48.wav');B=60/116;OFF=.02+168*B-(w('proposta')+.2);c1=int((.02+188*B)*SR);c2=c1+int(round(12*B*SR));x=int(.02*SR);r=np.linspace(0,1,x)[:,None]
m=np.concatenate([m[int(OFF*SR):c1-x],m[c1-x:c1]*np.sqrt(1-r)+m[c2-x:c2]*np.sqrt(r),m[c2:]]);M=np.zeros((N,2));k=min(N,len(m));M[:k]=m[:k]
f=sosfiltfilt(butter(2,[900,4200],'band',fs=SR,output='sos'),M,axis=0);M=M-.38*f
h=480;e=np.sqrt(np.add.reduceat(V**2,np.arange(0,N,h))/h)>.012;g=np.zeros(len(e));y=0
for i,b in enumerate(np.concatenate([e[6:],np.zeros(6,bool)])): y+=((1. if b else 0.)-y)*(.16 if b else .018);g[i]=y
G=np.interp(np.arange(N),np.arange(len(g))*h,g);lm=pl.Meter(SR).integrated_loudness(M)
M*=(10**((-20.5-lm-9.5*G)/20))[:,None];M[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None];M[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
FXS=np.zeros((N,2));cues=[]
def fx(n,t,db,at=0,ini=0,dur=None,pitch=1.,pan=0):
    a,_=sf.read(f'sfx/{n}.wav');a=a[int(ini*SR):int((ini+dur)*SR) if dur else None];p=np.abs(a).max();a=a/p*10**(db/20)
    if pitch!=1:a=resample_poly(a,100,round(100*pitch))
    q=min(len(a)//4,int(.02*SR));a[-q:]*=np.linspace(1,0,q)[:,None];a[:96]*=np.linspace(0,1,96)[:,None];a=a*[1-max(0,pan),1+min(0,pan)]
    i=int((t-at)*SR);j=max(0,-i);i=max(0,i);a=a[j:j+N-i];FXS[i:i+len(a)]+=a;cues.append((round(t,2),n))
P=.18-0
fx('whoosh1',1.1,-24,.5);fx('whoosh2',w('juntos')+.95,-25,.42)
for i in range(5):fx('pop',w('pessoa')-.35+i*.23+.06,-22,.06,pitch=1+.05*i,pan=[-.4,.4,-.4,.4,0][i])
fx('hit',w('juntos')+1.7,-19,.16)
for s in I['sc']:
    if s['wipe']:fx('whoosh1' if s['id'] in('abertura','contas','deck') else 'whoosh2',s['b']-.08,-23,.5 if s['id'] in('abertura','contas','deck') else .42)
fx('coins',w('são',1)-.1,-23,.61)
fx('pop',w('vale')-.02,-22,.06)
lg=w('logótipo')+.35;c9=lg+7*.21+.25
clicks=[w('reais')+.18,w('campanha')+.1,w('experiência')+.15,w('escreve')-.3,w('escolhe')-.03,w('pede')+.12,w('abrem')+.2,w('cada',2)+.15,w('página')+.3,w('saber')-.1,w('uma',3)-.02,w('vez',1)+.12,c9+1.36]
for t in clicks:fx('click',t,-19,.18,.16)
for i in range(8):fx('pop',lg+i*.21,-25,.06,pitch=1+.06*i)
fx('keys',w('escreve')-.1,-22,0,.17,1.35);fx('keys',c9+.05,-23,0,1.2,1.15)
# movimentos grandes de câmara
for k,(t,d) in enumerate([(w('promessa')+.35,-25),(w('em',1)+.3,-27),(w('descemos')+.4,-24),(w('depois')+.6,-26),(w('segue')+.4,-27),(w('fim')+.3,-26),(w('são',1),-26),(w('cliente',1)+.35,-24),(w('visitante'),-26),(w('vê')+.45,-25),(w('aqui',1)+.2,-26),(w('gostou')+.1,-27),(w('pede')+.95,-25),(w('logótipo')+.2,-26),(w('objetivo')+.2,-25),(w('este',1)+.25,-25),(w('em',3)+.4,-26)]):
    fx('whoosh1' if k%2 else 'whoosh2',t,d,.5 if k%2 else .42,pitch=[.8,.9,1,.86,.94][k%5])
# peças a montar-se
for a,n,st in[(sc['nome']['a']+.35,4,.1),(w('cliente',1)+.05,3,.11),(w('aqui',1)-.05,4,.09),(sc['beneficios']['a']+.2,5,.07),(sc['pedido']['a']+.15,5,.05)]:
    for i in range(n):fx('card',a+i*st,-27,.32,.1,pitch=1+.06*i)
for n in('Facebook','Instagram','Google','YouTube'):fx('card',sc[n]['a']+.02,-20,.32,.1,pitch={'Facebook':1,'Instagram':1.06,'Google':.95,'YouTube':1.1}[n])
fx('dial',w('escolhe')+.1,-26,.41,.38)
for i,t in enumerate([w('objetivo'),w('orçamento',1),w('prazo')]):fx('card',t-.02,-20,.32,.1,pitch=1+.05*i)
for i,t in enumerate([w('mesma',0),w('mesma',1),w('outra')]):fx('whoosh1' if i%2 else 'whoosh2',t+.25,-24,.5 if i%2 else .42,pitch=1.1)
fx('hit',w('proposta')+.2,-15,.16);fx('card',w('mais',2)-.05,-20,.32,.1);fx('whoosh2',w('apresentação')+.05,-22,.42);fx('hit',w('vamos')-.05,-17,.16,pitch=.94)
FXS*=1.55;X=V[:,None]*[1,1]+M+FXS
sf.write('mix.wav',X.astype('f4'),SR,subtype='FLOAT')
def meas(p):
    import json as J;s=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','loudnorm=I=-14:TP=-1.6:LRA=9:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;return J.loads(s[s.rindex('{'):])
a=meas('mix.wav');gain=-14-float(a['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=60:level=0,aresample=48000','-c:a','pcm_s24le','final.wav'],check=True)
z=meas('final.wav');print('final',z['input_i'],'LUFS, pico',z['input_tp'],'LRA',z['input_lra'],'| ganho',round(gain,1))
db=lambda s,a,b:round(20*np.log10(np.sqrt((s[int(a*SR):int(b*SR)]**2).mean())+1e-6),1)
for t in(5,20,33,41,55,65,80,83.5,95,101.5):print(t,'voz',db(V,t,t+2),'música',db(M,t,t+2),'efeitos',db(FXS,t,t+2))
