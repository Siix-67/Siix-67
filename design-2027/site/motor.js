// Motor de letra em movimento, 1080 x 1920. Tudo depende só de seek(t). O filme descreve-se em filme.js; os tempos da voz vêm de tempos.js.
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k
const sai=x=>1-Math.pow(1-clamp(x),4),entra=x=>Math.pow(clamp(x),3),meio=x=>{x=clamp(x);return x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2}
const MARCA=window.MARCA||{}
const CORES=Object.assign({escuro:'#121212',claro:'#f7f7f5',cor:'#2f6bff'},MARCA.cores,FILME.cores)
// contraste entre duas cores #rrggbb: a letra escolhe sozinha a tinta que se lê em cada fundo
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
const contraste=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const melhor=f=>contraste(f,CORES.claro)>=contraste(f,CORES.escuro)?CORES.claro:CORES.escuro
const TINTA=Object.assign({escuro:CORES.claro,claro:CORES.escuro,cor:melhor(CORES.cor)},MARCA.tinta,FILME.tinta)
// cor de destaque em cada mundo; se a cor da marca não se lê no fundo, fica a tinta normal
const DEST=m=>m=='cor'?(contraste(CORES.cor,CORES.claro)>=2.2&&TINTA.cor!=CORES.claro?CORES.claro:TINTA.cor):contraste(CORES[m],CORES.cor)>=2.2?CORES.cor:TINTA[m]
const LINHA=Object.assign({grossura:13},MARCA.linha===false?null:{},FILME.linha===true?{}:FILME.linha),TEMLINHA=FILME.linha!==false&&(MARCA.linha!==false||!!FILME.linha)
const COL=FILME.coluna||{x:130,w:790},CY=FILME.centroY||880
const DUR={puxao:[.13,.3],clarao:[.1,.18],forma:[.6,.2],recuo:[0,.55],mural:[0,.9],tapa:[.24,.15],luz:[.12,.45],corte:[0,0]}
const norm=s=>s.normalize('NFD').replace(/[^a-z0-9]/gi,'').toLowerCase()
const C=[];let PAL=[]
// '*duas palavras*': a marca vale para todas as palavras até fechar
function estende(ws){const fecha=(w,f)=>[...f].some(m=>'*_+'.includes(m)&&new RegExp('\\'+m+'[.,!?…:]*$').test(w));let v=null
  ws.forEach((w,i)=>{const f=(w.match(/^[*_+\/|!]+/)||[''])[0];if(v){if(!f)ws[i]=v.f+w;if(fecha(w,v.f)||i>=v.ate)v=null;return}
    if(f&&!fecha(w.slice(f.length),f)){let k=i+1;while(k<ws.length&&!/^[*_+\/|!]/.test(ws[k])){if(fecha(ws[k],f)){v={f,ate:k};break}k++}}})
  return ws}
function monta(){
  FILME.cenas.forEach((c,i)=>{
    const el=document.createElement('div');el.className='cena'
    const cor=CORES[c.mundo],tinta=TINTA[c.mundo]
    el.innerHTML=`<div class=fundo style="background:${c.fundo||cor}"></div><div class=extra>${c.html||''}</div><div class=bloco style="left:${COL.x}px;color:${tinta}"></div>`
    $('palco').append(el);const o={...c,i,el,bloco:el.children[2],extra:el.children[1],L:[]}
    ;(c.linhas||[]).forEach(l=>{ // linha: 'texto normal *gigante* _serifa_ +cor+ ' ou {txt,tam,recuo}
      if(typeof l=='string')l={txt:l}
      const d=document.createElement('div');d.className='linha';d.style.fontSize=(l.tam||98)+'px';d.style.marginLeft=(l.recuo||0)+'px';d.style.marginTop=(l.topo??6)+'px'
      const L={el:d,P:[],...l};o.L.push(L);o.bloco.append(d)
      estende(l.txt.split(/\s+/).filter(Boolean)).forEach(w=>{
        let f='';while(/^[*_+\/|!]/.test(w)){f+=w[0];w=w.slice(1)}for(const m of f)w=w.replace(new RegExp('\\'+m+'(?=[.,!?…:]*$)'),'')
        const p=document.createElement('span');p.className='pal'+(f.includes('*')?' g':'')+(f.includes('_')?' s':'')
        if(f.includes('+')){p.style.color=DEST(c.mundo);if(c.mundo=='escuro')p.style.textShadow=`0 0 70px rgb(from ${CORES.cor} r g b / calc(.4*var(--br,1)))`}
        p.innerHTML=[...w].map(x=>`<span class=l>${x}</span>`).join('');d.append(p)
        const P={w,f,el:p,l:[...p.children],cena:o,linha:L};L.P.push(P);PAL.push(P)})})
    C.push(o)})
  // gigantes: enchem a coluna
  C.forEach(o=>{o.el.style.display='block';o.L.forEach(L=>{if(L.P.some(p=>p.f.includes('*'))){L.el.style.width='max-content';const cabe=(COL.w-(L.recuo||0))/L.el.offsetWidth;L.el.style.fontSize=Math.min(L.max||400,(L.tam||98)*cabe)+'px'}
    else{L.el.style.width='max-content';const e=(COL.w-(L.recuo||0))/L.el.offsetWidth;if(e<1)L.el.style.fontSize=(L.tam||98)*e+'px'}if(L.centro)L.el.style.marginLeft=(540-COL.x-L.el.offsetWidth/2)+'px'});o.el.style.display='none'})
  tempos()
  C.forEach(o=>{o.el.style.display='block';RECURSOS.monta(o,o.i);o.L.forEach(L=>{L.y=L.el.offsetTop;L.h=L.el.offsetHeight;L.t=L.P[0].t});o.el.style.display='none'})
}
function tempos(){
  const V=window.TEMPOS;let t=FILME.inicio??.15,j=0;const fora=[]
  PAL.forEach((p,i)=>{
    if(V){ // voz: por ordem, a conferir a palavra
      let k=j;while(k<V.length&&k<j+4&&norm(V[k][0])!=norm(p.w))k++
      if(k<V.length&&norm(V[k][0])==norm(p.w)){p.t=V[k][1];j=k+1}else{fora.push(p.w);p.t=null}
    }else{if(p.cena.t!=null&&PAL[i-1]?.cena!=p.cena)t=p.cena.t+.12;p.t=t;t+=.15+.034*norm(p.w).length+(/[.!?…]$/.test(p.w)?.42:/[,:;]$/.test(p.w)?.2:0)+(p.f.includes('*')?.18:0);if(PAL[i+1]&&PAL[i+1].cena!=p.cena){t+=p.cena.pausa??.2;for(const c of C.slice(p.cena.i+1,PAL[i+1].cena.i))t+=c.dura||1.2}}
  })
  PAL.forEach((p,i)=>{if(p.t==null&&p.cena.t!=null){const a=PAL[i-1];p.t=a&&a.cena==p.cena?a.t+.17+.03*norm(a.w).length:p.cena.t+.12;const j=fora.indexOf(p.w);if(j>=0)fora.splice(j,1)}
  if(p.t==null){const a=PAL[i-1]?.t??0,b=PAL.slice(i+1).find(q=>q.t!=null)?.t??a+.3;p.t=Math.min(a+.2,(a+b)/2)}})
  let ult=0;C.forEach(o=>{const p=PAL.find(q=>q.cena==o);o.t0=o.i==0?0:o.t??(p?p.t-.1:ult+.6);const u=PAL.filter(q=>q.cena==o).pop();ult=u?u.t+.3:o.t0+(o.dura||1.2)})
  C.forEach((o,i)=>{o.t1=C[i+1]?C[i+1].t0:FILME.dur||ult+1.8;o.troca=o.i?(typeof o.troca=='string'?{tipo:o.troca}:o.troca||{tipo:'puxao'}):{tipo:'corte'}
    const d=DUR[o.troca.tipo];o.troca.a=o.troca.sai??d[0];o.troca.b=o.troca.entra??d[1];if(i)o.troca.a=Math.min(o.troca.a,(o.t0-C[i-1].t0)*.45)})
  window.DURACAO=C.at(-1).t1;window.FORA=fora;if(fora.length)console.log('PALAVRAS SEM TEMPO:',fora.join(' '))
}
function letras(o,t){
  let alt=0
  o.L.forEach((L,n)=>{alt+=(L.h+(L.topo??6))*(o.i==0&&n==0?1:sai((t-L.t+.06)/.32))
    const seg=o.L[n+1];L.el.style.opacity=o.apaga&&seg?mix(1,.5,sai((t-seg.t)/.35)):1
    L.P.forEach(p=>{const corre=p.f.includes('/'),cai=p.f.includes('!'),corta=p.f.includes('|'),pas=Math.min(.026,.13/p.l.length)
      p.l.forEach((l,i)=>{const k=(o.i==0&&n==0&&FILME.gancho!==false)?1:clamp((t-p.t+.05-i*pas)/(cai?.34:.17)),q=sai(k)
        l.style.opacity=clamp(k*2.2);l.style.filter=q>.985?'none':`blur(${(1-q)*20}px)`
        let y=(1-q)*34,x=0,r=0;if(cai){y=-(1-q)*330;r=(1-q)*(i%2?22:-18)}if(corre)x=-(1-q)*160
        if(corta){const c=sai((t-p.t-.28)/.14);if(i>=p.l.length/2){x+=16*c;y+=20*c}else y-=8*c}
        l.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`+(corre?' skewX(-13deg)':'')})
      if(p.f.includes('*')){const k=clamp((t-p.t)/.3);p.el.style.transform=`scale(${mix(1.12,1,sai(k))})`;p.el.style.transformOrigin='0 70%'}})})
  o.bloco.style.top=(o.y??CY)-alt/2+'px'
}
// centro do olho de uma letra (para entrar na forma)
function alvo(o,tr){const p=o.L.flatMap(L=>L.P).find(p=>norm(p.w)==norm(tr.palavra||p.w)&&(!tr.palavra||1))||o.L.at(-1).P.at(-1)
  const l=p.l[tr.letra??p.l.findIndex(x=>/[opbdqaeO0PBD]/.test(x.textContent))]||p.l[0];let x=(l.offsetWidth-parseFloat(getComputedStyle(l).letterSpacing||0))/2,y=l.offsetHeight*(tr.olho??.6),e=l
  while(e&&e!=o.el){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x,y,r:l.offsetHeight*(tr.raio??.15)}}
function base(o,t){o.el.style.setProperty('--br',1);o.el.style.display='block';o.el.style.zIndex=1;o.el.style.clipPath='none';o.el.style.filter='none';o.el.style.transformOrigin='540px 900px';letras(o,t);RECURSOS.passo(o,t-o.t0);if(o.anima)o.anima(o.extra,t-o.t0,t,{sai,entra,meio,mix,clamp,o})
  return`scale(${1+.012*(t-o.t0)})`}
let MURAL=null
function mural(o){ // todas as cenas anteriores em cartões
  const n=o.i,col=o.colunas||Math.min(4,Math.ceil(Math.sqrt(n))),g=22,w=(1080-g*(col+1))/col,h=w*16/9,lin=Math.ceil(n/col),topo=(1920-lin*(h+g)+g)/2
  C.slice(0,n).forEach((c,i)=>{base(c,c.t1);const k=document.createElement('div');k.className='cartao';const x=g+(i%col)*(w+g),y=topo+Math.floor(i/col)*(h+g)
    k.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;const f=c.el.cloneNode(true),cv=c.el.querySelectorAll('canvas');f.querySelectorAll('canvas').forEach((v,j)=>v.getContext('2d').drawImage(cv[j],0,0));f.style.transform=`scale(${w/1080})`;f.style.transformOrigin='0 0';k.append(f);o.extra.append(k);c.el.style.display='none';o.ult={x,y,w,h}})
}
function seek(t){
  t=clamp(t,0,DURACAO-1e-4);const i=Math.max(0,C.findLastIndex(c=>t>=c.t0)),o=C[i],prox=C[i+1];C.forEach(c=>c.el.style.display='none')
  let T=base(o,t),bx=0,by=0,ov='',cam=''
  const dir=q=>q.troca.dir||[0,1]
  if(i){const q=o.troca,k=q.b?(t-o.t0)/q.b:1
    if(k<1){if(q.tipo=='puxao'){const d=dir(o),r=1-sai(k);cam+=`translate(${d[0]*760*r}px,${d[1]*900*r}px) `;bx=Math.abs(d[0])*70*r;by=Math.abs(d[1])*70*r}
      if(q.tipo=='clarao')ov+=`<div style="position:absolute;inset:0;background:#fffdf8;opacity:${(1-k)**1.5}"></div>`
      if(q.tipo=='luz')ov+=luz(.35+.65*k)
      if(q.tipo=='mural'){const u=o.ult,z=meio(k),s=mix(1080/u.w,1,z),cx=mix(u.x+u.w/2,540,z),cy=mix(u.y+u.h/2,960,z);cam+=`translate(${540-cx*s}px,${960-cy*s}px) scale(${s}) `;o.el.style.transformOrigin='0 0';T=''}}
    if(q.tipo=='recuo'){const a=C[i-1],z=sai(k),c=q.cartao||{x:540,y:520,e:.36},s=mix(1,c.e,z);base(a,o.t0);a.el.style.zIndex=2;a.el.style.transformOrigin='540px 960px'
      a.el.style.clipPath=`inset(0 round ${70*z}px)`;o.cartao=`translate(${(c.x-540)*z}px,${(c.y-960)*z}px) rotate(${-3*z}deg) scale(${s})`}}
  if(prox){const q=prox.troca,k=q.a?(t-prox.t0+q.a)/q.a:0
    if(k>0){if(q.tipo=='puxao'){const d=dir(prox),r=entra(k);cam=`translate(${-d[0]*620*r}px,${-d[1]*760*r}px) `+cam;bx=Math.abs(d[0])*70*r;by=Math.abs(d[1])*70*r}
      if(q.tipo=='clarao')ov+=`<div style="position:absolute;inset:0;background:#fffdf8;opacity:${k*k}"></div>`
      if(q.tipo=='luz')ov+=luz(.35*k)
      if(q.tipo=='tapa'){const y=q.y??CY,r=entra(k)*1500+6*clamp(k*8);ov+=q.forma=='circulo'?`<div style="position:absolute;left:540px;top:${y}px;width:${2*r}px;height:${2*r}px;transform:translate(-50%,-50%);background:${prox.fundo||CORES[prox.mundo]};border-radius:50%"></div>`:`<div style="position:absolute;left:0;right:0;top:${y-r}px;height:${2*r}px;background:${prox.fundo||CORES[prox.mundo]}"></div>`}
      if(q.tipo=='forma'){const a=alvo(o,q),z=k*k*k,s=Math.exp(z*Math.log(2300/a.r)),m=clamp(z*3);T='';o.el.style.transformOrigin='0 0';o.el.style.setProperty('--br',1-clamp(z*12))
        cam=`translate(${mix(a.x,540,m)-a.x*s}px,${mix(a.y,960,m)-a.y*s}px) scale(${s})`
        const rr=a.r*sai((k-.4)*4);if(!o.disco){o.disco=document.createElement('div');o.disco.style.cssText='position:absolute;border-radius:50%';o.el.append(o.disco)}
        o.disco.style.cssText+=`;display:block;left:${a.x-rr*.88}px;top:${a.y-rr}px;width:${rr*1.76}px;height:${rr*2}px;background:${prox.fundo||CORES[prox.mundo]}`}
      }else if(o.disco)o.disco.style.display='none'}
  o.el.style.transform=cam+T;if(o.troca.tipo=='recuo')C[i-1].el.style.transform=cam+o.cartao
  if(bx+by>.6){$('mbd').setAttribute('stdDeviation',`${bx} ${by}`);o.el.style.filter='url(#mb)';if(o.troca.tipo=='recuo')C[i-1].el.style.filter='url(#mb)'}
  $('ov').innerHTML=ov
  const m=prox&&prox.troca.tipo=='forma'&&t>prox.t0-.07?prox.mundo:o.mundo;$('sg').style.color=TINTA[m];$('sg').style.opacity=TEMSG?1:0;if(TEMSG)$('sg').style.opacity=o.troca.tipo=='mural'||o.troca.tipo=='recuo'?1-sai((t-o.t0)/.15):1;$('luz').style.opacity=o.R&&o.R.am?.25:m=='claro'?.4:1
  if(TEMLINHA)linha(t,i,bx,by)
  if(FILME.elo)FILME.elo($('elo'),t,{trilho,C,sai,entra,meio,mix,clamp,i,CORES,TINTA})
}
const luz=k=>{const a=Math.sin(Math.PI*clamp(k))**.6,x=mix(130,-60,k),c=CORES.cor;return`<div style="position:absolute;inset:0;opacity:${a};background:linear-gradient(100deg,transparent ${x-55}%,${c} ${x-25}%,color-mix(in srgb,${c} 20%,#fff) ${x}%,${c} ${x+12}%,color-mix(in srgb,${c} 38%,#000) ${x+55}%,transparent ${x+95}%)"></div>`}
// assinatura opcional: nome, @ e foto em marca.js
const SG=MARCA.assinatura||{},TEMSG=!!(SG.nome||SG.arroba||SG.foto)
{const b=$('sg').querySelector('b'),n=$('sg').querySelector('span'),f=$('sg').querySelector('img');b.textContent=SG.nome||'';n.textContent=SG.arroba||'';if(SG.foto)f.src=SG.foto;else f.remove()}
const FT=Object.assign({principal:'fonts/BricolageGrotesque.ttf',contraste:'fonts/InstrumentSerif-Italic.ttf'},MARCA.letras)
const poe=async(n,u,w)=>{const f=new FontFace(n,`url("${u}")`,{weight:w});await f.load();document.fonts.add(f)}
window.pronto=Promise.all([poe('X',FT.principal,'100 900'),poe('P',FT.contraste,'100 900')]).then(()=>document.fonts.ready).then(()=>{monta();C.filter(c=>c.troca.tipo=='mural').forEach(mural);seek(0);return true})
// resumo para o som e para conferir
window.resumo=()=>({dur:DURACAO,fora:FORA,cenas:C.map(o=>({t:o.t0,ate:o.t1,troca:o.troca.tipo,mundo:o.mundo,texto:o.L.map(L=>L.P.map(p=>p.w).join(' ')).join(' / ')})),gigantes:PAL.filter(p=>p.f.includes('*')).map(p=>p.t),sons:[...(FILME.sons||[]),...RECURSOS.sons(C)],palavras:PAL.map(p=>[p.w,p.t])})

// percurso do objeto de ligação: pontos [t, x, y, escala, rotação]; trava em cada ponto e corre entre eles em d segundos
function trilho(P,t,d=.42){let i=P.findLastIndex(p=>t>=p[0]-d*.6);if(i<0)i=0;const a=P[Math.max(0,i-1)],b=P[i],k=meio((t-b[0]+d*.6)/d);return b.slice(1).map((v,j)=>mix(a[j+1],v,k))}

// linha contínua: um só traço que atravessa todas as cenas. Contorna a coluna de texto, passa por baixo dela e sai para a cena seguinte.
let TR=null
// formas prontas, num quadrado de 200 x 200 centrado em 0,0. Numa cena: traco:'visto' ou traco:{forma:'visto',x:540,y:560,e:1.4}
const FORMAS={
 guardar:[[-86,120],[-88,-80],[-84,-104],[-64,-108],[64,-108],[84,-104],[88,-80],[88,92],[84,110],[62,96],[0,46],[-62,96],[-84,112]],
 play:[[-70,96],[-74,60],[-74,-88],[-68,-108],[-48,-104],[92,-14],[102,0],[92,14],[-48,104],[-66,108]],
 visto:[[-104,6],[-92,18],[-40,72],[-28,76],[-16,68],[104,-76]],
 seta:[[0,-110],[0,40],[0,96],[-6,104],[-14,98],[-74,38],[-14,98],[0,110],[14,98],[74,38]],
 relogio:[...Array(13)].map((_,i)=>[Math.sin(i*Math.PI/6)*104,-Math.cos(i*Math.PI/6)*104]).concat([[20,-84],[2,-40],[0,-6],[4,2],[12,2],[62,2]]),
 etiqueta:[[-104,16],[-98,2],[-10,-94],[2,-102],[88,-104],[104,-96],[104,-80],[102,4],[94,16],[4,100],[-8,104],[-20,96],[-100,28],[-106,14]]}
const FECHADAS=['guardar','play','etiqueta']
const forma=(o,ent)=>{if(Array.isArray(o.traco))return o.traco;const q=typeof o.traco=='string'?{forma:o.traco}:o.traco,f=FORMAS[q.forma];if(!f)throw Error('forma desconhecida: '+q.forma+'. Há: '+Object.keys(FORMAS).join(', '));const e=q.e||1.25;let g=f
  if(FECHADAS.includes(q.forma)){const X=(ent[0]-(q.x??540))/e,Y=(ent[1]-(q.y??520))/e,d=f.map(p=>(p[0]-X)**2+(p[1]-Y)**2),i=d.indexOf(Math.min(...d));g=[...f.slice(i),...f.slice(0,i),f[i]]} // começa no ponto mais perto da entrada
  return g.map(([x,y])=>[(q.x??540)+x*e,(q.y??520)+y*e])}
function curva(p){ // curva suave por todos os pontos, sem passar do ponto nos cantos
  const lim=(x,y,m)=>{const n=Math.hypot(x,y),k=n>m?m/n:1;return[x*k,y*k]};let d=`M${p[0]}`
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,m=Math.hypot(c[0]-b[0],c[1]-b[1])/2.6,u=lim((c[0]-a[0])/6,(c[1]-a[1])/6,m),v=lim((e[0]-b[0])/6,(e[1]-b[1])/6,m)
    d+=`C${b[0]+u[0]} ${b[1]+u[1]} ${c[0]-v[0]} ${c[1]-v[1]} ${c[0]} ${c[1]}`}return d}
function montaLinha(){
  let lado=1,ox=0,oy=0,ent=[-30,1290];TR=[];const X={'1':1006,'-1':72}
  C.forEach((o,i)=>{
    const alt=o.L.reduce((a,L)=>a+L.h+(L.topo??6),0),B=o.linhaY??Math.min(1500,(o.y??CY)+alt/2+120),n=C[i+1],d=n&&(n.troca.dir||[0,1])
    if(i){const q=o.troca.dir||[0,1];ox+=q[0]*1080;oy+=q[1]*1920}
    let s;if(!n)s=null;else if(d[0])s=[d[0]>0?1080:0,1290];else{lado=ent[0]>540?-1:1;s=[X[lado],d[1]>0?1920:0]}
    if(o.traco&&!i)ent=[-30,Array.isArray(o.traco)?o.traco[0][1]:(o.traco.y??520)]
    const v=ent[1]<=0||ent[1]>=1920,P=[ent]
    if(o.traco){const fy=o.traco.y??520;if(!Array.isArray(o.traco)&&i&&ent[1]>fy+200){const l=ent[0]>540?1006:72;P.push([l,Math.min(ent[1]-60,fy+420)],[l,fy+140]);ent=[l,fy]} // vem de lado ou de baixo: sobe pela margem
      P.push(...forma(o,ent));if(s&&!Array.isArray(o.traco)){const y=(o.traco.y??520)+170*(o.traco.e||1.25);if(d[0])P.push([s[0]>540?980:100,y]);else if(d[1]>0)P.push([s[0]>540?900:180,y-10],[s[0],y+150])}} // pontos próprios [x,y] entre a entrada e a saída: a linha desenha uma forma
    else if(s&&d[0]&&v&&(ent[0]>540)==(s[0]>540))P.push([ent[0],B*.5],[ent[0]>540?1014:64,1150])
    else{if(v)P.push([ent[0],ent[1]<=0?B*.45:1920-(1920-B)*.5],...(ent[1]<=0?[[ent[0],B-120]]:[]),[ent[0]>540?930:150,B-6]);P.push([ent[0]>540?690:390,B+16],[ent[0]>540?390:690,B-10])
      if(s&&!d[0])P.push([s[0]>540?930:150,B+22],[s[0],d[1]>0?(B+1920)/2+60:B*.5])}
    if(s)P.push(s)
    const g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('d',curva(P));g.setAttribute('fill','none');g.setAttribute('stroke-linecap','round');g.setAttribute('stroke-width',LINHA.grossura)
    g.setAttribute('transform',`translate(${ox} ${oy})`);$('fiog').append(g);TR.push({g,n:g.getTotalLength(),ox,oy})
    if(s)ent=d[0]?[d[0]>0?0:1080,1290]:[s[0],d[1]>0?0:1920]
  })
}
function linha(t,i,bx,by){
  if(!TR)montaLinha();const o=C[i],n=C[i+1];let x=TR[i].ox,y=TR[i].oy
  if(n&&n.troca.a&&t>n.t0-n.troca.a){const k=.45*entra((t-n.t0+n.troca.a)/n.troca.a);x+=(TR[i+1].ox-x)*k;y+=(TR[i+1].oy-y)*k}
  if(i&&o.troca.b&&t<o.t0+o.troca.b){const k=.45*(o.troca.a?1:0)+(o.troca.a?.55:1)*sai((t-o.t0)/o.troca.b);x=mix(TR[i-1].ox,x,k);y=mix(TR[i-1].oy,y,k)}
  $('fiog').setAttribute('transform',`translate(${-x} ${-y})`);$('fio').style.filter=bx+by>.6?'url(#mb)':'none'
  const cor=DEST(o.mundo);$('fio').style.opacity=o.troca.tipo=='mural'?1-sai((t-o.t0)/.2):1
  TR.forEach((q,j)=>{const c=C[j],dur=Math.min((c.t1-c.t0)*.92,LINHA.tempo||1.5),k=j<i?1:j>i?0:meio((t-c.t0+.05)/dur)*.55+sai((t-c.t0+.05)/dur)*.45
    q.g.setAttribute('stroke',cor);q.g.setAttribute('stroke-dasharray',`${q.n*k} ${q.n+50}`);q.g.style.display=k>0.002&&Math.abs(j-i)<2?'block':'none'})
}
