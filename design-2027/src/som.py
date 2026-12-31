# python src/som.py [musica.mp3]  -> mix.wav   lê resumo.json (cortes, gigantes, sons extra) e voz.f32 se existir
import sys,os,json,wave,numpy as np
from comum import ff,mede
SR=48000;r=json.load(open('resumo.json',encoding='utf-8'));N=int(SR*r['dur']);S=lambda t:int(round(t*SR))
def le(f):return np.frombuffer(ff('-i',f,'-f','f32le','-ar',SR,'-ac',2,'-'),np.float32).reshape(-1,2).copy()
fx=np.zeros((N,2));C={}
def som(n,t,db,k=1):
    x=C.setdefault(n,le(f'sfx/{n}.wav'));x=x/np.abs(x).max()
    if k!=1:x=np.stack([np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    i=S(t)-np.abs(x).max(1).argmax()
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];fx[i:i+len(x)]+=x*10**(db/20)
def grave(t,db=-6,d=.5):
    n=min(S(d),N-S(t));q=np.arange(n)/SR;x=np.sin(2*np.pi*(46*q+34*(1-np.exp(-q*22))/22))*np.exp(-q*7)*np.minimum(1,q/.004);fx[S(t):S(t)+n]+=x[:,None]*10**(db/20)
v=lambda i:(1,.93,1.07,.97,1.04)[i%5]
for i,c in enumerate(r['cenas']):
    t,q=c['t'],c['troca']
    if i==0:continue
    if q=='puxao':som('whooshs' if i%2 else 'whoosh',t,-13,v(i))
    if q=='clarao':som('shutter',t,-12,v(i));grave(t,-9)
    if q=='forma':som('whoosh',t-.08,-7,.72);grave(t,-5,.7)
    if q in('recuo','mural'):som('slide',t+.18,-10,.85);som('whoosh',t+.12,-11,.8)
    if q=='tapa':som('thumpd',t,-8);grave(t,-8)
    if q=='luz':som('whooshs',t+.06,-9,.7)
for i,t in enumerate(r['gigantes']):som('thump',t+.03,-11,v(i));grave(t+.03,-13,.3)
for s in r['sons']:(grave(s[1],*s[2:]) if s[0]=='grave' else som(*s))
voz=np.zeros(N)
if os.path.exists('voz.f32'):
    x=np.fromfile('voz.f32',np.float32)[:N];voz[:len(x)]=x;a=np.abs(voz)>.02;voz*=.17/np.sqrt(np.mean(voz[a]**2));voz=np.tanh(voz*1.4)/1.4*1.15
h=480;e=np.sqrt(np.mean(voz[:N//h*h].reshape(-1,h)**2,1));g=np.zeros(len(e));k=0
for i in range(len(e)):
    al=min(1,max(e[min(i+3,len(e)-1)],e[i])/.05);k+=(al-k)*(.35 if al>k else .045);g[i]=k
g=np.interp(np.arange(N),np.arange(len(g))*h,g)[:,None];mus=np.zeros((N,2))
if len(sys.argv)>1:
    x=le(sys.argv[1]);x=np.tile(x,(N//len(x)+1,1))[:N];mus=x*(.12/np.sqrt(np.mean(x**2)))
o=mus*10**(-9*g/20)+fx*.8*10**(-3*g/20)+voz[:,None];f=S(.35);o[-f:]*=np.linspace(1,0,f)[:,None];o=np.tanh(o*1.05)
w=wave.open('bruto.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o.clip(-1,1)*32000).astype('<i2').tobytes());w.close()
G=-14-mede('bruto.wav')[0]
for _ in range(3): # volume final a -14 LUFS, sem passar do pico
    ff('-i','bruto.wav','-af',f'volume={G}dB,aresample=192000,alimiter=limit=.85:level=0:attack=3:release=60,aresample=48000','mix.wav');m=mede('mix.wav');G+=-14-m[0]
os.remove('bruto.wav');print('voz:',os.path.exists('voz.f32'),'| música:',len(sys.argv)>1);print('mix.wav | volume (LUFS) e pico (dB):',m)
