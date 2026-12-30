// Browser smoke test on an emulated iPhone: node tests/ui.cjs [screenshot folder]
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2], types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/json' }); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/?debug`, b = await chromium.launch(), errs = [];
  const { defaultBrowserType, ...ph } = devices['iPhone 14']; const c = await b.newContext(ph), p = await c.newPage(); p.setDefaultTimeout(8000);
  await c.route(/googleapis|gstatic/, r => r.abort());
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  const shot = n => out && p.screenshot({ path: `${out}/${n}.png` }), tap = s => p.locator(s).first().tap(), ok = (v, m) => { if (!v) errs.push('FAIL ' + m); };
  await p.goto(url); await shot('1-title'); await tap('[data-act=fresh]'); await shot('2-intro'); await tap('#sheet [data-act=close]'); await p.waitForTimeout(300); await shot('3-map');
  const sees = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, i: innerWidth, bottom: document.querySelector('#controls').getBoundingClientRect().bottom, h: innerHeight })); ok(sees.w <= sees.i && sees.bottom <= sees.h + 1, 'fits the screen ' + JSON.stringify(sees));
  for (const a of ['bag', 'boxes', 'hero', 'menu']) { await tap(`#controls [data-act=${a}]`); await shot('4-' + a); await tap('#sheet [data-act=close]'); }
  const jump = (k, f) => p.evaluate(([k, f]) => { const G = S9.G, E = S9.E; if (f) { G.floor = f; E.makeFloor(G); G.pending = []; } const e = G.map.e.find(e => e.k === k && (k !== 'mob' || e.foes.length > (f > 4 ? 2 : 0))); for (const [a, b] of E.DIRS) if (E.at(G, e.x + a, e.y + b) && !G.map.e.some(o => o.x === e.x + a && o.y === e.y + b)) { G.map.x = e.x + a; G.map.y = e.y + b; const d = E.DIRS.findIndex(([x, y]) => x === -a && y === -b); G.map.seen.fill(1); S9.G = G; return d; } }, [k, f]);
  const idle = () => p.waitForFunction(() => !document.querySelector('#controls [disabled]') || document.querySelector('#battle').hidden || !document.querySelector('#sheet').hidden, null, { timeout: 30000 });
  await p.evaluate(() => { S9.G.gold = 5000; });
  for (const k of ['shop', 'trade', 'bed']) { const d = await jump(k); await p.waitForTimeout(400); if (k === 'shop') await shot('5-saferoom'); await tap(`[data-act="mv:${d}"]`); await shot('5-' + k); if (k === 'shop') { await tap('[data-act="buy:0"]'); await tap('[data-act="tab:sell"]'); await shot('5-sell'); } await tap('#sheet [data-act=close]'); }
  let d = await jump('mob'); await tap(`[data-act="mv:${d}"]`); await p.waitForTimeout(200); await shot('6-battle'); ok(await p.evaluate(() => !!S9.G.battle), 'battle starts');
  await tap('[data-act=atk]'); await p.waitForTimeout(150); await shot('6-hit');
  await p.reload(); ok(await p.locator('[data-act=cont]').count(), 'autosave offers continue'); await tap('[data-act=cont]');
  for (let i = 0; i < 40 && await p.evaluate(() => !!S9.G.battle); i++) { await tap(i % 4 === 2 ? '[data-act=guard]' : '[data-act=atk]'); await p.locator('#battle').tap({ position: { x: 5, y: 5 }, timeout: 500 }).catch(() => {}); await p.waitForTimeout(100); await p.waitForFunction(() => !document.querySelector('#controls button[disabled]'), null, { timeout: 30000 }).catch(() => {}); if (await p.evaluate(() => !!S9.G.dead)) break; }
  await p.waitForTimeout(900); await shot('7-after');
  for (let i = 0; i < 6 && await p.locator('#sheet').isVisible(); i++) await tap('#sheet [data-act^="take"], #sheet [data-act=close], #sheet [data-act=again]');
  for (const [k, f] of [['mob', 6], ['boss', 5], ['boss', 9]]) { await p.evaluate(() => { const G = S9.G; G.battle = null; G.hero.hp = 40; }); d = await jump(k, f); await p.evaluate(() => { S9.G.map.e = S9.G.map.e.filter(e => e.k !== 'warden'); }); await p.waitForTimeout(400); await shot(`8-map-${k}${f}`); await tap(`[data-act="mv:${d}"]`); await p.waitForTimeout(200); await shot(`8-${k}${f}`); }
  await p.evaluate(() => { S9.G.hero.hp = 1; }); for (let i = 0; i < 9 && !(await p.locator('#sheet').isVisible()); i++) { await tap('[data-act=atk]'); await p.waitForTimeout(200); await p.waitForFunction(() => !document.querySelector('#sheet').hidden || document.querySelector('#controls [data-act=atk]'), null, { timeout: 30000 }); }
  await p.waitForTimeout(300); await shot('9-dead'); ok(await p.evaluate(() => localStorage.getItem('s9.save') === null), 'death deletes the save'); ok(await p.evaluate(() => JSON.parse(localStorage.getItem('s9.meta')).runs === 1), 'death is recorded once');
  ok(!(await p.locator('#toasts button').count()), 'no pop-ups over the death screen'); await tap('[data-act=home]'); await shot('9-title'); await p.evaluate(() => { S9.G = S9.E.newGame(3); S9.G.pending = [{ t: 'class', o: ['bouncer', 'pyro', 'goblin'] }]; S9.settle(); }); await shot('9-class');
  await b.close(); srv.close(); console.log(errs.length ? errs.join('\n') : 'UI OK'); process.exitCode = errs.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
