// Fonte dos ícones 3D. O ficheiro que o vídeo usa é site/icones3d.js, já montado com o three.js (licença MIT).
// Para refazer: npm i three esbuild && npx esbuild src/icones3d.fonte.js --bundle --minify --format=iife --outfile=site/icones3d.js
import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,Shape,Path,ExtrudeGeometry,CylinderGeometry,TorusGeometry,SphereGeometry,LatheGeometry,SplineCurve,Vector2,MeshPhysicalMaterial,MeshStandardMaterial,DirectionalLight,PointLight,PMREMGenerator,Color,NeutralToneMapping} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const PI=Math.PI
let M // materiais da peça que está a ser montada: a = principal, b = secundário, c = escuro
const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m}
const ext=(s,d=.42,m=M.a,b=.09)=>{const g=new ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:7,curveSegments:40});g.translate(0,0,-d/2);return new Mesh(g,m)}
const cx=(w,h,d,r=.12,m=M.a)=>new Mesh(new RoundedBoxGeometry(w,h,d,7,Math.min(r,w/2,h/2,d/2)),m.lado||m)
const cil=(r1,r2,h,m=M.a)=>new Mesh(new CylinderGeometry(r1,r2,h,72),m.lado||m)
const aro=(R,r,m=M.a,arc=2*PI)=>new Mesh(new TorusGeometry(R,r,28,90,arc),m.lado||m)
const bola=(r,m=M.a)=>new Mesh(new SphereGeometry(r,48,32),m.lado||m)
// polígono com cantos redondos
const pol=(P,r=.14)=>{const s=new Shape(),n=P.length;P.forEach((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),q=Math.min(r,la/2,lb/2)
  const u=[p[0]+(a[0]-p[0])*q/la,p[1]+(a[1]-p[1])*q/la],v=[p[0]+(b[0]-p[0])*q/lb,p[1]+(b[1]-p[1])*q/lb];i?s.lineTo(...u):s.moveTo(...u);s.quadraticCurveTo(p[0],p[1],...v)});s.closePath();return s}
const ret=(w,h,r)=>pol([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],r)
const furo=(s,x,y,r)=>{const p=new Path();p.absarc(x,y,r,0,2*PI,true);s.holes.push(p);return s}
const roda=(n,R,r,f=0)=>[...Array(n*2)].map((_,i)=>{const a=PI/2+f+i*PI/n,q=i%2?r:R;return[Math.cos(a)*q,Math.sin(a)*q]})
// perfil suave para peças torneadas; o fundo fica plano
const liso=P=>[...new SplineCurve(P.slice(0,-1).map(q=>new Vector2(...q))).getPoints(60),new Vector2(...P.at(-1))]
// cada ícone cabe num cubo de lado 2,4. Pode devolver uma função (t) para ter vida própria
const I={
 play(g){add(g,cx(2.3,2.3,.5,.24));add(g,ext(pol([[-.42,-.6],[.68,0],[-.42,.6]],.16),.2,M.b,.06),0,0,.36)},
 coracao(g){const s=new Shape();s.moveTo(0,-1);s.bezierCurveTo(-.5,-.62,-1.12,-.1,-1.12,.4);s.bezierCurveTo(-1.12,1.12,-.25,1.2,0,.55);s.bezierCurveTo(.25,1.2,1.12,1.12,1.12,.4);s.bezierCurveTo(1.12,-.1,.5,-.62,0,-1);add(g,ext(s,.4,M.a,.2));return t=>{const k=t*1.25%1,p=Math.exp(-k*9)*Math.sin(k*26);g.scale.setScalar(1+.07*p)}},
 estrela(g){add(g,ext(pol(roda(5,1.2,.58),.16),.34,M.a,.14))},
 visto(g){add(g,cil(1.2,1.2,.42),0,0,0,PI/2);add(g,ext(pol([[-.66,.02],[-.42,.26],[-.16,0],[.42,.56],[.66,.32],[-.16,-.5]],.07),.16,M.b,.05),0,0,.3)},
 raio(g){add(g,ext(pol([[.3,1.25],[-.8,-.18],[-.08,-.18],[-.34,-1.25],[.8,.26],[.06,.26]],.09),.36,M.a,.1))},
 sino(g){const p=liso([[0,1.02],[.3,.98],[.62,.72],[.74,.3],[.78,-.25],[.92,-.55],[1.08,-.72],[1.06,-.84],[.9,-.86],[0,-.86]]),s=new Group();add(s,new Mesh(new LatheGeometry(p,72),M.a.lado||M.a));add(s,bola(.25,M.b),0,-.98);add(s,aro(.17,.07,M.a),0,1.14);g.add(s);return t=>{s.rotation.z=.22*Math.sin(t*9)*Math.exp(-(t%2.4)*1.6)}},
 guardar(g){add(g,ext(pol([[-.74,1.1],[.74,1.1],[.74,-1.1],[0,-.5],[-.74,-1.1]],.14),.36,M.a,.1))},
 cursor(g){add(g,ext(pol([[-.8,1.15],[-.8,-.8],[-.34,-.36],[.02,-1.16],[.4,-.98],[.05,-.2],[.68,-.16]],.09),.3,M.a,.09))},
 balao(g){add(g,ext(pol([[-1.12,.95],[1.12,.95],[1.12,-.55],[-.2,-.55],[-.72,-1.1],[-.66,-.55],[-1.12,-.55]],.28),.4,M.a,.1));const b=[-.52,0,.52].map(x=>add(g,bola(.16,M.b),x,.2,.34));return t=>b.forEach((q,i)=>q.position.y=.2+.14*Math.max(0,Math.sin(t*6-i*.9)))},
 relogio(g){add(g,cil(1.16,1.16,.4),0,0,0,PI/2);add(g,cil(.94,.94,.06,M.b),0,0,.2,PI/2);const m=new Group(),h=new Group();add(m,cx(.1,.7,.08,.04,M.c),0,.3);add(h,cx(.13,.46,.08,.04,M.c),0,.19);add(g,m,0,0,.29);add(g,h,0,0,.26);add(g,bola(.1,M.a),0,0,.31);return t=>{m.rotation.z=-t*2.6;h.rotation.z=-1.9-t*2.6/12}},
 etiqueta(g){add(g,ext(furo(pol([[-1.1,.1],[-.35,.86],[1.1,.86],[1.1,-.86],[-.35,-.86],[-1.1,-.1]],.16),-.52,0,.17),.24,M.a,.08));add(g,aro(.26,.05,M.b),-.52,0,0);add(g,cx(.9,.14,.08,.04,M.b),.42,.22,.24);add(g,cx(.6,.14,.08,.04,M.b),.27,-.18,.24)},
 lupa(g){const s=new Group();add(s,aro(.72,.17));add(s,cil(.66,.66,.07,M.v),0,0,0,PI/2);add(s,cil(.17,.2,.9,M.b),0,-1.32,0);add(g,s,-.22,.32,0,0,0,.72)},
 cadeado(g){add(g,cx(1.8,1.35,.62,.2),0,-.45);const a=new Group();add(a,aro(.56,.15,M.b,PI),0,.42);add(a,cil(.15,.15,.44,M.b),-.56,.24);add(a,cil(.15,.15,.44,M.b),.56,.24);g.add(a);add(g,cil(.18,.18,.1,M.c),0,-.32,.31,PI/2);add(g,cx(.13,.4,.1,.04,M.c),0,-.54,.31)},
 engrenagem(g){const s=new Shape(),n=9;for(let i=0;i<n;i++){const a=i*2*PI/n,d=2*PI/n;[[0,.88],[.18,.88],[.28,1.14],[.62,1.14],[.72,.88]].forEach(([u,r],k)=>{const x=Math.cos(a+u*d)*r,y=Math.sin(a+u*d)*r;i||k?s.lineTo(x,y):s.moveTo(x,y)})}s.closePath();furo(s,0,0,.4);const m=add(g,ext(s,.36,M.a,.07));add(g,aro(.42,.09,M.b),0,0,.24);return t=>m.rotation.z=t*.9},
 cubo(g){for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])add(g,cx(.92,.92,.92,.14,x*y*z>0?M.a:M.b),x*.5,y*.5,z*.5);return t=>{const k=.5+.13*(1+Math.sin(t*2-1.57))/2;g.children.forEach(c=>['x','y','z'].forEach(e=>c.position[e]=Math.sign(c.position[e])*k))}},
 moeda(g){add(g,cil(1.16,1.16,.3),0,0,0,PI/2);for(const z of[1,-1]){add(g,aro(.98,.06,M.b),0,0,z*.15);const e=new Group();add(e,aro(.42,.085,M.b,PI*1.42),.08,0,0,0,0,PI*.29);add(e,cx(.62,.1,.09,.03,M.b),-.18,.12);add(e,cx(.62,.1,.09,.03,M.b),-.18,-.12);add(g,e,0,0,z*.17,0,z<0?PI:0)}},
 grafico(g){const b=[.7,1.15,1.65,2.2].map((h,i)=>{const m=add(g,cx(.44,h,.44,.1,i==3?M.a:M.b),-.87+i*.58,-1.1+h/2);m.userData.h=h;return m});return t=>b.forEach((m,i)=>{const k=1-Math.pow(1-Math.min(1,Math.max(.02,(t-i*.12)/.6)),4);m.scale.y=k;m.position.y=-1.1+m.userData.h*k/2})},
 seta(g){add(g,ext(pol([[0,1.2],[1.05,.1],[.42,.1],[.42,-1.15],[-.42,-1.15],[-.42,.1],[-1.05,.1]],.14),.36,M.a,.1))},
 lampada(g){add(g,bola(.84,M.v),0,.36);add(g,bola(.3,M.a),0,.36);add(g,cil(.05,.05,.8,M.b),0,-.2);add(g,cil(.4,.34,.26,M.b),0,-.62);add(g,cil(.36,.36,.12,M.a),0,-.82);add(g,cil(.32,.2,.22,M.b),0,-1)},
 camara(g){add(g,cx(2.3,1.55,.7,.22),0,-.08);add(g,cx(.75,.34,.5,.1),-.45,.8);add(g,cil(.6,.64,.4,M.b),0,-.08,.45,PI/2);add(g,cil(.44,.44,.1,M.c),0,-.08,.64,PI/2);add(g,bola(.3,M.v),0,-.08,.6);add(g,bola(.1,M.b),.85,.44,.34)},
 utilizador(g){add(g,bola(.58),0,.6);const p=liso([[0,.02],[.45,0],[.84,-.24],[1.04,-.7],[1.04,-.98],[.94,-1.08],[0,-1.08]]);const m=add(g,new Mesh(new LatheGeometry(p,72),M.a.lado||M.a));m.scale.z=.62},
 foguete(g){const s=new Group(),p=liso([[0,1.3],[.2,1.08],[.42,.62],[.5,.1],[.44,-.45],[.3,-.72],[0,-.72]]);add(s,new Mesh(new LatheGeometry(p,72),M.b.lado||M.b));add(s,aro(.2,.07),0,.34,.45);add(s,bola(.17,M.c),0,.34,.4);for(let i=0;i<3;i++){const h=new Group();add(h,ext(pol([[.36,-.05],[.92,-.62],[.92,-.95],[.34,-.6]],.08),.08,M.a,.05));h.rotation.y=PI/2+i*2*PI/3;s.add(h)}const f=add(s,new Mesh(new SphereGeometry(.24,32,24),M.f),0,-.95);add(g,s,0,0,0,0,0,-.5);return t=>f.scale.set(1,1.7+.4*Math.sin(t*31)+.2*Math.sin(t*47),1)},
 caixa(g){add(g,cx(1.9,1.4,1.5,.1),0,-.4);const t1=add(g,cx(2.05,.34,1.65,.1,M.a),0,.48);const l=add(g,cx(.34,1.42,1.54,.04,M.b),0,-.4),l2=add(g,cx(.36,.38,1.69,.04,M.b),0,.48),n=new Group();add(n,aro(.27,.085,M.b),-.28,.1,0,0,0,.4);add(n,aro(.27,.085,M.b),.28,.1,0,0,0,-.4);add(g,n,0,.78)},
 nota(g){add(g,bola(.36),-.62,-.8).scale.set(1.15,.85,.8);add(g,bola(.36),.72,-.58).scale.set(1.15,.85,.8);add(g,cil(.09,.09,1.75,M.b),-.3,.02);add(g,cil(.09,.09,1.75,M.b),1.04,.24);add(g,ext(pol([[-.39,.74],[1.13,.98],[1.13,1.32],[-.39,1.08]],.06),.16,M.a,.04))},
 alvo(g){[[1.16,M.a],[.84,M.b],[.52,M.a],[.22,M.b]].forEach(([r,m],i)=>add(g,cil(r,r,.24+i*.13,m),0,0,0,PI/2));const d=new Group();add(d,cil(.05,.05,1.5,M.c),0,.75);add(d,cx(.34,.4,.04,.02,M.a),0,1.4);add(g,d,0,0,.3,1.05,0,-.55);return t=>{const k=Math.min(1,Math.max(0,(t-.35)/.16));d.position.set(.9*(1-k),.9*(1-k),.3+2*(1-k));d.visible=k>0}},
}
const clar=(h,k)=>new Color(h).lerp(new Color(k>0?'#ffffff':'#000000'),Math.abs(k))
function materiais(tipo,cor,claro,escuro){
  const P=o=>new MeshPhysicalMaterial(o),v=P({color:clar(claro,.2),transparent:true,opacity:.26,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:1.7,depthWrite:false}),f=new MeshStandardMaterial({color:'#000',emissive:clar(cor,.25),emissiveIntensity:2.4})
  if(tipo=='metal')return{a:P({color:cor,metalness:1,roughness:.17,envMapIntensity:1.5}),b:P({color:clar(claro,-.06),metalness:1,roughness:.14,envMapIntensity:1.35}),c:P({color:escuro,metalness:.8,roughness:.3}),v,f}
  if(tipo=='vidro')return{a:P({color:cor,transparent:true,opacity:.58,roughness:.04,clearcoat:1,envMapIntensity:.95,emissive:cor,emissiveIntensity:.3}),b:P({color:claro,roughness:.12,clearcoat:1,envMapIntensity:.7}),c:P({color:escuro,roughness:.2,clearcoat:1}),v,f}
  if(tipo=='neon'){const corpo=P({color:clar(escuro,-.35),roughness:.3,metalness:.2,clearcoat:.7,envMapIntensity:.22}),luz=new MeshStandardMaterial({color:'#000',emissive:clar(cor,.1),emissiveIntensity:1.25}),luz2=new MeshStandardMaterial({color:'#000',emissive:clar(claro,0),emissiveIntensity:1.3})
    const a=[corpo,luz],b=[luz2,luz2];a.lado=P({color:clar(escuro,-.3),roughness:.18,metalness:.3,clearcoat:1,envMapIntensity:.5,emissive:cor,emissiveIntensity:.5});b.lado=luz2;return{a,b,c:corpo,v,f}}
  return{a:P({color:clar(cor,-.2),emissive:cor,emissiveIntensity:.16,roughness:.42,clearcoat:.5,clearcoatRoughness:.2,envMapIntensity:.42}),b:P({color:claro,roughness:.4,clearcoat:.4,envMapIntensity:.55}),c:P({color:escuro,roughness:.4,clearcoat:.5}),v,f}
}
let R,S,K,env,L1;const LADO=720,feitos={}
function arranca(){R=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(LADO,LADO,false);R.toneMapping=NeutralToneMapping;R.toneMappingExposure=1;S=new Scene();K=new PerspectiveCamera(24,1,.1,40);K.position.set(0,.35,8.6);K.lookAt(0,0,0)
  const p=new PMREMGenerator(R);S.environment=p.fromScene(new RoomEnvironment(),.03).texture;const a=new DirectionalLight('#fff',1.25);a.position.set(-3,5,5);S.add(a);L1=new PointLight('#fff',22);L1.position.set(3.4,-1.6,2.4);S.add(L1)}
const erro=n=>{throw Error('ícone desconhecido: '+n+'. Há: '+Object.keys(I).join(', '))}
// desenha o ícone num canvas 2D. q={n,mat,cor,claro,escuro}; k = entrada (0 a 1, já com a curva), t = segundos desde que apareceu
function desenha(ctx,q,k,t){
  if(!R)arranca();const id=[q.n,q.mat,q.cor,q.claro,q.escuro].join();let o=feitos[id]
  if(!o){if(!I[q.n])erro(q.n);M=materiais(q.mat,q.cor,q.claro,q.escuro);const g=new Group(),fora=new Group();o=feitos[id]={fora,g,vida:I[q.n](g)};fora.add(g);S.add(fora)}
  Object.values(feitos).forEach(x=>x.fora.visible=x==o);if(o.vida)o.vida(t);L1.color.set(q.cor)
  const giro=q.gira===false?0:(q.gira??.38);o.fora.rotation.set(.2+(q.rx||0),(q.ry??-.5)+giro*t-(1-k)*3.6,(q.rz||0)+(1-k)*.5);o.fora.scale.setScalar(Math.max(.001,k))
  R.render(S,K);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.drawImage(R.domElement,0,0,ctx.canvas.width,ctx.canvas.height)
}
window.ICONES3D={nomes:Object.keys(I),desenha,LADO}
