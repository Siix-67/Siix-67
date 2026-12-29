/* Os pontos da REACH: cada ponto é uma pessoa à procura.
   Estados: 0 logótipo, 1 atração, 2 conversão, 3 fidelização.
   As posições são calculadas na placa gráfica; o JS só diz em que estado estamos. */
window.Dots = (() => {
  const canvas = document.getElementById('dots');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  const api = { state: 0, setState(s) { this.state = s; if (still.matches) draw(0); } };
  if (!gl) return api;

  const VS = `
  attribute vec2 aL; attribute vec4 aR;
  uniform float uT,uS,uIntro,uDpr,uDot,uForce,uMob; uniform vec2 uRes,uM; uniform vec3 uLogo,uC;
  varying float vA; varying float vW;
  const float TAU=6.28318;
  float ez(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
  void main(){
    float R=uC.z;
    /* 0: logótipo, com alguns pontos ainda à solta */
    float loose=step(.94,aR.z);
    vec2 wild=aR.xy*uRes*vec2(1.,1.-.42*loose*uIntro)+12.*vec2(sin(uT*.5+aR.z*TAU),cos(uT*.4+aR.w*TAU));
    float k0=ez(uIntro*1.7-aR.w*.7)*(1.-loose);
    vec2 p0=mix(wild,uLogo.xy+aL*uLogo.z,k0);
    float wave=pow(.5+.5*sin(aL.x*7.-aL.y*3.-uT*1.1),6.);
    float s0=mix(2.4,uDot*(.70+.42*wave),k0), a0=mix(.55,1.,k0);
    /* 1: espiral que puxa toda a gente para o centro */
    float r1=fract(aR.y-uT*.045);
    float g1=aR.x*TAU+uT*.12-3.2*(1.-r1)*(1.-r1);
    vec2 p1=uC.xy+R*(.05+1.2*r1)*vec2(cos(g1),sin(g1));
    float s1=mix(3.8,2.,r1), a1=smoothstep(1.,.75,r1)*smoothstep(0.,.05,r1);
    /* 2: funil; só uma parte passa o gargalo, e passa maior e mais viva */
    float y2=fract(aR.y+uT*.07)*2.-1.;
    float w2=mix(1.,.10,ez((y2+1.)/1.15));
    float win=step(aR.z,.30);
    vec2 p2=uC.xy+R*vec2((aR.x-.5)*2.*w2+.02*sin(uT+aR.w*TAU),y2*1.02);
    float past=smoothstep(.08,.24,y2);
    float s2=mix(2.3,mix(1.,4.6,win),past), a2=mix(.8,win,past)*smoothstep(-1.,-.85,y2)*smoothstep(1.,.88,y2);
    /* 3: ciclo contínuo */
    float g3=aR.y*TAU+uT*.2, d3=1.+sin(g3)*sin(g3);
    float off=(aR.x+aR.z-1.)*.18;
    vec2 p3=uC.xy+R*.95*vec2(cos(g3)/d3,1.25*sin(g3)*cos(g3)/d3)+R*off*vec2(cos(aR.w*TAU),sin(aR.w*TAU));
    float s3=2.4+2.4*step(.8,aR.w), a3=.95;

    float d=aR.w*.45;
    float t1=ez(clamp(uS,0.,1.)*1.45-d), t2=ez(clamp(uS-1.,0.,1.)*1.45-d), t3=ez(clamp(uS-2.,0.,1.)*1.45-d);
    vec2 p=mix(mix(mix(p0,p1,t1),p2,t2),p3,t3);
    float s=mix(mix(mix(s0,s1,t1),s2,t2),s3,t3);
    vA=mix(mix(mix(a0,a1,t1),a2,t2),a3,t3);
    vW=mix(mix(.0,win*past,t2),step(.8,aR.w),t3);
    /* o cursor (ou o dedo) abre caminho */
    vec2 m=p-uM; float q=dot(m,m);
    p+=normalize(m+.001)*exp(-q/9000.)*62.*uForce;
    gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
    gl_PointSize=max(1.5,s*mix(1.,.82,uMob*step(.5,uS)))*uDpr;
  }`;
  const FS = `precision mediump float; varying float vA; varying float vW;
  void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.36,d)*vA;
  vec3 c=mix(vec3(.804,.824,.961),vec3(1.),vW);gl_FragColor=vec4(c*a,a);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return api; }
  gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = {}; for (const n of ['uT','uS','uIntro','uDpr','uDot','uForce','uMob','uRes','uM','uLogo','uC']) U[n] = gl.getUniformLocation(pr, n);
  const buf = gl.createBuffer();

  /* Pontos dentro das letras, tirados do próprio desenho do logótipo */
  const VB = { x: 9, y: 12, w: 535, h: 166 };
  const path = new Path2D(document.getElementById('logo-path').getAttribute('d'));
  const probe = document.createElement('canvas').getContext('2d');
  let count = 0, cols = 0, W = 0, H = 0, dpr = 1;
  function seed(c) {
    if (c === cols) return; cols = c;
    const step = VB.w / c, out = []; let row = 0;
    for (let y = VB.y + step / 2; y < VB.y + VB.h; y += step * .866, row++)
      for (let x = VB.x + (row % 2 ? step : step / 2); x < VB.x + VB.w; x += step)
        if (probe.isPointInPath(path, x, y, 'evenodd')) {
          const one = [(x - VB.x) / VB.w - .5, (y - VB.y - VB.h / 2) / VB.w];
          out.push(...one, Math.random(), Math.random(), Math.random(), Math.random());
        }
    /* gente a mais, para que as letras não percam pontos com os que andam à solta */
    const n0 = out.length / 6;
    for (let i = 0; i < n0; i++) if (out[i * 6 + 4] >= .94) out.push(out[i * 6], out[i * 6 + 1], Math.random(), Math.random(), Math.random() * .93, Math.random());
    count = out.length / 6;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'aL'), b = gl.getAttribLocation(pr, 'aR');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 4, gl.FLOAT, false, 24, 8);
  }
  const box = document.querySelector('.hero-logo');
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const mob = W <= 900, bh = box.clientHeight, bw = box.clientWidth;
    const lw = Math.min(bw, bh * VB.w / VB.h, H * .52 * VB.w / VB.h);
    seed(lw < 620 ? 112 : 172);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uMob, mob ? 1 : 0);
    gl.uniform1f(U.uDot, lw / cols);
    gl.uniform3f(U.uLogo, box.offsetLeft + bw / 2, box.offsetTop + bh / 2, lw);
    const vh = innerHeight;
    if (mob) gl.uniform3f(U.uC, W / 2, vh * .4, Math.min(W * .42, vh * .2));
    else gl.uniform3f(U.uC, W * .73, vh * .47, Math.min(W * .24, vh * .38));
    if (still.matches) draw(0);
  }
  let mx = -999, my = -999, tx = -999, ty = -999, force = 0, want = 0, s = 0, born = 0, raf = 0, last = 0;
  function draw(now) {
    const t = still.matches ? 4 : now / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    if (still.matches) s = api.state; else s += (api.state - s) * (1 - Math.exp(-dt * 7));
    mx += (tx - mx) * .16; my += (ty - my) * .16; force += (want - force) * .08;
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uS, s); gl.uniform2f(U.uM, mx, my); gl.uniform1f(U.uForce, still.matches ? 0 : force);
    gl.uniform1f(U.uIntro, still.matches ? 1 : Math.min(1, Math.max(0, (now - born - 150) / 2100)));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
  }
  const loop = n => { if (!born) born = n; draw(n); raf = requestAnimationFrame(loop); };
  document.documentElement.classList.add('gl');
  size(); new ResizeObserver(size).observe(canvas);
  document.fonts?.ready.then(size);
  const stage = document.getElementById('stage');
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (e.isIntersecting && !still.matches) raf = requestAnimationFrame(loop); }).observe(stage);
  stage.addEventListener('pointermove', e => { if (want < .1) { mx = e.clientX; my = e.clientY; } tx = e.clientX; ty = e.clientY; want = 1; }, { passive: true });
  stage.addEventListener('pointerdown', e => { mx = tx = e.clientX; my = ty = e.clientY; want = 1; force = 1.6; if (e.pointerType !== 'mouse') setTimeout(() => want = 0, 500); }, { passive: true });
  stage.addEventListener('pointerleave', () => want = 0);
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); document.documentElement.classList.remove('gl'); });
  return api;
})();
