// Pure game rules: no DOM. The whole run is one plain-JSON object `G`, so saving is JSON.stringify.
import { did, SKILL_USES, PET, PETS, SLOTS, FLOORS, SKILLS, CLASSES, PERKS, GEAR, PREFIX, AFFIX, UNIQUES, CONSUMABLES, ACHIEVEMENTS, RARITY, BOXES } from './data.js';

export const VERSION = 1, BAG_MAX = 30, W = 27, H = 36, CELL = 9, COLS = 3, ROWS = 4;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** Difficulty knobs. Check changes with `npm run sim`. Enemy stat on floor f = base + per*(f-1) + curve*(f-1)^2 */
export const TUNE = { hp: [19, 20.5, 2.7], atk: [14, 9.8, .62], def: [3, 3.6, .15], xp: [28, 38], mob: [1, 1, 1], warden: [3.2, 1.6, 1.15], boss: [8, 2.1, 1.3] };

/* ---------- random ---------- */
export function rnd(G) {
  G.rng = (G.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(G.rng ^ G.rng >>> 15, 1 | G.rng);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const int = (G, a, b) => a + Math.floor(rnd(G) * (b - a + 1));
const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
const shuffle = (G, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(G, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const weighted = (G, o) => { let t = Object.values(o).reduce((a, b) => a + b, 0) * rnd(G); for (const k in o) if ((t -= o[k]) < 0) return k; return Object.keys(o)[0]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- new game ---------- */
export function newGame(seed = (Math.random() * 2 ** 31) | 0) {
  const G = {
    v: VERSION, rng: seed, seed, floor: 1, gold: 15, bag: [], boxes: [], ach: [], pending: [], news: [], battle: null, dead: null, won: false, nextId: 1,
    hero: { lvl: 1, xp: 0, hp: 1, mp: 1, cls: null, perks: {}, skills: ['haymaker'], sk: {}, gear: { weapon: null, hat: null, armor: null, trinket: null } },
    pet: { kind: null, lvl: 1, xp: 0, charge: 2 }, scene: 0,
    s: { kills: 0, wardens: 0, bosses: 0, crits: 0, maxHit: 0, blocked: 0, close: 0, bought: 0, sold: 0, lore: 0, chests: 0, fled: 0, gooseKills: 0, noBed: 0, multi: 0, steps: 0, fed: 0, objected: 0 },
  };
  G.hero.gear.weapon = { id: G.nextId++, kind: 'gear', slot: 'weapon', name: 'Broom Handle', rar: 0, floor: 1, mods: { atk: 3 } };
  G.hero.gear.armor = { id: G.nextId++, kind: 'gear', slot: 'armor', name: 'School Hoodie', rar: 0, floor: 1, mods: { def: 1 } };
  G.bag.push(makeUse(G, 'snack'), makeUse(G, 'snack'));
  makeFloor(G); askClass(G); G.pending.unshift({ t: 'pet', o: Object.keys(PETS) });
  const st = stats(G); G.hero.hp = st.hp; G.hero.mp = st.mp;
  return G;
}
const askClass = G => { if (!G.hero.cls && !G.pending.some(p => p.t === 'class')) G.pending.unshift({ t: 'class', o: Object.keys(CLASSES) }); else for (const p of G.pending) if (p.t === 'class') p.o = Object.keys(CLASSES); };
/** Bring a run saved by an earlier build up to date. Safe to call on any valid save. */
export function migrate(G) {
  G.pet ||= { lvl: 1, xp: 0, charge: 2 }; if (!PETS[G.pet.kind] && !G.pending.some(p => p.t === 'pet')) G.pet.kind = 'goose';
  for (const e of G.map.e) if (e.k === 'trade') e.k = 'lore'; delete G.map.offers; G.map.heard ||= []; G.s.lore ||= 0; G.s.fed ||= 0; G.hero.sk ||= {}; tidyRoom(G);
  for (const b of G.boxes) if (!b.how) { const a = ACHIEVEMENTS.find(a => a[1] === b.why); b.how = a ? did(a[0]) : b.why; b.title = a ? a[1] : ''; }
  G.s.objected ||= 0; G.map.rooms ||= [];
  const g = G.hero.gear; G.hero.gear = { weapon: g.weapon, hat: g.hat || null, armor: g.armor, trinket: g.trinket };
  askClass(G); capVitals(G); return G;
}

export function stats(G) {
  const h = G.hero, l = h.lvl - 1;
  const t = { hp: 44 + 9 * l, mp: 12 + 2 * l, atk: 8 + 1.8 * l, def: 4 + 1.1 * l, spd: 8 + .6 * l, luck: 5, crit: 5, steal: 0, thorns: 0, regen: 1, burn: 0, gold: 0, goose: 0 };
  const add = (m, n = 1) => { for (const k in m) t[k] += m[k] * n; };
  for (const i of Object.values(h.gear)) if (i) add(i.mods);
  if (h.cls) { add(CLASSES[h.cls].mods); add(CLASSES[h.cls].grow, l); }
  if (G.pet.kind) { add(PETS[G.pet.kind].mods); add(PETS[G.pet.kind].grow, G.pet.lvl - 1); }
  for (const p in h.perks) add(PERKS[p].mods, h.perks[p]);
  for (const k in t) t[k] = Math.round(t[k]);
  return t;
}
/** Skills improve with use: 10% stronger per level, cheaper at 3 and 5, longer effects at 4. */
export const skillLevel = (G, k) => SKILL_USES.filter(n => (G.hero.sk[k] || 0) >= n).length;
export function skill(G, k) {
  const s = { ...SKILLS[k] }, n = skillLevel(G, k) - 1; s.lvl = n + 1; s.mp -= (n >= 2) + (n >= 4);
  if (s.mult) s.mult *= 1 + .1 * n; if (s.heal) s.heal += .02 * n; if (s.shield) s.shield += .03 * n; if (s.drain) s.drain += .05 * n;
  if (s.st) s.st = [s.st[0], Math.min(1, s.st[1] + .06 * n), s.st[2] + (n >= 3 && s.st[0] !== 'stun' ? 1 : 0)];
  return s;
}
export const xpNeed = l => TUNE.xp[0] + TUNE.xp[1] * (l - 1);

/* ---------- items ---------- */
export function rollRarity(G, bonus = 0) {
  const b = bonus + stats(G).luck / 100 + G.floor * .03;
  const r = rnd(G) * (1 + b) + b * .25;
  return r > 1.45 ? 4 : r > 1.12 ? 3 : r > .86 ? 2 : r > .5 ? 1 : 0;
}
export function makeGear(G, rar = rollRarity(G), slot = pick(G, Object.keys(SLOTS))) {
  const f = G.floor, m = RARITY[rar].mult, mods = {}, add = (k, v) => mods[k] = (mods[k] || 0) + Math.max(1, Math.round(v));
  if (slot === 'weapon') add('atk', (2.5 + 2.7 * f) * m);
  if (slot === 'armor') { add('def', (1.2 + 1.2 * f) * m); add('hp', (3 + 4 * f) * m); }
  if (slot === 'hat') { add('def', (.6 + .6 * f) * m); add('mp', (1.5 + .8 * f) * m); }
  const n = RARITY[rar].affixes + (slot === 'trinket' ? 1 : 0);
  for (const k of shuffle(G, Object.keys(AFFIX)).slice(0, n)) add(k, (AFFIX[k][0] + AFFIX[k][1] * f) * (.8 + rnd(G) * .4) * (slot === 'trinket' ? 1.3 : 1));
  return { id: G.nextId++, kind: 'gear', slot, rar, floor: f, name: pick(G, PREFIX[rar]) + ' ' + pick(G, GEAR[slot]), mods };
}
export const makeUse = (G, key) => ({ id: G.nextId++, kind: 'use', key, name: CONSUMABLES[key].name, rar: key === 'manual' ? 2 : 0 });
const randomUse = G => makeUse(G, weighted(G, Object.fromEntries(Object.entries(CONSUMABLES).map(([k, c]) => [k, c.w]))));
const makeUnique = (G, f) => { const u = UNIQUES[f - 1]; return { id: G.nextId++, kind: 'gear', slot: u.slot, rar: 4, floor: f, name: u.name, mods: { ...u.mods }, lore: u.lore }; };
export function price(G, i) {
  if (i.kind === 'use') return Math.round(CONSUMABLES[i.key].price * (1 + .22 * (G.floor - 1)));
  return Math.round((16 + 13 * i.floor) * [1, 1.7, 2.8, 4.5, 7][i.rar]);
}
export const sellPrice = (G, i) => Math.max(1, Math.floor(price(G, i) * .35));

/** One number for how good a piece of gear is. A guide for the player, not a rule. */
export const power = i => i ? Object.entries(i.mods).reduce((t, [k, v]) => t + v * ({ atk: 2, def: 1.8, hp: .35, crit: .6, steal: 1.2, spd: .5, mp: .5, regen: 3, burn: .3, thorns: .2, luck: .3, gold: .05 }[k] || 0), 0) : 0;
export const isUpgrade = (G, i) => i.kind === 'gear' && power(i) > power(G.hero.gear[i.slot]) * 1.03;

/* ---------- companion ---------- */
export const petNeed = l => 6 + 5 * l;
/** Pets grow from every fight won, and faster from being fed. Returns levels gained. */
export function petGain(G, xp) {
  const p = G.pet; if (p.lvl >= PET.max) return 0; p.xp += xp; let ups = 0;
  while (p.lvl < PET.max && p.xp >= petNeed(p.lvl)) { p.xp -= petNeed(p.lvl); p.lvl++; ups++; }
  if (p.lvl >= PET.max) p.xp = 0; capVitals(G); return ups;
}
export const petFood = i => (i.rar + 1) * 2 + Math.floor(i.floor / 2);
export function feed(G, id) {
  const n = G.bag.findIndex(i => i.id === id), i = G.bag[n], p = G.pet; if (!i || i.kind !== 'gear' || G.battle || !p.kind || p.lvl >= PET.max) return null;
  G.bag.splice(n, 1); const xp = petFood(i); G.s.fed++; const ups = petGain(G, xp); checkAch(G); return { xp, ups };
}
export const petReady = G => G.pet.charge >= PET.charge;

function give(G, i) {
  if (G.bag.length < BAG_MAX) { G.bag.push(i); return i.name; }
  const g = sellPrice(G, i); G.gold += g; return `${i.name} (bag full, sold for ${g})`;
}
/** how: a plain sentence saying what the player did. title: the achievement, if there was one. */
export function giveBox(G, tier, how, title = '') { G.boxes.push({ tier, how, title, floor: G.floor }); }
export function openBox(G, n) {
  const b = G.boxes.splice(n, 1)[0]; if (!b) return null;
  const d = BOXES[b.tier], out = [];
  for (let k = 0; k < d.items; k++) out.push(rnd(G) < .62 || (b.tier !== 'bronze' && k === 0) ? makeGear(G, rollRarity(G, d.bonus)) : randomUse(G));
  if (b.tier === 'platinum' || (b.tier === 'gold' && rnd(G) < .4)) out.push(makeUse(G, 'manual'));
  const gold = int(G, 4, 9) * G.floor; G.gold += gold;
  out.forEach(i => give(G, i)); checkAch(G);
  return { box: b, items: out, gold };
}
export function equip(G, id) {
  const n = G.bag.findIndex(i => i.id === id), i = G.bag[n]; if (!i || i.kind !== 'gear' || G.battle) return false;
  const old = G.hero.gear[i.slot]; G.bag.splice(n, 1); if (old) G.bag.push(old);
  G.hero.gear[i.slot] = i; capVitals(G); checkAch(G); return true;
}
function capVitals(G) { const s = stats(G); G.hero.hp = clamp(G.hero.hp, G.dead ? 0 : 1, s.hp); G.hero.mp = clamp(G.hero.mp, 0, s.mp); }
export function useItem(G, id) { // outside battle
  const n = G.bag.findIndex(i => i.id === id), i = G.bag[n]; if (!i || i.kind !== 'use' || G.battle) return null;
  const c = CONSUMABLES[i.key], s = stats(G), h = G.hero;
  if (c.bomb || c.smoke || c.cure) return 'Save it for a fight.';
  if (c.heal && h.hp >= s.hp) return 'You are already at full health.';
  if (c.mp && h.mp >= s.mp) return 'You are already full of juice.';
  let msg;
  if (c.teach) {
    const k = learnRandom(G); if (!k) return 'You already know everything in here.';
    msg = `You learned ${SKILLS[k].name}.`;
  } else if (c.heal) { const v = Math.round(s.hp * c.heal); h.hp = Math.min(s.hp, h.hp + v); msg = `Restored ${v} health.`; }
  else { const v = Math.round(s.mp * c.mp); h.mp = Math.min(s.mp, h.mp + v); msg = `Restored ${v} juice.`; }
  G.bag.splice(G.bag.indexOf(i), 1); checkAch(G); return msg;
}
function learnRandom(G) {
  const cls = Object.values(CLASSES).map(c => c.skill), o = Object.keys(SKILLS).filter(k => !cls.includes(k) && !G.hero.skills.includes(k));
  if (!o.length) return null; const k = pick(G, o); G.hero.skills.push(k); return k;
}

/* ---------- achievements ---------- */
export function checkAch(G) {
  for (const [id, name, tier, line, test] of ACHIEVEMENTS) if (!G.ach.includes(id) && test(G.s, G)) {
    G.ach.push(id); giveBox(G, tier, did(id), name); G.news.push({ name, tier, line, how: did(id) });
  }
}

/* ---------- floors ---------- */
function makeEnemy(G, def, tier) {
  const f = G.floor, base = k => TUNE[k][0] + TUNE[k][1] * (f - 1) + TUNE[k][2] * (f - 1) ** 2, [name, spr, pal, special, tw = {}] = def, k = TUNE[tier];
  const hp = Math.round(base('hp') * k[0] * (tw.hp || 1));
  return { name, spr, pal, tier, sp: [].concat(special), hp, max: hp, atk: Math.round(base('atk') * k[1] * (tw.atk || 1)), def: Math.round(base('def') * k[2] * (tw.def || 1)), spd: Math.round((6 + 1.3 * f) * (tw.spd || 1)), st: {}, sh: 0, intent: null };
}
export const at = (G, x, y) => G.map.t[y * W + x];
const free = (G, x, y) => at(G, x, y) && !(x === G.map.x && y === G.map.y) && !G.map.e.some(e => e.x === x && e.y === y);

export function makeFloor(G) {
  const t = Array(W * H).fill(0), n = COLS * ROWS, rooms = [];
  const M = G.map = { t, seen: Array(W * H).fill(0), e: [], x: 0, y: 0, px: 0, py: 0, bed: true };
  const dig = (x, y) => t[y * W + x] = 1;
  for (let c = 0; c < n; c++) {
    const w = int(G, 4, 7), h = int(G, 4, 7), x = (c % COLS) * CELL + 1 + int(G, 0, 7 - w), y = Math.floor(c / COLS) * CELL + 1 + int(G, 0, 7 - h);
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), n: [] });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dig(x + i, y + j);
  }
  const nb = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [c % COLS + a, Math.floor(c / COLS) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS).map(([a, b]) => b * COLS + a);
  const join = (a, b) => {
    if (rooms[a].n.includes(b)) return; rooms[a].n.push(b); rooms[b].n.push(a);
    let { cx: x, cy: y } = rooms[a]; const { cx, cy } = rooms[b], horiz = Math.floor(a / COLS) === Math.floor(b / COLS);
    const mid = horiz ? (x + cx) >> 1 : (y + cy) >> 1; dig(x, y);
    const go = (tx, ty) => { while (x !== tx || y !== ty) { x += Math.sign(tx - x); if (x === tx) y += Math.sign(ty - y); dig(x, y); } };
    if (horiz) { go(mid, y); go(mid, cy); go(cx, cy); } else { go(x, mid); go(cx, mid); go(cx, cy); }
  };
  const start = int(G, 0, COLS - 1), vis = [start], stack = [start];
  while (stack.length) { const c = stack.at(-1), o = nb(c).filter(i => !vis.includes(i)); if (!o.length) { stack.pop(); continue; } const d = pick(G, o); join(c, d); vis.push(d); stack.push(d); }
  const dist = Array(n).fill(-1); dist[start] = 0;
  for (const q = [start]; q.length;) { const c = q.shift(); for (const d of rooms[c].n) if (dist[d] < 0) { dist[d] = dist[c] + 1; q.push(d); } }
  const order = [...dist.keys()].sort((a, b) => dist[a] - dist[b]), boss = order.at(-1), safe = order[1];
  for (let k = 0; k < 3; k++) { const a = int(G, 0, n - 1), b = pick(G, nb(a)); if (a !== boss && b !== boss) join(a, b); }
  M.rooms = rooms.map(({ x, y, w, h, cx, cy, n }) => ({ x, y, w, h, cx, cy, n }));
  M.x = M.px = rooms[start].cx; M.y = M.py = rooms[start].cy;
  const spot = c => { const r = rooms[c]; for (let k = 0; k < 60; k++) { const x = int(G, r.x, r.x + r.w - 1), y = int(G, r.y, r.y + r.h - 1); if (free(G, x, y)) return { x, y }; } for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(G, x, y)) return { x, y }; };
  const put = (c, e) => M.e.push({ id: G.nextId++, ...spot(c), ...e });
  const F = FLOORS[G.floor - 1];
  M.e.push({ id: G.nextId++, x: rooms[boss].cx, y: rooms[boss].cy, k: 'boss', foes: [makeEnemy(G, F.boss, 'boss')] });
  // Permanent fixtures must never wall off part of the map.
  for (const k of ['shop', 'lore', 'bed']) { const q = pick(G, quiet(G, rooms[safe])); M.e.push({ id: G.nextId++, x: q.x, y: q.y, k }); }
  M.safe = { x: rooms[safe].x, y: rooms[safe].y, w: rooms[safe].w, h: rooms[safe].h };
  const wild = order.filter(c => ![start, safe, boss].includes(c)), far = wild.slice(Math.floor(wild.length / 2)), wr = shuffle(G, far).slice(0, 2);
  wr.forEach((c, i) => put(c, { k: 'warden', foes: [makeEnemy(G, F.warden, 'warden'), ...(i && G.floor > 2 ? [makeEnemy(G, pick(G, F.mobs), 'mob')] : [])] }));
  const packs = 9 + Math.floor(G.floor / 3);
  for (let i = 0; i < packs; i++) {
    const r = rnd(G), f = G.floor, sz = f === 1 ? (r < .2 && i > 3 ? 2 : 1) : r < .12 + f * .025 ? 3 : r < .6 ? 2 : 1;
    put(wild[i % wild.length], { k: 'mob', foes: Array.from({ length: sz }, () => makeEnemy(G, pick(G, F.mobs), 'mob')), nap: rnd(G) < .4 ? 1 : 0 });
  }
  for (let i = 0; i < 3; i++) put(pick(G, wild), { k: 'chest' });
  M.shop = [makeUse(G, 'snack'), makeUse(G, 'burrito'), makeUse(G, 'soda'), randomUse(G), makeUse(G, 'manual'), makeGear(G, rollRarity(G, .25), 'weapon'), makeGear(G, rollRarity(G, .25), 'hat'), makeGear(G, rollRarity(G, .25), 'armor'), makeGear(G, rollRarity(G, .4), 'trinket')].map(i => ({ i, p: price(G, i) }));
  M.heard = [];
  see(G);
}

const FIXED = ['shop', 'lore', 'bed'];
/** Is (x, y) a spot where someone can stand forever without being in the way? Not in or beside a doorway, and not splitting the floor around it. */
function clear(G, r, x, y) {
  const taken = (a, b) => G.map.e.some(e => FIXED.includes(e.k) && e.x === a && e.y === b), open = (a, b) => !!at(G, a, b) && !taken(a, b);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(G, x + i, y + j) && !inRoom(r, x + i, y + j)) return false;
  const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([a, b]) => open(x + a, y + b)); let runs = 0;
  for (let i = 0; i < 8; i++) if (ring[i] && !ring[(i + 7) % 8]) runs++;
  return runs <= 1;
}
function quiet(G, r) {
  const all = []; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(G, x, y)) all.push({ x, y });
  const best = all.filter(q => clear(G, r, q.x, q.y)); return best.length ? best : all;
}
/** Older saves may have someone standing in a doorway: move them aside. */
function tidyRoom(G) {
  for (const k of FIXED) { const e = G.map.e.find(e => e.k === k), r = G.map.safe; if (!e) continue; G.map.e.splice(G.map.e.indexOf(e), 1); if (!clear(G, r, e.x, e.y)) { const q = quiet(G, r)[0]; if (q) { e.x = q.x; e.y = q.y; } } G.map.e.push(e); }
}

export function sight(G, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0), er = dx - dy, x = x0, y = y0;
  while (x !== x1 || y !== y1) { if ((x !== x0 || y !== y0) && !at(G, x, y)) return false; const e2 = 2 * er; if (e2 > -dy) { er -= dy; x += sx; } if (e2 < dx) { er += dx; y += sy; } }
  return true;
}
export const visible = (G, x, y) => Math.hypot(x - G.map.x, y - G.map.y) < 6.6 && sight(G, G.map.x, G.map.y, x, y);
/** The room you are in (or nearest to), and the rooms one hallway away: [{room, dir 0-3, known}] */
export function exits(G) {
  const M = G.map, c = Math.floor(M.y / CELL) * COLS + Math.floor(M.x / CELL), r = M.rooms?.[c]; if (!r) return { inside: true, list: [] };
  const known = k => { const o = M.rooms[k]; return !!M.seen[o.cy * W + o.cx]; };
  return { inside: inRoom(r, M.x, M.y), room: c, known: known(c), list: r.n.map(k => ({ room: k, dir: k === c - COLS ? 0 : k === c + 1 ? 1 : k === c + COLS ? 2 : 3, known: known(k) })).sort((a, b) => a.dir - b.dir) };
}
export const inRoom = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
function see(G) { const { x, y, seen } = G.map; for (let j = Math.max(0, y - 6); j <= Math.min(H - 1, y + 6); j++) for (let i = Math.max(0, x - 6); i <= Math.min(W - 1, x + 6); i++) if (!seen[j * W + i] && visible(G, i, j)) seen[j * W + i] = 1; }
export const wardensLeft = G => G.map.e.filter(e => e.k === 'warden').length;
const inSafe = (G, x, y) => { const s = G.map.safe; return x >= s.x - 1 && y >= s.y - 1 && x <= s.x + s.w && y <= s.y + s.h; };

/** Shortest route over tiles you have seen: around other entities if possible, otherwise through them. */
export const path = (G, tx, ty, all = false) => route(G, tx, ty, all, true) || route(G, tx, ty, all, false);
function route(G, tx, ty, all, avoid) {
  const s = G.map.y * W + G.map.x, g = ty * W + tx, prev = new Map([[s, -1]]), q = [s], block = new Set((avoid ? G.map.e : G.map.e.filter(e => ['shop', 'lore', 'bed'].includes(e.k))).map(e => e.y * W + e.x));
  if (!G.map.t[g] || (!all && !G.map.seen[g])) return null;
  while (q.length) {
    const c = q.shift(); if (c === g) { const p = []; for (let k = c; k !== s; k = prev.get(k)) p.unshift([k % W, Math.floor(k / W)]); return p; }
    for (const [a, b] of DIRS) { const k = c + a + b * W; if (!G.map.t[k] || prev.has(k) || (!all && !G.map.seen[k]) || (block.has(k) && k !== g)) continue; prev.set(k, c); q.push(k); }
  }
  return null;
}

/** One map step (or wait with 0,0). Returns {msg?, open?, fight?, moved?}. */
export function step(G, dx, dy) {
  if (G.battle || G.dead || G.won || G.pending.length) return {};
  const M = G.map, x = M.x + dx, y = M.y + dy, e = (dx || dy) && M.e.find(e => e.x === x && e.y === y);
  if (e) switch (e.k) {
    case 'shop': case 'lore': case 'stairs': return { open: e.k };
    case 'bed': return { open: 'bed' };
    case 'chest': {
      M.e.splice(M.e.indexOf(e), 1); G.s.chests++;
      const g = Math.round(int(G, 6, 14) * G.floor ** .8 * (1 + stats(G).gold / 100)), i = rnd(G) < .55 ? makeGear(G, rollRarity(G, .2)) : randomUse(G);
      G.gold += g; const n = give(G, i); checkAch(G); return { msg: `Chest: ${g} gold and ${n}.`, loot: 1 };
    }
    case 'boss': if (wardensLeft(G)) return { msg: `${e.foes[0].name} ignores you. ${wardensLeft(G)} warden${wardensLeft(G) > 1 ? 's' : ''} left to beat first.` };
    default: startBattle(G, e, false); return { fight: 1 };
  }
  if ((dx || dy) && !at(G, x, y)) return {};
  M.px = M.x; M.py = M.y; M.x = x; M.y = y; G.s.steps++; see(G);
  for (const m of M.e) {
    if (m.k !== 'mob') continue;
    if (m.stun > 0) { m.stun--; continue; }
    const d = Math.abs(m.x - M.x) + Math.abs(m.y - M.y);
    if (m.nap) { if (d <= 3 && sight(G, m.x, m.y, M.x, M.y)) m.nap = 0; continue; }
    if (inSafe(G, M.x, M.y)) continue;
    const chase = d <= 6 && sight(G, m.x, m.y, M.x, M.y);
    if (chase && d === 1) { startBattle(G, m, true); return { fight: 1, moved: 1 }; }
    if (chase ? rnd(G) < .25 : rnd(G) < .6) continue;
    const dirs = chase ? [[Math.sign(M.x - m.x), 0], [0, Math.sign(M.y - m.y)]].sort(() => Math.abs(M.x - m.x) > Math.abs(M.y - m.y) ? 0 : -1) : [pick(G, DIRS)];
    if (chase && Math.abs(M.x - m.x) < Math.abs(M.y - m.y)) dirs.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    for (const [a, b] of dirs) if ((a || b) && free(G, m.x + a, m.y + b) && !inSafe(G, m.x + a, m.y + b)) { m.x += a; m.y += b; break; }
  }
  return { moved: 1 };
}
export function rest(G) {
  if (!G.map.bed) return false; G.map.bed = false; const s = stats(G); G.hero.hp = s.hp; G.hero.mp = s.mp; return true;
}
export function descend(G) {
  if (!G.map.e.some(e => e.k === 'stairs')) return false;
  if (G.map.bed) G.s.noBed++;
  if (G.floor >= FLOORS.length) { G.won = true; return true; }
  G.floor++; const s = stats(G); G.hero.hp = Math.min(s.hp, G.hero.hp + Math.round(s.hp * .3)); G.hero.mp = s.mp;
  makeFloor(G); checkAch(G); return true;
}

/* ---------- commerce ---------- */
export function buy(G, n) { const o = G.map.shop[n]; if (!o || G.gold < o.p || G.bag.length >= BAG_MAX) return false; G.gold -= o.p; G.bag.push(o.i); G.map.shop.splice(n, 1); G.s.bought++; checkAch(G); return true; }
export function sell(G, id) { const n = G.bag.findIndex(i => i.id === id); if (n < 0) return 0; const g = sellPrice(G, G.bag[n]); G.gold += g; G.bag.splice(n, 1); G.s.sold++; checkAch(G); return g; }
/** Hear one of the storyteller's three topics. Returns a gift the first time all three are heard. */
export function listen(G, n) {
  const H = G.map.heard; if (H.includes(n) || !FLOORS[G.floor - 1].guide.talk[n]) return null; H.push(n); if (H.length < 3) return null;
  G.s.lore++; const gift = rnd(G) < .5 ? makeGear(G, Math.max(1, rollRarity(G, .2))) : randomUse(G); give(G, gift); checkAch(G); return gift;
}

/* ---------- choices ---------- */
export function choose(G, k) {
  const p = G.pending[0]; if (!p || !p.o.includes(k)) return false; G.pending.shift(); const before = stats(G);
  if (p.t === 'pet') G.pet.kind = k; else if (p.t === 'class') { G.hero.cls = k; G.hero.skills.unshift(CLASSES[k].skill); if (!G.s.steps) G.hero.gear.weapon.name = CLASSES[k].weapon; } else G.hero.perks[k] = (G.hero.perks[k] || 0) + 1;
  const a = stats(G); G.hero.hp += Math.max(0, a.hp - before.hp); G.hero.mp += Math.max(0, a.mp - before.mp); capVitals(G); checkAch(G); return true;
}
function gainXP(G, n) {
  const h = G.hero; h.xp += n; let up = 0;
  while (h.xp >= xpNeed(h.lvl)) {
    h.xp -= xpNeed(h.lvl); h.lvl++; up++; const s = stats(G); h.hp = Math.min(s.hp, h.hp + Math.round(s.hp * .3)); h.mp = Math.min(s.mp, h.mp + Math.round(s.mp * .4));
    G.pending.push({ t: 'perk', o: shuffle(G, Object.keys(PERKS)).slice(0, 3) });
    if (h.lvl === 3 || h.lvl === 7 || h.lvl === 12) learnRandom(G);
  }
  return up;
}

/* ---------- battle ---------- */
function startBattle(G, e, ambush) {
  G.battle = { eid: e.id, tier: e.k, foes: e.foes, turn: 1, guard: false, st: {}, sh: 0, ambush, startHp: G.hero.hp };
  e.foes.forEach(f => { f.st = {}; f.sh = 0; f.next = null; plan(G, f); });
}
function plan(G, f) {
  if (f.next) { f.intent = f.next; f.next = null; return; }
  const b = f.tier === 'boss', r = rnd(G), heavy = b ? .24 : f.tier === 'warden' ? .22 : .1;
  if (r < heavy) f.intent = 'charge', f.next = 'slam';
  else if (r < heavy + (b ? .34 : .26)) f.intent = pick(G, f.sp);
  else if (r < heavy + .34 && !b) f.intent = 'guard';
  else f.intent = 'attack';
  if (f.intent === 'heal' && f.hp > f.max * .75) f.intent = 'attack';
}
const RES = (atk, def) => atk * atk / (atk + def);
/** Rough damage preview for an enemy's intent, shown in the UI. */
export function forecast(G, f) {
  const m = { attack: 1, slam: 2.3, poison: .6, burn: .7, stun: .6, weak: .6, steal: .7, drain: .9, multi: 1.35, lost: 0 }[f.intent] || 0;
  return Math.round(RES(f.atk * (f.st.weak ? .7 : 1) * (f.rage ? 1.2 : 1), stats(G).def) * m);
}
export const fleeChance = G => { const b = G.battle; if (b.tier !== 'mob') return 0; const s = Math.max(...b.foes.filter(f => f.hp > 0).map(f => f.spd)); return clamp(.55 + (stats(G).spd - s) * .02, .25, .95); };

/** a: {t:'attack'|'skill'|'item'|'guard'|'flee'|'pet', id?, target?}. 'pet' is free: enemies do not get a turn. Returns a list of events for the UI, or {err}. */
export function act(G, a) {
  const B = G.battle; if (!B || G.dead) return { err: 'No fight.' };
  const h = G.hero, S = stats(G), ev = [], alive = () => B.foes.filter(f => f.hp > 0);
  const say = (m, x = {}) => ev.push({ m, hp: h.hp, mp: h.mp, sh: B.sh, foes: B.foes.map(f => f.hp), ...x });
  let tgt = B.foes[a.target]?.hp > 0 ? B.foes[a.target] : alive()[0], killed = 0, over = null;
  const idx = f => B.foes.indexOf(f);
  const heal = v => { v = Math.min(Math.round(v), S.hp - h.hp); h.hp += v; return v; };
  const afflict = (f, k, t) => { if (k === 'stun' && f.tier !== 'mob' && (f.tier === 'boss' || f.st.stunned)) k = 'weak', t = 2; if (k === 'stun') f.st.stunned = 1; f.st[k] = Math.max(f.st[k] || 0, t); return k; };
  const harm = (f, d, x = {}) => {
    d = Math.max(1, Math.round(d)); if (f.sh) { const b = Math.min(f.sh, d); f.sh -= b; d -= b; }
    f.hp = Math.max(0, f.hp - d);
    if (f.tier === 'boss' && !f.rage && f.hp > 0 && f.hp < f.max / 2) { f.rage = 1; x.rage = 1; }
    return { d, x: { at: idx(f), n: d, ...x } };
  };
  const died = (f, by) => { killed++; G.s.kills++; if (by === 'pet') G.s.gooseKills++; say(`${f.name} is defeated.`, { die: idx(f) }); };
  const hit = (f, mult, by = 'hero') => {
    if (f.hp <= 0) return 0;
    if (rnd(G) < clamp((f.spd - S.spd) * .012 + .04, .02, .25) && by === 'hero') { say(`${f.name} dodges.`, { at: idx(f), miss: 1 }); return 0; }
    const crit = rnd(G) * 100 < S.crit, d0 = RES(S.atk * (B.st.weak ? .7 : 1), f.def * (f.intent === 'guard' && f.up ? 1.8 : 1)) * mult * (.88 + rnd(G) * .24) * (crit ? 1.7 : 1);
    const r = harm(f, d0, { crit }); if (crit) G.s.crits++; G.s.maxHit = Math.max(G.s.maxHit, r.d);
    say(`${crit ? 'Critical! ' : ''}You hit ${f.name} for ${r.d}.`, r.x);
    if (r.x.rage) say(`${f.name} is furious now.`, { at: idx(f) });
    if (S.steal && r.d) heal(r.d * S.steal / 100);
    if (f.hp > 0 && rnd(G) * 100 < S.burn) { afflict(f, 'burn', 3); say(`${f.name} catches fire.`, { at: idx(f) }); }
    if (f.hp <= 0) died(f);
    return r.d;
  };

  /* validate before spending the turn */
  const sk = a.t === 'skill' && SKILLS[a.id] && skill(G, a.id), it = a.t === 'item' && G.bag.find(i => i.id === a.id), c = it && CONSUMABLES[it.key];
  if (a.t === 'skill' && (!sk || !h.skills.includes(a.id))) return { err: 'You do not know that.' };
  if (sk && h.mp < sk.mp) return { err: 'Not enough juice.' };
  if (a.t === 'item' && (!c || c.teach)) return { err: 'No time to read that now.' };
  if (c?.smoke && B.tier !== 'mob') return { err: 'There is no escape from this one.' };
  if (a.t === 'flee' && B.tier !== 'mob') return { err: 'There is no escape from this one.' };

  const free = a.t === 'pet', P = G.pet, me = PETS[P.kind], ord = free && me.orders[a.id];
  if (free && (!ord || P.lvl < ord.lvl)) return { err: `${me.name} does not know how to do that yet.` };
  if (free && !petReady(G)) return { err: `${me.name} is not ready.` };
  if (free && ord.fx.fetch && B.fetched) return { err: 'Their pockets are already empty.' };
  if (free) {
    P.charge = 0; const g = { pet: 1 }, x = ord.fx, ts = x.all || x.cancel === 'all' ? alive() : [tgt]; say(`${me.name}: ${ord.name}!`, { ...g, order: a.id });
    for (const f of ts) {
      if (x.cancel) { if (['slam', 'charge'].includes(f.intent)) G.s.objected++; f.intent = 'lost'; f.next = null; say(`${f.name} loses its next move.`, { at: idx(f) }); }
      if (x.shred) { f.def = Math.round(f.def * (f.shred ? 1 : x.shred)); f.shred = 1; say(`${me.name} eats ${f.name}’s armor.`, { at: idx(f) }); }
      if (x.dmg) {
        const gulp = x.gulp && f.tier === 'mob' && f.hp <= f.max * x.gulp, d = harm(f, gulp ? f.hp + f.sh : RES(S.atk, f.def) * (x.dmg + .13 * (P.lvl - 1) * (x.all ? .6 : 1) + .25 * S.goose));
        say(gulp ? `${me.name} swallows ${f.name} whole.` : `${me.name} hits ${f.name} for ${d.d}.`, { ...d.x, ...g });
      }
      if (x.st && f.hp > 0 && rnd(G) < (x.st[2] || 1)) say(`${f.name}: ${afflict(f, x.st[0], x.st[1])}.`, { at: idx(f) });
      if (f.hp <= 0) died(f, 'pet');
    }
    if (x.cure) B.st = {};
    if (x.shield) { B.sh = Math.max(B.sh, Math.round(S.hp * x.shield)); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
    if (x.mp) { h.mp = Math.min(S.mp, h.mp + Math.round(S.mp * x.mp)); say('Your juice returns.', { heal: 1 }); }
    if (x.heal) say(`You recover ${heal(S.hp * x.heal)} health.`, { heal: 1 });
    if (x.fetch) { B.fetched = 1; if (rnd(G) < .55) say(`${me.name} brings you: ${give(G, randomUse(G))}.`); else { const n = int(G, 5, 10) * G.floor; G.gold += n; say(`${me.name} brings you ${n} gold.`); } }
  } else P.charge = Math.min(PET.charge, P.charge + 1 + (a.t === 'guard' ? 1 : 0) + (rnd(G) < .34 * S.goose ? 1 : 0));

  if (!free) B.guard = false; const stunned = B.st.stun > 0;
  const heroTurn = () => {
    if (a.t === 'attack') hit(tgt, 1);
    if (a.t === 'guard') { B.guard = true; h.mp = Math.min(S.mp, h.mp + 3); say('You brace yourself. +3 juice.', { guard: 1 }); }
    if (sk) {
      h.mp -= sk.mp; say(`${sk.name}!`, { cast: 1, skill: a.id }); h.sk[a.id] = (h.sk[a.id] || 0) + 1; if (skillLevel(G, a.id) > sk.lvl) say(`${sk.name} is now level ${sk.lvl + 1}!`, { up: 1 }); let dealt = 0;
      const ts = sk.all ? alive() : [tgt];
      if (sk.mult) for (const f of ts) for (let n = 0; n < (sk.hits || 1) && f.hp > 0; n++) dealt += hit(f, sk.mult);
      if (sk.st) for (const f of ts) if (f.hp > 0 && rnd(G) < sk.st[1]) say(`${f.name}: ${afflict(f, sk.st[0], sk.st[2])}.`, { at: idx(f) });
      if (sk.cure) B.st = {};
      if (sk.heal) say(`You recover ${heal(S.hp * sk.heal)} health.`, { heal: 1 });
      if (sk.drain && dealt) say(`You drain ${heal(dealt * sk.drain)} health.`, { heal: 1 });
      if (sk.shield) { B.sh = Math.round(S.hp * sk.shield); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
      if (sk.gold && dealt) { const g = int(G, 3, 7) * G.floor; G.gold += g; say(`${g} gold falls out.`); }
    }
    if (c) {
      G.bag.splice(G.bag.indexOf(it), 1); say(`You use ${it.name}.`, { cast: 1, item: it.key });
      if (c.cure) B.st = {};
      if (c.heal) say(`You recover ${heal(S.hp * c.heal)} health.`, { heal: 1 });
      if (c.mp) { h.mp = Math.min(S.mp, h.mp + Math.round(S.mp * c.mp)); say('Your juice returns.', { heal: 1 }); }
      if (c.shield) { B.sh = Math.round(S.hp * c.shield); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
      if (c.bomb) for (const f of alive()) { const r = harm(f, (10 + 8 * G.floor) * c.bomb * (.9 + rnd(G) * .2)); say(`The blast hits ${f.name} for ${r.d}.`, r.x); if (f.hp <= 0) died(f); }
      if (c.smoke) over = 'fled';
    }
    if (a.t === 'flee') { if (rnd(G) < fleeChance(G)) over = 'fled'; else say('You trip over your own shoelaces. No escape.'); }
  };
  const foeTurn = f => {
    if (f.hp <= 0 || h.hp <= 0) return;
    if (f.st.stun > 0) { say(`${f.name} is stunned.`, { at: idx(f) }); f.next = null; return; }
    const I = f.intent; f.up = 0;
    if (I === 'lost') return say(`${f.name} shuffles its papers in confusion.`, { at: idx(f) });
    if (I === 'charge') return say(`${f.name} winds up for something huge. Guard next turn!`, { at: idx(f), warn: 1 });
    if (I === 'guard') { f.up = 1; f.sh = Math.round(f.max * .15); return say(`${f.name} takes cover.`, { at: idx(f), cover: 1 }); }
    if (I === 'heal') { const v = Math.min(Math.round(f.max * .14), f.max - f.hp); f.hp += v; return say(`${f.name} regrows ${v} health.`, { at: idx(f), regrow: 1 }); }
    const hits = I === 'multi' ? 3 : 1; let got = 0;
    for (let n = 0; n < hits && h.hp > 0; n++) {
      if (!B.guard && rnd(G) < clamp((S.spd - f.spd) * .012 + .05, .02, .3)) { say(`You dodge ${f.name}.`, { me: 1, miss: 1, from: idx(f) }); continue; }
      let d = Math.max(1, Math.round(forecast(G, f) / hits * (.88 + rnd(G) * .24) * (B.guard ? .35 : 1)));
      if (B.guard && I === 'slam') G.s.blocked++;
      const b = Math.min(B.sh, d); B.sh -= b; d -= b; h.hp = Math.max(0, h.hp - d); got += d + b; B.last = f.name;
      say(`${f.name} ${I === 'slam' ? 'slams' : 'hits'} you for ${d}${b ? ` (${b} shielded)` : ''}.`, { me: 1, n: d, big: I === 'slam', from: idx(f), move: I });
    }
    if (!got || h.hp <= 0) return;
    if (['poison', 'burn', 'weak', 'stun'].includes(I) && !B.guard && !(I === 'stun' && (B.st.stunCd > 0 || rnd(G) < .4))) { B.st[I] = I === 'stun' ? 1 : 3; if (I === 'stun') B.st.stunCd = 4; say({ poison: 'You are poisoned.', burn: 'You are on fire.', weak: 'You feel weak.', stun: 'You are stunned!' }[I], { me: 1 }); }
    if (I === 'steal') { const g = Math.min(G.gold, int(G, 2, 5) * G.floor); G.gold -= g; if (g) say(`${f.name} steals ${g} gold.`, { me: 1, stolen: 1 }); }
    if (I === 'drain') { f.hp = Math.min(f.max, f.hp + got); say(`${f.name} feeds on you.`, { at: idx(f) }); }
    if (S.thorns && f.hp > 0) { const r = harm(f, got * S.thorns / 100, { tick: 'thorns' }); say(`Spikes hurt ${f.name} for ${r.d}.`, r.x); if (f.hp <= 0) died(f); }
  };

  if (!free && B.ambush && B.turn === 1) { say('Ambush! They strike first.'); const g = alive()[0]; if (['charge', 'guard'].includes(g.intent)) { g.intent = 'attack'; g.next = null; } foeTurn(g); g.acted = 1; }
  if (!free && h.hp > 0) stunned ? say('You are stunned and lose your turn.', { me: 1 }) : heroTurn();
  if (!free && !over && alive().length && h.hp > 0 && rnd(G) < .12) {
    const f = pick(G, alive()), r = harm(f, RES(S.atk, f.def) * (.3 + .05 * P.lvl)); say(`${me.name} ${me.verb} ${f.name} for ${r.d}.`, { ...r.x, pet: 1 }); if (f.hp <= 0) died(f, 'pet');
  }
  if (!free && !over) for (const f of B.foes) { if (f.acted) { f.acted = 0; continue; } foeTurn(f); }
  G.s.multi = Math.max(G.s.multi, killed);
  if (!free && !over && h.hp > 0) {
    for (const f of alive()) for (const k of ['poison', 'burn']) if (f.st[k] > 0 && f.hp > 0) { const r = harm(f, f.max * (f.tier === 'mob' ? .1 : .035) + 1, { tick: k }); say(`${f.name} takes ${r.d} from ${k}.`, r.x); if (f.hp <= 0) died(f); }
    if (alive().length) for (const k of ['poison', 'burn']) if (B.st[k] > 0 && h.hp > 0) { const d = Math.max(1, Math.round(S.hp * .035)); h.hp = Math.max(0, h.hp - d); B.last = k === 'poison' ? 'poison' : 'being on fire'; say(`You take ${d} from ${k}.`, { me: 1, n: d, tick: k }); }
  }
  if (!free) for (const s of [B.st, ...B.foes.map(f => f.st)]) for (const k in s) if (k !== 'stunned' && s[k] > 0 && !(k === 'stun' && s === B.st && !stunned)) s[k]--;
  if (!free) h.mp = Math.min(S.mp, h.mp + S.regen);

  const ent = G.map.e.find(e => e.id === B.eid);
  if (h.hp <= 0) { G.dead = { by: B.last || 'the dungeon', floor: G.floor, lvl: h.lvl }; G.battle = null; ev.push({ m: 'You collapse.', end: 'dead' }); }
  else if (over) {
    G.battle = null; G.s.fled++; ent.stun = 5; ent.foes = alive(); G.map.x = G.map.px; G.map.y = G.map.py;
    ev.push({ m: 'You get away.', end: 'fled' });
  } else if (!alive().length) win(G, B, ent, S, ev);
  else if (!free) { B.turn++; alive().forEach(f => plan(G, f)); }
  checkAch(G);
  return { ev };
}

function win(G, B, ent, S, ev) {
  const f = G.floor, loot = [], M = G.map; let gold = 0, xp = 0;
  for (const e of B.foes) { const k = { mob: 1, warden: 4, boss: 9 }[e.tier]; xp += Math.round((5 + 5 * f) * k); gold += Math.round(int(G, 3, 6) * (.6 + .5 * f) * (e.tier === 'mob' ? 1 : k * .8)); }
  gold = Math.round(gold * (1 + S.gold / 100)); G.gold += gold;
  M.e.splice(M.e.indexOf(ent), 1);
  if (B.tier === 'mob') for (const _ of B.foes) if (rnd(G) < .27 + S.luck / 150) loot.push(rnd(G) < .45 ? makeGear(G) : randomUse(G));
  if (B.tier === 'warden') { G.s.wardens++; loot.push(makeGear(G, Math.max(1, rollRarity(G, .3))), randomUse(G)); giveBox(G, 'silver', `Defeated the warden ${B.foes[0].name}`); }
  if (B.tier === 'boss') { G.s.bosses++; loot.push(makeUnique(G, f), makeUse(G, 'burrito')); giveBox(G, f >= 7 ? 'platinum' : 'gold', `Defeated the boss ${B.foes[0].name}`); M.e.push({ id: G.nextId++, x: ent.x, y: ent.y, k: 'stairs' }); }
  if (G.hero.hp < S.hp * .1) G.s.close++;
  const petUps = petGain(G, { mob: 1, warden: 3, boss: 5 }[B.tier]), names = loot.map(i => give(G, i)); G.battle = null; const ups = gainXP(G, xp);
  ev.push({ m: 'Victory!', end: 'win', gold, xp, loot, names, ups, petUps, tier: B.tier });
}

/* ---------- save codes ---------- */
export const encode = G => 'S9-' + btoa(unescape(encodeURIComponent(JSON.stringify(G))));
export function decode(s) {
  try {
    const G = JSON.parse(decodeURIComponent(escape(atob(s.trim().replace(/^S9-/, '')))), (k, v) => { if (/[<>"&]/.test(k + v) && typeof v !== 'object') throw 0; return v; });
    return valid(G) ? G : null;
  } catch { return null; }
}
export const valid = G => !!(G && G.v === VERSION && !G.dead && FLOORS[G.floor - 1] && G.map?.t?.length === W * H && Array.isArray(G.bag) && G.hero?.gear);
