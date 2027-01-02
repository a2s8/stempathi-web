/* STEMpathi site: drag ones and tens (data-mode="place") or split ten into two parts (data-mode="bond").
   Plain JS. No storage, no network, no outside hosts. Respects prefers-reduced-motion. */
(() => {
  const S = document.getElementById('bt'); if (!S) return;
  const NS = 'http://www.w3.org/2000/svg', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = document.getElementById('hb-say'), eq = document.getElementById('hb-eq'), next = document.getElementById('hb-next');
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const txt = (x, y, t, z, p, f = '#0b3a42') => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Fredoka,Inter,sans-serif', 'font-weight': 600, 'font-size': z, fill: f }, p); e.textContent = t; return e; };
  const pt = e => { const m = S.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
  let P = [], raf = 0, drag = null, round = 0, busy = false, won = false;
  /* every piece glides from where it is to where it belongs */
  const tick = () => { let live = false; for (const p of P) { if (p !== drag) { for (const k of ['x', 'y', 'r']) { const d = p['t' + k] - p[k]; if (Math.abs(d) > .3 && !reduce) { p[k] += d * .2; live = true; } else p[k] = p['t' + k]; } if (p.gone && Math.hypot(p.x - p.tx, p.y - p.ty) < 1) { p.g.remove(); P = P.filter(q => q !== p); } } p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(1)})`); } raf = live || drag ? requestAnimationFrame(tick) : 0; };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const grab = (n, start, tap) => {
    n.classList.add('hb-block'); n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
    n.addEventListener('pointerdown', e => { if (drag || busy || won) return; e.preventDefault(); const p = start(); if (!p) return; const q = pt(e); drag = p; p.pid = e.pointerId; p.dx = p.x - q[0]; p.dy = p.y - q[1]; p.g.classList.add('held'); S.append(p.g); wake(); });
    n.addEventListener('touchstart', e => { if (!won) e.preventDefault(); }, { passive: false });
    n.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !busy && !won) { e.preventDefault(); tap(); } });
  };
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.pid) return; const q = pt(e); drag.x = q[0] + drag.dx; drag.y = q[1] + drag.dy; if (drag.lift) drag.lift(q); });
  const up = e => { if (!drag || e.pointerId !== drag.pid) return; const p = drag; drag = null; p.g.classList.remove('held'); p.drop(pt(e)); wake(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // after a solved puzzle, one quiet way on to the app
  const more = document.createElement('a'); more.id = 'hb-get'; more.textContent = 'Do more in the app';
  const ios = !/Android/.test(navigator.userAgent) && (/iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  more.href = ios ? 'https://testflight.apple.com/join/U5BZeVx3' : 'https://play.google.com/store/apps/details?id=one.sripathi.equationexplorer&referrer=' + encodeURIComponent('utm_source=website&utm_medium=solved&utm_campaign=' + location.pathname.split('/')[1]);
  const win = t => { won = true; say.textContent = t + ' '; say.append(more); next.hidden = false; };
  const clear = () => { P.forEach(p => p.g.remove()); P = []; won = false; next.hidden = true; };

  if (S.dataset.mode === 'place') {
    const U = 24, B = 298, R = [[23, 0, 0], [40, 3, 8], [35, 0, 0], [61, 5, 9], [52, 2, 0]];
    el('rect', { x: 14, y: 10, width: 392, height: 306, rx: 24, fill: '#fffdf6' }, S); el('rect', { x: 420, y: 10, width: 206, height: 306, rx: 24, fill: '#fffdf6' }, S);
    const ht = txt(210, 44, '', 29, S, '#a13c27'), ho = txt(523, 44, '', 29, S, '#0b6b40');
    el('rect', { x: 14, y: 330, width: 612, height: 104, rx: 24, fill: '#fffdf6', 'fill-opacity': .75 }, S); txt(210, 416, 'one ten', 28, S); txt(523, 416, 'one', 28, S);
    const draw = (kind, g) => { for (let i = 0; i < (kind === 'ten' ? 10 : 1); i++) { el('rect', { x: .5, y: -U * (i + 1) + .5, width: U - 1, height: U - 1, rx: 5, fill: kind === 'ten' ? '#cf5b43' : '#22b36b' }, g); el('rect', { x: 4, y: -U * (i + 1) + 3.5, width: U - 8, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': .45 }, g); } };
    const of = k => P.filter(p => p.kind === k && !p.gone), tray = k => k === 'ten' ? [90, 350, 90] : [511, 376, 0];
    const lay = () => { of('ten').forEach((p, i) => { p.tx = 40 + i * 38; p.ty = B; p.tr = 0; }); of('one').forEach((p, i) => { p.tx = 511; p.ty = B - i * U; p.tr = 0; }); wake(); };
    const count = () => { const a = of('ten').length, b = of('one').length; ht.textContent = `Tens: ${a}`; ho.textContent = `Ones: ${b}`; eq.textContent = String(a * 10 + b); return [a, b]; };
    const bin = p => { p.gone = true; [p.tx, p.ty, p.tr] = tray(p.kind); };
    const make = (kind, at) => { const p = { kind, g: el('g', {}, S) }, h = at || tray(kind); [p.x, p.y, p.r] = h; p.tx = h[0]; p.ty = h[1]; p.tr = h[2]; draw(kind, p.g); p.g.style.pointerEvents = 'none'; P.push(p);
      p.lift = q => { if (kind === 'ten' && p.r > 0) { p.r = Math.max(0, p.r - 9); p.dx += (-U / 2 - p.dx) * .2; p.dy += (120 - p.dy) * .2; } };
      p.drop = q => { if (q[1] < 322) settle(); else { bin(p); settle(); } }; return p; };
    const settle = () => {
      while (of('ten').length > 9) bin(of('ten').pop()); lay(); let [a, b] = count(); const t = R[round][0];
      if (b >= 10) { if (a >= 9) { bin(of('one').pop()); lay(); count(); say.textContent = 'This mat stops at 99.'; return; }
        busy = true; say.textContent = 'Ten ones! They lock into one ten.';
        setTimeout(() => { of('one').slice(0, 10).forEach(p => { p.g.remove(); P = P.filter(q => q !== p); }); make('ten', [511, B, 0]); lay(); setTimeout(() => { busy = false; settle(); }, reduce ? 0 : 700); }, reduce ? 0 : 900); return; }
      const n = a * 10 + b, w = (k, s) => `${k} ${s}${k === 1 ? '' : 's'}`;
      if (n === t) win(`Yes! ${w(a, 'ten')} and ${b ? w(b, 'one') : 'no ones'}.`); else say.textContent = n > t ? `That's ${n}, more than ${t}. Drag some off.` : R[round][1] ? `Make ${t}. Drag in more ones.` : `Build ${t}. Drag in tens and ones.`; };
    const start = () => { clear(); const [, a, b] = R[round]; for (let i = 0; i < a; i++) make('ten'); for (let i = 0; i < b; i++) make('one'); lay(); settle(); };
    const pad = (x, y, w, h, l, s, t) => { const g = el('g', { 'aria-label': l }, S); el('rect', { x, y, width: w, height: h, rx: 18, fill: 'transparent' }, g); grab(g, s, t); return g; };
    const tt = el('g', { transform: 'translate(90 350) rotate(90)', 'pointer-events': 'none' }, S), oo = el('g', { transform: 'translate(511 376)', 'pointer-events': 'none' }, S); draw('ten', tt); draw('one', oo);
    pad(60, 334, 300, 96, 'Add a ten', () => make('ten'), () => { make('ten'); settle(); }); pad(440, 334, 166, 96, 'Add a one', () => make('one'), () => { make('one'); settle(); });
    const last = k => of(k).pop();
    pad(26, 52, 368, 254, 'Take a ten off', () => last('ten'), () => { if (last('ten')) { bin(last('ten')); settle(); } }); pad(463, 52, 120, 254, 'Take a one off', () => last('one'), () => { if (last('one')) { bin(last('one')); settle(); } });
    next.addEventListener('click', () => { round = (round + 1) % R.length; start(); }); start();
  } else {
    const R = [7, 8, 4, 9, 5, 0], X = [22, 334];
    for (const a of [165, 477]) el('line', { x1: 320, y1: 58, x2: a, y2: 138, stroke: '#0b3a42', 'stroke-width': 5, 'stroke-linecap': 'round' }, S);
    const ring = (x, y, r) => { el('circle', { cx: x, cy: y, r, fill: '#fffdf6', stroke: '#0b3a42', 'stroke-width': 5 }, S); return txt(x, y + r * .36, '', r, S); };
    ring(320, 52, 44).textContent = '10'; const n = [ring(165, 146, 40), ring(477, 146, 40)];
    for (const x of X) { el('rect', { x, y: 204, width: 284, height: 134, rx: 24, fill: '#fffdf6' }, S); for (let i = 0; i < 10; i++) el('rect', { x: x + 12 + (i % 5) * 53, y: 214 + (i / 5 | 0) * 58, width: 48, height: 52, rx: 10, fill: 'none', stroke: '#9bb5b1', 'stroke-width': 2, 'stroke-dasharray': '5 5' }, S); }
    const on = s => P.filter(p => p.side === s);
    const lay = () => { for (const s of [0, 1]) on(s).forEach((p, i) => { p.tx = X[s] + 12 + (i % 5) * 53; p.ty = 214 + (i / 5 | 0) * 58; p.g.setAttribute('aria-label', `Move a block to the ${s ? 'left' : 'right'}`); }); wake(); };
    const settle = () => { lay(); const a = on(0).length, b = 10 - a, t = R[round]; n[0].textContent = a; n[1].textContent = b; eq.textContent = `${a} + ${b} = 10`; if (a === t) win('Yes! Still ten.'); else say.textContent = `Put ${t} on the left. How many are on the right?`; };
    const move = p => { p.side = 1 - p.side; P = P.filter(q => q !== p).concat(p); settle(); };
    const start = () => { won = false; next.hidden = true; settle(); };
    for (let i = 0; i < 10; i++) { const g = el('g', {}, S), p = { g, side: i < 5 ? 0 : 1, x: 320, y: 210, r: 0, tr: 0 }; el('rect', { x: -2, y: -2, width: 52, height: 56, fill: 'transparent' }, g); el('image', { href: '/img/world/cube.webp', x: 1, y: 0, width: 45, height: 52 }, g); p.drop = q => { const s = q[0] > 320 ? 1 : 0; if (s !== p.side && q[1] > 180) move(p); else lay(); }; P.push(p); grab(g, () => p, () => move(p)); } lay(); P.forEach(p => { p.x = p.tx; p.y = p.ty; });
    next.addEventListener('click', () => { round = (round + 1) % R.length; start(); }); start();
  }
})();
