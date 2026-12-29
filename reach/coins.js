{
/* 200 moedas, cada uma vale 1.000 USD. As mesmas moedas contam três coisas. */
const cv = document.getElementById('coins'), c = pen(cv), views = [...document.querySelectorAll('#views button')];
const cap = document.getElementById('coin-cap'), big = document.getElementById('count'), N = 200;
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const CAP = ['200 moedas de 1.000 USD', 'Pequenos e grandes orçamentos (imagem ilustrativa)', 'Um passo de cada vez (imagem ilustrativa)'];
let W = 0, H = 0, view = 0, start = 0, moved = 0, raf = 0, px = -999, py = -999, landed = calm.matches ? N : 0;
const coin = Array.from({ length: N }, (_, i) => ({ i, x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, r: 0, fr: 0, tr: 0, s: 1 }));
function layout(v) {
  const out = [];
  if (v === 0) { const g = Math.min(W / 20, H / 10), ox = (W - g * 20) / 2, oy = (H - g * 10) / 2; for (let i = 0; i < N; i++) out.push([ox + (i % 20 + .5) * g, oy + (9 - (i / 20 | 0) + .5) * g, g * .43]); }
  if (v === 1) {
    /* seis grupos pequenos (PME's) e um grande (marcas nacionais) */
    const r = Math.min(W / 67, H / 30), left = (W - 67 * r) / 2, spots = [];
    for (let k = 0; k < 6; k++) spots.push([left + r * (6.2 + (k % 3) * 13.8), H / 2 + r * (k < 3 ? -7 : 7), 20]);
    spots.push([left + r * 55.7, H / 2, 80]);
    for (const [cx, cy, n] of spots) for (let j = 0; j < n; j++) { const a = j * 2.39996, d = Math.sqrt(j + .4) * r * 1.15; out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, r]); }
  }
  if (v === 2) { const gx = W / 19, gy = H / 20; for (let k = 0; k < 19; k++) for (let j = 0; j < k + 1 + (k > 8); j++) out.push([(k + .5) * gx, H - (j + .5) * gy, Math.min(gx, gy) * .45]); }
  return out;
}
function aim(v, jump) {
  layout(v).forEach(([x, y, r], i) => { const o = coin[i]; o.fx = jump ? x : o.x; o.fy = jump ? y : o.y; o.fr = jump ? r : o.r; o.tx = x; o.ty = y; o.tr = r; if (jump) { o.x = x; o.y = y; o.r = r; } });
}
const ease = x => 1 - (1 - x) ** 4;
function draw(now) {
  raf = 0; c.clearRect(0, 0, W, H); let busy = false, n = 0;
  const t0 = start ? now - start : -1;
  for (const o of coin) {
    let flip = 1, y;
    if (t0 >= 0 && t0 < 2700) { /* queda, com um pequeno ressalto */
      const q = Math.min(1, Math.max(0, (t0 - o.i * 9) / 700)); busy = true;
      const b = q < .72 ? (q / .72) ** 2 : 1 - .07 * Math.sin((q - .72) / .28 * Math.PI);
      y = -30 + (o.ty + 30) * b; o.x = o.tx; o.r = o.tr; o.y = o.ty; flip = q < 1 ? Math.cos(q * 9.4248 * 2) : 1; if (q >= .72) n++;
    } else {
      n++;
      const q = moved ? Math.min(1, Math.max(0, (now - moved - o.i * 3) / 900)) : 1, e = ease(q);
      if (q < 1) { busy = true; flip = Math.cos(e * Math.PI * 2); }
      o.x = o.fx + (o.tx - o.fx) * e; o.y = o.fy + (o.ty - o.fy) * e - Math.sin(e * Math.PI) * 26; o.r = o.fr + (o.tr - o.fr) * e; y = o.y;
    }
    if (!start && !calm.matches) continue;
    const near = Math.exp(-((o.x - px) ** 2 + (y - py) ** 2) / (o.r * o.r * 14)), want = 1 + near * .55;
    o.s += (want - o.s) * .2; if (Math.abs(want - o.s) > .004) busy = true;
    const r = o.r * o.s, f = Math.max(.08, Math.abs(flip));
    c.save(); c.translate(o.x, y - near * 6); c.scale(f, 1);
    c.fillStyle = near > .3 ? '#0068d6' : '#001599'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    if (r > 6) { c.strokeStyle = '#cdd2f5'; c.lineWidth = Math.max(.8, r * .07); c.beginPath(); c.arc(0, 0, r * .78, 0, 7); c.stroke(); }
    c.fillStyle = '#fbfbff'; c.font = `700 ${r * 1.12}px Hanken`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, r * .06); c.restore();
  }
  if (start && n !== landed) { landed = n; big.textContent = fmt(n * 1000); }
  if (busy) wake();
}
const wake = () => raf ||= requestAnimationFrame(draw);
function size() {
  W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); aim(view, true); moved = 0; wake();
}
function show(v) {
  views.forEach((b, i) => b.setAttribute('aria-pressed', i === v)); cap.textContent = CAP[v]; cv.parentElement.dataset.v = v;
  if (v === view) return; view = v; aim(v, calm.matches); moved = calm.matches ? 0 : performance.now(); wake();
}
/* Passa uma vez pelas três leituras; pára assim que a pessoa mexe */
let timer = 0, box = document.getElementById('views');
const stop = () => { clearTimeout(timer); box.classList.remove('auto'); };
function tour(i) { show(i % 3); if (i === 3) return stop(); box.classList.remove('auto'); void box.offsetWidth; box.classList.add('auto'); timer = setTimeout(() => tour(i + 1), 5200); }
views.forEach((b, i) => b.onclick = () => { stop(); start = Math.min(start || 1, performance.now() - 2700); show(i); });
box.addEventListener('focusin', stop);
cv.onpointermove = e => { px = e.offsetX; py = e.offsetY; wake(); };
cv.onpointerleave = () => { px = py = -999; wake(); };
size(); new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) size(); }).observe(cv); document.fonts?.ready.then(wake); show(0);
if (!calm.matches) {
  big.textContent = '0';
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); start = performance.now(); wake(); timer = setTimeout(() => tour(0), 2800); }, { threshold: .45 });
  io.observe(cv);
}
}
