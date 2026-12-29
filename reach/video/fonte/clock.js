// Relógio controlado: a mesma hora dá sempre a mesma imagem (JS, transições e animações CSS)
(() => {
  let now = 0, id = 1, seed = 7; const raf = new Map(), tm = new Map();
  Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  performance.now = () => now; const D0 = Date.now(); Date.now = () => D0 + now;
  window.requestAnimationFrame = f => { raf.set(++id, f); return id; }; window.cancelAnimationFrame = i => raf.delete(i);
  window.setTimeout = (f, d = 0, ...a) => { tm.set(++id, { t: now + (+d || 0), f: () => f(...a) }); return id; }; window.clearTimeout = i => tm.delete(i);
  window.setInterval = (f, d) => { const k = ++id, go = () => { tm.set(k, { t: now + d, f: () => { go(); f(); } }); }; go(); return k; }; window.clearInterval = i => tm.delete(i);
  const seen = new WeakSet();
  window.__tick = dt => {
    now += dt;
    for (const [k, o] of [...tm].sort((a, b) => a[1].t - b[1].t)) if (o.t <= now && tm.has(k)) { tm.delete(k); o.f(); }
    for (const a of document.getAnimations({ subtree: true })) {
      if (!seen.has(a)) { seen.add(a); a.pause(); a.__c = 0; }
      const e = a.effect && a.effect.getComputedTiming().endTime; a.__c += dt;
      if (e !== undefined && a.__c >= e) { a.finish(); } else a.currentTime = a.__c;
    }
    const q = [...raf.values()]; raf.clear(); q.forEach(f => f(now));
  };
})();
