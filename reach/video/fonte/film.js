const $=i=>document.getElementById(i),C={royal:'#001599',deep:'#000c5e',lift:'#1a30b4',peri:'#cdd2f5',pale:'#e9ebfb',paper:'#fbfbff',sky:'#0068d6'};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,p)=>a+(b-a)*p;
const E={in4:p=>p**4,out4:p=>1-(1-p)**4,out5:p=>1-(1-p)**5,io:p=>p<.5?4*p**3:1-(-2*p+2)**3/2,lin:p=>p,back:p=>1+2.4*(p-1)**3+1.4*(p-1)**2};
const S=(t,a,d,e='out4')=>E[e](clamp((t-a)/d));                       // progresso 0→1
const num=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const LEAD=.4;let WORDS=[],F,D,ICONS,LOGO;
const clean=s=>s.toLowerCase().replace(/[.,:!?]/g,'');
const w=(s,n=0)=>{const r=WORDS.filter(x=>clean(x.t)===s);if(!r[n])throw Error('palavra '+s+n);return r[n].a+LEAD};
const we=(s,n=0)=>WORDS.filter(x=>clean(x.t)===s)[n].b+LEAD;
const ic=(n,s)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
const logo=(h,c)=>`<svg style="display:block;height:${h}px;width:${h*535/166}px;color:${c}" viewBox="9 12 535 166"><path fill="currentColor" fill-rule="evenodd" d="${LOGO}"/></svg>`;
const el=(html,css='',cls='o')=>{const e=document.createElement('div');e.className=cls;e.style.cssText=css;e.innerHTML=html;$('ov').append(e);return e};
const put=(e,x=0,y=0,s=1,o=1,extra='')=>{e.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)}) ${extra}`;e.style.opacity=o;e.style.visibility=o<=0?'hidden':'visible'};
// câmara 3D: ponto do site (1600×900) no centro do ecrã, zoom e rotações
const R0=[800,450,1,0,0,0];let CAM=R0,SH={x:0,y:0};
const cam=(t,start,moves)=>{let c=R0.map((v,i)=>start[i]??v);for(const [a,d,to,e] of moves){const p=S(t,a,d,e||'io');if(p>0)c=c.map((v,i)=>mix(v,to[i]??R0[i],p))}CAM=c};
const camCSS=()=>{const k=1.2*CAM[2];return`translate(${(960+SH.x).toFixed(2)}px,${(540+SH.y).toFixed(2)}px) perspective(2100px) rotateX(${CAM[3].toFixed(3)}deg) rotateY(${CAM[4].toFixed(3)}deg) rotateZ(${CAM[5].toFixed(3)}deg) scale3d(${k.toFixed(4)},${k.toFixed(4)},${k.toFixed(4)}) translate(${(-CAM[0]).toFixed(2)}px,${(-CAM[1]).toFixed(2)}px)`};
const scr=(x,y,z=0)=>{const p=new DOMMatrix(camCSS()).transformPoint(new DOMPoint(x,y,z));return[p.x/p.w,p.y/p.w]};
// peça solta do site, no mesmo espaço 3D (z = altura acima do ecrã)
const on=(e,x,y,z,sc=1,o=1,ex='')=>{e.style.transformOrigin='0 0';e.style.transform=`${camCSS()} translate3d(${x}px,${y}px,${z}px) scale(${sc}) ${ex}`;e.style.opacity=o;e.style.visibility=o<=0?'hidden':'visible'};
// peça livre com a sua própria câmara
const vp=(e,rot,x,y,z,sc=1,o=1,ex='')=>{e.style.transform=`perspective(1900px) ${rot} translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) scale(${sc.toFixed(4)}) ${ex}`;e.style.opacity=o;e.style.visibility=o<=0?'hidden':'visible'};
// montagem: as peças do próprio site voam em 3D para o lugar
const asm=(t,els,a,st,f,d=.75)=>els.forEach((e,i)=>{const b=a+i*st,p=S(t,b,d,'out5'),q=1-p;if(t>b+d+.05){if(e.__asm){e.__asm=0;e.style.transform='';e.style.opacity='';F.requestAnimationFrame(()=>e.style.transition='')}return}
  e.__asm=1;e.style.transition='none';e.style.transform=`perspective(1300px) translate3d(${(f.x||0)*q}px,${(f.y||0)*q}px,${(f.z||0)*q}px) rotateX(${(f.rx||0)*q}deg) rotateY(${(f.ry||0)*q}deg) rotateZ(${(f.rz||0)*q}deg)`;e.style.opacity=t<b?0:S(t,b,d*.35,'lin')});
const chars=s=>[...s].map(c=>`<span class="ch">${c}</span>`).join('');
const flip=(t,e,a,st=.028,d=.55)=>e.querySelectorAll('.ch').forEach((c,i)=>{const b=a+i*st,p=S(t,b,d,'out5');c.style.transform=`perspective(900px) translate3d(0,${(1-p)*120}px,${(1-p)*-260}px) rotateX(${(1-p)*-100}deg)`;c.style.opacity=t<b?0:1});
const col=(a,b,p)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=f(a),B=f(b);return`rgb(${A.map((v,i)=>Math.round(mix(v,B[i],p))).join()})`};
const rc=s=>{const r=(typeof s==='string'?D.querySelector(s):s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,l:r.x,t:r.y,w:r.width,h:r.height}};
const scroll=y=>F.scrollTo({top:y,behavior:'instant'});
let CUR=null,RING=null;const cursor=(t,start,moves,clicks=[])=>{let c=[...start];for(const [a,d,to] of moves){const p=S(t,a,d,'io');if(p>0)c=c.map((v,i)=>mix(v,to[i]??1,p))}
  let s=1;for(const k of clicks){const q=t-k;if(q>-.08&&q<.22)s=q<0?1-.2*(q+.08)/.08:.8+.2*E.out4(q/.22);if(q>=0&&q<.5)RING=[c[0],c[1],q/.5]}CUR=[c[0],c[1],s,c[2]??1]};
const click=e=>{const r=e.getBoundingClientRect();e.dispatchEvent(new F.MouseEvent('click',{bubbles:true,cancelable:true,clientX:r.x+r.width*.4,clientY:r.y+r.height*.5}))};
const hover=(e,on,x)=>{const r=e.getBoundingClientRect();e.dispatchEvent(new F.PointerEvent(on?'pointerenter':'pointerleave',{pointerType:'mouse',clientX:r.x+r.width*(x??.6),clientY:r.y+r.height*.6}))};
const INX=(t,a,d=.42)=>[230*(1-S(t,a,d,'out4')),mix(.35,1,S(t,a,d*.45,'lin'))];
const OUTX=(t,b,d=.32)=>[-230*S(t,b-d,d,'in4'),1-S(t,b-d,d*.95,'in4')];
const seam=(t,s,inn=1,out=1)=>{const i=inn?INX(t,s.a):[0,1],o=out?OUTX(t,s.b):[0,1];return[i[0]+o[0],i[1]*o[1]]};
let SC=[];
function build(){
const site=(o)=>({site:1,...o});
SC=[
/* 1+2 abertura e processo: um só plano de câmara */
{id:'abertura',site:1,bg:C.royal,a:0,b:w('e',3)-.12,y:0,wipe:C.paper,
 stage(t){return col(C.royal,C.deep,S(t,w('promessa')-.15,.5,'lin'))},
 prep(){F.__intro=1;D.documentElement.classList.add('film');
  this.t1=el(chars('Um novo site'),'left:0;width:1920px;text-align:center;top:340px;font-size:250px;color:#fbfbff','k');
  this.t2=el(`<div style="display:flex;justify-content:center;align-items:center;gap:44px"><span>para a</span>${logo(124,C.peri)}</div>`,'left:0;width:1920px;top:620px;font-size:156px;color:#cdd2f5','k');
  this.p=[['padaria perto de mim',-560,-260,120],['advogado em Luanda',380,-330,-260],['ginásio no Talatona',-640,150,-320],['dentista ao sábado',270,90,140],['alugar gerador',-190,320,60]].map(q=>[el('<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#0068d6" stroke-width="3.2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15.500 15.500 6 6"/></svg>'+q[0],'left:960px;top:494px;transform-origin:0 0','pill'),...q.slice(1)]);
  this.btn=D.querySelector('.hero .btn')},
 ev(){const k=w('reais')+.18;return[[w('transformar')-.75,()=>D.documentElement.classList.remove('film')],[k-.45,()=>hover(this.btn,1,.7)],[k,()=>this.btn.style.transform='scale(.95)'],[k+.14,()=>this.btn.style.transform=''],[w('descemos')+.4,()=>hover(this.btn,0)]]},
 draw(t){const a=w('novo')-.12,x=w('estão')-.1,q=S(t,x,.26,'in4');
  flip(t,this.t1,a,.024,.5);put(this.t1,0,0,1+.6*q,1-q);
  const b=w('reach')-.3,p=S(t,b,.55,'out5');vp(this.t2,`rotateX(${(1-p)*70}deg)`,0,120*(1-p),-400*(1-p)+500*q,1,(t<b?0:1)*(1-q));
  const g=w('juntos')-.02,orb=mix(-16,16,S(t,w('pessoa')-.4,3,'lin'));this.p.forEach(([e,X,Y,Z],i)=>{const s=w('pessoa')-.42+i*.21,z=S(t,s,.5,'out5'),o=S(t,g+i*.02,.3,'in4');vp(e,`rotateY(${orb.toFixed(2)}deg)`,X*(1-o),Y*(1-o),mix(-900,Z,z)-600*o,1,(t<s?0:S(t,s,.12,'lin'))*(1-o),`rotateY(${((1-z)*-70).toFixed(1)}deg)`)});
  F.__intro=t<w('juntos')?1-S(t,.5,2.2,'io'):S(t,w('juntos')+.05,1.6,'io');
  const d=w('descemos')-.05,dep=w('depois')-.1,fim=w('fim')-.35,hb=t<d+.1?rc(this.btn):this.hb;this.hb=hb;
  if(t>d)D.getElementById('bar').style.opacity=1-S(t,d+.5,.3,'lin');
  let y=mix(0,1180,S(t,d,1.7,'io'));y=mix(y,1500,S(t,d+1.4,dep-d-1.2,'lin'));y=mix(y,2150,S(t,dep,1.3,'io'));y=mix(y,2300,S(t,dep+1.1,fim-dep-1,'lin'));y=mix(y,2980,S(t,fim,1.4,'io'));y=mix(y,3180,S(t,fim+1.2,2.6,'lin'));scroll(y);
  const cl=w('reais')+.18;
  cam(t,[800,350,.98,10,-30,-5],[[0,.9,[800,350,1.0,8,-20,-3],'lin'],[.45,2.3,[800,350,2.6,0,16,4]],[w('estão')-.1,1.3,[800,400,3.3,0,-14,0]],
   [w('juntos')-.1,1.5,[800,320,1.04,14,-28,-3]],[w('formam')+.35,1.3,[800,330,1.08,0,12,0]],[w('promessa')-.2,1.15,[800,450,.68,22,-32,7]],[w('transformar')-.25,1.2,[800,450,.84,8,20,-2]],
   [w('em',1)-.2,1.05,[hb.x-60,hb.y-10,2.25,4,-16,2]],[d-.05,1,[800,450,.74,38,6,-12]],[w('explicam')-.1,1.5,[800,450,.98,0,-10,0]],
   [w('primeiro')-.15,1.5,[1010,450,1.3,6,-24,2]],[dep-.05,1.5,[1010,440,1.12,-16,24,-2]],[w('segue')-.35,1.5,[1140,600,2.1,-22,-14,0]],[fim,1.4,[900,450,.8,18,-30,6]],[fim+1.3,2.6,[1040,450,1.25,2,16,0],'io']]);
  if(t>w('clientes')-.3&&t<d+.5)cursor(t,[hb.x+420,hb.y+260],[[w('clientes')-.3,.85,[hb.x+34,hb.y+12]],[d+.05,.4,[hb.x+200,hb.y+260,0]]],[cl]);}},
/* 3 prova */
{id:'prova',site:1,bg:C.paper,a:w('e',3)-.12,b:w('agora')-.08,y:4325,
 stage(t){return col(C.paper,C.royal,S(t,w('cliente',1)-.35,.4,'lin'))},
 prep(){D.querySelectorAll('.rise').forEach(e=>{e.classList.remove('rise')});this.n=D.getElementById('count');this.v=[...D.querySelectorAll('#views button')];this.g=el('1.000 USD','left:0;top:0;background:#0068d6;color:#fff;font-size:26px;padding:7px 16px 9px','tag');},
 ev(){return[[w('são',1)-.55,()=>F.__coins()],[w('campanha')+.1,()=>click(this.v[1])],[w('experiência')+.15,()=>click(this.v[2])]]},
 draw(t){this.n.textContent=num(200000*S(t,this.a+.1,w('mil')+.2-this.a,'io'));
  const n=rc('.proof h2'),c=rc('#coins'),cs=w('cliente',1)-.25;asm(t,this.v,cs+.1,.11,{z:-900,y:160,ry:80,rx:-20});const v=[0,1,2].map(i=>({x:150+433*i+213,y:4998+62-4325}));
  cam(t,[n.x+40,n.y-20,1.75,10,34,-5],[[this.a,w('mil')-this.a,[n.x+20,n.y-10,1.55,4,8,0],'lin'],[w('mil')-.05,.7,[n.x+10,n.y-30,1.95,0,-12,2]],[w('são',1)-.6,1.15,[c.x,c.y,1.65,50,0,-24]],[w('vale')-.55,1.2,[c.x-80,c.y+40,3,34,16,10]],
   [cs,1.25,[800,450,.78,24,-28,7]],[w('campanha')-.55,1,[v[1].x+40,v[1].y-60,1.5,12,-18,2]],[w('experiência')-.45,.9,[v[2].x-60,v[2].y-150,1.4,10,20,-2]],[w('não')-.1,.9,[800,450,.86,14,8,0]]]);
  const p=S(t,w('vale')-.02,.4,'out5'),o=1-S(t,cs-.05,.2,'in4');on(this.g,c.x-80-60,c.y-10,mix(-40,70,p),1,(t<w('vale')-.02?0:S(t,w('vale')-.02,.1,'lin'))*o,`rotateX(${(1-p)*-90}deg)`);
  const k1=w('campanha')+.1,k2=w('experiência')+.15;if(t>k1-1)cursor(t,[1500,960],[[k1-.95,.85,[v[1].x+60,v[1].y+18]],[k2-.75,.65,[v[2].x+60,v[2].y+18]]],[k1,k2]);}},
/* 4 serviços */
{id:'nome',site:1,bg:C.royal,a:w('agora')-.08,b:w('no',1)-.08,y:5435,
 prep(){this.i=D.getElementById('biz');this.L=[...D.querySelectorAll('.svc>button'),D.querySelector('.show')];this.m=el('<img src="img/fb.png" style="width:370px">','left:0;top:0;border-radius:14px;overflow:hidden')},
 ev(){return[[w('escreve')-.3,()=>this.i.focus({preventScroll:true})]]},
 draw(t){const a=w('escreve')-.1,b=we('negócio'),s='Padaria da Avó',n=Math.round(clamp((t-a)/(b-a))*s.length);
  if(this.i.value.length!==n){this.i.value=s.slice(0,n);this.i.dispatchEvent(new F.Event('input',{bubbles:true}))}
  asm(t,this.L,this.a+.12,.1,{z:-1000,y:260,rx:-75});
  const i=rc('#biz'),m=rc('#mock'),k=D.querySelector('#mock .card'),r=k?rc(k):m,ve=w('vê')-.1;
  cam(t,[800,470,.7,34,-20,9],[[this.a,1.9,[800,470,.8,20,-32,5],'lin'],[w('visitante')-.5,1.05,[i.x,i.y+10,2.4,8,-20,2]],[w('nome')-.1,1.1,[i.x-20,i.y+10,2.6,4,10,-1],'lin'],[ve,1.15,[860,520,.82,16,30,-5]],[w('dentro')-.1,1.3,[m.x-20,m.y-30,1.2,8,-24,3]]]);
  const u=S(t,w('marca',1)-.15,.75,'out5');on(this.m,r.l,r.t,mix(0,210,u),1,t<w('marca',1)-.15?0:1);
  if(t<ve+.4)cursor(t,[i.x+380,i.y+320],[[w('visitante')-.2,.55,[i.x-120,i.y+16]],[w('nome'),.4,[i.x+190,i.y+90]],[ve-.1,.3,[i.x+320,i.y+200,0]]],[w('escreve')-.3]);}},
...[['Facebook',C.sky,C.paper,'fb.png',860,1260,'no',1],['Instagram',C.paper,C.royal,'ig.png',960,1240,'no',2],['Google',C.royal,C.paper,'google.png',600,820,'na',0],['YouTube',C.deep,C.paper,'yt.png',680,810,'e',null]].map((q,i,A)=>({id:q[0],bg:q[1],
  a:(q[7]===null?w('youtube')-.25:w(q[6],q[7]))-.08,b:i<3?(A[i+1][7]===null?w('youtube')-.25:w(A[i+1][6],A[i+1][7]))-.08:w('deixa')-.08,
  prep(){this.k=el(chars(q[0]),`left:70px;top:${[690,130,640,60][i]}px;font-size:${[300,310,400,330][i]}px;color:${q[2]}`,'k');
   this.m=el(`<img src="img/${q[3]}" style="height:${q[4]}px;width:auto">`,`left:${q[5]}px;top:${i===3?340:(1080-q[4])/2}px`)},
  draw(t){const x=t-this.a,o=OUTX(t,this.b,.24),p=S(t,this.a,.55,'out5');flip(t,this.k,this.a-.06,.016,.42);put(this.k,o[0]*1.5-22*x,0,1,o[1]);
   vp(this.m,`rotateY(${mix(96,-20,p)+9*x}deg) rotateX(${mix(20,6,p).toFixed(2)}deg)`,o[0]+mix(420,0,p)-46*x,0,mix(-500,40,p),1,o[1])}})),
{id:'galeria',bg:C.royal,a:w('deixa')-.08,b:w('antes')-.1,wipe:C.deep,
 prep(){this.m=[['google.png',600],['fb.png',540],['ig.png',390],['yt.png',620]].map(q=>el(`<img src="img/${q[0]}" style="width:${q[1]}px">`,'left:0;top:0'));},
 // os quatro anúncios em roda, a câmara dá a volta por dentro
 draw(t){const x=t-this.a,q=S(t,w('passa')-.15,1.05,'io');this.m.forEach((e,i)=>{const h=e.offsetHeight,W=e.offsetWidth,s=S(t,this.a+i*.06,.6,'out5'),A=(i-1.5)*46+mix(58,-6,S(t,this.a,2.7,'lin'))-20*q,rad=mix(1050,820,q);
   e.style.left=960-W/2+'px';e.style.top=540-h/2+'px';vp(e,`rotateX(${mix(-14,4,q).toFixed(2)}deg) translateZ(${(-rad-200+520*q).toFixed(0)}px) rotateY(${A.toFixed(2)}deg)`,0,(1-s)*700,rad,1,S(t,this.a+i*.06,.12,'lin'),`rotateX(${(1-s)*-60}deg)`);e.style.zIndex=Math.round(1000*Math.cos(A*Math.PI/180))})}},
/* 5 contas */
{id:'contas',site:1,bg:C.deep,a:w('antes')-.1,b:w('os',1)-.1,y:6640,wipe:C.peri,
 prep(){D.querySelectorAll('.rise').forEach(e=>e.classList.remove('rise'));this.s=D.getElementById('d-budget');this.v0=+this.s.value;this.k=D.getElementById('take');this.d=[...D.querySelectorAll('.sim .dial')]},
 ev(){return[[w('gostou')+.1,()=>hover(this.k,1)],[w('pede')+.1,()=>{this.k.style.transform='scale(.95)'}],[w('pede')+.25,()=>{this.k.style.transform=''}]]},
 draw(t){const go=w('aqui',1)-.35;scroll(mix(6640,7110,S(t,go,1,'io')));
  const a=w('escolhe'),b=we('investir',1)+.1,v=Math.round(mix(this.v0,500000,S(t,a,b-a,'io'))/10000)*10000;
  if(+this.s.value!==v){this.s.value=v;this.s.dispatchEvent(new F.Event('input',{bubbles:true}))}
  asm(t,this.d,go+.1,.09,{x:-500,z:-500,ry:70});
  const h=rc('#h-sim'),d={x:400,y:7202-F.scrollY},r=rc('#results'),k=rc('#take'),dd=[...D.querySelectorAll('.out dd')].map(rc),fr=(v-this.s.min)/(this.s.max-this.s.min);
  const L=w('leads'),K=w('clientes',1),V=w('vendas');
  cam(t,[h.x+80,h.y+60,1.1,20,34,-6],[[this.a,2.5,[h.x+60,h.y+30,1.3,8,14,-2],'lin'],[go,1.15,[d.x+40,d.y+70,1.9,16,-28,4]],[a+.1,1.1,[d.x+60,d.y+50,2.2,8,-8,1],'lin'],[w('estimativa')-.6,1,[r.x+50,r.y,1.25,18,26,-3]],
   [L-.2,.6,[dd[0].x-60,dd[0].y,2.7,8,14,-1]],[K-.25,.65,[dd[1].x-40,dd[1].y,2.7,8,-14,1]],[V-.25,.6,[dd[2].x,dd[2].y,2.5,6,10,0]],[w('gostou')-.3,.8,[k.x+30,k.y,2.7,4,-20,2]],[w('pede')+.38,1.15,[800,450,.74,28,-30,8]]]);
  const X=mix(rc(this.s).l+14,rc(this.s).l+rc(this.s).w-14,fr),Y=rc(this.s).y+6;
  if(t>a-.8&&t<w('gostou')-.1)cursor(t,[X+200,Y+200,1],[[a-.75,.7,[X,Y,1]],[b+.15,.4,[X+60,Y+120,0]]],[a-.03]);
  if(t>=w('gostou')-.1)cursor(t,[k.x+260,k.y+190],[[w('gostou')-.1,.6,[k.x+50,k.y+10]]],[w('pede')+.12]);}},
/* 6 benefícios */
{id:'beneficios',site:1,bg:C.peri,a:w('os',1)-.1,b:w('no',4)-.1,y:8170,
 prep(){D.querySelectorAll('.rise').forEach(e=>e.classList.remove('rise'));this.l=[...D.querySelectorAll('#fold .leaf')];this.X=[915,1072,1228,1384];this.k=[w('abrem')+.2,w('cada',2)+.15,w('página')+.3,w('saber')-.1]},
 ev(){return this.k.map((k,i)=>[k,()=>click(this.l[i+1])])},
 draw(t){asm(t,this.l,this.a+.02,.07,{z:-1100,y:-260,ry:-95,rz:-14},.6);const X=this.X;
  cam(t,[800,450,.74,34,-24,10],[[this.a,1,[800,450,.84,20,-26,5]],[this.k[0]-.1,1,[900,470,1.12,10,-20,2]],[this.k[1]-.1,1,[960,460,1.22,8,14,-1]],[this.k[2]-.1,1.1,[1020,470,1.18,6,-12,1]],[this.k[3]-.15,1.1,[880,460,.88,18,24,-4]]]);
  cursor(t,[X[0]+240,900],this.k.map((k,i)=>[k-.45,.42,[X[i],560+i*24]]),this.k);}},
/* 7 pedido */
{id:'antigo',bg:C.pale,a:w('no',4)-.1,b:w('aqui',2)-.1,
 prep(){this.n=el(chars('10'),'left:90px;top:110px;font-size:760px;color:#001599;letter-spacing:-.075em','k');this.s=el(chars('perguntas juntas'),'left:122px;top:850px;font-size:124px;color:#001599','k');
  this.f=el('<img src="img/form.png">','left:1010px;top:-60px;width:820px;box-shadow:0 0 0 2px #cdd2f5','card')},
 draw(t){const s=seam(t,this),x=t-this.a,d=w('dez')-.05,p=S(t,this.a,.7,'out5');vp(this.f,`rotateX(${mix(40,14,p)}deg) rotateY(${mix(-60,-30,p)+4*x}deg) rotateZ(${mix(8,3,p)}deg)`,s[0],mix(200,-1050,S(t,this.a+.25,3,'io')),mix(-700,40,p),1,s[1]);
  flip(t,this.n,d,.09,.6);flip(t,this.s,d+.15,.018,.45);const o=OUTX(t,this.b);put(this.n,o[0]*1.2,0,1,o[1]);put(this.s,o[0]*1.2,0,1,o[1])}},
{id:'pedido',site:1,bg:C.royal,a:w('aqui',2)-.1,b:w('lado')-.08,y:9440,
 prep(){D.querySelectorAll('.rise').forEach(e=>e.classList.remove('rise'));this.f0=w('logótipo')+.35;this.k=[w('uma',3)-.02,w('vez',1)+.12,...[0,1,2,3,4,5,6,7].map(i=>this.f0+i*.21)];this.c=this.k[9]+.25;
  this.o=[...D.querySelectorAll('#quiz .opts button')];
  this.T=[['f-name','Ana Manuel',this.c+.05,.32],['f-email','ana@padariadaavo.ao',this.c+.42,.42],['f-phone','923 000 000',this.c+.89,.26]];this.send=this.c+1.36;
  this.r=[['goal','Objetivo','Aumentar vendas'],['wallet','Orçamento','150.000 a 350.000 AKZ'],['urgency','Prazo','Dentro de 30 dias']].map(q=>el(`<div style="width:190px;height:190px;border-radius:26px;background:${C.royal};color:#fff;display:grid;place-items:center">${ic(q[0],104)}</div><div><div style="font-size:44px;font-weight:560;color:#0068d6;letter-spacing:-.02em">${q[1]}</div><div style="font-size:60px;white-space:nowrap;font-weight:580;letter-spacing:-.05em;line-height:1.05">${q[2]}</div></div>`,'left:900px;top:0;width:940px;height:238px;border-radius:40px;background:#fbfbff;color:#001599;display:flex;align-items:center;gap:36px;padding:0 24px'));
  this.at=[w('objetivo'),w('orçamento',1),w('prazo')].map(x=>x-.12)},
 ev(){const ans=()=>{const b=[...D.querySelectorAll('#quiz [data-o]')][1]||[...D.querySelectorAll('#quiz [data-chip]')][1];b&&click(b)},sub=()=>D.querySelector('#quiz').requestSubmit();
  const L=[];this.k.forEach((k,i)=>{L.push([k,ans]);if(i>1)L.push([k+.13,sub])});L.push([this.send-.3,()=>hover(D.querySelector('#quiz .btn'),1,.6)],[this.send,sub]);return L.sort((a,b)=>a[0]-b[0])},
 draw(t){const d={x:578,y:508},k={x:1252,t:101};asm(t,this.o,this.a+.02,.05,{z:-800,y:220,rx:-80},.55);
  for(const [id,s,a,l] of this.T){const e=D.getElementById(id);if(!e||t<a)continue;const v=s.slice(0,Math.round(clamp((t-a)/l)*s.length));if(e.value!==v){e.value=v;e.dispatchEvent(new F.Event('input',{bubbles:true}))}}
  const out=this.at[0]-.2,B=t>this.c+.05&&t<this.send+.02&&D.querySelector('#quiz .btn');if(B)this.B=rc(B);const b=this.B||{x:300,y:760},fe=D.getElementById('f-email');if(fe)this.fe=rc(fe);const f=this.fe||d;
  cam(t,[d.x+60,d.y,.9,26,30,-7],[[this.a,.8,[d.x+30,d.y,1.2,8,16,-2]],[this.k[0]+.1,.9,[d.x+20,d.y,1.3,6,-14,1]],[w('logótipo')-.25,.9,[k.x-60,k.t+230,1.75,8,-26,3]],[this.f0+.5,1.3,[k.x-40,k.t+250,1.6,4,12,-1]],[this.c-.12,.75,[f.x+20,f.y+30,1.36,12,-20,2]],[this.c+.8,.7,[f.x,f.y+80,1.45,6,12,0]],[out,.9,[800,450,.74,12,34,-3]]]);
  SH.x=INX(t,this.a)[0]-430*S(t,out,.9,'io')+OUTX(t,this.b)[0];
  const o=OUTX(t,this.b);this.r.forEach((e,i)=>{const p=S(t,this.at[i],.6,'out5');vp(e,`rotateY(${mix(80,-14,p)}deg)`,mix(-700,0,p)+o[0],130+i*290,mix(-600,60,p),1,(t<this.at[i]?0:S(t,this.at[i],.1,'lin'))*o[1])});
  const q0=[330,560],q1=this.k[1]>t?[578,540]:[578,520];
  if(t<this.f0+.1)cursor(t,[d.x+420,d.y+420],[[this.k[0]-.6,.52,[d.x+10,d.y+18]],[this.k[1]-.4,.32,[d.x+20,d.y+40]],[this.f0-.3,.35,[d.x+300,d.y+300,0]]],this.k.slice(0,2));
  if(t>this.c)cursor(t,[f.x+300,f.y+260,0],[[this.c+.1,.3,[f.x+60,f.y+20]],[this.send-.5,.42,[b.x+30,b.y+10]],[this.send+.25,.4,[b.x+200,b.y+200,0]]],[this.send]);}},
/* 8 lado a lado: dois ecrãs no espaço, depois três painéis que viram */
{id:'lado',bg:C.deep,a:w('lado')-.08,b:w('e',14)-.05,wipe:C.royal,
 prep(){const im=(k,i,l,c)=>`<div style="position:absolute;inset:0;overflow:hidden;border-radius:26px;backface-visibility:hidden;${k==='b'?'':''}" class="face ${k}"><img src="img/${k}-d${i}.png" style="width:1500px"></div><div class="tag face" style="${k==='b'&&i?'right':'left'}:0;top:-112px;background:${c};color:#fff;font-size:58px;backface-visibility:hidden${k==='b'&&i?';left:auto;transform:rotateY(180deg)':''}">${l}</div>`;
  const css='left:210px;top:150px;width:1500px;height:844px;transform-style:preserve-3d';this.O=el(im('a',0,'Atual',C.lift),css);this.N=el(im('b',0,'Proposta',C.sky),css);
  this.F=[1,2,3].map(i=>{const e=el(im('a',i,'Atual',C.lift)+im('b',i,'Proposta',C.sky),css);e.querySelector('.b').style.transform='rotateY(180deg)';const g=e.lastElementChild;g.style.right='auto';g.style.left='0';g.style.transform='translateX(1500px) translateX(-100%) rotateY(180deg)';return e})},
 draw(t){const T=w('este',1)-.15,P=w('proposta')-.12,at=[w('mesma',0)-.08,w('mesma',1)-.08,w('outra')-.08],a=S(t,this.a,.9,'out5'),b=S(t,T,.8,'io'),c=S(t,P-.02,.62,'io'),x=t-this.a,D0=t<at[0];
  const go=(e,q)=>{e.style.transform=`perspective(2000px) translate3d(${q[0]}px,${q[1]}px,${q[2]}px) rotateX(${q[3]}deg) rotateY(${q[4]}deg) rotateZ(${q[5]||0}deg)`},m3=(A,B,C_)=>A.map((v,i)=>mix(mix(v,B[i],b),C_[i],c));
  go(this.O,m3([mix(-1500,-560,a)+14*x,0,mix(-1600,-1150,a),6,mix(90,34,a)-2*x,0],[0,0,-190+20*(t-T),5,-6,0],[-1900,0,-900,0,80,0]));go(this.N,m3([mix(1500,560,a)-14*x,0,mix(-1600,-1150,a),6,mix(-90,-34,a)+2*x,0],[1500,0,-1300,6,-62,0],[0,0,-60+26*Math.max(0,t-P),4,mix(0,7,clamp(t-P)),0]));
  this.O.style.visibility=this.N.style.visibility=D0?'visible':'hidden';this.O.style.zIndex=c>.5?1:2;this.N.style.zIndex=c>.5?2:1;
  this.F.forEach((e,i)=>{const s=at[i],z=at[i+1]??this.b,v=t>=s&&t<z;e.style.visibility=v?'visible':'hidden';e.querySelectorAll('.face').forEach(f=>f.style.visibility=v?'visible':'hidden');if(!v)return;
   const p=S(t,s+.06,i===2?.5:.6,'io'),n=INX(t,s,.36)[0];go(e,[n,0,-190-560*Math.sin(p*Math.PI)+30*(t-s),mix(8,3,p),mix(16,-188,p)-6*(t-s),mix(-2,1,p)])})}},
{id:'peso',bg:C.royal,a:w('e',14)-.05,b:w('este',2)-.1,
 prep(){this.r=[['Atual',164,C.lift,C.paper],['Proposta',94,C.paper,C.royal]].map((q,i)=>[el(`<div style="position:absolute;inset:0;background:${q[2]};border-radius:22px"></div><span class="k" style="left:50px;top:52px;font-size:92px;color:${q[3]}">${q[0]}</span><span class="k" style="right:46px;top:52px;font-size:92px;color:${q[3]};font-variant-numeric:tabular-nums"></span>`,`left:120px;top:${150+i*250}px;width:${1680*q[1]/164}px;height:210px;transform-origin:0 50%`),q[1]]);
  this.k=el(chars('43% mais leve'),'left:112px;top:690px;font-size:240px;color:#fbfbff','k')},
 draw(t){const o=OUTX(t,this.b),at=[this.a+.05,w('animações')-.15];this.r.forEach((r,i)=>{const p=S(t,at[i],.8,'out5');vp(r[0],`rotateX(${mix(-80,0,p)}deg) rotateY(${mix(40,8,p)}deg)`,o[0],0,mix(-500,0,p),1,t<at[i]?0:o[1]);r[0].firstChild.style.clipPath=`inset(0 ${(1-p)*100}% 0 0 round 22px)`;r[0].lastChild.textContent=Math.round(r[1]*p)+' KB'});
  flip(t,this.k,w('mais',2)-.14,.022,.5);put(this.k,o[0],0,1,o[1])}},
/* 9 fecho */
{id:'mostra',bg:C.pale,a:w('este',2)-.1,b:w('e',15)-.05,
 prep(){this.m=[0,1,2,3,4,5,6,7].map(i=>el(`<img src="img/p${i}.jpg">`,'left:510px;top:287px;width:900px;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px #0015991a'))},
 // o site inteiro abre-se em camadas e a câmara dá a volta
 draw(t){const x=t-this.a,o=OUTX(t,this.b),e=S(t,this.a+.05,1.5,'out5'),q=S(t,w('em',3)-.3,1.5,'io');this.m.forEach((m,i)=>{const n=i-3.5;vp(m,`translateZ(${mix(-700,-1150,e)}px) rotateX(${mix(20,mix(56,40,q),e)}deg) rotateZ(${mix(0,mix(-38,-24,q)-3*x,e)}deg)`,o[0]+n*mix(0,-250,e)*mix(1,1.15,q),n*mix(0,-60,e),n*mix(6,190,e),1,o[1]);m.style.zIndex=i})}},
{id:'deck',bg:C.deep,a:w('e',15)-.05,b:w('se',0)-.1,wipe:C.royal,
 prep(){this.m=[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>el(`<img src="img/s-${String(i).padStart(2,'0')}.jpg">`,'left:0;top:0;width:640px;border-radius:14px;overflow:hidden'));this.w=el('','left:0;top:0;width:1920px;height:1080px;transform-style:preserve-3d');this.m.forEach(e=>this.w.append(e));$('ov').style.perspective='2200px'},
 draw(t){const g=w('apresentação')-.15,p=S(t,g,1.7,'out5'),x=t-this.a,q=S(t,w('mesma',2)-.2,3.4,'io');
  // o slide da capa chega sozinho e a câmara recua para mostrar a apresentação toda
  this.w.style.transform=`translate3d(${mix(0,-60,p)}px,${mix(0,40,p)}px,${mix(620,mix(-640,-470,q),p)}px) rotateX(${mix(0,38,p)}deg) rotateZ(${mix(0,-24,p)}deg) translateX(${-70*q}px)`;
  this.m.forEach((e,i)=>{const c=i%4,r=Math.floor(i/4),cx=960-320+(c-1.5)*690,cy=540-180+(r-1)*400,s=i?S(t,g+.12+i*.045,.6,'out5'):1,first=INX(t,this.a);
   put(e,mix(640,cx,p)+(i?260*(1-s):first[0]*(1-p)),mix(360,cy,p),1,i?(t<g+.12+i*.045?0:S(t,g+.12+i*.045,.12,'lin')):first[1])})}},
{id:'fim',site:1,bg:C.royal,a:w('se',0)-.1,b:0,y:0,
 prep(){F.__intro=0;D.documentElement.classList.add('film');
  this.k=el(chars('Vamos conversar'),'left:0;width:1920px;text-align:center;top:690px;font-size:190px;color:#fbfbff','k');this.s=el('Proposta de Afonso Fernandes','left:0;width:1920px;text-align:center;top:905px;font-size:46px;letter-spacing:-.02em;color:#cdd2f5','k')},
 draw(t){F.__intro=S(t,this.a+.1,1.6,'io');cam(t,[800,330,2.4,10,34,6],[[this.a,1.9,[800,440,1.0,0,-12,0],'io'],[this.a+1.7,1.6,[800,440,.97,0,0,0]],[this.a+3,3,[800,440,.94,0,0,0],'lin']]);
  const a=w('vamos')-.1,p=S(t,a,.5,'out5'),q=S(t,w('obrigado')-.05,.5,'out5');flip(t,this.k,a,.022,.55);put(this.k,0,0,1,1);put(this.s,0,40*(1-q),1,t<w('obrigado')-.05?0:1)}}
];
const END=WORDS[WORDS.length-1].b+LEAD+2.7;SC[SC.length-1].b=END;window.DUR=END;
SC.forEach((s,i)=>{if(i&&Math.abs(s.a-SC[i-1].b)>1e-6)throw Error('junta '+s.id+' '+SC[i-1].b+' '+s.a);s.evs=s.ev?null:[]});
}
/* legendas */
const STOP=new Set('a o e é à de do da dos no na num os as um uma que com para em se quer é mais por não só este esta'.split(' '));let CAPS=[];
function captions(){let f=[],all=[];WORDS.forEach((x,i)=>{f.push(x);if(/[.,:!?]$/.test(x.t)||i===WORDS.length-1){all.push(f);f=[]}});
 for(const p of all){let g=[],o=[];p.forEach((x,i)=>{g.push(x);const len=g.reduce((s,y)=>s+y.t.length+1,0),left=p.length-1-i;if((g.length>=3||len>16)&&!(STOP.has(clean(x.t))&&left&&g.length<4)&&left!==1||!left){o.push(g);g=[]}});CAPS.push(...o)}
 CAPS=CAPS.map((g,i)=>({a:g[0].a+LEAD-.03,e:g[g.length-1].b+LEAD,s:g.map(x=>x.t).join(' ').replace(/[.,:]$/,'')}));CAPS.forEach((c,i)=>{const n=CAPS[i+1];c.b=n&&n.a-c.e<.5?n.a:c.e+.3;const z=SC.find(k=>c.a>=k.a-.2&&c.a<k.b-.2);if(z)c.b=Math.min(c.b,z.b)})}
const MUTE=()=>[[w('novo')-.3,w('estão')-.1],[w('mais',2)-.2,w('este',2)-.1],[w('vamos')-.1,w('obrigado')-.05]];
let mute;
/* onda de pontos: a retícula do site enche o ecrã da direita para a esquerda */
const wx=$('wipe').getContext('2d');function wipe(t,s){wx.clearRect(0,0,1920,1080);if(!s.wipe)return;const d=.5,p=clamp((t-(s.b-d))/d);if(p<=0)return;
 const g=64,q0=E.lin(p);wx.fillStyle=s.wipe;wx.beginPath();for(let y=0,r=0;y<1080+g;y+=g*.866,r++)for(let x=r%2?g/2:0;x<1920+g;x+=g){const q=q0*1.75-(1-x/1920)*.72;if(q<=0)continue;const R=Math.min(1,q)**1.3*g*.66;wx.moveTo(x+R,y);wx.arc(x,y,R,0,7)}wx.fill()}
window.film={async init(words){WORDS=words;F=$('f').contentWindow;D=F.document;ICONS=F.eval('ICONS');LOGO=D.querySelector('#logo-path,#logo path').getAttribute('d');await document.fonts.load('560 40px H');build();captions();mute=MUTE();
  const st=D.createElement('style');st.textContent='.wa{display:none!important}.film .bar,.film .hero-text{visibility:hidden}.film .ln>span,.film .hero-side{animation:none!important}::-webkit-scrollbar{display:none}.rise{transition:none!important}*{caret-color:#0068d6;scroll-behavior:auto!important}#quiz h3:focus,#biz:focus{outline:none!important}';D.head.append(st);
  return{dur:DUR,sc:SC.map(s=>({id:s.id,a:s.a,b:s.b,site:!!s.site,wipe:!!s.wipe})),caps:CAPS}},
 async prep(i){const s=SC[i];$('ov').innerHTML='';$('ov').style.perspective='';D.documentElement.classList.toggle('late',i>0);if(i&&s.id!=='fim'){D.getElementById('bar').style.display='none'}if(s.site)scroll(s.y);s.prep&&s.prep();s.evs=(s.ev?s.ev():[]).map(e=>[...e]);
  await Promise.all([...$('ov').querySelectorAll('img')].map(m=>m.decode()))},
 draw(i,t){const s=SC[i];document.body.style.background=s.bg;SH={x:0,y:0};CUR=null;RING=null;while(s.evs.length&&s.evs[0][0]<=t)s.evs.shift()[1]();
  if(s.site&&i&&s.id!=='pedido'){SH.x=INX(t,s.a)[0]+(s.wipe?0:OUTX(t,s.b)[0])}
  s.draw(t);if(s.stage)document.body.style.background=s.stage(t);$('cam').style.visibility=s.site?'visible':'hidden';if(s.site){$('scr').style.transform=camCSS();$('scr').style.boxShadow=s.id==='fim'||(s.id==='abertura'&&t<w('promessa')-.1)?'none':''}
  const c=$('cur').firstElementChild,g=$('ring');if(CUR&&!(s.wipe&&t>s.b-.22)){const[x,y]=scr(CUR[0],CUR[1]);c.style.transform=`translate(${x-15}px,${y-8}px) scale(${CUR[2]})`;c.style.opacity=CUR[3];
   if(RING){const p=E.out4(RING[2]);g.style.transform=`translate(${x-90}px,${y-90}px) scale(${mix(.2,1.15,p)})`;g.style.opacity=1-RING[2];g.style.borderWidth=mix(22,3,p)+'px'}else g.style.opacity=0}else c.style.opacity=g.style.opacity=0;
  wipe(t,s);const q=CAPS.find(c=>t>=c.a&&t<c.b),m=mute.some(r=>t>=r[0]&&t<r[1]);$('cap').innerHTML=q&&!m?`<span style="transform:translateX(-50%) scale(${mix(.94,1,S(t,q.a,.12))})">${q.s}</span>`:''}};
