// Home page, second half: the hold-see-write blocks, the airplane switch and the leaning family bar.
(() => {
  const $ = id => document.getElementById(id), tray = $('tray'), loose = $('loose');
  if (tray && loose) {
    const dots = [...$('dots').children], sum = $('sum'), say = $('hsw-say').firstElementChild, again = $('hsw-again'), blocks = [...loose.children];
    let put = 0;
    const pop = el => { el.classList.remove('hs-bump'); void el.offsetWidth; el.classList.add('hs-bump'); };
    const show = () => {
      dots.forEach((d, i) => { const on = i < 3 + put; if (on && !d.classList.contains('hs-lit')) pop(d); d.classList.toggle('hs-lit', on); });
      sum.textContent = put ? `3 + ${put} = ${3 + put}` : '3'; pop(sum);
      say.textContent = ['Drag the two blocks onto the tray.', 'Look, the picture and the numbers moved too. One more.', 'Three and two make five.'][put];
      again.hidden = put < 2;
    };
    const land = b => {
      const slot = tray.querySelector('i'); if (!slot) return;
      const from = b.getBoundingClientRect(), img = b.firstElementChild.cloneNode(); slot.replaceWith(img); b.classList.add('gone'); b.disabled = true; b.style.transform = '';
      const to = img.getBoundingClientRect();
      if (img.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) img.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.35,.5,1)' });
      put++; show();
    };
    blocks[0].classList.add('nudge');
    blocks.forEach(b => {
      let s = null, moved = false;
      b.addEventListener('pointerdown', e => { s = [e.clientX, e.clientY]; moved = false; b.setPointerCapture(e.pointerId); b.classList.add('drag'); blocks.forEach(x => x.classList.remove('nudge')); });
      b.addEventListener('pointermove', e => {
        if (!s) return; const x = e.clientX - s[0], y = e.clientY - s[1]; if (Math.hypot(x, y) > 6) moved = true;
        b.style.transform = `translate(${x}px,${y}px) scale(1.08)`; tray.classList.toggle('near', over(e));
      });
      const over = e => { const r = tray.getBoundingClientRect(); return e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 50 && e.clientY < r.bottom + 50; };
      const end = e => { if (!s) return; s = null; b.classList.remove('drag'); tray.classList.remove('near'); if (moved && e.type === 'pointerup' && over(e)) land(b); else b.style.transform = ''; };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('click', e => { if ((!moved || !e.detail) && !b.disabled) land(b); moved = false; }); // a tap or the Enter key works too
    });
    again.addEventListener('click', () => {
      [...tray.querySelectorAll('img')].slice(3).forEach(i => i.replaceWith(document.createElement('i')));
      blocks.forEach(b => { b.classList.remove('gone'); b.disabled = false; }); put = 0; show(); blocks[0].focus({ preventScroll: true });
    });
  }
  const wp = $('wp');
  if (wp) {
    const li = [...wp.children], svg = document.querySelector('.wp-box svg'), eq = $('wp-eq'), X = $('wp-x'), it = [...svg.querySelectorAll('.wp-i')];
    const last = li[3].firstElementChild, ask = last.textContent, tilt = [0, -7, -11, 0], text = ['\u00a0', 'x', 'x + 3', 'x + 3 = 8'];
    let n = 0;
    const lean = a => {
      const r = a * Math.PI / 180, dx = 178 * Math.cos(r), dy = 178 * Math.sin(r); $('wp-beam').style.transform = `rotate(${a}deg)`;
      $('wp-l').style.transform = `translate(${320 - dx}px,${62 - dy}px)`; $('wp-r').style.transform = `translate(${320 + dx}px,${62 + dy}px)`;
    };
    const draw = () => {
      const done = n > 3; li.forEach((l, i) => { l.className = i === Math.min(n, 3) ? 'now' : i < n ? 'did' : ''; l.firstElementChild.disabled = i !== Math.min(n, 3); });
      it.forEach((g, i) => g.classList.toggle('in', i < n)); svg.classList.toggle('wp-solved', done); lean(done ? 0 : tilt[n]);
      last.textContent = n < 3 ? ask : done ? 'Tell it again' : ask + ' Take 3 off each side.'; X.textContent = done ? '5' : 'x'; eq.textContent = done ? 'x = 5 shells in the bag' : text[n];
    };
    li.forEach(l => l.firstElementChild.addEventListener('click', () => { n = n > 3 ? 0 : n + 1; draw(); const now = wp.querySelector('.now button'); if (now) now.focus({ preventScroll: true }); }));
    draw();
  }
  const air = $('air');
  if (air) {
    const box = air.closest('.air'), ph = box.querySelector('.air-ph'); let n = 0, timer;
    air.addEventListener('click', () => {
      const on = air.getAttribute('aria-checked') !== 'true'; air.setAttribute('aria-checked', on); box.classList.toggle('hs-lit', on);
      $('air-say').textContent = on ? 'No internet, and every lesson still opens.' : ''; clearInterval(timer);
      const next = () => { n = (n + 1) % 4; ph.dataset.s = n; }; if (on) { next(); timer = setInterval(next, 2200); } else ph.dataset.s = n = 0;
    });
  }
  const seat = document.querySelector('.seat');
  if (seat && matchMedia('(hover:hover) and (min-width:761px)').matches) {
    seat.querySelectorAll('li').forEach((li, i) => li.addEventListener('pointerenter', () => seat.style.setProperty('--lean', [-1.6, -.7, .7, 1.6][i] + 'deg')));
    seat.addEventListener('pointerleave', () => seat.style.setProperty('--lean', '0deg'));
  }
})();
