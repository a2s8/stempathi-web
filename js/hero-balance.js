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
  // Island journey: scrolling paddles the kayak across the sea; the page holds still and each lesson pops up opposite its island
  const sec = document.getElementById('path');
  if (sec && !reduce) {
    sec.classList.add('on');
    const track = sec.querySelector('.track'), stops = [...sec.querySelectorAll('.stop')], boat = sec.querySelector('.boat'), legs = [...sec.querySelectorAll('.legs button')];
    const paths = sec.querySelectorAll('.route path'), wake = sec.querySelector('#wake rect'), last = stops.length - 1;
    let W = 0, H = 0, now = null, raf = 0;
    const sea = x => H * (W > 760 ? .79 : .41) + Math.sin(x / W * Math.PI * 2) * H * (W > 760 ? .05 : .035); // the route's height at any point of the sea
    const rest = t => { const i = Math.min(last - 1, Math.floor(t)), f = Math.max(0, Math.min(1, (t - i - .32) / .36)); return i + f * f * (3 - 2 * f); }; // it waits at each island
    const draw = () => {
      W = sec.clientWidth; H = sec.querySelector('.stage').clientHeight; let d = '';
      for (let x = 0; x <= W * stops.length; x += W / 24) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + sea(x).toFixed(1);
      paths.forEach(p => p.setAttribute('d', d)); now = null; go();
    };
    const go = () => {
      const r = sec.getBoundingClientRect(), t = Math.max(0, Math.min(1, -r.top / (r.height - H))) * last, want = rest(t);
      now = now === null ? want : now + (want - now) * .16;
      if (Math.abs(want - now) < .0008) now = want;
      const x = (now + .5) * W, lean = Math.max(-9, Math.min(4, (sea(x + 20) - sea(x - 20)) * .8)), at = Math.round(now);
      track.style.transform = `translate3d(${-now * W}px,0,0)`; wake.setAttribute('width', x);
      boat.style.transform = `translate(${W / 2}px,${sea(x)}px) translate(-50%,-62%) rotate(${lean}deg)`;
      stops.forEach((e, i) => e.classList.toggle('here', r.top < H * .45 && Math.abs(now - i) < .3));
      sec.dataset.at = at; legs.forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      raf = now !== want ? requestAnimationFrame(go) : 0;
    };
    legs.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (sec.offsetHeight - H) * i / last, behavior: 'smooth' })));
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(go); }, { passive: true });
    addEventListener('resize', draw); draw();
  }
  // Things that wait until they are seen
  const seen = (el, by) => {
    if (!el || reduce || !('IntersectionObserver' in window)) return;
    el.classList.add('wait');
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { el.classList.remove('wait'); o.disconnect(); } }, { rootMargin: `0px 0px -${by}% 0px` }).observe(el);
  };
  seen(document.getElementById('big'), 25); seen(document.querySelector('.phys ul'), 22);

  // The wordmark is a seesaw: push either end and it rocks back to level
  const tip = document.querySelector('.logo-tip');
  seen(tip, 15);
  if (tip && !reduce) {
    let a = 0, v = 0, on = 0, t0 = 0;
    const rock = t => {
      const dt = Math.min(.03, (t - t0) / 1000 || .016); t0 = t;
      v += (-70 * a - 3.4 * v) * dt; a = Math.max(-9, Math.min(9, a + v * dt));
      if (Math.abs(a) < .03 && Math.abs(v) < .2) { a = v = on = 0; } else on = requestAnimationFrame(rock);
      tip.style.setProperty('--tip', a.toFixed(2) + 'deg');
    };
    const push = (e, f) => { const r = tip.querySelector('.word').getBoundingClientRect(); v += Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)) * f; if (!on) { t0 = performance.now(); on = requestAnimationFrame(rock); } };
    tip.addEventListener('pointerdown', e => push(e, 75));
    tip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') push(e, 40); });
  }
})();
