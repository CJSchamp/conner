// Everything the player sees and touches. Rules live in engine.js, content in data.js.
import * as E from './engine.js';
import { FLOORS, SKILLS, CLASSES, PERKS, CONSUMABLES, ACHIEVEMENTS, RARITY, BOXES, MOD_LABEL, GOOSE_LINES, EPITAPHS } from './data.js';
import { sprite, spriteURL } from './sprites.js';

const $ = id => document.getElementById(id), { W, H } = E;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const any = a => a[Math.floor(Math.random() * a.length)];
let G = null, busy = false, target = 0, menu = 'main', walking = 0, skip = false;

/* ---------- storage ---------- */
const mem = {};
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return mem[k] || null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep playing */ } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch { /* same */ } } };
const meta = Object.assign({ runs: 0, best: 0, wins: 0, kills: 0, last: [], mute: false }, store.get('s9.meta'));
const save = () => { if (G && !G.dead && !G.won) store.set('s9.save', G); };
function endRun() { // recorded once, the moment it happens, so closing the app changes nothing
  store.del('s9.save'); meta.runs++; meta.best = Math.max(meta.best, G.floor); meta.kills += G.s.kills; if (G.won) meta.wins++;
  meta.last.unshift({ f: G.floor, l: G.hero.lvl, by: G.won ? 'Escaped with the deed' : G.dead.by }); meta.last.length = Math.min(8, meta.last.length); store.set('s9.meta', meta);
}

/* ---------- sound ---------- */
let ac;
addEventListener('pointerdown', () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { /* silent */ } }, true);
function beep(f, d = .08, type = 'square', to = f, v = .05, when = 0) {
  if (!ac || meta.mute) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const sfx = { hit: () => beep(220, .09, 'square', 90), crit: () => { beep(500, .06); beep(260, .14, 'square', 70, .07, .05); }, hurt: () => beep(140, .14, 'sawtooth', 60), loot: () => [523, 659, 784].forEach((f, i) => beep(f, .1, 'square', f, .04, i * .07)), level: () => [392, 523, 659, 1046].forEach((f, i) => beep(f, .12, 'triangle', f, .09, i * .08)), honk: () => { beep(330, .12, 'sawtooth', 290, .06); beep(300, .16, 'sawtooth', 240, .06, .13); }, die: () => beep(300, .9, 'sawtooth', 40, .07), tap: () => beep(600, .03, 'square', 600, .02) };

/* ---------- text helpers ---------- */

const rar = i => `<b style="color:${RARITY[i.rar].color}">${esc(i.name)}</b>`;
const modText = m => Object.entries(m).filter(([k]) => MOD_LABEL[k]).map(([k, v]) => `+${Number(v)}${MOD_LABEL[k][0] === '%' ? '' : ' '}${MOD_LABEL[k]}`).join(', ');
function describe(i, compare = true) {
  if (i.kind === 'use') return `<small>${CONSUMABLES[i.key]?.desc || ''}</small>`;
  let out = `<small>${esc(RARITY[i.rar].name)} ${esc(i.slot)}: ${modText(i.mods)}</small>`;
  const cur = compare && G.hero.gear[i.slot];
  if (cur && cur.id !== i.id) {
    const d = [...new Set([...Object.keys(i.mods), ...Object.keys(cur.mods)])].map(k => [k, (i.mods[k] || 0) - (cur.mods[k] || 0)]).filter(([k, v]) => v && MOD_LABEL[k]);
    if (d.length) out += `<small>If worn: ${d.map(([k, v]) => `<span class="${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : ''}${v}${MOD_LABEL[k][0] === '%' ? '' : ' '}${MOD_LABEL[k]}</span>`).join(', ')}</small>`;
  }
  if (i.lore) out += `<small><em>${esc(i.lore)}</em></small>`;
  return out;
}
const row = (i, btn, cmp) => `<div class="row"><div>${rar(i)}${describe(i, cmp)}</div>${btn}</div>`;
const bar = (cls, v, m, label = `${Math.max(0, v)}/${m}`) => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, 100 * v / m))}%"></i><span>${label}</span></div>`;

/* ---------- sheets ---------- */
let acts = {};
function sheet(title, body, foot, handlers = {}, extra = '') {
  walking++; $('toasts').replaceChildren(); acts = { close: closeSheet, ...handlers };
  $('sheet').innerHTML = `<div><header><h2>${title}</h2>${extra}</header><div class="body">${body}</div><footer>${foot}</footer></div>`;
  $('sheet').hidden = false;
}
const closeBtn = (t = 'Close') => `<button data-act="close">${t}</button>`;
function closeSheet() { $('sheet').hidden = true; settle(); }
function resheet(fn) { const y = $('sheet').querySelector('.body')?.scrollTop || 0; fn(); $('sheet').querySelector('.body').scrollTop = y; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.act.split(':');
  if (acts[a] && $('sheet').contains(b)) { sfx.tap(); acts[a](...r); } else if (main[a] && !$('sheet').contains(b)) { sfx.tap(); main[a](...r); }
});
function toast(t, line) {
  const b = document.createElement('button'); b.innerHTML = `<b>${esc(t)}</b>${esc(line)}`; b.onclick = () => b.remove(); $('toasts').append(b);
  while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => b.remove(), 6500);
}

/* ---------- title ---------- */
function title() {
  G = null; $('game').hidden = true; $('title').hidden = false; const s = store.get('s9.save'), ok = E.valid(s);
  $('title').innerHTML = `<header><h1>Sublevel Nine</h1><p>Your building sank. Your landlord sold the footage. The deed is at the bottom.</p></header>
  <div class="shaft">${FLOORS.map((f, i) => `<div style="background:${f.wall}"><b>${i + 1}</b><span>${i < Math.max(1, meta.best) ? f.name : 'Not yet reached'}</span><img alt="" class="${i < meta.best ? '' : 'dark'}" src="${spriteURL(f.boss[1], f.boss[2])}"></div>`).join('')}</div>
  <nav>${ok ? `<button class="hot big" data-act="cont">Continue: floor ${s.floor}, level ${s.hero.lvl}</button>` : ''}<button class="${ok ? '' : 'hot big'}" data-act="fresh">${ok ? 'New run' : 'Go down'}</button><button data-act="records">Records</button><button data-act="help">How to play</button></nav>`;
}
function enter() {
  $('title').hidden = true; $('game').hidden = false; $('sheet').hidden = true; menu = 'main'; target = 0; theme(); size(); cam = null; log(''); refresh(); settle();
}
const theme = () => { const f = FLOORS[G.floor - 1], r = document.documentElement.style; r.setProperty('--wall', f.wall); r.setProperty('--face', f.face); r.setProperty('--tile', f.tile); };
const log = m => { $('log').textContent = m; };
function intro() {
  const f = FLOORS[G.floor - 1];
  sheet(`Floor ${G.floor}`, `<h3 style="margin-top:0">${f.name}</h3><p>${f.intro}</p>${G.floor === 1 ? `<div class="row"><img alt="" src="${spriteURL('goose')}"><div><b>Gerald</b><small>A goose. Also, somehow, your attorney. He bites things on your behalf.</small></div></div>` : ''}<div class="row"><img alt="" src="${spriteURL(f.warden[1], f.warden[2])}"><div><b>${f.warden[0]}, twice</b><small>Beat both wardens to get the boss’s attention.</small></div></div><div class="row"><img alt="" src="${spriteURL(f.boss[1], f.boss[2])}"><div><b>${f.boss[0]}</b><small>Standing on the only stairs down.</small></div></div>`, closeBtn('Start exploring'));
}

/* ---------- main buttons ---------- */
const main = {
  cont() { G = store.get('s9.save'); enter(); },
  fresh() {
    const go = () => { G = E.newGame(); save(); enter(); intro(); };
    if (E.valid(store.get('s9.save'))) sheet('Abandon your run?', '<p>Your current tenant will be left down there. This cannot be undone.</p>', `${closeBtn('Keep it')}<button class="hot" data-act="go">Start over</button>`, { go, close: () => { $('sheet').hidden = true; } }); else go();
  },
  records() { sheet('Records', `<div class="grid"><div><b>${meta.best || 0}</b><small>deepest floor</small></div><div><b>${meta.runs}</b><small>runs ended</small></div><div><b>${meta.wins}</b><small>escapes</small></div></div><h3>Recent tenants</h3>${meta.last.map(l => `<div class="row"><div><b>${esc(l.by)}</b><small>Floor ${l.f}, level ${l.l}</small></div></div>`).join('') || '<p>Nobody has died yet. Be the first.</p>'}<h3>Load a save code</h3><textarea id="code" aria-label="Save code" placeholder="Paste a code that starts with S9-"></textarea><p id="codemsg"></p>`, `${closeBtn()}<button class="mint" data-act="load">Load code</button>`, { close: () => { $('sheet').hidden = true; }, load() { const g = E.decode($('code').value); if (!g) { $('codemsg').textContent = 'That code did not work. Check that you copied all of it.'; return; } G = g; save(); enter(); } }); },
  help() { sheet('How to play', `<h3 style="margin-top:0">Exploring</h3><p>Tap a tile to walk there, or use the arrows. Monsters move when you do. Walk into things to use them.</p><h3>Each floor</h3><p>Beat two wardens, then the boss. The stairs are under the boss. The safe room has a shop, a trader and one free nap.</p><h3>Fighting</h3><p>Every enemy shows what it will do next. When one is winding up, choose Guard on the following turn. Guarding cuts damage by 65%, blocks ailments and restores juice, which powers skills. Tap an enemy to target it.</p><h3>Loot</h3><p>Achievements, wardens and bosses give boxes. Open them from the Boxes button.</p><h3>Death</h3><p>Dying ends the run and you start again on floor one. The game saves after every move, so you can close it at any time.</p>`, closeBtn('Got it'), G ? {} : { close: () => { $('sheet').hidden = true; } }); },
  mv(d) { move(...E.DIRS[d]); }, wait() { move(0, 0); }, bag, boxes, hero, menu: options,
  sub(m) { menu = m; controls(); }, foe(n) { if (G.battle?.foes[n].hp > 0) { target = +n; drawBattle(); } },
  atk() { battleAct({ t: 'attack', target }); }, guard() { battleAct({ t: 'guard' }); }, flee() { battleAct({ t: 'flee' }); },
};
function options() {
  sheet('Menu', `<button class="pick" data-act="mute"><b>Sound: ${meta.mute ? 'off' : 'on'}</b></button><button class="pick" data-act="help"><b>How to play</b></button><button class="pick" data-act="quit"><b>Save and go to title</b></button><h3>Save code</h3><p>Copy this to move your run to another device, or as a backup.</p><textarea id="code" readonly aria-label="Save code">${E.encode(G)}</textarea><button class="pick mint" data-act="copy"><b>Copy code</b></button>`, closeBtn(), {
    mute() { meta.mute = !meta.mute; store.set('s9.meta', meta); options(); }, help: main.help, quit() { save(); $('sheet').hidden = true; title(); },
    async copy() { const b = $('sheet').querySelector('[data-act=copy] b'); try { await navigator.clipboard.writeText($('code').value); b.textContent = 'Copied'; } catch { $('code').select(); b.textContent = 'Press and hold the code to copy'; } },
  });
}

/* ---------- inventory ---------- */
function bag() {
  const gear = G.bag.filter(i => i.kind === 'gear'), use = G.bag.filter(i => i.kind === 'use');
  sheet('Bag', `<h3 style="margin-top:0">Supplies</h3>${use.map(i => row(i, `<button data-act="use:${i.id}">Use</button>`)).join('') || '<p>No supplies left.</p>'}<h3>Gear</h3>${gear.map(i => row(i, `<button class="mint" data-act="wear:${i.id}">Equip</button>`)).join('') || '<p>No spare gear.</p>'}`, closeBtn(), {
    use(id) { const m = E.useItem(G, +id); save(); refresh(); resheet(bag); if (m) $('sheet').querySelector('header small').textContent = m; }, wear(id) { E.equip(G, +id); save(); refresh(); resheet(bag); },
  }, `<small>${G.bag.length}/${E.BAG_MAX}</small>`);
}
function boxes() {
  sheet('Boxes', G.boxes.map((b, n) => `<div class="row"><img alt="" src="${boxPic(b)}"><div><b style="color:${BOXES[b.tier].color}">${BOXES[b.tier].name}</b><small>${esc(b.why)}</small></div><button class="mint" data-act="open:${n}">Open</button></div>`).join('') || '<p>No boxes to open. Earn achievements or beat a warden.</p>', closeBtn(), {
    open(n) {
      const r = E.openBox(G, +n); save(); refresh(); sfx.loot();
      sheet(BOXES[r.box.tier].name, `<img class="box" alt="" src="${boxPic(r.box)}">${r.items.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}<div class="row"><b style="color:var(--gold)">${r.gold} gold</b></div>`, `${closeBtn('Done')}${G.boxes.length ? `<button class="hot" data-act="open:0">Open next (${G.boxes.length})</button>` : ''}`, { open: acts.open, wear(id) { E.equip(G, +id); save(); refresh(); $('sheet').querySelector(`[data-act="wear:${id}"]`).outerHTML = '<small>Equipped</small>'; } });
    },
  });
}
const boxPic = b => boxTint(b.tier);
const tints = {}; // recolour the wooden chest by tier
function boxTint(t) {
  if (tints[t]) return tints[t]; const s = sprite('chest'), c = document.createElement('canvas'); c.width = c.height = 18; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .55; x.fillStyle = BOXES[t].color; x.fillRect(0, 0, 18, 18); return tints[t] = c.toDataURL();
}
function hero() {
  const s = E.stats(G), h = G.hero, show = [['Attack', s.atk], ['Defense', s.def], ['Speed', s.spd], ['Luck', s.luck], ['Crit', s.crit + '%'], ['Lifesteal', s.steal + '%'], ['Thorns', s.thorns + '%'], ['Burn', s.burn + '%'], ['Juice/turn', s.regen]];
  sheet(h.cls ? CLASSES[h.cls].name : 'Tenant', `<div class="grid">${show.map(([k, v]) => `<div><b>${v}</b><small>${k}</small></div>`).join('')}</div><h3>Wearing</h3>${Object.entries(h.gear).map(([k, i]) => i ? row(i, '', false) : `<div class="row"><small>No ${k}</small></div>`).join('')}<h3>Skills</h3>${h.skills.map(k => `<div class="row"><div><b>${SKILLS[k].name}</b><small>${SKILLS[k].desc}</small></div><small>${SKILLS[k].mp} juice</small></div>`).join('')}<h3>Perks</h3>${Object.entries(h.perks).map(([k, n]) => `<div class="row"><div><b>${PERKS[k].name}${n > 1 ? ` ×${n}` : ''}</b><small>${PERKS[k].desc}</small></div></div>`).join('') || '<p>Level up to choose one.</p>'}<h3>Achievements: ${G.ach.length} of ${ACHIEVEMENTS.length}</h3>${ACHIEVEMENTS.filter(a => G.ach.includes(a[0])).map(a => `<div class="row"><div><b>${a[1]}</b><small>${a[3]}</small></div></div>`).join('')}`, closeBtn(), {}, `<small>Level ${h.lvl}</small>`);
}

/* ---------- safe room ---------- */
let shopTab = 'buy';
const purse = () => `<b style="color:var(--gold)">${G.gold} gold</b>`;
function shop() {
  const k = FLOORS[G.floor - 1].keeper, tabs = `<div class="tabs"><button aria-pressed="${shopTab === 'buy'}" data-act="tab:buy">Buy</button><button aria-pressed="${shopTab === 'sell'}" data-act="tab:sell">Sell</button></div>`;
  const list = shopTab === 'buy' ? G.map.shop.map((o, n) => row(o.i, `<button class="mint" ${G.gold < o.p || G.bag.length >= E.BAG_MAX ? 'disabled' : ''} data-act="buy:${n}">${o.p} gold</button>`)).join('') || '<p>Sold out. You did this.</p>' : G.bag.map(i => row(i, `<button data-act="sell:${i.id}">${E.sellPrice(G, i)} gold</button>`)).join('') || '<p>You have nothing to sell.</p>';
  sheet(k[0], `<p style="margin-bottom:12px">“${k[1]}”</p>${tabs}${list}`, closeBtn('Leave'), { tab(t) { shopTab = t; shop(); }, buy(n) { if (E.buy(G, +n)) sfx.loot(); save(); refresh(); resheet(shop); }, sell(id) { E.sell(G, +id); save(); refresh(); resheet(shop); } }, purse());
}
function trader() {
  sheet('The Swapper', `<p>“I do not take money. Money has feelings. I take things.”</p>${G.map.offers.map((o, n) => { const have = E.tradeable(G, o).length; return `<div class="row"><div><small>Give any ${o.slot || 'gear'}, ${RARITY[o.rar].name} or better. Get:</small>${rar(o.get)}${describe(o.get)}</div>${o.done ? '<small>Done</small>' : `<button class="mint" ${have ? '' : 'disabled'} data-act="offer:${n}">${have ? 'Swap' : 'None to give'}</button>`}</div>`; }).join('')}`, closeBtn('Leave'), {
    offer(n) { const o = G.map.offers[n]; sheet('Give which one?', E.tradeable(G, o).map(i => row(i, `<button class="mint" data-act="give:${i.id}">Give</button>`, false)).join(''), '<button data-act="back">Back</button>', { back: trader, give(id) { E.trade(G, +n, +id); sfx.loot(); save(); refresh(); trader(); } }); },
  });
}
function cot() {
  if (!G.map.bed) return log('The cot has collapsed. One nap per floor.');
  sheet('A folding cot', '<p>One nap per floor. It restores all of your health and juice, then collapses.</p>', `${closeBtn('Not yet')}<button class="mint" data-act="nap">Take a nap</button>`, { nap() { E.rest(G); save(); refresh(); closeSheet(); log('You sleep for four minutes. It is the best sleep of your life.'); } });
}
function stairs() {
  const last = G.floor === FLOORS.length;
  sheet(last ? 'The way out' : 'Stairs down', `<p>${last ? 'Behind the Landlord’s desk is a door. Behind the door is weather.' : `Floor ${G.floor + 1} is harder. You cannot come back up, so spend your gold and pick up what you need first.`}</p>${!last && G.map.bed ? '<p style="margin-top:10px">You have not used this floor’s nap.</p>' : ''}`, `${closeBtn('Not yet')}<button class="hot" data-act="go">${last ? 'Walk out' : 'Go down'}</button>`, {
    go() { E.descend(G); if (G.won) { endRun(); $('sheet').hidden = true; return settle(); } save(); theme(); cam = null; refresh(); intro(); },
  });
}

/* ---------- flow ---------- */
function settle() { // whatever needs the player's attention next
  if (!G) return title();
  if (G.dead) return ending('Lease terminated', `Killed by ${esc(G.dead.by)} on floor ${G.floor}.`, any(EPITAPHS), 'hero');
  if (G.won) return ending('You own the place', 'You walk up nine flights with the deed to Earth in your bathrobe pocket.', 'Gerald sends you an invoice.', 'goose');
  if (G.battle) return refresh();
  if (G.pending.length) return choice();
  // Only on the open map, so pop-ups never cover a fight or a decision.
  for (const n of G.news.splice(0)) { toast(`${n.name}: ${BOXES[n.tier].name}`, n.line); sfx.loot(); }
  refresh(); save();
}
function ending(t, how, line, pic) {
  sheet(t, `<img class="hero" alt="" src="${spriteURL(pic)}"><p>${how}</p><p>${line}</p><div class="grid" style="margin-top:18px"><div><b>${G.floor}</b><small>floor</small></div><div><b>${G.hero.lvl}</b><small>level</small></div><div><b>${G.s.kills}</b><small>kills</small></div><div><b>${G.s.bosses}</b><small>bosses</small></div><div><b>${G.ach.length}</b><small>achievements</small></div><div><b>${G.s.maxHit}</b><small>biggest hit</small></div></div>`, '<button data-act="home">Title</button><button class="hot" data-act="again">New run</button>', { home() { $('sheet').hidden = true; title(); }, again() { G = null; main.fresh(); } });
}
function choice() {
  const p = G.pending[0], c = p.t === 'class';
  if (!c) sfx.level();
  sheet(c ? 'Pick a career' : 'Level up', `<p style="margin-bottom:12px">${c ? 'The Landlord requires proof of employment. This is permanent.' : 'Choose one perk.'}</p>${p.o.map(k => { const d = c ? CLASSES[k] : PERKS[k]; return `<button class="pick" data-act="take:${k}"><b>${d.name}</b><small>${d.desc}${c ? `<br>${modText(d.mods)}<br>Skill: ${SKILLS[d.skill].name}. ${SKILLS[d.skill].desc}` : ''}</small></button>`; }).join('')}`, '', { take(k) { E.choose(G, k); save(); closeSheet(); } });
}

/* ---------- walking ---------- */
const seenFoes = () => G.map.e.filter(e => ['mob', 'warden', 'boss'].includes(e.k) && E.visible(G, e.x, e.y)).length;
function move(dx, dy) {
  if (!G || busy || G.battle || !$('sheet').hidden) return false; walking++; return doStep(dx, dy);
}
function doStep(dx, dy) {
  const r = E.step(G, dx, dy); save();
  if (r.msg) { log(r.msg); if (r.loot) sfx.loot(); } else if (r.moved && $('log').textContent) log('');
  if (r.open) ({ shop, trade: trader, bed: cot, stairs })[r.open]();
  if (r.fight) { $('toasts').replaceChildren(); menu = 'main'; target = 0; sfx.hurt(); const b = G.battle, f = FLOORS[G.floor - 1]; log(b.tier === 'boss' ? `${b.foes[0].name}: “${f.boss[5]}”` : b.ambush ? `Ambush! ${b.foes[0].name} gets the first hit.` : `You face ${b.foes.map(f => f.name).join(', ')}.`); }
  refresh(); if (G.news.length && !G.battle && $('sheet').hidden) settle();
  return r.moved && !r.fight;
}
async function walkTo(x, y) {
  if (busy || G.battle || !$('sheet').hidden) return; const p = E.path(G, x, y); if (!p?.length) return; const me = ++walking; let foes = seenFoes();
  for (const [a, b] of p) {
    if (me !== walking || G.battle || Math.abs(a - G.map.x) + Math.abs(b - G.map.y) !== 1) return;
    if (!doStep(a - G.map.x, b - G.map.y)) return; const n = seenFoes(); if (n > foes) { log('Something is moving up ahead.'); return; } foes = n; await sleep(95);
  }
}
addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA') return; const d = { ArrowUp: 0, w: 0, ArrowRight: 1, d: 1, ArrowDown: 2, s: 2, ArrowLeft: 3, a: 3 }[e.key];
  if (d !== undefined && G && $('sheet').hidden) { e.preventDefault(); move(...E.DIRS[d]); } if (e.key === 'Escape' && !$('sheet').hidden && $('sheet').querySelector('[data-act=close]')) acts.close();
});

/* ---------- drawing ---------- */
const cv = $('map'), cx = cv.getContext('2d'); let cam = null, raf = 0, T = 32; const ghosts = new Map();
function size() { const r = $('stage').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); T = Math.max(18, Math.floor(Math.min(cv.width / 10.5, cv.height / 9) / 1)); draw(); }
const ro = new ResizeObserver(size); ro.observe($('stage'));
const noise = (x, y) => ((x * 73856093 ^ y * 19349663) >>> 0) % 97;
function draw() {
  raf = 0; if (!G || G.battle || $('game').hidden) return; const M = G.map, f = FLOORS[G.floor - 1]; let moving = false;
  const ease = (o, x, y) => { const k = calm ? 1 : .35; o.x += (x - o.x) * k; o.y += (y - o.y) * k; if (Math.abs(o.x - x) + Math.abs(o.y - y) > .02) moving = true; else { o.x = x; o.y = y; } return o; };
  cam = cam || { x: M.x, y: M.y }; ease(cam, M.x, M.y); cx.imageSmoothingEnabled = false; cx.fillStyle = '#241726'; cx.fillRect(0, 0, cv.width, cv.height);
  const ox = cv.width / 2 - (cam.x + .5) * T, oy = cv.height / 2 - (cam.y + .5) * T, R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.floor(ox + x * T), Math.floor(oy + y * T), Math.ceil(w * T) + 1, Math.ceil(h * T) + 1); };
  const S = M.safe, x0 = Math.max(0, Math.floor(-ox / T)), y0 = Math.max(0, Math.floor(-oy / T)), x1 = Math.min(W - 1, Math.ceil((cv.width - ox) / T)), y1 = Math.min(H - 1, Math.ceil((cv.height - oy) / T));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!M.seen[y * W + x]) continue; const n = noise(x, y);
    if (E.at(G, x, y)) {
      const safe = x >= S.x && y >= S.y && x < S.x + S.w && y < S.y + S.h;
      R(x, y, 1, 1, safe ? ((x + y) % 2 ? '#e9b872' : '#deaa62') : (x + y) % 2 ? f.tile : f.alt);
      if (n < 14) { R(x + .2 + n / 40, y + .3, .14, .07, '#0002'); R(x + .3 + n / 40, y + .37, .07, .18, '#0002'); }
      if (!E.at(G, x, y - 1)) R(x, y, 1, .16, '#0003');
    } else { R(x, y, 1, 1, f.wall); if (y < H - 1 && E.at(G, x, y + 1)) { R(x, y + .42, 1, .58, f.face); R(x, y + .38, 1, .06, '#fff3'); if (n % 3 === 0) R(x + .5, y + .5, .05, .42, '#0003'); } else if (n < 20) R(x + .25, y + .3, .3, .06, '#0002'); }
    if (!E.visible(G, x, y)) R(x, y, 1, 1, '#24172688');
  }
  const pic = (img, x, y, s = 1.1, lift = .12) => { cx.fillStyle = '#0004'; cx.beginPath(); cx.ellipse(ox + (x + .5) * T, oy + (y + .92) * T, T * .36 * s, T * .11, 0, 0, 7); cx.fill(); cx.drawImage(img, Math.round(ox + (x + .5 - s / 2) * T), Math.round(oy + (y + 1 - s - lift + .08) * T), Math.round(s * T), Math.round(s * T)); };
  const fixed = { shop: 'keeper', trade: 'trader', bed: 'bed', chest: 'chest', stairs: 'stairs' };
  for (const e of [...M.e].sort((a, b) => a.y - b.y)) {
    const vis = E.visible(G, e.x, e.y); if (!vis && !(fixed[e.k] && M.seen[e.y * W + e.x])) { ghosts.delete(e.id); continue; }
    let g = ghosts.get(e.id); if (!g) ghosts.set(e.id, g = { x: e.x, y: e.y }); ease(g, e.x, e.y);
    if (fixed[e.k]) { if (e.k === 'bed' && !M.bed) cx.globalAlpha = .45; pic(sprite(fixed[e.k]), g.x, g.y, 1.05, .04); cx.globalAlpha = 1; continue; }
    const m = e.foes[0], s = e.k === 'boss' ? 1.9 : e.k === 'warden' ? 1.45 : 1.05; pic(sprite(m.spr, m.pal), g.x, g.y, s);
    if (e.foes.length > 1) label(String(e.foes.length), g.x + .9, g.y + .1, '#ff5a4e'); if (e.nap) label('z', g.x + .85, g.y - .1, '#fff'); if (e.k === 'boss' && E.wardensLeft(G)) label(`${E.wardensLeft(G)} wardens left`, g.x + .5, g.y - 1.15, '#ffd166');
  }
  function label(t, x, y, c) { cx.font = `700 ${Math.round(T * .36)}px "Pixelify Sans",monospace`; cx.textAlign = 'center'; cx.lineWidth = T * .1; cx.strokeStyle = '#1b1420'; cx.strokeText(t, ox + x * T, oy + y * T); cx.fillStyle = c; cx.fillText(t, ox + x * T, oy + y * T); }
  pic(sprite('goose'), cam.x - .62, cam.y + .12, .66, 0); pic(sprite('hero'), cam.x, cam.y, 1.15);
  const u = Math.max(2, Math.floor(cv.width / 190)), mx = cv.width - W * u - u * 4, my = u * 4; cx.fillStyle = '#1b1420cc'; cx.fillRect(mx - u * 2, my - u * 2, W * u + u * 4, H * u + u * 4); // minimap
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M.seen[y * W + x] && M.t[y * W + x]) { cx.fillStyle = '#b9a6bd'; cx.fillRect(mx + x * u, my + y * u, u, u); }
  for (const e of M.e) if (M.seen[e.y * W + e.x] && (fixed[e.k] || E.visible(G, e.x, e.y))) { cx.fillStyle = { shop: '#7fe0c3', trade: '#7fe0c3', bed: '#7fe0c3', chest: '#ffd166', stairs: '#fff' }[e.k] || '#ff5a4e'; cx.fillRect(mx + e.x * u - 1, my + e.y * u - 1, u + 2, u + 2); }
  cx.fillStyle = '#fff'; cx.fillRect(mx + M.x * u - 1, my + M.y * u - 1, u + 2, u + 2);
  if (moving) kick();
}
const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
cv.addEventListener('click', e => {
  if (!G || G.battle || !cam) return; const r = cv.getBoundingClientRect(), k = cv.width / r.width;
  walkTo(Math.floor(((e.clientX - r.left) * k - cv.width / 2) / T + cam.x + .5), Math.floor(((e.clientY - r.top) * k - cv.height / 2) / T + cam.y + .5));
});

function hud(v = {}) {
  const s = E.stats(G), h = G.hero;
  $('hud').innerHTML = `<div class="lift">${G.floor}</div><div class="nm">${FLOORS[G.floor - 1].name}</div><div class="gold">${G.gold} gold</div><div class="bars">${bar('', v.hp ?? h.hp, s.hp, `${v.hp ?? h.hp}/${s.hp}${v.sh || (v.sh === undefined && G.battle?.sh) ? ` +${v.sh ?? G.battle.sh}` : ''}`)}${bar('mp', v.mp ?? h.mp, s.mp)}${bar('xp', h.xp, E.xpNeed(h.lvl), `Lv ${h.lvl}`)}</div>`;
}
const arrow = d => `<svg viewBox="0 0 10 10" style="transform:rotate(${d * 90}deg)"><path d="M5 1 9 7H1z"/></svg>`;
function controls() {
  const c = $('controls');
  if (!G.battle && !busy) {
    const b = (d, n) => `<button data-act="mv:${d}" aria-label="Move ${n}">${arrow(d)}</button>`;
    c.innerHTML = `<div class="walk"><div class="pad"><i></i>${b(0, 'up')}<i></i>${b(3, 'left')}<button data-act="wait" aria-label="Wait a turn"><small>Wait</small></button>${b(1, 'right')}<i></i>${b(2, 'down')}<i></i></div><div class="side"><button data-act="bag">Bag</button><button data-act="boxes">Boxes${G.boxes.length ? `<span class="count">${G.boxes.length}</span>` : ''}</button><button data-act="hero">Stats</button><button data-act="menu">Menu</button></div></div>`; return;
  }
  if (busy) { c.innerHTML = `<div class="cmd">${['Attack', 'Guard', 'Skills', 'Items'].map(t => `<button disabled>${t}</button>`).join('')}<button class="wide" disabled>Tap the scene to speed up</button></div>`; return; }
  const boss = G.battle.tier !== 'mob';
  c.innerHTML = `<div class="cmd"><button class="hot" data-act="atk">Attack</button><button class="mint" data-act="guard">Guard</button><button data-act="skills">Skills</button><button data-act="items">Items</button><button class="wide" data-act="flee" ${boss ? 'disabled' : ''}>${boss ? 'No way out of this one' : `Run (${Math.round(E.fleeChance(G) * 100)}%)`}</button></div>`;
}
main.skills = () => sheet('Skills', G.hero.skills.map(k => { const s = SKILLS[k]; return `<button class="pick" ${G.hero.mp < s.mp ? 'disabled' : ''} data-act="cast:${k}"><b>${s.name}</b><small>${s.mp} juice. ${s.desc}</small></button>`; }).join(''), closeBtn('Back'), { cast(id) { $('sheet').hidden = true; battleAct({ t: 'skill', id, target }); } }, `<small>${G.hero.mp} juice</small>`);
main.items = () => sheet('Items', G.bag.filter(i => i.kind === 'use' && i.key !== 'manual' && !(i.key === 'smoke' && G.battle.tier !== 'mob')).map(i => row(i, `<button class="mint" data-act="use:${i.id}">Use</button>`)).join('') || '<p>Nothing useful in a fight.</p>', closeBtn('Back'), { use(id) { $('sheet').hidden = true; battleAct({ t: 'item', id: +id, target }); } });

const INTENT = { attack: 'Attack', slam: 'Huge hit', charge: 'Winding up', guard: 'Cover', heal: 'Regrow', poison: 'Poison', burn: 'Burn', stun: 'Stun', weak: 'Weaken', steal: 'Steal', drain: 'Drain', multi: 'Triple hit' };
const stText = st => ['poison', 'burn', 'stun', 'weak'].filter(k => st[k] > 0).map(k => ({ poison: 'Poisoned', burn: 'Burning', stun: 'Stunned', weak: 'Weak' }[k])).join(', ');
function drawBattle(v) {
  const B = v?.B || G.battle; if (!B) return; $('battle').hidden = false;
  if (!(B.foes[target]?.hp > 0)) target = Math.max(0, B.foes.findIndex(f => f.hp > 0));
  $('battle').innerHTML = `<div class="foes">${B.foes.map((f, i) => { const dmg = E.forecast(G, f); return `<button class="foe ${f.tier} ${i === target && B.foes.length > 1 ? 'sel' : ''} ${f.hp <= 0 ? 'dead' : ''}" data-act="foe:${i}" aria-label="Target ${esc(f.name)}"><span class="tag ${['charge', 'slam'].includes(f.intent) ? 'warn' : ''}">${INTENT[f.intent]}${dmg ? ` ${dmg}` : ''}</span><img alt="" src="${spriteURL(f.spr, f.pal)}"><span class="st">${stText(f.st)}</span><span class="nm">${esc(f.name)}</span>${bar('', f.hp, f.max)}</button>`; }).join('')}</div><div class="party"><img alt="" src="${spriteURL('hero')}"><img alt="" src="${spriteURL('goose')}">${stText(B.st) ? `<p>${stText(B.st)}</p>` : ''}</div>`;
}
$('battle').addEventListener('pointerdown', () => { if (busy) skip = true; });
function pop(el, text, cls = '') { if (!el) return; const r = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), p = document.createElement('span'); p.className = 'pop ' + cls; p.textContent = text; p.style.left = r.left - s.left + r.width / 2 - 18 + Math.random() * 16 + 'px'; p.style.top = r.top - s.top + r.height * .25 + 'px'; $('stage').append(p); setTimeout(() => p.remove(), 850); }
const jolt = (el, c) => { if (!el) return; el.classList.remove('shake', 'lunge'); void el.offsetWidth; el.classList.add(c); };

async function battleAct(a) {
  if (busy || !G?.battle) return; const B = G.battle, r = E.act(G, a);
  if (r.err) return log(r.err);
  busy = true; skip = false; if (G.dead) endRun(); else save(); controls();
  for (const e of r.ev) {
    if (e.end) continue; log(e.m); if (e.hp !== undefined) hud(e);
    const els = $('battle').querySelectorAll('.foe'), me = $('battle').querySelector('.party img');
    e.foes?.forEach((hp, i) => { const b = els[i]?.querySelector('.bar'); if (b) { b.firstChild.style.width = 100 * hp / B.foes[i].max + '%'; b.lastChild.textContent = `${hp}/${B.foes[i].max}`; } });
    const im = els[e.at]?.querySelector('img');
    if (e.die !== undefined) { els[e.die]?.classList.add('dead'); beep(180, .2, 'square', 40); }
    else if (e.goose) { sfx.honk(); log(`${any(GOOSE_LINES)} ${e.n} damage.`); jolt($('battle').querySelector('.party img+img'), 'lunge'); jolt(im, 'shake'); pop(im, e.n); }
    else if (e.at !== undefined && e.n !== undefined) { e.crit ? sfx.crit() : sfx.hit(); jolt(me, 'lunge'); jolt(im, 'shake'); pop(im, e.n, e.crit ? 'crit' : ''); }
    else if (e.me && e.n !== undefined) { sfx.hurt(); jolt(e.big ? $('battle') : me, 'shake'); pop(me, '-' + e.n, 'me'); }
    else if (e.miss) pop(e.me ? me : im, 'Miss');
    else if (e.warn) { jolt(im, 'lunge'); beep(110, .3, 'sawtooth', 220); }
    else if (e.heal) { beep(520, .15, 'triangle', 780, .08); }
    await sleep(skip ? 60 : e.n !== undefined || e.miss ? 430 : 520);
  }
  busy = false; const end = r.ev.at(-1);
  if (end.end) {
    await sleep(skip ? 100 : 350); $('battle').hidden = true;
    if (end.end === 'dead') { sfx.die(); refresh(); return settle(); }
    if (end.end === 'fled') { log('You get away. They need a moment to regroup.'); return settle(); }
    refresh(); sfx.loot();
    if (end.tier === 'mob' && !end.loot.length) { log(`Victory! +${end.gold} gold, +${end.xp} XP.`); return settle(); }
    return sheet({ mob: 'Victory', warden: 'Warden down', boss: 'Boss defeated' }[end.tier], `<p><b style="color:var(--gold)">${end.gold} gold</b>, ${end.xp} XP${end.tier === 'boss' ? '. The stairs are open.' : end.tier === 'warden' ? `. ${E.wardensLeft(G) ? 'One warden left.' : 'The boss will see you now.'}` : ''}</p><div style="margin-top:10px">${end.loot.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}</div>${end.tier !== 'mob' ? '<p>You also earned a box.</p>' : ''}`, closeBtn('Continue'), { wear(id) { E.equip(G, +id); save(); hud(); $('sheet').querySelector(`[data-act="wear:${id}"]`).outerHTML = '<small>Equipped</small>'; } });
  }
  settle();
}
function refresh() {
  if (!G) return; hud(); controls(); if (G.battle) drawBattle(); else { $('battle').hidden = true; kick(); }
}

/* ---------- boot ---------- */
title();
document.fonts?.ready.then(kick);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
if (new URLSearchParams(location.search).has('debug')) window.S9 = { E, get G() { return G; }, set G(g) { G = g; enter(); }, settle };
