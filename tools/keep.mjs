// Tries every row of KEEP.md in a real browser. Runs on GitHub for each pull request.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const base = process.env.BASE || 'http://127.0.0.1:8080', pages = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/stempathi\.com([^<]*)<\/loc>/g)].map(m => m[1]);
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0;
const row = async (n, what, f) => { try { const r = await f(); if (r === false) throw Error('not so'); console.log(`ok   ${n} ${what}`); } catch (e) { bad++; console.log(`FAIL ${n} ${what}: ${String(e.message).split('\n')[0]}`); } };
const open = async (path, width, height) => {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: width < 700 }), p = await c.newPage(); p.wrong = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => p.wrong.push('script: ' + e.message));
  p.on('response', r => { if (r.url().startsWith(base) && !r.url().includes('/_t/') && r.status() >= 400) p.wrong.push(r.status() + ' ' + r.url().slice(base.length)); });
  await p.goto(base + path, { waitUntil: 'load', timeout: 30000 }); return p;
};
const drag = async (p, el, dx, dy) => { const r = await el.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 5 }); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(900); };

for (const [w, h] of [[1280, 800], [390, 844]]) {
  const p = await open('/', w, h), at = `(${w} wide)`; await p.waitForTimeout(3500);
  await row(1, 'the logo starts big, below the bar ' + at, () => p.evaluate(() => { const t = document.querySelector('.logo-tip'), r = t.querySelector('.word').getBoundingClientRect(); return !t.classList.contains('docked') && r.height > 40 && r.top > document.querySelector('header .wm').getBoundingClientRect().top; }));
  await row(2, 'glass com stands beside the dot of the i, no second dot ' + at, () => p.evaluate(() => { const c = getComputedStyle(document.querySelector('.logo-tip .word'), '::after'); return c.backgroundImage.includes('logo-com') && c.content === '""'; }));
  await row(13, 'com goes down and back up with the dot ' + at, () => p.evaluate(async () => { const w = document.querySelector('.logo-tip .word'), y = () => new DOMMatrix(getComputedStyle(w, '::after').transform).f; document.querySelector('.logo-tip').click(); const a = w.getAnimations({ subtree: true }), c = a.find(x => x.animationName === 'lm-com'), f = a.find(x => x.animationName === 'lm-flip'); if (!c || !f || Math.abs(c.startTime - f.startTime) > 50) return false; c.pause(); c.currentTime = 1500; const low = y(); c.finish(); f.finish(); return low > 20 && y() === 0; }));
  await row(14, 'the bar is square-ended metal ' + at, () => p.evaluate(() => { const c = s => getComputedStyle(document.querySelector('.logo-tip ' + s)), b = c('.beam'); return b.backgroundImage.includes('logo-beam') && b.borderRadius === '0px' && c('.fulcrum').backgroundImage.includes('logo-stand.webp'); }));
  await row(5, 'the hand shows what to drag ' + at, () => p.evaluate(() => !!document.querySelector('#hb-hand')));
  await row(10, 'both store buttons ' + at, () => p.evaluate(() => !!document.querySelector('.w-cta a[href*="play.google.com"]') && !!document.querySelector('.w-cta a[href*="testflight"]')));
  await p.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }));
  await row(1, 'the logo glides into the bar ' + at, async () => { await p.waitForFunction(() => document.querySelector('.logo-tip').classList.contains('docked')); return p.evaluate(() => { const r = document.querySelector('.logo-tip .word').getBoundingClientRect(), b = document.querySelector('header .wm').getBoundingClientRect(), y = (r.top + r.bottom) / 2; return r.height < 60 && Math.abs(r.left - b.left) < 30 && y > b.top - 14 && y < b.bottom + 14; }); });
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await row(1, 'and comes back out ' + at, async () => { await p.waitForFunction(() => !document.querySelector('.logo-tip').classList.contains('docked')); });
  await p.evaluate(() => document.getElementById('hb').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1500);
  const text = s => p.evaluate(s => document.querySelector(s).textContent, s);
  await row(3, 'taking a block off tips the balance ' + at, async () => { await drag(p, p.locator('.hb-block').nth(0), -20, 140); return (await text('#hb-eq')).includes('≠'); });
  await row(3, 'taking two off each side shows x = 3 ' + at, async () => { for (const i of [2, 1, 3]) { await p.locator('.hb-block').nth(i).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300); } return (await text('#hb-eq')) === 'x = 3'; });
  await row(4, 'Avik cheers and another puzzle is offered ' + at, () => p.evaluate(() => document.getElementById('hb-avik').src.includes('cheer') && !document.getElementById('hb-next').hidden));
  await row(6, 'scrolling paddles the kayak ' + at, async () => { const go = f => p.evaluate(f => { const s = document.getElementById('path'); scrollTo({ top: s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * f, behavior: 'instant' }); }, f), x = () => p.evaluate(() => document.querySelector('#path .track').style.transform); await go(0); await p.waitForTimeout(1500); const a = await x(); await go(1); await p.waitForTimeout(1500); return a !== await x(); });
  await row(7, 'hold it, see it, write it ' + at, async () => { for (const i of [0, 1]) { await p.locator('#loose button').nth(i).click(); await p.waitForTimeout(500); } return (await text('#sum')) === '3 + 2 = 5'; });
  await row(8, 'the shell story ' + at, async () => { for (let i = 0; i < 4; i++) { await p.locator('#wp .now button').click(); await p.waitForTimeout(300); } return (await text('#wp-eq')).startsWith('x = 5'); });
  await row(9, 'the airplane switch ' + at, async () => { await p.locator('#air').click(); return (await p.locator('#air').getAttribute('aria-checked')) === 'true'; });
  await p.context().close();
}
const todo = [...new Set([...pages, '/press/'])].flatMap(path => [1280, 360].map(w => [path, w]));
const visit = async ([path, w]) => {
  const p = await open(path, w, 800); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); } });
  await p.waitForTimeout(400);
  await row(12, `${path} ${w} wide, no errors`, () => { if (p.wrong.length) throw Error([...new Set(p.wrong)].join(', ')); });
  await row(11, `${path} ${w} wide, no sideways scroll`, () => p.evaluate(() => { scrollTo({ left: 50, behavior: 'instant' }); return scrollX === 0; }));
  if (w === 360 && await p.locator('.menu-btn').count()) await row(11, `${path} menu opens`, async () => { await p.evaluate(() => scrollTo({ top: 0, left: 0, behavior: 'instant' })); await p.locator('.menu-btn').click(); return p.locator('#site-menu').isVisible(); });
  await p.context().close();
};
await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const t = todo.shift(); await row(12, `${t[0]} ${t[1]} wide opens`, () => visit(t)); } })); // four pages at a time
await b.close(); console.log(bad ? `\n${bad} agreed feature(s) broken. See KEEP.md.` : '\nEvery agreed feature works.'); process.exit(bad ? 1 : 0);
