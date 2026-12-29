// node filma.js folha 0.5,3.2,...      → sheet/*.jpg     |  node filma.js filma <cena> <saida.mp4>
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');const FPS=60,DT=1000/FPS;
(async()=>{const [,,modo,arg,out]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(fs.readFileSync('clock.js','utf8'));await p.addInitScript("if(window!==top)Object.defineProperty(window,'devicePixelRatio',{get:()=>1.5})");
await p.goto('http://localhost:8099/film.html');const cdp=await p.context().newCDPSession(p);
const info=await p.evaluate(w=>film.init(w),JSON.parse(fs.readFileSync('palavras.json')));
if(modo==='info'){fs.writeFileSync('cenas.json',JSON.stringify(info));console.log(info.dur);info.sc.forEach(s=>console.log(s.id,s.a.toFixed(2),s.b.toFixed(2)));console.log(info.caps.map(c=>c.s).join(' | '));return b.close()}
const shot=q=>cdp.send('Page.captureScreenshot',{format:'jpeg',quality:q,optimizeForSpeed:true});
const tick=(d,i,t)=>p.evaluate(([d,i,t])=>{document.getElementById('f').contentWindow.__tick(d);__tick(d);if(t!==null)film.draw(i,t)},[d,i,t]);
const NF=Math.round(info.dur*FPS),fr=s=>[Math.round(s.a*FPS),Math.round(s.b*FPS)];
async function warm(i){await p.evaluate(i=>film.prep(i),i);const [a]=fr(info.sc[i]);await p.evaluate(([i,t])=>{film.draw(i,t)},[i,a/FPS]);for(let k=0;k<24;k++){await tick(50,i,a/FPS);if(k%4==0)await shot(20)}}
if(modo==='folha'){const ts=arg.split(',').map(Number);const SD=out||'sheet';fs.mkdirSync(SD,{recursive:true});let cur=-1,f=0;
 for(const t of ts){const n=Math.round(t*FPS),i=info.sc.findIndex(s=>{const[a,z]=fr(s);return n>=a&&n<z});if(i<0)continue;if(i!==cur){await warm(i);cur=i;f=fr(info.sc[i])[0]}
  while(f<=n){await tick(DT,i,f/FPS);if(f%6==0||f===n)await shot(30);f++}fs.writeFileSync(`${SD}/${t.toFixed(2).padStart(6,'0')}.jpg`,Buffer.from((await shot(88)).data,'base64'))}}
if(modo==='filma'){const i=+arg;await warm(i);const[a,z]=fr(info.sc[i]);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();for(let f=a;f<z;f++){await tick(DT,i,f/FPS);const d=Buffer.from((await shot(95)).data,'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(info.sc[i].id,z-a,'imagens',((Date.now()-t0)/(z-a)).toFixed(0),'ms/imagem')}
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
