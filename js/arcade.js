// The mini games and puzzles, on screen. Rules are in games.js; ui.js hands in what each game needs and gets a grade back.
import * as R from './games.js';
import { npc, sprite, spriteURL } from './sprites.js';

const sleep = ms => new Promise(r => setTimeout(r, ms)), img = (p, c = '') => `<img alt="" class="${c}" src="${spriteURL(...p)}">`, cap = s => s[0].toUpperCase() + s.slice(1);
/** What the current game knows, for tests. */
export let probe = {};

/** o: { sheet, sfx, seed, floor, pet: {name, url}, end(grade, {haul, score}) } */
export function start(key, o) {
  const G = R.GAMES[key], r = R.dice(o.seed), body = () => document.querySelector('#sheet .body'); let over = false, cur = null; probe = { key };
  const t = {
    ...o, r, G, get over() { return over || !cur?.isConnected; },
    show(html, foot, acts = {}, extra = '<small></small>') { o.sheet(G.name, `<div class="arcade">${html}</div>`, foot, { close() { t.end(0); }, quit() { t.end(acts.sofar?.() || 0); }, ...acts }, extra); cur = document.querySelector('#sheet .arcade'); return cur; },
    end(grade, x = {}) { if (over) return; over = true; probe = {}; o.end(grade, x); },
    q: s => body()?.querySelector(s), tell(m) { const p = t.q('.tell'); if (p) p.textContent = m; }, extra(m) { const e = document.querySelector('#sheet header small'); if (e) e.textContent = m; },
  };
  if (G.room) escape(t, key); else ({ cups, fish, bats: hunt, birds: hunt, checkers, lights, pipes, socks, tune, chute, bowl, whack, stack, river })[key](t);
}
const quit = (label = 'Give up') => `<button data-act="quit">${label}</button>`, hintBtn = t => `<button class="mint" data-act="hint">Ask ${t.pet.name}</button>`;

/* ---------- cup swap ---------- */
function cups(t) {
  let round = 0, ball = t.r.int(0, 2), slot = [0, 1, 2], ready = false; const X = i => `translateX(${i * 100}%)`;
  t.show(`<p class="tell">Keep your eye on the ball.</p><div class="cups">${[0, 1, 2].map(i => `<button data-act="cup:${i}" aria-label="Cup ${i + 1}" style="transform:${X(i)}">${img(['shell', ['#d9603f', '#8c3524', '#ffb38a']])}</button>`).join('')}<i class="ball"></i></div>`, quit('Walk away'), {
    async cup(i) {
      if (!ready) return; ready = false; probe.ready = false; i = +i; await lift(i, i === ball); if (t.over) return;
      if (i !== ball) { t.sfx.miss(); t.tell('Empty. The ball was here all along.'); await lift(ball, true); await sleep(700); return t.over || t.end(0, { score: round - 1 }); }
      t.sfx.loot(); if (round === 3) { t.tell('Three out of three! The man eats one of the cups.'); await sleep(900); return t.over || t.end(3, { score: 3 }); }
      t.tell(`You found it! ${round === 1 ? 'He looks a little worried.' : 'He is sweating. One more?'}`); foot(`<button data-act="stop">Take the prize</button><button class="hot" data-act="again">Go again, faster</button>`);
    },
    stop() { t.end(round, { score: round }); }, again() { foot(quit('Walk away')); go(); }, sofar: () => 0,
  });
  const el = i => t.q(`[data-act="cup:${i}"]`), foot = h => { document.querySelector('#sheet footer').innerHTML = h; }, B = t.q('.ball');
  async function lift(i, on) { const e = el(i); if (!e) return; B.style.transform = X(slot[i]); B.hidden = !on; e.animate([{ transform: `${X(slot[i])}` }, { transform: `${X(slot[i])} translateY(-62%)`, offset: .3 }, { transform: `${X(slot[i])} translateY(-62%)`, offset: .75 }, { transform: X(slot[i]) }], { duration: 1100 }); await sleep(1080); if (B) B.hidden = true; }
  async function go() {
    round++; t.extra(`Round ${round} of 3`); t.tell('Keep your eye on the ball.'); await sleep(250); if (t.over) return; await lift(ball, true); const ms = [430, 330, 250][round - 1] - 4 * t.floor;
    for (let n = 0; n < 3 + round * 2 && !t.over; n++) {
      const a = t.r.int(0, 2), b = (a + t.r.int(1, 2)) % 3; t.sfx.step?.();
      [[a, b, -34], [b, a, 34]].forEach(([c, d, y]) => { const A = slot[c], Z = slot[d], e = el(c); e.style.zIndex = y > 0 ? 2 : 1; e.animate([{ transform: X(A) }, { transform: `translateX(${(A + Z) * 50}%) translateY(${y}%)` }, { transform: X(Z) }], { duration: ms, easing: 'ease-in-out' }); e.style.transform = X(Z); });
      [slot[a], slot[b]] = [slot[b], slot[a]]; await sleep(ms + 60);
    }
    if (t.over) return; ready = true; probe.ready = true; probe.ball = ball; t.tell('Where is it?');
  }
  go();
}

/* ---------- things drawn on a canvas ---------- */
function screen(t, h, draw) { // calls draw(ctx, w, h, seconds) every frame until the game ends
  const c = t.q('canvas'), x = c.getContext('2d'); c.width = 330; c.height = h; x.imageSmoothingEnabled = false; let last = performance.now();
  const f = now => { if (t.over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; draw(x, c.width, h, dt); requestAnimationFrame(f); }; requestAnimationFrame(f); return c;
}

/* ---------- the laundry chute ---------- */
function chute(t) {
  const plan = R.chute(t.r, t.floor), pops = [], H = 420, base = H - 46, LOOK = { sock: ['oddsock', ['#7fe0c3', '#3f9a80', '#ff7a8a']], shirt: ['shirt', ['#6fa8ff', '#3a68b8', '#ffffff']], gold: ['oddsock', ['#ffd166', '#b88a1e', '#fff3b0']], brick: ['oddbox', ['#b5533c', '#7d3526', '#d98a70']] };
  let time = 0, got = 0, at = .5, want = .5, last = .5, squash = 0, hurt = 0, pile = [], pet = 0; const live = []; let next = 0; probe.plan = plan; probe.aim = x => { want = x; }; Object.defineProperty(probe, 'live', { get: () => live });
  t.show('<canvas class="view chute" aria-label="Catch the falling laundry"></canvas><p class="tell">Slide your finger to move the basket.</p>', quit('Stop'), { sofar: () => R.chuteGrade(Math.max(0, got), plan) }, '<small>0</small>');
  const c = screen(t, H, (x, w, h, dt) => {
    time += dt; while (plan[next] && plan[next].t <= time) live.push({ ...plan[next++], y: 34, a: 0 }); const lx = 26, sx = v => lx + v * (w - lx * 2); at += Math.max(-2.6 * dt, Math.min(2.6 * dt, want - at)); squash = Math.max(0, squash - dt * 5); hurt = Math.max(0, hurt - dt * 2); pet += dt;
    if (time > 33 && !live.length) { t.sfx.level(); return t.end(R.chuteGrade(Math.max(0, got), plan), { score: Math.max(0, got) }); }
    const box = (a, b, p, q, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(p), Math.round(q)); };
    box(0, 0, w, h, '#2b3a52'); for (let j = 0; j < 14; j++) for (let i = -1; i < 7; i++) box(i * 56 + (j % 2) * 28 + 1, j * 28 + 1, 54, 26, (i * 5 + j * 3) % 7 ? '#33455f' : '#3b4f6c'); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1020d0'); g.addColorStop(.4, '#0b102000'); g.addColorStop(1, '#0b102060'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    box(0, 0, w, 30, '#8d99a3'); box(0, 24, w, 6, '#5d6873'); box(10, 8, w - 20, 16, '#10131c'); for (let i = 0; i < 9; i++) box(18 + i * 37, 3, 4, 4, '#dfe5e8'); // the hole they fall out of
    box(0, h - 26, w, 26, '#1c2433'); box(0, h - 26, w, 4, '#46587a');
    for (const o of live) { const p = (o.y - 34) / (base - 34); o.y += (base - 34) / o.s * dt * (.55 + .9 * Math.max(0, p)); o.a += dt * (o.k === 'brick' ? 2 : 3.4) * (o.x > .5 ? 1 : -1); const X = sx(o.x) + (o.k === 'brick' ? 0 : Math.sin(time * 4 + o.t * 9) * 5), im = sprite(LOOK[o.k][0], LOOK[o.k][1]), s = o.k === 'brick' ? 40 : 42; if (o.k === 'gold') { x.globalAlpha = .3 + .15 * Math.sin(time * 12); x.fillStyle = '#ffd166'; x.beginPath(); x.arc(X, o.y, 27, 0, 7); x.fill(); x.globalAlpha = 1; } x.save(); x.translate(X, o.y); x.rotate(o.a * .6); x.drawImage(im, -s / 2, -s / 2, s, s); x.restore(); }
    for (let i = live.length; i--;) { const o = live[i]; if (o.y < base - 8) continue; if (o.y < base + 16 && Math.abs(sx(o.x) - sx(at)) < 41) { live.splice(i, 1); const v = R.CHUTE[o.k]; got = Math.max(0, got + v); squash = 1; pops.push({ x: sx(o.x) - 12, y: base - 34, t: .8, s: v > 0 ? `+${v}` : `${v}`, c: v > 0 ? o.k === 'gold' ? '#ffd166' : '#7fe0c3' : '#ff8a7a' }); if (v > 0) { pile = [...pile, LOOK[o.k]].slice(-5); o.k === 'gold' ? t.sfx.loot() : t.sfx.tap(); } else { pile = pile.slice(0, -2); hurt = 1; t.sfx.hit('smash'); t.tell(['CLUNK.', 'That was not clothes.', '“BRICKS BAD!” yells somebody.'][got % 3]); } } else if (o.y > h + 30) live.splice(i, 1); }
    const X = sx(at), lean = (at - last) * 60; last = at; x.save(); x.translate(X + (hurt ? Math.sin(time * 70) * 5 * hurt : 0), base + 8); x.rotate(Math.max(-.2, Math.min(.2, lean * .12))); x.scale(1 + squash * .14, 1 - squash * .16); pile.forEach((p, i) => x.drawImage(sprite(...p), -34 + (i * 23) % 44, -38 - (i % 2) * 7, 30, 30)); x.drawImage(sprite('basket'), -43, -44, 86, 86); x.restore();
    x.font = '700 26px "Pixelify Sans",monospace'; for (const p of pops) { p.t -= dt; p.y -= 45 * dt; x.fillStyle = '#0008'; x.fillText(p.s, p.x + 2, p.y + 2); x.fillStyle = p.c; x.fillText(p.s, p.x, p.y); } while (pops[0]?.t <= 0) pops.shift();
    box(0, 0, w * Math.max(0, 1 - time / 33), 5, '#ffd166'); t.extra(`${got} caught`);
  });
  const steer = e => { const q = c.getBoundingClientRect(); want = Math.max(0, Math.min(1, ((e.clientX - q.left) / q.width * c.width - 26) / (c.width - 52))); };
  c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); steer(e); }); c.addEventListener('pointermove', steer);
  c.tabIndex = 0; c.addEventListener('keydown', e => { const d = { ArrowLeft: -.14, ArrowRight: .14 }[e.key]; if (d) { want = Math.max(0, Math.min(1, want + d)); e.preventDefault(); e.stopPropagation(); } });
}

/* ---------- fishing ---------- */
const SEA = 82; // where the water starts
const WEEDS = [[86, 9], [120, 6], [262, 11], [300, 7], [318, 10]], PADS = [[258, 142, 15], [292, 106, 12], [150, 206, 17]], ROCKS = [[0, 34, 15], [36, 26, 11], [66, 30, 9], [232, 26, 9], [262, 40, 13], [306, 30, 16]];
/** A pond at the bottom of a basement: a stone bank, deep water, things swimming under it. */
function water(x, w, h, time, st, bx, by) {
  const R = (a, b, c, d, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(c), Math.round(d)); }, oval = (a, b, p, q, k) => { x.fillStyle = k; x.beginPath(); x.ellipse(a, b, p, q, 0, 0, 7); x.fill(); };
  R(0, 0, w, SEA, '#3b3450'); for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) R(i * 42 + (j % 2) * 21, j * 17, 40, 15, (i * 7 + j * 5) % 4 ? '#443c5c' : '#4b4365'); const g0 = x.createLinearGradient(0, 0, 0, SEA); g0.addColorStop(0, '#0d0a18b0'); g0.addColorStop(1, '#0d0a1800'); x.fillStyle = g0; x.fillRect(0, 0, w, SEA);
  R(236, 12, 38, 26, '#241f36'); R(239, 15, 32, 20, '#22395e'); oval(262, 23, 6, 6, '#fff3c4'); R(254, 15, 2, 20, '#241f36'); // a window, and the moon in it
  const g = x.createLinearGradient(0, SEA, 0, h); g.addColorStop(0, '#4fb0cf'); g.addColorStop(.25, '#2f86b4'); g.addColorStop(.65, '#1b5580'); g.addColorStop(1, '#0d2f52'); x.fillStyle = g; x.fillRect(0, SEA, w, h - SEA);
  for (let i = 0; i < 7; i++) R(262 - 10 - i * 1.5 + Math.sin(time * 2 + i) * 5, SEA + 5 + i * 9, 18 - i, 2.5, `rgba(255,243,196,${.6 - i * .07})`); // moonlight on it
  for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1, v = 11 + i * 5, a = ((time * v * d + i * 97) % (w + 80) + w + 80) % (w + 80) - 40, b = SEA + 52 + i * 21 + Math.sin(time + i * 2) * 4, k = 'rgba(6,26,48,.42)'; oval(a, b, 15 - i, 5, k); x.beginPath(); x.moveTo(a - d * (12 - i), b); x.lineTo(a - d * 24, b - 6 + Math.sin(time * 8 + i) * 2); x.lineTo(a - d * 24, b + 6 + Math.sin(time * 8 + i) * 2); x.fill(); }
  for (let j = 0; j < 12; j++) { const y = SEA + 7 + j * 12 + j * j * .12, n = 5 - (j >> 2), len = 16 + j * 2.4; for (let i = 0; i < n; i++) { const a = ((i * w / n + j * 53 + time * (7 + j * 1.6) * (j % 2 ? 1 : -1)) % (w + len) + w + len) % (w + len) - len, q = Math.sin(time * 1.7 + i + j) * 1.5; R(a, y + q, len, 1.6, `rgba(190,235,250,${.42 - j * .025})`); R(a + len * .25, y + q + 2.4, len * .6, 1.4, 'rgba(8,40,70,.28)'); } }
  if (st !== 'idle' && st !== 'over') for (let i = 0; i < 3; i++) { const p = (time * (st === 'wait' ? .45 : 1.5) + i / 3) % 1; x.strokeStyle = `rgba(230,250,255,${.75 * (1 - p)})`; x.lineWidth = 1.6; x.beginPath(); x.ellipse(bx, by + 4, 5 + 34 * p, 2 + 10 * p, 0, 0, 7); x.stroke(); }
  for (const [a, b, r] of PADS) { const q = Math.sin(time * 1.3 + a) * 1.5; oval(a, b + q + 3, r, r * .36, '#0a2c4466'); oval(a, b + q, r, r * .36, '#3f8f4a'); oval(a - 1, b + q - 1, r * .8, r * .26, '#57ad5c'); R(a, b + q - 1, r, 1.5, '#2f86b4'); if (r > 14) { oval(a - 3, b + q - 5, 5, 3.4, '#f7b6d0'); oval(a - 3, b + q - 6, 2.4, 2, '#fff3c4'); } }
  R(0, SEA - 7, w, 9, '#5b5068'); for (const [a, b, c] of ROCKS) { oval(a + b / 2, SEA + 1, b / 2 + 3, c * .55, '#4a4157'); oval(a + b / 2 - 1, SEA - 2, b / 2, c * .45, '#7c7089'); R(a + b * .25, SEA - 3 - c * .2, b * .3, 1.6, '#ffffff33'); }
  for (const [a, k] of WEEDS) for (let i = 0; i < 3; i++) { const s = Math.sin(time * 1.2 + a + i) * 2; x.strokeStyle = i % 2 ? '#3f7a3a' : '#5c9a48'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(a + i * 4, SEA + 5); x.quadraticCurveTo(a + i * 4, SEA - k, a + i * 5 - 4 + s, SEA - k * 2.4 - i * 3); x.stroke(); if (i === 1) R(a + 1 + s, SEA - k * 2.4 - 12, 4, 11, '#7a4a2a'); }
}
function fish(t) {
  let casts = 3, st = 'idle', clock = 0, wait = 0, hold = false, pull = .3, got = 0, phase = 0, time = 0, splash = -9; const haul = [], done = () => haul.length;
  const b = () => t.q('.reel'), label = s => { b().textContent = s; };
  t.show(`<canvas class="view" aria-label="A fishing hole"></canvas><p class="tell">Cast your line.</p><button class="reel hot">Cast</button><p class="creel"></p>`, quit('Stop fishing'), { sofar: () => done(), quit: () => t.end(done(), { haul, score: done() }) }, '<small>3 casts left</small>');
  const next = m => { st = 'idle'; t.tell(m); label('Cast'); t.extra(`${casts} cast${casts === 1 ? '' : 's'} left`); if (!casts) { st = 'over'; b().disabled = true; setTimeout(() => t.over || t.end(done(), { haul, score: done() }), 1500); } };
  const down = e => { e.preventDefault(); hold = true;
    if (st === 'idle') { casts--; t.extra(`${casts} cast${casts === 1 ? '' : 's'} left`); st = 'wait'; wait = 1.3 + t.r() * 2.6; clock = 0; t.sfx.splash(); splash = time + .1; t.tell('Wait for it…'); label('Hook it!'); }
    else if (st === 'wait') { t.sfx.miss(); next('Too soon! You scared it. And the bear.'); }
    else if (st === 'bite') { st = 'reel'; pull = .5; got = .25; phase = t.r() * 6; t.sfx.splash(); t.tell('Hold to reel, let go to rest. Stay in the green!'); label('Hold to reel'); } };
  b().addEventListener('pointerdown', down); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b().addEventListener(k, () => { hold = false; }); b().addEventListener('contextmenu', e => e.preventDefault());
  screen(t, 230, (x, w, h, dt) => {
    clock += dt; time += dt; probe.st = st; probe.pull = pull;
    if (st === 'wait' && clock > wait) { st = 'bite'; clock = 0; t.sfx.warn(); t.tell('NOW!'); } if (st === 'bite' && clock > 1.15) next('It got away. It looked back, too.');
    if (st === 'reel') {
      pull += dt * ((hold ? .62 : -.5) + Math.sin(time * 2.1 + phase) * (.13 + .012 * t.floor)); const good = pull > .3 && pull < .75; got += dt * (good ? .3 : -.1);
      if (pull >= 1) { t.sfx.miss(); next('SNAP. The line breaks. Something laughs in bubbles.'); } else if (pull <= 0 || got <= 0) { t.sfx.miss(); next('Too loose. It swims off with your hook, and your respect.'); }
      else if (got >= 1) { const k = R.hook(t.r, t.floor); haul.push(k); t.sfx.loot(); t.q('.creel').textContent = `So far: ${haul.map(k => R.CATCH[k].replace(/[.!…]+$/, '').replace(/\..*/, '')).join(', ')}`; next(`You caught ${R.CATCH[k]}`); }
    }
    if (st === 'bite' && clock < dt * 1.5) splash = time; const by = SEA + 34 + (st === 'bite' ? 9 + Math.sin(time * 22) * 3 : Math.sin(time * 2.4) * 2.5), bx = st === 'reel' ? w * .6 + Math.sin(time * 5) * 26 : w * .6;
    water(x, w, h, time, st, bx, by); x.drawImage(sprite(...art(t.G.pic)), 2, SEA - 58, 72, 72);
    if (st !== 'idle' && st !== 'over') {
      x.strokeStyle = '#6b4a2c'; x.lineWidth = 3; x.beginPath(); x.moveTo(52, SEA - 14); x.lineTo(104, SEA - 52); x.stroke(); x.strokeStyle = '#ffffffcc'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(104, SEA - 52); x.quadraticCurveTo((104 + bx) / 2, st === 'reel' ? SEA - 48 : SEA + 6, bx, by - 6); x.stroke();
      if (st !== 'reel') { x.fillStyle = '#0a2c4455'; x.fillRect(bx - 6, by + 5, 12, 3); x.fillStyle = '#e8443a'; x.fillRect(bx - 5, by - 7, 10, 6); x.fillStyle = '#fff'; x.fillRect(bx - 5, by - 1, 10, 5); x.fillRect(bx - 1, by - 11, 2, 4); }
      else { x.save(); x.globalAlpha = .8; x.translate(bx, by + 12); x.rotate(Math.sin(time * 9) * .25); x.drawImage(sprite('trout', ['#1d4a68', '#163a52', '#2b6386']), -28, -24, 56, 56); x.restore(); for (let i = 0; i < 5; i++) { const p = (time * 1.8 + i / 5) % 1; x.fillStyle = `rgba(255,255,255,${.9 * (1 - p)})`; x.fillRect(bx + (i - 2) * 8 * (1 + p), by - Math.sin(p * 3.1) * 16, 3, 3); } }
    }
    { const p = (time - splash) / .7; if (p >= 0 && p < 1) for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,255,255,${1 - p})`; x.fillRect(bx + Math.cos(i * .8 + 3) * 34 * p, by - Math.sin(p * 3.1) * (18 + i % 3 * 7), 3, 4); } }
    if (st === 'bite') { x.fillStyle = '#ffd166'; x.font = '700 46px "Atkinson Hyperlegible",sans-serif'; x.fillText('!', bx - 7, SEA + 14); }
    if (st === 'reel') { x.fillStyle = '#1b1420'; x.fillRect(40, h - 50, w - 80, 20); x.fillStyle = '#d83f3f'; x.fillRect(43, h - 47, w - 86, 14); x.fillStyle = '#5fbf5a'; x.fillRect(43 + (w - 86) * .3, h - 47, (w - 86) * .45, 14); x.fillStyle = '#fff'; x.fillRect(40 + (w - 86) * pull, h - 54, 6, 28); x.fillStyle = '#1b1420'; x.fillRect(40, h - 22, w - 80, 12); x.fillStyle = '#ffd166'; x.fillRect(43, h - 19, (w - 86) * Math.min(1, got), 6); }
  });
}
const art = p => p.look ? ['npc-' + p.look.join('-'), p.pal] : [p.spr, p.pal];

/* ---------- bats and pigeons ---------- */
function hunt(t) {
  let left = 25, score = 0, next = .2; const list = probe.list = [], pops = [], [spr, pal] = art(t.G.pic); const grade = () => score >= 16 ? 3 : score >= 10 ? 2 : score >= 4 ? 1 : 0;
  t.show(`<canvas class="view tall" aria-label="Tap the ${spr === 'bat' ? 'bats' : 'pigeons'}"></canvas><p class="tell">Socks away!</p>`, quit('Stop'), { sofar: grade }, '<small>0</small>');
  const by = t.G.by && sprite(...art(t.G.by)); let cheer = 0;
  const c = screen(t, 330, (x, w, h, dt) => {
    left -= dt; next -= dt; if (left <= 0) { t.sfx.level(); return t.end(grade(), { score: Math.max(0, score) }); }
    if (next <= 0) { next = .55 + t.r() * .45; const k = t.r(), dir = t.r() < .5 ? 1 : -1, kind = k < .1 ? 'gold' : k < .24 ? 'sheet' : 'foe'; list.push({ kind, dir, x: dir > 0 ? -30 : w + 30, y: 45 + t.r() * (h - 110), v: (68 + t.r() * 45 + 5 * t.floor) * (kind === 'gold' ? 1.35 : kind === 'sheet' ? .75 : 1), a: t.r() * 6, hit: 0 }); }
    x.fillStyle = '#2a2440'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3358'; for (let i = 0; i < 6; i++) x.fillRect(i * 60 + 8, 0, 10, h); x.fillStyle = '#1f1a30'; x.fillRect(0, h - 26, w, 26); if (by) { cheer = Math.max(0, cheer - dt); x.drawImage(by, 6, h - 78 - Math.abs(Math.sin(cheer * 12)) * 9, 72, 72); } // whoever asked for this is watching
    for (const o of list) { if (o.hit) { o.hit += dt; o.y += 330 * o.hit * dt * 4; } else { o.x += o.dir * o.v * dt; o.a += dt * 5; o.py = o.y + Math.sin(o.a) * 14; } const s = 54, im = o.kind === 'sheet' ? sprite('ghost', ['#f4f4fb', '#c3c6da', '#fff']) : sprite(spr, o.kind === 'gold' ? ['#ffd166', '#b88a1e', '#fff3b0'] : pal); x.save(); x.translate(o.x, o.hit ? o.y : o.py); if (o.dir < 0) x.scale(-1, 1); if (o.hit) x.rotate(o.hit * 9); x.drawImage(im, -s / 2, -s / 2, s, s); x.restore(); }
    for (let i = list.length; i--;) if (list[i].x < -40 || list[i].x > w + 40 || list[i].y > h + 60) list.splice(i, 1);
    x.font = '700 24px "Pixelify Sans",monospace'; for (const p of pops) { p.t -= dt; p.y -= 40 * dt; x.fillStyle = p.c; x.fillText(p.s, p.x, p.y); } while (pops[0]?.t <= 0) pops.shift();
    x.fillStyle = '#ffd166'; x.fillRect(0, 0, w * left / 25, 6); t.extra(`${score} bopped`);
  });
  c.addEventListener('pointerdown', e => {
    e.preventDefault(); const q = c.getBoundingClientRect(), x = (e.clientX - q.left) * c.width / q.width, y = (e.clientY - q.top) * c.height / q.height, d = o => Math.hypot(o.x - x, o.py - y), o = list.filter(o => !o.hit && d(o) < 40).sort((a, b) => d(a) - d(b))[0];
    if (!o) { pops.push({ x: x - 8, y, t: .3, s: '×', c: '#8a80a8' }); return t.sfx.miss(); } o.hit = .01; o.y = o.py; const n = { gold: 3, sheet: -3, foe: 1 }[o.kind]; score = Math.max(0, score + n); if (n > 0) cheer = .5; pops.push({ x: x - 10, y, t: .7, s: (n > 0 ? '+' : '') + n, c: n > 0 ? '#ffd166' : '#ff8a7a' }); n > 0 ? t.sfx.hit('smash') : t.sfx.miss(); if (n < 0) t.tell('Not the good sheets!');
  });
}

/* ---------- basement bowling ---------- */
function bowl(t) {
  let up = [...R.RACK.keys()], rack = 1, roll = 1, st = 'spot', x0 = .5, a = 0, time = t.r() * 6, ball = null, total = 0, wait = 0; const falls = new Map(), H = 330, CAN = [['#e8443a', '#9c2a26'], ['#4a8ae0', '#2a58a0'], ['#ffd166', '#b88a1e'], ['#5fbf5a', '#357a32']];
  t.show('<canvas class="view tall" aria-label="A bowling lane with ten paint cans"></canvas><p class="tell">Tap to pick your spot.</p>', quit('Stop'), { sofar: () => R.bowlGrade(total) }, '<small>0 cans</small>');
  const say = () => { t.extra(`Rack ${rack}, roll ${roll}: ${total} down`); }; say();
  // the lane runs away from you: y is 0 at your feet and 3 at the far end
  const S = y => 1 - .235 * y + .012 * y * y, X = (x, y, w) => w / 2 + (x - .5) * 250 * S(y), Y = y => H - 34 - 212 * (1 - (1 - y / 3) ** 1.5 * .35 - (1 - y / 3) * .65), spot = () => .5 + .36 * Math.sin(time * (1.7 + .05 * t.floor)), aim = () => .15 * Math.sin(time * 2.3 + 1);
  const c = screen(t, H, (x, w, h, dt) => {
    time += dt; const R2 = (p, q, m, n, k) => { x.fillStyle = k; x.fillRect(Math.round(p), Math.round(q), Math.round(m), Math.round(n)); }, quad = (l, r, y1, y2, k) => { x.fillStyle = k; x.beginPath(); x.moveTo(X(l, y1, w), Y(y1)); x.lineTo(X(r, y1, w), Y(y1)); x.lineTo(X(r, y2, w), Y(y2)); x.lineTo(X(l, y2, w), Y(y2)); x.fill(); };
    R2(0, 0, w, h, '#4b3c30'); for (let j = 0; j < 7; j++) for (let i = -1; i < 8; i++) R2(i * 48 + (j % 2) * 24, j * 16, 46, 14, (i * 3 + j) % 5 ? '#5a4838' : '#64513f'); R2(0, 108, w, h, '#3a2e25'); R2(20, 22, 60, 5, '#8a745c'); for (const [i, k] of [[24, '#c9574a'], [42, '#4a78c0'], [60, '#e0b13a']]) R2(i, 10, 11, 12, k); R2(w - 74, 12, 44, 30, '#2b2018'); R2(w - 70, 16, 36, 22, '#26406a'); R2(w - 48, 20, 8, 8, '#fff3c4'); // shelf and window
    quad(-.09, 0, 0, 3, '#241a14'); quad(1, 1.09, 0, 3, '#241a14'); quad(0, 1, 0, 3, '#c9925a'); for (let i = 0; i < 8; i += 2) quad(i / 8, (i + 1) / 8, 0, 3, '#d3a06a'); for (const [i, j] of [[.3, .7], [.5, .95], [.7, .7]]) { x.fillStyle = '#8a5a33'; x.beginPath(); x.moveTo(X(i, j + .12, w), Y(j + .12)); x.lineTo(X(i - .025, j, w), Y(j)); x.lineTo(X(i + .025, j, w), Y(j)); x.fill(); }
    if (st === 'spot') x0 = spot(); if (st === 'aim') { a = aim(); x.strokeStyle = '#ffffffaa'; x.lineWidth = 3; x.setLineDash([8, 7]); x.beginPath(); x.moveTo(X(x0, .08, w), Y(.08)); x.lineTo(X(x0 + a * 2, 2, w), Y(2)); x.stroke(); x.setLineDash([]); } Object.assign(probe, { st, x: x0, a, up: [...up] });
    if (ball) { ball.y += dt * 2.5; for (const [i, o] of ball.hit) if (!falls.has(i) && ball.y >= R.RACK[i].y - .05 + o * .02) { falls.set(i, { t: 0, d: Math.sign(R.RACK[i].x - (x0 + a * R.RACK[i].y)) || 1 }); t.sfx.hit('smash'); } if (ball.y > 3.5) { ball = null; wait = .75; } }
    for (const f of falls.values()) f.t += dt;
    const can = (i, f) => { const o = R.RACK[i], k = CAN[i % 4], s = S(o.y) * 1.15, W = 34 * s, T = 44 * s; x.save(); x.translate(X(o.x, o.y, w), Y(o.y)); if (f) { x.globalAlpha = Math.max(0, 1 - f.t * 1.5); x.translate(f.d * f.t * 60, -Math.sin(Math.min(1, f.t * 1.6) * 3.1) * 30); x.rotate(f.d * f.t * 7); } else { x.fillStyle = '#0004'; x.fillRect(-W / 2 - 1, -2, W + 4, 5); } R2(-W / 2, -T, W, T, k[1]); R2(-W / 2, -T, W * .7, T, k[0]); R2(-W / 2, -T * .72, W, T * .4, '#fff4dc'); R2(-W / 2 - 1, -T - 2, W + 2, 4, '#dfe5ea'); x.restore(); };
    for (const i of [...R.RACK.keys()].sort((p, q) => R.RACK[q].y - R.RACK[p].y)) if (falls.has(i) ? falls.get(i).t < .7 : up.includes(i)) can(i, falls.get(i));
    const by = ball ? ball.y : .08, bx = X(x0 + a * (ball ? by : 0), by, w), r = 17 * S(Math.min(3, by)); if (by < 3.2 && !wait && st !== 'over') { x.fillStyle = '#0005'; x.beginPath(); x.ellipse(bx, Y(by) + 1, r, r * .35, 0, 0, 7); x.fill(); x.fillStyle = '#5a3a8a'; x.beginPath(); x.arc(bx, Y(by) - r, r, 0, 7); x.fill(); x.fillStyle = '#8a6ac0'; x.beginPath(); x.arc(bx - r * .3, Y(by) - r * 1.35, r * .35, 0, 7); x.fill(); x.fillStyle = '#1b1420'; for (const q of [0, 1, 2]) { const an = by * 9 + q * .8; x.fillRect(bx + Math.cos(an) * r * .5 - 1.5, Y(by) - r + Math.sin(an) * r * .5 - 1.5, 3, 3); } }
    x.drawImage(sprite(...art(t.G.pic)), 2, H - 84 - (wait && falls.size > 5 ? Math.abs(Math.sin(time * 12)) * 8 : 0), 62, 62);
    if (wait) { wait -= dt; if (wait <= 0) { wait = 0; next(); } }
  });
  function next() {
    const n = falls.size; total += n; up = up.filter(i => !falls.has(i)); falls.clear(); const clean = !up.length;
    if (rack === 2 && (roll === 2 || clean)) { st = 'over'; t.extra(`${total} down`); t.tell(total >= 17 ? 'The champion takes off his hat. Then his shoes. They are yours.' : `${total} cans. The champion nods, slowly, the way champions do.`); t.sfx.level(); setTimeout(() => t.over || t.end(R.bowlGrade(total), { score: total }), 1300); return; }
    t.tell(clean ? (roll === 1 ? 'STRIKE! Somewhere upstairs, a lamp falls over.' : 'All of them! Good arm.') : n ? `${n} down. ${any(['One can laughs.', 'Paint everywhere.', 'The rest look nervous.'])}` : 'Right past them. They wave.');
    if (clean || roll === 2) { rack++; roll = 1; up = [...R.RACK.keys()]; } else roll = 2; st = 'spot'; a = 0; say();
  }
  const tap = e => { e.preventDefault(); if (st === 'spot') { st = 'aim'; t.sfx.tap(); t.tell('Now tap to aim.'); } else if (st === 'aim' && !ball) { st = 'roll'; const l = R.bowl(up, x0, a); ball = { y: .08, hit: l.map((i, n) => [i, n]) }; t.sfx.hit('thud'); } };
  c.addEventListener('pointerdown', tap); c.tabIndex = 0; c.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); tap(e); } });
}
const any = l => l[Math.floor(Math.random() * l.length)];

/* ---------- whack-a-boss ---------- */
function whack(t) {
  const plan = R.whack(t.r, t.floor), H = 330, LOOK = { boss: ['demon', ['#7a1f3a', '#4d1023', '#ffb0c0']], gold: ['demon', ['#ffd166', '#b88a1e', '#fff3b0']], intern: ['npc-bun-imp-tie', ['#d5e4f0', '#98b0c4', '#5a4ad0', '#f0b8a0', '#5a3522']] }, pops = []; let time = 0, n = 0, score = 0, slam = null; const live = probe.live = [];
  const at = h => [58 + (h % 3) * 107, 118 + Math.floor(h / 3) * 92], grade = () => R.whackGrade(score, plan); npc(['bun', 'imp', 'tie']);
  t.show('<canvas class="view tall" aria-label="Nine holes with managers popping out"></canvas><p class="tell">Hit the managers. Not the interns.</p>', quit('Stop'), { sofar: grade }, '<small>0</small>');
  const c = screen(t, H, (x, w, h, dt) => {
    time += dt; while (plan[n] && plan[n].t <= time) live.push({ ...plan[n++], hit: 0 }); if (time > 27) { t.sfx.level(); return t.end(grade(), { score: Math.max(0, score) }); }
    x.fillStyle = '#3a1016'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a1a20'; for (let i = 0; i < 40; i++) x.fillRect((i * 83) % w, 40 + (i * 47) % (h - 40), 16, 5); for (let i = 0; i < 9; i++) { const q = Math.sin(time * 3 + i * 1.7) * 8; x.fillStyle = '#ff7a2c'; x.beginPath(); x.moveTo(i * 42 - 6, 34); x.lineTo(i * 42 + 15, 8 + q); x.lineTo(i * 42 + 36, 34); x.fill(); x.fillStyle = '#ffd166'; x.beginPath(); x.moveTo(i * 42 + 5, 34); x.lineTo(i * 42 + 15, 20 + q * .6); x.lineTo(i * 42 + 26, 34); x.fill(); } x.fillStyle = '#2a0a10'; x.fillRect(0, 34, w, 6);
    for (let k = 0; k < 9; k++) {
      const [a, b] = at(k), o = live.find(o => o.h === k); x.fillStyle = '#7a2a2c'; x.beginPath(); x.ellipse(a, b + 3, 44, 17, 0, 0, 7); x.fill(); x.fillStyle = '#12050a'; x.beginPath(); x.ellipse(a, b, 38, 13, 0, 0, 7); x.fill();
      if (o) { const q = time - o.t, y = o.hit ? Math.max(0, .75 - (time - o.hit) * 3) : Math.min(1, q / .14, Math.max(0, (o.s - q) / .14)), wob = o.hit ? Math.sin(time * 60) * 4 : 0; x.save(); x.beginPath(); x.rect(a - 44, b - 92, 88, 94); x.ellipse(a, b, 38, 13, 0, 0, Math.PI); x.clip(); if (o.hit) { x.translate(a, b); x.scale(1.2, .72); x.translate(-a, -b); } x.drawImage(sprite(...LOOK[o.k]), a - 36 + wob, b + 6 - 74 * y, 72, 72); x.restore(); }
    }
    for (let i = live.length; i--;) if (live[i].hit ? time - live[i].hit > .3 : time - live[i].t > live[i].s) live.splice(i, 1);
    if (slam) { const q = (time - slam.t) / .2; if (q > 1) slam = null; else { x.save(); x.translate(slam.x + 26, slam.y + 8); x.rotate(-.9 + .9 * Math.min(1, q * 2)); x.fillStyle = '#c9925a'; x.fillRect(-4, -14, 8, 52); x.fillStyle = '#7fe0c3'; x.fillRect(-26, -34, 52, 26); x.fillStyle = '#4fa89a'; x.fillRect(-26, -14, 52, 6); x.restore(); } }
    x.font = '700 24px "Pixelify Sans",monospace'; for (const p of pops) { p.t -= dt; p.y -= 40 * dt; x.fillStyle = p.c; x.fillText(p.s, p.x, p.y); } while (pops[0]?.t <= 0) pops.shift(); x.fillStyle = '#ffd166'; x.fillRect(0, 0, w * Math.max(0, 1 - time / 27), 5); t.extra(`${score} bonked`);
  });
  c.addEventListener('pointerdown', e => {
    e.preventDefault(); const q = c.getBoundingClientRect(), x = (e.clientX - q.left) * c.width / q.width, y = (e.clientY - q.top) * c.height / q.height; slam = { x, y, t: time };
    const o = live.filter(o => !o.hit).find(o => { const [a, b] = at(o.h); return Math.abs(x - a) < 48 && y > b - 76 && y < b + 24; }); if (!o) return t.sfx.miss(); o.hit = time; const v = R.WHACK[o.k]; score = Math.max(0, score + v); pops.push({ x: x - 10, y: y - 20, t: .7, s: (v > 0 ? '+' : '') + v, c: v > 0 ? '#ffd166' : '#ff8a7a' }); v > 0 ? t.sfx.hit('smash') : t.sfx.miss();
    if (v < 0) t.tell('That was an INTERN. It says “thank you for the feedback.”'); else if (o.k === 'gold') t.tell('The golden one! That was somebody’s boss’s boss.');
  });
}

/* ---------- stacking pillowcases ---------- */
function stack(t) {
  const H = 420, TH = 21, C = ['#ffd9f0', '#c9b8ff', '#9ff3e4', '#ffe9a8', '#ffb3c8', '#a8d4ff'], pile = [{ x: 105, w: 120 }], bits = []; let cur, dir = 1, time = 0, cam = 0, over = false, flash = 0;
  const n = () => pile.length - 1, fresh = () => { cur = { x: dir > 0 ? -40 : 330 - pile.at(-1).w + 40, w: pile.at(-1).w }; }; fresh();
  t.show('<canvas class="view chute" aria-label="A stack of pillowcases"></canvas><p class="tell">Tap to drop it.</p>', quit('Stop'), { sofar: () => R.stackGrade(n()) }, '<small>0 of 12</small>');
  const c = screen(t, H, (x, w, h, dt) => {
    time += dt; flash = Math.max(0, flash - dt * 2.5); if (!over) { cur.x += dir * dt * (120 + n() * 11 + 2 * t.floor); if (cur.x > w - cur.w + 45) dir = -1; if (cur.x < -45) dir = 1; } cam += ((Math.max(0, n() - 6) * TH) - cam) * Math.min(1, dt * 6); Object.assign(probe, { x: cur.x, on: pile.at(-1).x, over });
    x.fillStyle = '#14113a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = i % 4 ? '#ffe9a8' : '#9ff3e4'; x.globalAlpha = .35 + .35 * Math.sin(time * 1.5 + i); x.fillRect((i * 73) % w, ((i * 131) % 700 + cam * .4) % h, 2, 2); } x.globalAlpha = 1;
    const Y = i => h - 62 - i * TH + cam, sheet = (o, i, y) => { const k = C[i % 6]; x.fillStyle = k; x.fillRect(Math.round(o.x), y, Math.round(o.w), TH - 2); x.fillStyle = '#ffffff88'; x.fillRect(Math.round(o.x), y, Math.round(o.w), 4); x.fillStyle = '#0003'; x.fillRect(Math.round(o.x), y + TH - 6, Math.round(o.w), 4); if (o.w > 24) { x.fillStyle = '#ffffff99'; x.fillRect(Math.round(o.x + o.w / 2), y + 4, 2, TH - 10); } };
    x.fillStyle = '#6a5fc0'; x.fillRect(50, Y(0) + TH - 2, 230, 9); x.fillStyle = '#4a4090'; x.fillRect(66, Y(0) + TH + 7, 10, 80); x.fillRect(254, Y(0) + TH + 7, 10, 80);
    pile.forEach((o, i) => sheet(o, i, Y(i))); if (flash) { const o = pile.at(-1); x.globalAlpha = flash; x.fillStyle = '#fff'; x.fillRect(o.x - 6, Y(n()) - 3, o.w + 12, TH + 4); x.globalAlpha = 1; } if (!over) sheet(cur, n() + 1, Y(n() + 1) - 8);
    for (const b of bits) { b.v += 700 * dt; b.y += b.v * dt; b.x += b.d * 50 * dt; x.globalAlpha = .8; sheet(b, b.i, b.y + cam); x.globalAlpha = 1; } while (bits[0]?.y > h + 300) bits.shift(); x.drawImage(sprite(...art(t.G.pic)), 4, h - 74 - (flash ? 6 : 0), 58, 58);
  });
  const finish = m => { over = true; probe.over = true; t.tell(m); setTimeout(() => t.over || t.end(R.stackGrade(n()), { score: n() }), 1300); };
  const tap = e => { e.preventDefault(); if (over) return; const u = pile.at(-1), g = R.drop(u, cur.x), i = n() + 1, y = H - 62 - i * TH;
    if (!g) { bits.push({ ...cur, y, v: 0, d: dir, i }); t.sfx.miss(); return finish(i > 8 ? 'It slides off into forever. You were so close.' : 'It slides off into forever. The shape sighs with all of its corners.'); }
    if (!g.neat) { const d = cur.x - u.x; bits.push({ x: d > 0 ? u.x + u.w : cur.x, w: Math.abs(d), y, v: 0, d: Math.sign(d), i }); } delete g.neat; pile.push(g); if (g.w === u.w) { flash = 1; t.sfx.loot(); t.tell('PERFECT CORNERS.'); } else { t.sfx.hit('thud'); t.tell('A little fell off. It will not mention it. It noticed.'); }
    t.extra(`${n()} of 12`); if (n() >= 12) { t.sfx.level(); return finish('Twelve, and straight as a wall. The shape has to sit down.'); } dir = -dir; fresh(); };
  c.addEventListener('pointerdown', tap); c.tabIndex = 0; c.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); tap(e); } });
}

/* ---------- the ferry ---------- */
function river(t) {
  let s = [0, 0, 0, 0], who = -1, bad = 0, hints = 0, trips = 0, busy = false; const PIC = [['hound', ['#a8402a', '#6a2015', '#ffd166']], ['npc-bald-ghost-tie', ['#4a5568', '#2d3748', '#e8443a', '#dfe8f5', '#dfe8f5']], ['burrito', ['#f0d9a0', '#c9a05a', '#5fbf5a']]]; npc(['bald', 'ghost', 'tie']);
  t.show('<div class="river"></div><p class="tell">Tap somebody to put them in the boat.</p>', `${quit('Give up')}${hintBtn(t)}<button class="hot" data-act="cross">Row across</button>`, {
    ride(i) { if (busy) return; i = +i; if (who === i) who = -1; else if (s[i] === s[3]) who = i; else { t.sfx.miss(); return t.tell(`The ${R.RIDERS[i].name.toLowerCase()} is on the other side. It waves.`); } t.sfx.tap(); draw(); },
    async cross() {
      if (busy) return; busy = true; const n = [...s]; n[3] ^= 1; if (who >= 0) n[who] ^= 1; trips++; t.sfx.splash(); s = n; draw(true); await sleep(650); if (t.over) return; who = -1; const w = R.trouble(s);
      if (w) { bad++; t.sfx.miss(); draw(); t.tell(w === 'dog' ? 'Behind you: barking, and a very professional scream. The hellhound got the accountant. Everybody swims back to the start.' : 'You look back. The accountant is wiping his mouth. There is no sandwich. Somebody makes a new one, and you start over.'); await sleep(1500); if (t.over) return; s = [0, 0, 0, 0]; busy = false; return draw(); }
      if (s[0] && s[1] && s[2]) { draw(); t.sfx.found(); t.tell('All three, all in one piece! The trainee cries. It is mostly river.'); await sleep(1400); return t.over || t.end(Math.max(1, 3 - hints - Math.max(0, bad - 1)), { score: trips }); }
      busy = false; draw(); t.tell(['Nobody got eaten. A good trip.', 'The river mumbles something about you.', 'So far, so good.'][trips % 3]);
    },
    hint() { if (busy) return; hints++; const k = R.ferry(s); who = k; draw(); t.tell(`${t.pet.name} seems to say: “${k < 0 ? 'Go back with an empty boat.' : `Take the ${R.RIDERS[k].name.toLowerCase()} this time.`}”`); } });
  const draw = move => { const man = i => `<button data-act="ride:${i}" class="${who === i ? 'in' : ''}" aria-label="${R.RIDERS[i].name}">${img(PIC[i])}<span>${R.RIDERS[i].name}</span></button>`, on = b => [0, 1, 2].filter(i => s[i] === b && who !== i).map(man).join(''); Object.assign(probe, { s, best: R.ferry(s), busy });
    t.q('.river').innerHTML = `<div class="bank">${on(1)}</div><div class="water"><div class="boat ${s[3] ? 'far' : ''} ${move ? (s[3] ? 'up' : 'dn') : ''}">${img(art(t.G.pic))}${who >= 0 ? man(who) : '<i>Empty seat</i>'}</div></div><div class="bank">${on(0)}</div>`; const b = document.querySelector('#sheet footer [data-act=cross]'); if (b) b.textContent = who < 0 ? 'Row alone' : 'Row across'; }; draw();
}

/* ---------- checkers ---------- */
function checkers(t) {
  let b = R.board(), sel = null, busy = false, last = [], quiet = 0, legal = R.moves(b, 1);
  t.show('<p class="tell">You are red. You go first.</p><div class="checks"></div>', quit(), { sq(i) { tap(+i); } });
  const fits = m => sel && sel.every((k, i) => m.path[i] === k);
  function draw() {
    const from = new Set(legal.map(m => m.path[0])), to = new Set(sel ? legal.filter(fits).map(m => m.path[sel.length]) : []); probe.legal = busy ? null : legal; probe.sel = sel;
    t.q('.checks').innerHTML = b.map((p, i) => { const dark = (i % R.N + Math.floor(i / R.N)) % 2, at = sel && sel.at(-1) === i; if (sel && i === sel[0] && sel.length > 1) p = 0; if (at) p = b[sel[0]]; return `<button data-act="sq:${i}" class="${dark ? 'dk' : ''} ${to.has(i) ? 'to' : ''} ${last.includes(i) ? 'last' : ''}" ${dark ? '' : 'disabled'} aria-label="Row ${Math.floor(i / R.N) + 1}, column ${i % R.N + 1}${p ? p > 0 ? ', yours' : ', theirs' : ''}">${p ? `<i class="${p > 0 ? 'mine' : 'foe2'} ${at ? 'sel' : !busy && !sel && from.has(i) ? 'can' : ''}">${Math.abs(p) === 2 ? '★' : ''}</i>` : ''}</button>`; }).join('');
  }
  async function tap(i) {
    if (busy) return; if (b[i] > 0 && !(sel?.length > 1)) { sel = legal.some(m => m.path[0] === i) ? [i] : null; if (!sel) t.tell(legal[0]?.cap.length ? 'You have to jump if you can.' : 'That one is stuck.'); return draw(); }
    if (!sel || !legal.some(m => fits(m) && m.path[sel.length] === i)) return; sel.push(i); t.sfx.tap(); const m = legal.find(m => fits(m) && m.path.length === sel.length); if (!m) { t.tell('Keep jumping!'); return draw(); }
    b = R.play(b, m); quiet = m.cap.length ? 0 : quiet + 1; sel = null; last = [m.path[0], i]; busy = true; if (m.cap.length) t.sfx.hit('smash'); draw(); t.tell(m.cap.length ? '“Ow,” says the board.' : 'The figure strokes its chin.');
    await sleep(650); if (t.over) return; const a = R.reply(b, -1, t.floor, t.r); if (!a) return fin(3, 'It has no moves left. “GOOD GAME,” it says, and means it.');
    b = R.play(b, a); quiet = a.cap.length ? 0 : quiet + 1; last = [a.path[0], a.path.at(-1)]; if (a.cap.length) t.sfx.hit('chop'); else t.sfx.tap(); busy = false; legal = R.moves(b, 1); draw(); t.tell(a.cap.length ? '“Sorry,” it says. It is not sorry.' : legal[0]?.cap.length ? 'Your turn. You can jump!' : 'Your turn.');
    if (!legal.length) return fin(b.filter(p => p < 0).length <= 2 ? 1 : 0, 'You have no moves left.'); if (quiet >= 30) fin(2, 'Neither of you can finish it. You shake hands. Its hand comes off.');
  }
  async function fin(g, m) { busy = true; t.tell(m); g > 1 ? t.sfx.level() : t.sfx.miss(); await sleep(1500); t.over || t.end(g); }
  draw();
}

/* ---------- fuse box ---------- */
function lights(t) {
  const first = R.fuses(t.r, t.floor); let s = first, n = 0, hints = 0, mark = -1, done = false;
  t.show('<p class="tell">Light up all nine.</p><div class="fuses"></div>', quit() + hintBtn(t), {
    async sw(i) { if (done) return; s ^= R.PRESS[+i]; n++; mark = -1; draw(); if (s !== 511) return t.sfx.hit('sting'); done = true; t.sfx.level(); t.tell('Everything hums. Somewhere, a radio starts playing.'); await sleep(900); t.over || t.end(Math.max(1, 3 - hints - (n > 14))); },
    hint() { if (done) return; hints++; mark = R.solve(s)[0]; draw(); t.tell(`${t.pet.name} bumps one of the switches.`); }, again() { s = first; n = 0; mark = -1; draw(); } });
  const draw = () => { probe.solve = R.solve(s); t.q('.fuses').innerHTML = R.PRESS.map((_, i) => `<button data-act="sw:${i}" class="${s >> i & 1 ? 'on' : ''} ${mark === i ? 'mark' : ''}" aria-label="Switch ${i + 1}, ${s >> i & 1 ? 'lit' : 'dark'}"></button>`).join(''); }; draw();
}

/* ---------- pipes ---------- */
function pipes(t) {
  let { t: g, done } = R.pipes(t.r), hints = 0, over = false; const t0 = Date.now(), rot = g.map(() => 0), shape = [...g];
  const line = m => [[1, 'M20 20V-1'], [2, 'M20 20H41'], [4, 'M20 20V41'], [8, 'M20 20H-1']].filter(([b]) => m & b).map(([, d]) => d).join('');
  t.show(`<p class="tell">The water comes in at the top left.</p><div class="pipes">${g.map((m, i) => `<button data-act="pipe:${i}" aria-label="Pipe ${i + 1}"><svg viewBox="0 0 40 40"><path d="${line(shape[i])}"/><circle cx="20" cy="20" r="${i ? 7 : 11}"/></svg></button>`).join('')}</div>`, quit() + hintBtn(t), {
    pipe(i) { if (!over) { twist(+i); t.sfx.tap(); draw(); } },
    hint() { if (over) return; const i = g.findIndex((m, k) => m !== done[k]); if (i < 0) return; hints++; while (g[i] !== done[i]) twist(i); t.tell(`${t.pet.name} turns one the right way, then looks very smug.`); draw(); } });
  const twist = i => { g[i] = R.turn(g[i]); rot[i]++; };
  async function draw() { const w = R.wet(g); probe.fix = g.map((m, i) => { let k = 0; while (m !== done[i]) { m = R.turn(m); k++; } return k; }); t.q('.pipes').querySelectorAll('button').forEach((b, i) => { b.classList.toggle('wet', w.has(i)); b.firstChild.style.transform = `rotate(${rot[i] * 90}deg)`; }); t.extra(`${w.size} of 16`); if (w.size < 16) return; over = true; t.sfx.splash(); t.sfx.level(); t.tell('It works! The plumber cries, which does not help with the water.'); await sleep(1000); t.over || t.end(Math.max(1, 3 - hints - (Date.now() - t0 > 12e4))); }
  draw();
}

/* ---------- matching pairs ---------- */
const PAIRS = [['oddsock', ['#7fe0c3', '#3f9a80', '#ff7a8a']], ['oddsock', ['#ffd166', '#b88a1e', '#7a3fc0']], ['oddboot', ['#a5683f', '#6e4226', '#ffd166']], ['hat', ['#e8443a', '#9c2a26', '#fff']], ['armor', ['#4a8ae0', '#2a58a0', '#fff']], ['weapon', ['#cfd6dc', '#8a93a3', '#fff']]];
function socks(t) {
  const deck = probe.deck = t.r.mix([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), found = new Set(); let up = [], miss = 0, busy = false;
  t.show(`<p class="tell">Find all six pairs.</p><div class="cards">${deck.map((_, i) => `<button data-act="card:${i}" aria-label="Card ${i + 1}"></button>`).join('')}</div>`, quit(), {
    async card(i) { i = +i; if (busy || up.includes(i) || found.has(i)) return; up.push(i); draw(); if (up.length < 2) return; const [a, b] = up; busy = true;
      if (deck[a] === deck[b]) { found.add(a).add(b); up = []; t.sfx.loot(); t.tell(['“At last,” they say.', 'They lean on each other.', 'You did not ask to watch this.', 'A tiny cheer goes up.', 'They were next to each other the whole time, in a way.', 'All together again.'][found.size / 2 - 1]); draw(); busy = false; if (found.size === 12) { t.sfx.level(); await sleep(900); t.over || t.end(miss <= 6 ? 3 : miss <= 11 ? 2 : 1); } return; }
      miss++; t.extra(`${miss} miss${miss === 1 ? '' : 'es'}`); await sleep(850); if (t.over) return; up = []; busy = false; draw(); } }, '<small>0 misses</small>');
  const draw = () => t.q('.cards').querySelectorAll('button').forEach((b, i) => { const on = up.includes(i) || found.has(i); b.className = found.has(i) ? 'got' : on ? 'up' : ''; b.innerHTML = on ? img(PAIRS[deck[i]]) : ''; }); draw();
}

/* ---------- repeat the tune ---------- */
function tune(t) {
  const seq = probe.seq = Array.from({ length: 7 }, () => t.r.int(0, 3)); let len = 3, at = 0, ready = false, second = true, best = 0; const grade = () => best >= 7 ? 3 : best >= 5 ? 2 : best >= 3 ? 1 : 0;
  t.show(`<p class="tell">Listen…</p><div class="notes">${[0, 1, 2, 3].map(i => `<button data-act="note:${i}" class="n${i}" aria-label="Note ${i + 1}">${'●▲■★'[i]}</button>`).join('')}</div>`, quit('Stop'), { sofar: grade,
    async note(i) { if (!ready) return; i = +i; flash(i, 180); if (seq[at] !== i) { ready = probe.ready = false; if (second) { second = false; t.tell('Not quite. She winds back. You get one more try.'); await sleep(900); return play(); } t.sfx.miss(); t.tell('The music box runs down.'); await sleep(900); return t.over || t.end(grade(), { score: best }); }
      if (++at < len) return; ready = probe.ready = false; best = len; if (len === seq.length) { t.sfx.level(); t.tell('That is it. That is the whole song. She hums it all the way home.'); await sleep(1200); return t.over || t.end(3, { score: best }); } len++; t.tell('Yes! And then…'); await sleep(800); play(); } }, '<small></small>');
  const flash = (i, ms) => { const b = t.q('.n' + i); if (!b) return; t.sfx.note(i); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), ms); };
  async function play() { if (t.over) return; at = 0; t.extra(`${len} notes`); t.tell('Listen…'); await sleep(500); for (let k = 0; k < len && !t.over; k++) { flash(seq[k], 330); await sleep(520); } if (t.over) return; t.tell('Your turn.'); ready = probe.ready = true; }
  play();
}

/* ---------- escape rooms ---------- */
function escape(t, key) {
  const room = R.ROOMS[key](t.r), dial = room.wheels.map(() => 0), have = [], seen = new Set(); let hints = 0, out = false; probe.code = room.code;
  const W = room.wheels;
  t.show(`<div class="find">${room.things.map((o, i) => `<button data-act="look:${i}">${img(o.pic)}<span>${o.name}</span></button>`).join('')}</div><div class="clue"><p class="tell">Tap things to look at them.</p><div class="line"></div></div><p class="have"></p><div class="lock">${W.map((_, i) => `<div><button data-act="dial:${i}:1" aria-label="Dial ${i + 1} up">▲</button><b></b><button data-act="dial:${i}:-1" aria-label="Dial ${i + 1} down">▼</button></div>`).join('')}<button class="hot" data-act="open">Try the lock</button></div>`, quit('Shout for help') + hintBtn(t), {
    look(i) { const o = room.things[i], shut = o.needs && !have.includes(o.needs); t.tell(shut ? o.shut : o.say); t.q('.line').innerHTML = shut ? '' : (o.art || []).map(a => img(a)).join(''); if (shut) return t.sfx.miss(); seen.add(i); t.q(`[data-act="look:${i}"]`).classList.add('seen'); if (o.gives && !have.includes(o.gives)) { have.push(o.gives); t.sfx.loot(); t.q('.have').textContent = `You have: ${have.join(', ')}`; } t.q('.tell').scrollIntoView({ block: 'nearest' }); },
    dial(i, d) { dial[i] = (dial[i] + +d + W[i].length) % W[i].length; draw(); },
    async open() { if (out) return; if (dial.some((v, i) => v !== room.code[i])) { t.sfx.miss(); return t.tell('Clunk. It does not open. The door seems to be enjoying this.'); } out = true; t.sfx.found(); t.tell('CLICK. The door swings open. Fresh, slightly less old air!'); await sleep(1100); t.over || t.end(Math.max(1, 3 - hints)); },
    hint() { if (out) return; const h = room.hints[Math.min(hints, 2)]; hints++; t.tell(`${t.pet.name} seems to say: “${h}”`); t.q('.line').innerHTML = ''; } });
  const draw = () => t.q('.lock').querySelectorAll('b').forEach((b, i) => { b.textContent = W[i][dial[i]]; }); draw();
}
