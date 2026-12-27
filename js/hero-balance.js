/* STEMpathi home: the playable balance in the first screen, and the kayak on the island path.
   Plain JS. No storage, no network, no outside hosts. Respects prefers-reduced-motion. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = document.getElementById('hb');
  if (svg) {
    const $ = id => document.getElementById(id), say = $('hb-say'), eq = $('hb-eq'), avik = $('hb-avik'), next = $('hb-next');
    const PUZ = [[3, 2], [4, 1], [2, 3]]; // [x, blocks beside x]
    const CX = 320, CY = 62, ARM = 176, DROP = 150, S = 50, XS = 74;
    let p = 0, x = 3, blocks = [], ang = 0, vel = 0, raf = 0, done = false, touched = false, drag = null;
    const layer = $('hb-blocks'), beam = $('hb-beam'), pans = [$('hb-panL'), $('hb-panR')], xb = $('hb-x'), hand = $('hb-hand');
    const el = (n, a, par) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
    const on = s => blocks.filter(b => b.side === s && b.on);
    const panAt = s => { const a = ang * Math.PI / 180, d = s ? 1 : -1; return [CX + d * ARM * Math.cos(a), CY + d * ARM * Math.sin(a)]; };
    function home(b) { // where this block rests now: stacked in its pan, or on the sand
      if (!b.on) { const i = blocks.filter(o => o.side === b.side && !o.on).indexOf(b); return [b.side ? 452 + (i % 2) * 54 : 190 - (i % 2) * 54, 396 - Math.floor(i / 2) * 50]; }
      const [px, py] = panAt(b.side), i = on(b.side).indexOf(b), r = Math.floor(i / 3), c = i % 3;
      if (b.side) { const n = Math.min(3, on(1).length - r * 3); return [px + (c - (n - 1) / 2) * 52, py + DROP - 26 - r * 50]; }
      return [px + 22 + (i % 2) * 52 - (on(0).length > 1 ? 4 : 0), py + DROP - 26 - Math.floor(i / 2) * 50];
    }
    function place() {
      beam.setAttribute('transform', `rotate(${ang} ${CX} ${CY})`);
      pans.forEach((g, s) => { const [a, b] = panAt(s); g.setAttribute('transform', `translate(${a} ${b})`); });
      const [lx, ly] = panAt(0), off = on(0).length ? -48 : 0; xb._x = xb._x === undefined || reduce ? off : xb._x + (off - xb._x) * .18;
      xb.setAttribute('transform', `translate(${lx + xb._x} ${ly + DROP - XS / 2 - 2})`);
      for (const b of blocks) { if (b !== drag) { const [hx, hy] = home(b); if (b.x === undefined || reduce) { b.x = hx; b.y = hy; } else { b.x += (hx - b.x) * .22; b.y += (hy - b.y) * .22; } } b.g.setAttribute('transform', `translate(${b.x} ${b.y})`); }
    }
    const target = () => Math.max(-11, Math.min(11, (on(1).length - x - on(0).length) * 4));
    function tick() {
      const t = target(); if (reduce) ang = t; else { vel = (vel + (t - ang) * .06) * .86; ang += vel; }
      place();
      const still = !drag && Math.abs(t - ang) < .04 && Math.abs(vel) < .04 && blocks.every(b => { const h = home(b); return Math.abs(h[0] - b.x) + Math.abs(h[1] - b.y) < .4; });
      raf = still ? 0 : requestAnimationFrame(tick);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    function read() {
      const l = on(0).length, r = on(1).length, d = r - x - l; done = !l && !d;
      eq.textContent = done ? `x = ${r}` : (l ? `x + ${l}` : 'x') + (d ? ' ≠ ' : ' = ') + r;
      say.textContent = done ? `x is ${r}. You just did algebra!` : d < 0 && !l ? 'Too light on the right. Put one back.' : d ? 'It tips! Take one off the other side too.' : l < PUZ[p][1] ? 'Level again! Keep going until x is alone.' : 'What is x? Drag one green block off each side.';
      avik.src = done ? '/img/world/avik-cheer.webp' : '/img/world/avik-wave.webp';
      svg.classList.toggle('won', done); next.hidden = !done;
      for (const b of blocks) b.g.setAttribute('aria-label', (b.on ? 'Take one block off the ' : 'Put one block back on the ') + (b.side ? 'right' : 'left') + ' side');
    }
    function used() { if (!touched) { touched = true; hand.remove(); } }
    function flip(b, to) { if (done) return; b.on = to; read(); wake(); }
    const pt = e => { const m = svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
    function add(side) {
      const g = el('g', { class: 'hb-block', tabindex: 0, role: 'button' }, layer), b = { side, on: true, g };
      el('image', { href: '/img/world/cube.webp', x: -S / 2, y: -S / 2 - 3, width: S, height: S + 6 }, g);
      const t = el('text', { y: 11, 'text-anchor': 'middle', 'font-size': 21 }, g); t.textContent = '+1';
      g.addEventListener('pointerdown', e => { if (done || drag) return; e.preventDefault(); used(); const q = pt(e); drag = b; b.pid = e.pointerId; b.dx = b.x - q[0]; b.dy = b.y - q[1]; b.sx = b.x; b.sy = b.y; g.classList.add('held'); wake(); });
      addEventListener('pointermove', e => { if (drag !== b || e.pointerId !== b.pid) return; const q = pt(e); b.x = q[0] + b.dx; b.y = q[1] + b.dy; });
      const up = e => { if (drag !== b || e.pointerId !== b.pid) return; drag = null; g.classList.remove('held'); const [a, c] = panAt(b.side), inPan = Math.abs(b.x - a) < 96 && b.y > c - 10 && b.y < c + DROP + 18; if (Math.hypot(b.x - b.sx, b.y - b.sy) > 14) flip(b, inPan); wake(); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); used(); flip(b, !b.on); } });
      blocks.push(b);
    }
    function load(i) { p = i % PUZ.length; x = PUZ[p][0]; layer.textContent = ''; blocks = []; for (let k = 0; k < PUZ[p][1]; k++) add(0); for (let k = 0; k < x + PUZ[p][1]; k++) add(1); xb._x = undefined; read(); place(); wake(); }
    next.addEventListener('click', () => { load(p + 1); });
    load(0);
  }
  // Island path: the kayak paddles past each island as the page scrolls; the dots behind it turn gold
  const map = document.getElementById('map');
  if (map) {
    const paths = map.querySelectorAll('svg > path'), wake = map.querySelector('#wake rect'), boat = map.querySelector('.boat'), isles = [...map.querySelectorAll('.isle')];
    let len = 0, H = 0, ends = [0, 0], cy = null, raf = 0;
    const draw = () => {
      const w = map.clientWidth; H = map.clientHeight; map.querySelector('svg').setAttribute('viewBox', `0 0 ${w} ${H}`);
      const pts = isles.map((e, i) => [w * (i % 2 ? .25 : .75), e.offsetTop + e.offsetHeight * .46]);
      pts.push([w / 2, H - 4]);
      let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = (b[1] - a[1]) * .55; d += ` C${a[0]},${a[1] + m} ${b[0]},${b[1] - m} ${b}`; }
      paths.forEach(p => p.setAttribute('d', d)); len = paths[0].getTotalLength(); ends = [pts[0][1], H - 60]; go();
    };
    const at = y => { let a = 0, b = len; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (paths[0].getPointAtLength(m).y < y) a = m; else b = m; } return paths[0].getPointAtLength(a); }; // the route only ever goes down
    const go = () => {
      const want = Math.max(ends[0], Math.min(ends[1], innerHeight * .56 - map.getBoundingClientRect().top));
      cy = cy === null || reduce ? want : cy + (want - cy) * .14;
      const p = at(cy), q = at(Math.min(ends[1], cy + 12)), lean = reduce ? 0 : Math.max(-9, Math.min(9, (q.x - p.x) * .7));
      boat.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-62%) rotate(${lean}deg)`; wake.setAttribute('height', cy);
      isles.forEach(e => e.classList.toggle('on', cy > e.offsetTop + 30));
      raf = Math.abs(want - cy) > .5 ? requestAnimationFrame(go) : 0;
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(go); }, { passive: true });
    addEventListener('resize', draw); addEventListener('load', draw); draw();
  }
})();
