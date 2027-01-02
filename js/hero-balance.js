/* STEMpathi home: the playable balance in the first screen, and the kayak on the island path.
   Plain JS. No storage, no network, no outside hosts. Respects prefers-reduced-motion. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = document.getElementById('hb');
  if (svg) {
    const $ = id => document.getElementById(id), say = $('hb-say'), eq = $('hb-eq'), avik = $('hb-avik'), pose = avik.getAttribute('src'), next = $('hb-next'), talk = next.parentNode;
    // a small invitation the moment x is solved: Android goes to Google Play, iPhone and iPad to TestFlight. It sits inside the message, so nothing is covered.
    const get = document.createElement('a'), ios = !/Android/.test(navigator.userAgent) && (/iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    get.id = 'hb-get'; get.textContent = 'Do more in the app';
    const page = { '/': 'home', '/solve-for-x-with-a-balance/': 'solve_x', '/negative-numbers-for-kids/': 'negatives' }[location.pathname] || 'other';
    get.href = ios ? 'https://testflight.apple.com/join/U5BZeVx3' : 'https://play.google.com/store/apps/details?id=one.sripathi.equationexplorer&referrer=' + encodeURIComponent('utm_source=website&utm_medium=solved&utm_campaign=' + page);
    const PUZ = [[3, 2], [5, 0, 2], [4, 1], [6, 0, 1], [2, 3]]; // [x, +1 blocks beside x, -1 balloons tied to x]
    const CX = 320, CY = 62, ARM = 176, DROP = 150, S = 50, XS = 74;
    let p = 0, x = 3, blocks = [], ang = 0, vel = 0, raf = 0, done = false, touched = false, drag = null;
    const layer = $('hb-blocks'), beam = $('hb-beam'), pans = [$('hb-panL'), $('hb-panR')], xb = $('hb-x'), hand = $('hb-hand');
    const el = (n, a, par) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
    const on = s => blocks.filter(b => b.side === s && b.on && !b.neg), bal = () => blocks.filter(b => b.neg && b.on);
    const panAt = s => { const a = ang * Math.PI / 180, d = s ? 1 : -1; return [CX + d * ARM * Math.cos(a), CY + d * ARM * Math.sin(a)]; };
    function home(b) { // where this block rests now: stacked in its pan, or on the sand; a balloon pulls up on its pan until it is let go
      if (b.neg) { const [px, py] = panAt(0), d = b.i ? 1 : -1; return b.on ? [px + (PUZ[p][2] > 1 ? (b.i ? 42 : -50) : -36), py + 28] : [px + d * 90, -900]; } // it floats above x, tied to its top
      if (!b.on) { const i = blocks.filter(o => o.side === b.side && !o.on).indexOf(b); return [b.side ? 452 + (i % 2) * 54 : 190 - (i % 2) * 54, 336 - Math.floor(i / 2) * 50]; }
      const [px, py] = panAt(b.side), i = on(b.side).indexOf(b), r = Math.floor(i / 3), c = i % 3;
      if (b.side) { const n = Math.min(3, on(1).length - r * 3); return [px + (c - (n - 1) / 2) * 52, py + DROP - 26 - r * 50]; }
      return [px + 22 + (i % 2) * 52 - (on(0).length > 1 ? 4 : 0), py + DROP - 26 - Math.floor(i / 2) * 50];
    }
    function place() {
      beam.setAttribute('transform', `rotate(${ang} ${CX} ${CY})`);
      pans.forEach((g, s) => { const [a, b] = panAt(s); g.setAttribute('transform', `translate(${a} ${b})`); });
      const [lx, ly] = panAt(0), off = on(0).length ? -48 : 0; xb._x = xb._x === undefined || reduce ? off : xb._x + (off - xb._x) * .18;
      xb.setAttribute('transform', `translate(${lx + xb._x} ${ly + DROP - XS / 2 - 2})`);
      for (const b of blocks) { if (b !== drag) { const [hx, hy] = home(b); if (b.x === undefined || reduce) { b.x = hx; b.y = reduce ? hy : hy - 260 - blocks.indexOf(b) * 70; } else { const k = b.neg && !b.on ? .018 : .22; b.x += (hx - b.x) * k; b.y += (hy - b.y) * k; } } b.g.setAttribute('transform', `translate(${b.x} ${b.y})`);
        if (b.neg) { const tx = b.on ? lx + xb._x - b.x : 5, ty = b.on ? ly + DROP - XS - 6 - b.y : 58; b.line.setAttribute('d', `M0 -2Q${b.on ? tx * .15 : -9} ${ty * .6} ${tx} ${ty}`); } }
      $('hb-knot').style.display = bal().length ? '' : 'none';
    }
    const target = () => Math.max(-11, Math.min(11, (on(1).length - x - on(0).length + bal().length) * 4));
    function tick() {
      const t = target(); if (reduce) ang = t; else { vel = (vel + (t - ang) * .06) * .86; ang += vel; }
      place();
      const still = !drag && Math.abs(t - ang) < .04 && Math.abs(vel) < .04 && blocks.every(b => { const h = home(b); return Math.abs(h[0] - b.x) + Math.abs(h[1] - b.y) < .4; });
      raf = still ? 0 : requestAnimationFrame(tick);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    function read() {
      const l = on(0).length, n = bal().length, r = on(1).length, d = r - x - l + n, neg = PUZ[p][2]; done = !l && !n && !d;
      eq.textContent = done ? `x = ${r}` : (l ? `x + ${l}` : n ? `x − ${n}` : 'x') + (d ? ' ≠ ' : ' = ') + r;
      say.textContent = done ? `x is ${r}. You did algebra!` : neg ? (d < 0 ? 'That side got heavier! Add a block on the right.' : d ? 'Too heavy on the right. Take one off.' : n < neg ? 'Level again! Now let the last balloon go.' : `Balloons are −1. They lift. Tap ${neg > 1 ? 'one' : 'it'} to let go.`) : d < 0 && !l ? 'Too light on the right. Put one back.' : d ? 'It tips! Take one off the other side too.' : l < PUZ[p][1] ? 'Level again! Keep going until x is alone.' : 'What is x? Drag one green block off each side.';
      avik.src = done ? '/img/world/avik-cheer.webp' : pose;
      $('hb-num').textContent = done ? r : ''; if (done && !svg.classList.contains('won')) dispatchEvent(new Event('mathsolved')); svg.classList.toggle('won', done); next.textContent = PUZ[(p + 1) % PUZ.length][2] ? 'Try balloons' : 'Another one'; next.hidden = !done; talk.classList.toggle('won', done); if (done) say.append(' ', get);
      for (const b of blocks) b.g.setAttribute('aria-label', b.neg ? 'Let one minus-one balloon go' : (b.on ? 'Take one block off the ' : 'Put one block back on the ') + (b.side ? 'right' : 'left') + ' side');
    }
    function used() { if (!touched) { touched = true; hand.remove(); } }
    function flip(b, to) { if (done) return; b.on = to; read(); wake(); }
    const pt = e => { const m = svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
    function add(side, on = true) {
      const g = el('g', { class: 'hb-block', tabindex: 0, role: 'button' }, layer), b = { side, on, g };
      el('image', { href: '/img/world/cube.webp', x: -S / 2, y: -S / 2 - 3, width: S, height: S + 6 }, g);
      const t = el('text', { y: 11, 'text-anchor': 'middle', 'font-size': 21 }, g); t.textContent = '+1';
      g.addEventListener('pointerdown', e => { if (done || drag) return; e.preventDefault(); used(); const q = pt(e); drag = b; b.pid = e.pointerId; b.dx = b.x - q[0]; b.dy = b.y - q[1]; b.sx = b.x; b.sy = b.y; g.classList.add('held'); wake(); });
      addEventListener('pointermove', e => { if (drag !== b || e.pointerId !== b.pid) return; const q = pt(e); b.x = q[0] + b.dx; b.y = q[1] + b.dy; });
      const up = e => { if (drag !== b || e.pointerId !== b.pid) return; drag = null; g.classList.remove('held'); const [a, c] = panAt(b.side), inPan = Math.abs(b.x - a) < 96 && b.y > c - 10 && b.y < c + DROP + 18; if (Math.hypot(b.x - b.sx, b.y - b.sy) > 14) flip(b, inPan); wake(); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up);
      g.addEventListener('touchstart', e => { if (!done) e.preventDefault(); }, { passive: false }); // a finger on a block drags the block, never the page
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); used(); flip(b, !b.on); } });
      blocks.push(b);
    }
    function tie(i) { // a -1 balloon tied to the x block, so x - 2 is one bundle
      const g = el('g', { class: 'hb-block', tabindex: 0, role: 'button' }, layer), b = { side: 0, on: true, neg: true, i, g };
b.line = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      const box = el('svg', { x: i ? -21 : -30, y: -79, width: 66, height: 81, viewBox: '0 0 66 81' }, g); // the balloon without its painted string
      el('image', { href: `/img/hero/balloon-${i ? 'blue' : 'red'}.webp`, width: 66, height: 140 }, box);
      const go = e => { if (done || !b.on) return; e.preventDefault(); used(); g.setAttribute('tabindex', -1); flip(b, false); };
      g.addEventListener('pointerdown', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
      blocks.push(b);
    }
    function load(i) { p = i % PUZ.length; x = PUZ[p][0]; layer.textContent = ''; blocks = []; for (let k = 0; k < PUZ[p][1]; k++) add(0); const n = PUZ[p][2] || 0; for (let k = 0; k < x + PUZ[p][1]; k++) add(1, k < x + PUZ[p][1] - n); for (let k = 0; k < n; k++) tie(k); xb._x = undefined; read(); place(); wake(); }
    next.addEventListener('click', () => { load(p + 1); });
    load(+svg.dataset.start || 0);
  }
  // Island journey: scrolling paddles the kayak across the sea; the page holds still and each lesson pops up opposite its island
  const sec = document.getElementById('path');
  if (sec && !reduce) {
    sec.classList.add('on');
    const track = sec.querySelector('.track'), stops = [...sec.querySelectorAll('.stop')], boat = sec.querySelector('.boat'), legs = [...sec.querySelectorAll('.legs button')];
    const paths = sec.querySelectorAll('.route path'), wake = sec.querySelector('#wake rect'), last = stops.length - 1;
    let W = 0, H = 0, now = null, raf = 0, swipe = null, grab = null;
    const sea = x => H * (W > 760 ? .79 : .35) + Math.sin(x / W * Math.PI * 2) * H * (W > 760 ? .05 : .035); // the route's height at any point of the sea
    const rest = t => { const i = Math.min(last - 1, Math.floor(t)), f = Math.max(0, Math.min(1, (t - i - .32) / .36)); return i + f * f * (3 - 2 * f); }; // it waits at each island
    const draw = () => {
      const was = W; W = sec.clientWidth; H = sec.querySelector('.stage').clientHeight; let d = '';
      for (let x = 0; x <= W * stops.length; x += W / 24) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + sea(x).toFixed(1);
      paths.forEach(p => p.setAttribute('d', d)); if (was !== W) now = null; cancelAnimationFrame(raf); go();
    };
    const go = () => {
      const r = sec.getBoundingClientRect(), t = Math.max(0, Math.min(1, -r.top / (r.height - H))) * last, want = swipe === null ? rest(t) : swipe;
      now = now === null ? want : now + (want - now) * (grab ? .5 : .16);
      if (Math.abs(want - now) < .0008) now = want;
      const x = (now + .5) * W, lean = Math.max(-9, Math.min(4, (sea(x + 20) - sea(x - 20)) * .8)), at = Math.round(now);
      track.style.transform = `translate3d(${-now * W}px,0,0)`; wake.setAttribute('width', x);
      boat.style.transform = `translate(${W / 2}px,${sea(x)}px) translate(-50%,-62%) rotate(${lean}deg)`;
      stops.forEach((e, i) => e.classList.toggle('here', r.top < H * .45 && Math.abs(now - i) < .3));
      sec.dataset.at = at; legs.forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      raf = now !== want ? requestAnimationFrame(go) : 0;
    };
    const sail = (i, behavior) => scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (sec.offsetHeight - H) * i / last, behavior });
    legs.forEach((b, i) => b.addEventListener('click', () => sail(i, 'smooth')));
    // a sideways swipe paddles too: the path follows the finger, then settles at an island; up and down still scrolls the page
    const stage = sec.querySelector('.stage'), kick = () => { if (!raf) raf = requestAnimationFrame(go); };
    stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) grab = { x: e.clientX, y: e.clientY, id: e.pointerId, from: now, t: e.timeStamp, on: false }; });
    stage.addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x;
      if (!grab.on && (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - grab.y))) return;
      grab.on = true; const at = grab.from - dx / W; swipe = at < 0 ? at * .25 : at > last ? last + (at - last) * .25 : at; kick();
    });
    const land = e => {
      if (!grab || e.pointerId !== grab.id) return; const g = grab, dx = e.clientX - g.x; grab = null; if (!g.on) return;
      const home = Math.round(g.from), flick = Math.abs(dx) > W * .13 || (Math.abs(dx) > 24 && e.timeStamp - g.t < 400), to = e.type === 'pointercancel' || !flick ? home : Math.max(0, Math.min(last, home - Math.sign(dx)));
      const b = sec.getBoundingClientRect(), held = b.top <= 1 && b.bottom >= H - 1; swipe = null; sail(to, held ? 'instant' : 'smooth'); kick(); // while the page is held, the scroll catches up unseen
    };
    stage.addEventListener('pointerup', land); stage.addEventListener('pointercancel', land);
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(go); }, { passive: true });
    addEventListener('resize', draw); draw(); if (window.ResizeObserver) new ResizeObserver(draw).observe(sec.querySelector('.stage')); // phones: the stage grows when the browser bar slides away
  }

  // The wordmark is a seesaw: push either end and it rocks back to level
  const tip = document.querySelector('.logo-tip');
  if (tip && !reduce) {
    let a = 0, v = 0, on = 0, t0 = 0;
    const rock = t => {
      const dt = Math.min(.03, (t - t0) / 1000 || .016); t0 = t;
      v += (-70 * a - 3.4 * v) * dt; a = Math.max(-9, Math.min(9, a + v * dt));
      if (Math.abs(a) < .03 && Math.abs(v) < .2) { a = v = on = 0; } else on = requestAnimationFrame(rock);
      tip.style.setProperty('--tip', a.toFixed(2) + 'deg');
    };
    const flip = () => { const n = tip.querySelector('.flip'), w = tip.querySelector('.word'); w.classList.add('hush'); w.offsetWidth; w.classList.remove('hush'); w.classList.add('replay'); n.classList.add('replay'); n.style.animation = 'none'; n.offsetWidth; n.style.animation = ''; };
    tip.addEventListener('click', () => { if (!tip.classList.contains('docked')) flip(); }); addEventListener('mathsolved', flip);
    const h1 = document.getElementById('h1'), hop = () => { const w = [...h1.children]; h1.classList.add('hop'); w.forEach(n => n.style.animation = 'none'); h1.offsetWidth; w.forEach(n => n.style.animation = ''); };
    h1.addEventListener('click', hop); addEventListener('mathsolved', hop);
    const push = (e, f) => { const r = tip.querySelector('.word').getBoundingClientRect(); v += Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)) * f; if (!on) { t0 = performance.now(); on = requestAnimationFrame(rock); } };
    tip.addEventListener('pointerdown', e => push(e, 75));
    tip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') push(e, 40); });
  }

  // The logo flies from the first screen into the top bar, at the speed of the scroll so it never covers the headline
  const slot = document.querySelector('.logo-slot'), wm = document.querySelector('header .wm');
  if (tip && slot && wm && !reduce) {
    const word = tip.querySelector('.word'), home = document.body;
    const tag = tip.querySelector('.tag'); let k = .3, high = 0;
    const place = () => { // the whole seesaw, beam and all, ends in the bar beside the icon
      const s = slot.getBoundingClientRect(), b = wm.getBoundingClientRect(), y0 = s.top + scrollY, x0 = s.left + (s.width - tip.offsetWidth) / 2;
      const p = Math.max(0, Math.min(1, scrollY / Math.max(120, y0 + tip.offsetHeight - b.bottom - 14))), y1 = b.top + (b.height - high * k) / 2;
      tip.style.transform = `translate(${x0 + (b.left + 4 - x0) * p}px,${y0 + (y1 - y0) * p}px) scale(${1 + (k - 1) * p})`;
      tip.style.setProperty('--off', Math.max(0, 1 - p * 2.6)); tip.classList.toggle('ink', y0 + (y1 - y0) * p + word.offsetHeight * (1 + (k - 1) * p) * .55 < b.top + b.height / 2 + 32); tip.classList.toggle('docked', p === 1); home.classList.toggle('flying', p < 1);
    };
    const measure = () => { slot.style.height = tip.offsetHeight + 'px'; high = tip.offsetHeight - tag.offsetHeight - 2; k = (innerWidth > 760 && innerWidth < 1000 ? 36 : 46) / high; wm.style.width = (tip.offsetWidth + parseFloat(getComputedStyle(word).fontSize) * .95) * k + 8 + 'px'; place(); // .95em: the small .com };
    tip.addEventListener('click', () => { if (tip.classList.contains('docked')) scrollTo({ top: 0, behavior: 'smooth' }); });
    home.classList.add('seesaw');
    addEventListener('scroll', () => tip.getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch (e) { /* endless ones keep playing */ } }), { passive: true, once: true }); // the opening never plays half way up
    slot.style.height = tip.offsetHeight + 'px'; home.append(tip); tip.classList.add('logo-fly'); tip.style.left = tip.style.top = 0;
    addEventListener('scroll', place, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); measure(); if (document.fonts) document.fonts.ready.then(measure);
  }
})();
