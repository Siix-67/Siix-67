/* Botões da REACH: a retícula de pontos da abertura alastra a partir do sítio onde a pessoa toca. */
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
document.querySelectorAll('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));

const pen = cv => cv.getContext('2d') || new Proxy({}, { get: () => () => {}, set: () => true });
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function halftone(el, color, gap = 9) {
  const box = document.createElement('span'), cv = document.createElement('canvas'), c = pen(cv);
  box.className = 'fx'; box.setAttribute('aria-hidden', 'true'); box.append(cv); el.append(box);
  let k = 0, on = false, ox = 0, oy = 0, raf = 0, last = 0, w = 0, h = 0;
  function paint() {
    c.clearRect(0, 0, w, h); if (!k) return;
    c.fillStyle = color; c.beginPath();
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(w - ox, oy), Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy)) || 1;
    for (let y = 0, r = 0; y < h + gap; y += gap * .866, r++)
      for (let x = r % 2 ? gap / 2 : 0; x < w + gap; x += gap) {
        const d = Math.hypot(x - ox, y - oy) / far, q = k * 1.7 - d * .7;
        if (q <= 0) continue;
        const s = Math.min(1, q) ** 1.4 * gap * .64;
        c.moveTo(x + s, y); c.arc(x, y, s, 0, 7);
      }
    c.fill();
  }
  function size() {
    w = box.clientWidth; h = box.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
  }
  function run(n) {
    k = Math.min(1, Math.max(0, k + (on ? 1 : -1) * Math.min(40, n - last) / (on ? 520 : 380))); last = n;
    el.classList.toggle('lit', k > .42); paint();
    raf = k === (on ? 1 : 0) ? 0 : requestAnimationFrame(run);
  }
  return {
    set(v, e) {
      if (v === on && k === +v) return;
      if (!w || w !== box.clientWidth) size();
      if (k < .05 || k > .95) {
        const r = el.getBoundingClientRect();
        ox = e && e.clientX ? e.clientX - r.left : r.width * .12; oy = e && e.clientX ? e.clientY - r.top : r.height / 2;
      }
      on = v;
      if (calm.matches) { k = +v; el.classList.toggle('lit', v); paint(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(run); }
    }
  };
}
const GO = '<svg class="go" viewBox="0 0 30 14" aria-hidden="true"><circle cx="4" cy="7" r="3.4"/><path class="l" d="M4 7H25"/><path class="h" d="M19.500 1.500 25.500 7 19.500 12.500"/></svg>';
const FX = new WeakMap();
function dress(btn) {
  if (FX.has(btn)) return;
  if (!btn.classList.contains('small')) btn.insertAdjacentHTML('beforeend', GO);
  const f = halftone(btn, '#0068d6'); FX.set(btn, f);
  btn.addEventListener('pointerenter', e => e.pointerType === 'mouse' && f.set(true, e));
  btn.addEventListener('pointerleave', e => e.pointerType === 'mouse' && f.set(false, e));
  btn.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { f.set(true, e); setTimeout(() => f.set(false), 750); } });
  btn.addEventListener('focus', () => btn.matches(':focus-visible') && f.set(true));
  btn.addEventListener('blur', () => f.set(false));
}
document.querySelectorAll('.btn').forEach(dress);
/* Sem rato não há hover: a onda passa uma vez quando o botão aparece */
if (!matchMedia('(hover: hover)').matches && !calm.matches) {
  const seenBtn = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; seenBtn.unobserve(e.target); const f = FX.get(e.target);
    setTimeout(() => { f.set(true); setTimeout(() => f.set(false), 800); }, 700);
  }), { threshold: 1 });
  document.querySelectorAll('main .btn, footer .btn').forEach(b => seenBtn.observe(b));
}
