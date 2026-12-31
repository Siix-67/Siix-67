// Fundos animados, ícones 3D e botões. Tudo depende só do tempo. O motor chama RECURSOS.monta(cena) e RECURSOS.passo(cena,t).
const RECURSOS=(()=>{
const TAU=Math.PI*2,W=1480,H=2320,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),fim=x=>1-Math.pow(1-cl(x),4),mola=x=>{x=cl(x);return x>=1?1:1-Math.exp(-6.5*x)*Math.cos(9*x)*(1-x**4)}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cor=(h,a)=>`rgba(${rgb(h)},${cl(a)})`,mist=(a,b,k)=>'#'+rgb(a).map((x,i)=>Math.round(x+(rgb(b)[i]-x)*k).toString(16).padStart(2,'0')).join('')
const az=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)} // acaso que se repete sempre igual
// cada fundo recebe (g, t, a, b, q): a = destaque, b = tinta do mundo, q = força. Área de 1480 x 2320, centrada no ecrã
const F={
 aurora(g,t,a,b,q){[[.25,.3,760,a,.95],[.85,.55,700,mist(a,b,.3),.5],[.35,.85,820,mist(a,'#000000',.25),.95],[.8,.12,520,a,.5]].forEach(([x,y,r,c,f],i)=>{const X=W*(x+.13*Math.sin(t*.7+i*2.1)),Y=H*(y+.08*Math.cos(t*.55+i*1.7)),d=g.createRadialGradient(X,Y,0,X,Y,r);d.addColorStop(0,cor(c,f*q));d.addColorStop(.5,cor(c,f*q*.4));d.addColorStop(1,cor(c,0));g.fillStyle=d;g.fillRect(0,0,W,H)})},
 grelha(g,t,a,b,q){const hy=H*.56,n=26;const d=g.createRadialGradient(W/2,hy,0,W/2,hy,900);d.addColorStop(0,cor(a,.5*q));d.addColorStop(1,cor(a,0));g.fillStyle=d;g.fillRect(0,0,W,H)
  g.lineWidth=2.5;for(const s of[1,-1]){for(let i=-n;i<=n;i++){const k=g.createLinearGradient(0,hy,0,hy+s*1000);k.addColorStop(0,cor(a,0));k.addColorStop(.35,cor(a,.5*q));k.addColorStop(1,cor(a,.75*q));g.strokeStyle=k;g.beginPath();g.moveTo(W/2+i*26,hy);g.lineTo(W/2+i*330,hy+s*1100);g.stroke()}
   for(let i=0;i<16;i++){const z=(i+(t*1.5)%1)/16,y=1100*z**2.6;g.strokeStyle=cor(a,.8*q*Math.min(1,z*1.6));g.beginPath();g.moveTo(0,hy+s*y);g.lineTo(W,hy+s*y);g.stroke()}}},
 pontos(g,t,a,b,q){const e=58;for(let y=e/2;y<H;y+=e)for(let x=e/2;x<W;x+=e){const d=Math.hypot(x-W*.62,y-H*.42),k=.5+.5*Math.sin(d/120-t*3.4),r=2+9*k**3;g.fillStyle=k>.72?cor(a,.85*q*k):cor(b,.16*q+.1*k*q);g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}},
 aneis(g,t,a,b,q){const X=W*.72,Y=H*.34;for(let i=0;i<11;i++){const k=((i+t*.55)%11)/11,r=60+1500*k;g.lineWidth=3+34*(1-k)*k*2;g.strokeStyle=cor(i%3?a:b,(i%3?.6:.22)*q*Math.sin(Math.PI*k));g.beginPath();g.arc(X,Y,r,0,TAU);g.stroke()}},
 raios(g,t,a,b,q){const X=W*.2,Y=H*.08,n=18;for(let i=0;i<n;i++){const u=i/n*TAU+t*.13,w=.05+.07*az(i),d=g.createRadialGradient(X,Y,0,X,Y,2300),f=(.35+.3*Math.sin(t*1.3+i*2.4))*q;d.addColorStop(0,cor(a,f));d.addColorStop(.75,cor(a,f*.22));d.addColorStop(1,cor(a,0));g.fillStyle=d;g.beginPath();g.moveTo(X,Y);g.lineTo(X+2600*Math.cos(u-w),Y+2600*Math.sin(u-w));g.lineTo(X+2600*Math.cos(u+w),Y+2600*Math.sin(u+w));g.fill()}},
 particulas(g,t,a,b,q){const c=g.createRadialGradient(W/2,H*.45,0,W/2,H*.45,1100);c.addColorStop(0,cor(a,.5*q));c.addColorStop(1,cor(a,0));g.fillStyle=c;g.fillRect(0,0,W,H)
  for(let i=0;i<130;i++){const z=.25+.75*az(i),k=(az(i+99)+t*.09*z*z*2)%1,x=az(i+7)*W+60*Math.sin(t*.8+i),y=H*(1.05-k*1.1),r=(2+26*z**5),al=Math.sin(Math.PI*k)*(1.15-.5*z**3)*q;const d=g.createRadialGradient(x,y,0,x,y,r*1.6);d.addColorStop(0,cor(i%4?a:b,al));d.addColorStop(z>.8?.62:.25,cor(i%4?a:b,al*.7));d.addColorStop(1,cor(a,0));g.fillStyle=d;g.fillRect(x-r*2,y-r*2,r*4,r*4)}},
 ondas(g,t,a,b,q){for(let i=0;i<26;i++){const k=i/25,y0=H*(.12+.8*k);g.strokeStyle=cor(i%5==2?a:mist(a,b,.5),(i%5==2?.95:.32)*q);g.lineWidth=i%5==2?5:2.5;g.beginPath();for(let x=0;x<=W;x+=20){const y=y0+90*Math.sin(x/260+t*1.5+k*5)*Math.sin(x/W*Math.PI)+36*Math.sin(x/110-t*2.1+k*9);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}},
 faixas(g,t,a,b,q){g.save();g.translate(W/2,H/2);g.rotate(-.42);const e=230,d=(t*130)%(e*2);for(let i=-9;i<9;i++){const x=i*e*2+d,k=g.createLinearGradient(x,0,x+e,0);k.addColorStop(0,cor(a,.5*q));k.addColorStop(1,cor(a,.05*q));g.fillStyle=k;g.fillRect(x,-2200,e,4400)}g.restore()},
 blocos(g,t,a,b,q){const e=148,p=10;for(let j=0;j*e<H;j++)for(let i=0;i*e<W;i++){const s=az(i*31+j*17),k=Math.max(0,Math.sin(t*1.8+s*TAU))**3;g.fillStyle=k>.02&&s>.45?cor(a,.75*k*q):cor(b,.035*q);g.beginPath();g.roundRect(i*e+p,j*e+p,e-2*p,e-2*p,22);g.fill();g.strokeStyle=cor(b,.07*q);g.lineWidth=1.5;g.stroke()}},
 discos(g,t,a,b,q){[[.86,.2,430,0],[.1,.62,360,2],[.82,.86,520,4]].forEach(([x,y,r,f],i)=>{const X=W*x+50*Math.sin(t*.8+f),Y=H*y+60*Math.cos(t*.65+f),d=g.createRadialGradient(X-r*.4,Y-r*.45,r*.05,X,Y,r);d.addColorStop(0,cor(mist(a,'#ffffff',.45),q));d.addColorStop(.42,cor(a,.95*q));d.addColorStop(1,cor(mist(a,'#000000',.68),q));g.fillStyle=d;g.beginPath();g.arc(X,Y,r,0,TAU);g.fill()})},
}
const FINO={aurora:.4,raios:.5,particulas:.7,discos:.7}
// ícones simples para os botões, em 24 x 24
const T={seta:'M5 12h13M12.5 6l6 6-6 6',play:'M8 5.5v13l10.5-6.5z',guardar:'M6.5 4h11v16L12 15.6 6.5 20z',visto:'M5 12.5l4.6 4.6L19 7.5',mais:'M12 5v14M5 12h14',coracao:'M12 19.5C5 14.5 4 11.5 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 2.5-1 5.5-8 10.5z',comentar:'M4.5 5h15v11H11l-4.5 4v-4h-2z',partilhar:'M4 11.5L20 4l-6 16-2.8-6.6z',descarregar:'M12 4v11M7 10.5l5 5 5-5M5 20h14'}
const CHEIO=['play','guardar','coracao','comentar','partilhar'],svg=(n,s)=>T[n]?`<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="flex:none" fill="${CHEIO.includes(n)?'currentColor':'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${T[n]}"/></svg>`:''
const cria=(p,css,h='')=>{const d=document.createElement('div');d.style.cssText='position:absolute;'+css;d.innerHTML=h;p.append(d);return d}
const lista=v=>v?Array.isArray(v)?v:[v]:[]
const quando=(o,q,pad)=>{if(q.com){const P=o.L.flatMap(L=>L.P).find(p=>norm(p.w)==norm(q.com));if(!P)throw Error('a palavra «'+q.com+'» não está nesta cena');return P.t-o.t0+(q.t||0)}return q.t??pad}
function monta(o,n){
  const m=o.mundo,ti=TINTA[m],de=m=='cor'?mist(CORES.cor,melhor(CORES.cor),.55):CORES.cor;o.R={ic:[],bt:[]}
  let a=o.ambiente;if(a===undefined&&FILME.ambientes)a=FILME.ambientes[n%FILME.ambientes.length]
  if(a){a=typeof a=='string'?{tipo:a}:a;if(a.tipo!='liso'){if(!F[a.tipo])throw Error('fundo desconhecido: '+a.tipo+'. Há: liso, '+Object.keys(F).join(', '));const e=FINO[a.tipo]||1,c=document.createElement('canvas');c.width=W*e;c.height=H*e
    c.style.cssText=`position:absolute;left:-200px;top:-200px;width:${W}px;height:${H}px;-webkit-mask-image:linear-gradient(90deg,#0000,#000 10%,#000 90%,#0000),linear-gradient(#0000,#000 8%,#000 92%,#0000);-webkit-mask-composite:source-in;mask-composite:intersect`
    o.extra.prepend(c);const zona=a.zona??1;let v=null;if(zona){v=cria(o.extra,`inset:0;opacity:${zona};background:radial-gradient(56% 24% at 47% ${(o.y??FILME.centroY??880)/19.2}%,${cor(o.fundo||CORES[m],.8)},${cor(o.fundo||CORES[m],.5)} 50%,${cor(o.fundo||CORES[m],0)} 100%)`);c.after(v)}
    o.R.am={f:F[a.tipo],g:c.getContext('2d'),e,a:a.cor||de,b:ti,q:(a.forca??1)*(m=='claro'?.6:m=='cor'?.7:.8),v:a.vel??1}}}
  lista(o.icones).forEach(q=>{q=typeof q=='string'?{n:q}:q;const s=q.tam||410,x=q.x??745,y=q.y??440,mat=q.mat||FILME.material||MARCA.material||'mate',gl=q.glow??(mat=='neon'?1:.45),co=q.cor||(m=='cor'?melhor(CORES.cor):CORES.cor)
    const d=cria(q.frente?o.el:o.extra,`left:${x-s*.75}px;top:${y-s*.75}px;width:${s*1.5}px;height:${s*1.5}px;`+(q.frente?'z-index:3':''),`<div style="position:absolute;inset:-12%;background:radial-gradient(closest-side,${cor(co,.62)},${cor(co,.22)} 45%,${cor(co,0)})"></div><canvas width="${ICONES3D.LADO}" height="${ICONES3D.LADO}" style="position:absolute;inset:0;width:100%;height:100%"></canvas>`)
    if(gl)d.children[1].style.filter=`drop-shadow(0 0 ${s*.035}px ${cor(co,.8*gl)}) drop-shadow(0 0 ${s*.12}px ${cor(co,.6*gl)})`
    o.R.ic.push({q:{claro:CORES.claro,escuro:CORES.escuro,...q,mat,cor:co},d,g:d.children[1].getContext('2d'),gl,t:quando(o,q,.12)})})
  lista(o.botoes).forEach(q=>{q=typeof q=='string'?{txt:q}:q;const h=q.tam||156,x=q.x??COL.x+COL.w/2,y=q.y??1350,es=q.estilo||'cheio',bt=m=='cor'?melhor(CORES.cor):CORES.cor,tx=es=='cheio'||es=='3d'?(contraste(bt,CORES.claro)>=contraste(bt,CORES.escuro)?CORES.claro:CORES.escuro):ti
    const pele={cheio:`background:linear-gradient(180deg,${mist(bt,'#ffffff',.2)},${bt} 55%,${mist(bt,'#000000',.14)});box-shadow:0 ${h*.12}px ${h*.5}px ${cor(bt,.55)},inset 0 2px 0 #ffffff66`,
     '3d':`background:linear-gradient(180deg,${mist(bt,'#ffffff',.24)},${bt});box-shadow:0 ${h*.13}px 0 ${mist(bt,'#000000',.42)},0 ${h*.3}px ${h*.45}px #0007,inset 0 3px 0 #ffffff70`,
     vidro:`background:linear-gradient(135deg,${cor(ti,.24)},${cor(ti,.07)});box-shadow:inset 0 0 0 2px ${cor(ti,.3)},inset 0 2px 14px ${cor(ti,.28)},0 ${h*.2}px ${h*.5}px #0005;backdrop-filter:blur(18px)`,
     contorno:`box-shadow:inset 0 0 0 4px ${bt},0 0 ${h*.4}px ${cor(bt,.5)},inset 0 0 ${h*.3}px ${cor(bt,.28)}`}[es];if(!pele)throw Error('estilo de botão desconhecido: '+es+'. Há: cheio, 3d, vidro, contorno')
    const d=cria(o.el,`left:${x}px;top:${y}px;z-index:4`,`<div style="position:absolute;transform:translate(-50%,-50%);height:${h}px;border-radius:${h}px;overflow:hidden;color:${tx};${pele}"><div style="display:flex;align-items:center;justify-content:center;gap:${h*.16}px;height:100%;padding:0 ${h*.46}px;font:650 ${h*.36}px X;letter-spacing:-.025em;white-space:nowrap;width:max-content">${svg(q.icone,h*.36)}<span></span></div><i style="position:absolute;top:0;bottom:0;width:32%;background:linear-gradient(100deg,#fff0,#ffffff80,#fff0)"></i><b style="position:absolute;border-radius:50%;background:${tx};left:62%;top:55%;width:0;height:0"></b></div><svg viewBox="0 0 24 24" width="${h*.85}" height="${h*.85}" style="position:absolute;filter:drop-shadow(0 8px 14px #0008)"><path d="M5 2.5v17l4.4-4.1 2.9 6.3 3-1.4-2.9-6.2h6z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>`)
    const c=d.children[0],mi=c.children[0],sp=mi.querySelector('span'),mede=x=>{sp.textContent=x;return mi.offsetWidth},l1=q.depois?mede(q.depois):0,l0=mede(q.txt||'')
    o.R.bt.push({q,d,c,mi,sp,h,l0,l1,sombra:c.style.boxShadow,t:quando(o,q,.35),cl:q.clique})})
}
function passo(o,t){ // t = segundos desde o início da cena
  const r=o.R;if(!r)return
  if(r.am){const{f,g,e,a,b,q,v}=r.am;g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,W,H);f(g,o.t0*.6+t*v+3,a,b,q)}
  r.ic.forEach(c=>{const u=t-c.t,s=c.q.sai!=null?1-fim((t-c.q.sai)/.25):1,k=mola(u/.75)*s;c.d.style.display=u>0&&s>.01?'block':'none';if(u>0&&s>.01){ICONES3D.desenha(c.g,c.q,k,u);c.d.children[0].style.opacity=cl(u/.4)*s*c.gl*(1+.14*Math.sin(u*2.6))
    c.d.style.transform=`translateY(${(1-fim(u/.5))*120+(c.q.flutua===false?0:10*Math.sin(u*1.5))}px)`}})
  r.bt.forEach(b=>{const u=t-b.t;b.d.style.display=u>0?'block':'none';if(u<=0)return
    const v=b.cl!=null?t-b.cl:-9,ab=fim((u-.12)/.42),dep=b.q.depois&&v>.12,l=dep?b.l0+(b.l1-b.l0)*fim((v-.12)/.3):b.l0;b.sp.textContent=dep?b.q.depois:b.q.txt||''
    const pr=v>-.09&&v<.3?1-Math.abs(cl((v+.09)/.09)-cl(v/.3)):0,ps=b.cl!=null?(v<-.09?0:v<0?(v+.09)/.09:1-fim(v/.35)):0
    b.c.style.width=b.h+(l-b.h)*ab+'px';b.mi.style.opacity=cl((u-.2)/.2);b.mi.style.marginLeft=(b.h+(l-b.h)*ab-(dep?b.l1:b.l0))/2+'px'
    b.c.style.transform=`translate(-50%,-50%) translateY(${b.q.estilo=='3d'?ps*b.h*.1:0}px) scale(${mola(u/.6)*(1-.07*ps)})`
    const br=(u-.7)%2.6;b.c.children[1].style.left=-40+180*cl(br/.8)+'%'
    const on=b.c.children[2],z=cl(v/.55);on.style.boxShadow=v>0&&z<1?`0 0 0 ${z*l*.8}px currentColor`:'none';on.style.opacity=.3*(1-z)
    const cu=b.d.children[1];if(b.cl!=null){const c=fim((t-b.cl+.7)/.58),f=1-cl((v-.55)/.3);cu.style.display=t>b.cl-.7&&f>0?'block':'none';cu.style.opacity=f*cl((t-b.cl+.7)/.15);cu.style.transform=`translate(${l*.12+(1-c)*330}px,${(1-c)*420}px) scale(${1-.14*ps})`}else cu.style.display='none'})
}
// efeitos de som que acompanham o que aparece; som:false desliga
const sons=C=>C.flatMap(o=>o.R?[...o.R.ic.filter(c=>c.q.som!==false).map(c=>['pop',o.t0+c.t+.1,-17]),...o.R.bt.flatMap(b=>b.q.som===false?[]:[['tick',o.t0+b.t+.1,-18],...(b.cl!=null?[['key',o.t0+b.cl,-9]]:[])])]:[])
return{monta,passo,sons,fundos:Object.keys(F),tracos:Object.keys(T)}})()
