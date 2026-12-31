# python src/sons.py  -> cria todos os efeitos de sfx/ a partir de contas, sem gravações de ninguém. Já vêm feitos; corre só para os refazer.
import os,wave,numpy as np
SR=48000;R=np.random.default_rng(7);T=lambda d:np.arange(int(SR*d))/SR
def banda(d,f,q=1.2):
    "ruído com um filtro cuja frequência muda: f é uma lista com um valor por amostra"
    n=len(f);y=np.zeros((n,2))
    for c in(0,1):
        x=R.standard_normal(n);lo=bp=0.
        g=np.minimum(1.2,2*np.sin(np.pi*np.minimum(f,SR/7)/SR));o=np.empty(n)
        for i in range(n):lo+=g[i]*bp;hp=x[i]-lo-bp/q;bp+=g[i]*hp;o[i]=bp
        y[:,c]=o
    return y
def env(n,a,p=2.,q=2.):
    x=np.linspace(0,1,n);return np.where(x<a,(x/a)**p,((1-x)/(1-a))**q)[:,None]
def tom(d,f0,f1,queda,v=30):
    t=T(d);return(np.sin(2*np.pi*(f1*t+(f0-f1)*(1-np.exp(-t*v))/v))*np.exp(-t*queda)*np.minimum(1,t/.002))[:,None].repeat(2,1)
def soma(*p):
    n=max(len(x)+i for x,i in p);y=np.zeros((n,2))
    for x,i in p:y[i:i+len(x)]+=x
    return y
def varre(d,a,b,c,pico):
    n=int(SR*d);x=np.linspace(0,1,n);return np.where(x<pico,a*(b/a)**(x/pico),b*(c/b)**((x-pico)/(1-pico)))
def whoosh(d,a,b,c,pico,pan=0):
    f=varre(d,a,b,c,pico);y=banda(d,f,1.1)*env(len(f),pico,2.4,2.2)+.5*banda(d,f*.4,.9)*env(len(f),pico,2,2.6)
    x=np.linspace(-pan,pan,len(f));y[:,0]*=1-x;y[:,1]*=1+x;return y
clique=lambda d,f,k:banda(d,np.full(int(SR*d),float(f)),2.5)*np.exp(-T(d)*k)[:,None]
S={
 'whoosh':whoosh(.42,260,2100,420,.52,.45),
 'whooshs':whoosh(.55,200,1300,260,.5,-.4),
 'subida':whoosh(1.1,180,3200,2400,.93,.2),
 'slide':whoosh(.34,1400,3000,1700,.35,.3)*(.75+.25*np.sign(np.sin(2*np.pi*70*T(.34))))[:,None],
 'thump':soma((tom(.2,150,62,26),0),(clique(.03,900,190)*.25,0)),
 'thumpd':soma((tom(.32,120,48,15),0),(clique(.05,500,90)*.4,0)),
 'shutter':soma((clique(.05,3200,130),0),(clique(.07,2100,90)*.8,int(.075*SR)),(tom(.06,240,150,60)*.5,int(.075*SR))),
 'tick':soma((clique(.02,4200,330),0),(tom(.05,1900,1700,130)*.4,0)),
 'key':soma((clique(.03,2600,200),0),(tom(.06,330,210,70)*.7,0),(clique(.03,3400,240)*.35,int(.062*SR))),
 'pop':tom(.13,260,820,34,45),
}
if __name__=='__main__':
    os.makedirs('sfx',exist_ok=True)
    for n,y in S.items():
        f=min(len(y),240);y=y.copy();y[-f:]*=np.linspace(1,0,f)[:,None];y=y/np.abs(y).max()*.7
        w=wave.open(f'sfx/{n}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close();print(n,round(len(y)/SR,2),'s')
