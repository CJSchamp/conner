// Pure game rules: no DOM. The whole run is one plain-JSON object `G`, so saving is JSON.stringify.
import { did, SKILL_USES, PET, PETS, SLOTS, FLOORS, SKILLS, CLASSES, PERKS, GEAR, PREFIX, AFFIX, BUILD, UNIQUES, CONSUMABLES, ACHIEVEMENTS, RARITY, BOXES } from './data.js';
import { ODD, REACT, SHRUG, SECRETS, TALK, WANDERERS, EVENTS, ODDFOES, CALLS, MEANCALL, TWISTS, RUMOR } from './extras.js';
import { GAMES, CATCH } from './games.js';
import { ALLIES, HAT } from './allies.js';
import { JOB, JOBS, RANKS, STEPS, TITLES, TRAITS } from './growth.js';
import * as HOME from './home.js';
import { FAREWELLS, CHOICES } from './farewells.js';
import { ELEMENTS, STYLES, STARS, TREES } from './trees.js';
import { CASINOS, SMITHS, SPOTS, total, natural } from './casino.js';

export const VERSION = 1, CELL = 9, COLS = 4, ROWS = 5, W = COLS * CELL, H = ROWS * CELL;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** Difficulty knobs. Check changes with `npm run sim`. Enemy stat on floor f = base + per*(f-1) + curve*(f-1)^2 */
export const TUNE = { hp: [19, 21, 3.8], atk: [12.2, 12.1, 1.35], def: [3, 3.6, .15], xp: [50, 52], mob: [1, 1, 1], warden: [3.2, 1.6, 1.15], boss: [8.2, 2.16, 1.3], npc: [3, 1.5, 1.1], drop: .22 };
/** The level a typical player has on arriving at each floor. Monsters are around it. */
const LEVELS = [1, 4, 6, 8, 10, 12, 14, 16, 18, 20];
/** How many rooms each floor has. */
export const SIZE = [14, 15, 16, 17, 17, 18, 19, 20, 20];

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
/** extra: ids from the sock drawer (DRAWER in extras.js). daily: the date, for a shared daily run. home: start in your bedroom, not on floor one. */
export function newGame(seed = (Math.random() * 2 ** 31) | 0, { extra = [], daily, home } = {}) {
  const G = {
    v: VERSION, rng: seed, seed, floor: 1, gold: 15, bag: [], boxes: [], ach: [], pending: [], news: [], extra, ...(daily && { daily }), battle: null, dead: null, won: false, nextId: 1,
    hero: { lvl: 1, xp: 0, hp: 1, mp: 1, cls: null, perks: {}, skills: ['haymaker'], sk: {}, pts: 0, tree: [], tr: {}, tp: 0, jobs: [], gear: Object.fromEntries(Object.keys(SLOTS).map(k => [k, null])) },
    pet: { kind: null, lvl: 1, xp: 0, charge: 2 },
    s: { kills: 0, wardens: 0, bosses: 0, crits: 0, maxHit: 0, blocked: 0, close: 0, bought: 0, sold: 0, lore: 0, chests: 0, fled: 0, gooseKills: 0, noBed: 0, multi: 0, steps: 0, fed: 0, objected: 0, friends: 0, reacts: 0, rooms: 0, tricks: 0, brawls: 0, hard: 0, games: 0, perfect: 0, junk: 0, allies: 0, wizard: 0, helped: 0, mercy: 0, cold: 0, naturals: 0, numbers: 0, busts: 0, legends: 0 }, tricks: [], wept: [], saved: [], calmFor: 0,
  };
  G.hero.gear.weapon = { id: G.nextId++, kind: 'gear', slot: 'weapon', name: 'Broom Handle', rar: 0, floor: 1, ty: 'melee', mods: { atk: 3 } };
  G.hero.gear.armor = { id: G.nextId++, kind: 'gear', slot: 'armor', name: 'School Hoodie', rar: 0, floor: 1, mods: { def: 1 } };
  if (!home) G.bag.push(makeUse(G, 'snack'), makeUse(G, 'snack')); // at home, Mom hands them to you
  if (home) makeHome(G); else { makeFloor(G); askClass(G); G.pending.unshift({ t: 'pet', o: unlocked(G, PETS) }); }
  if (extra.includes('lunch')) G.bag.push(makeUse(G, 'burrito')); if (extra.includes('coins')) G.gold += 40; if (extra.includes('odd')) G.bag.push(oddFor(G), oddFor(G));
  const st = stats(G); G.hero.hp = st.hp; G.hero.mp = st.mp;
  return G;
}
const unlocked = (G, set) => Object.keys(set).filter(k => !set[k].lock || G.extra?.includes({ ghost: 'sheet', robot: 'bot', vacuum: 'vac' }[k]));
const askClass = G => { if (!G.hero.cls && !G.pending.some(p => p.t === 'class')) G.pending.unshift({ t: 'class', o: unlocked(G, CLASSES) }); else for (const p of G.pending) if (p.t === 'class') p.o = unlocked(G, CLASSES); };
/* ---------- your house ---------- */
/** The same house, every time. Nothing here is random. */
export function makeHome(G) {
  const t = Array(W * H).fill(0), rooms = Array.from({ length: COLS * ROWS }, blank), at0 = HOME.ROOMS.map(r => r.c), dig = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t[(y + j) * W + x + i] = 1; };
  HOME.ROOMS.forEach(({ c, x, y, w, h }, i) => { dig(x, y, w, h); rooms[c] = { x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), n: [at0[i - 1], at0[i + 1]].filter(k => k !== undefined) }; }); for (const q of HOME.HALLS) dig(...q); t[HOME.THINGS.door.y * W + HOME.THINGS.door.x] = 0;
  const M = G.map = { t, seen: Array(W * H).fill(0), e: [], x: HOME.START[0], y: HOME.START[1], px: HOME.START[0], py: HOME.START[1], home: 1, bed: 0, twist: null, rooms, haven: [], heard: [], shop: [], secret: null, safe: { x: -9, y: -9, w: 0, h: 0 } };
  const pets = unlocked(G, PETS); for (const [h, d] of Object.entries(HOME.THINGS)) if (d.t !== 'pet' || (pets.includes(d.k) && G.pet.kind !== d.k)) M.e.push({ id: G.nextId++, x: d.x, y: d.y, k: 'home', h });
  G.pending = []; G.battle = null; see(G);
}
const blank = () => ({ x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0, n: [] });
/** What is left to do before you can go down. The first one is what to do next. */
export const chores = G => [!G.pet.kind && 'pet', !G.hero.cls && 'class', !G.map.mom && 'mom', 'down'].filter(Boolean);
export const wardrobe = G => unlocked(G, CLASSES);
/** Take a pet. You can still swap: the last one goes back to where it was. */
export function adopt(G, k) {
  if (!G.map.home || !PETS[k] || !unlocked(G, PETS).includes(k)) return false; const M = G.map, was = G.pet.kind, before = stats(G); if (was === k) return false; if (was) { const d = HOME.THINGS[was]; M.e.push({ id: G.nextId++, x: d.x, y: d.y, k: 'home', h: was }); }
  M.e = M.e.filter(e => e.h !== k); G.pet.kind = k; grown(G, before); return true;
}
/** Put on a costume. You can change your mind until you go down. */
export function dress(G, k) {
  if (!G.map.home || !unlocked(G, CLASSES).includes(k)) return false; const h = G.hero; if (h.cls) h.skills = h.skills.filter(s => s !== CLASSES[h.cls].skill); h.cls = null; G.pending = [{ t: 'class', o: unlocked(G, CLASSES) }]; const ok = choose(G, k), s = stats(G); h.hp = s.hp; h.mp = s.mp; return ok;
}
/** Say hello to Mom. The first time, she gives you something to eat. */
export function greet(G) { if (!G.map.home || G.map.mom) return null; G.map.mom = 1; const l = G.bag.some(i => i.key === 'snack') ? [] : [makeUse(G, 'snack'), makeUse(G, 'snack')]; G.bag.push(...l); return l; }
/** Through the basement door. The story plays, and then begin() makes the first floor. */
export function leaveHome(G) { if (!G.map.home || chores(G).length > 1) return false; G.scene = 0; return true; }
export function begin(G) { delete G.scene; if (!G.map.home) return; makeFloor(G); G.s.steps = 0; const s = stats(G); G.hero.hp = s.hp; G.hero.mp = s.mp; }

/** Floors used to be 27 by 36 with twelve rooms. Put an old one in the corner of a new one, and give its rooms their new numbers. */
function widen(G) {
  const M = G.map; if (M.t.length !== OLD) return; const grow = a => { const b = Array(W * H).fill(0); a.forEach((v, i) => { b[Math.floor(i / 27) * W + i % 27] = v; }); return b; }, to = k => Math.floor(k / 3) * COLS + k % 3;
  M.t = grow(M.t); M.seen = grow(M.seen); if (!M.rooms?.length) return; const l = Array.from({ length: COLS * ROWS }, blank); M.rooms.forEach((r, k) => { l[to(k)] = { ...r, n: r.n.map(to) }; }); M.rooms = l;
  if (M.haven) M.haven = M.haven.map(to); for (const k of ['den', 'call', 'stage']) if (M[k] >= 0) M[k] = to(M[k]); for (const e of M.e) if (e.room !== undefined) e.room = to(e.room);
}
const OLD = 27 * 36;
/** Bring a run saved by an earlier build up to date. Safe to call on any valid save. */
export function migrate(G) {
  widen(G); if (G.scene !== undefined && !G.map.home && (!G.s.steps || G.pending.some(p => p.t === 'pet' || p.t === 'class'))) { delete G.scene; makeHome(G); } // the opening used to be a slide show
  G.pet ||= { lvl: 1, xp: 0, charge: 2 }; if (!G.map.home && !PETS[G.pet.kind] && !G.pending.some(p => p.t === 'pet')) G.pet.kind = 'goose';
  for (const e of G.map.e) if (e.k === 'trade') e.k = 'lore'; delete G.map.offers; G.map.heard ||= []; G.s.lore ||= 0; G.s.fed ||= 0; G.hero.sk ||= {}; tidyRoom(G);
  for (const b of G.boxes) if (!b.how) { const a = ACHIEVEMENTS.find(a => a[1] === b.why); b.how = a ? did(a[0]) : b.why; b.title = a ? a[1] : ''; }
  G.s.objected ||= 0; G.map.rooms ||= []; G.extra ||= []; G.tricks ||= []; for (const k of ['friends', 'reacts', 'rooms', 'tricks', 'brawls', 'hard', 'games', 'perfect', 'junk', 'allies', 'wizard', 'helped', 'mercy', 'cold', 'naturals', 'numbers', 'busts', 'legends']) G.s[k] ||= 0; G.wept ||= []; G.saved ||= []; G.calmFor ||= 0;
  if (G.battle) { G.battle.sec ||= {}; G.battle.quiet ||= 0; } for (const e of G.map.e) for (const f of e.foes || []) f.lvl ||= LEVELS[G.floor - 1] + ({ warden: 2, boss: 3 }[f.tier] || 0);
  const g = G.hero.gear; G.hero.gear = Object.fromEntries(Object.keys(SLOTS).map(k => [k, g[k] || null])); for (const e of G.map.e) if (e.g === 'closet') e.g = 'chute'; hang(G); clearCrack(G);
  // Perks used to be offered three at a time; now they are points to spend. Backpacks are rings. Every weapon has a style.
  const h = G.hero; h.pts ||= 0; h.tree ||= []; h.jobs ||= []; if (!h.tr) { h.tr = {}; h.tp = h.lvl - 1; } // levels from before there were traits are owed one each
  h.pts += G.pending.filter(p => p.t === 'perk').length; G.pending = G.pending.filter(p => p.t !== 'perk');
  for (const i of [...G.bag, ...(G.map.shop || []).map(o => o.i), ...(G.map.forge || []).map(o => o.i), ...Object.values(h.gear)]) if (i) refit(i);
  if (g.pack) { refit(g.pack); if (h.gear.ring) G.bag.push(g.pack); else h.gear.ring = g.pack; }
  let knows = 0; for (const e of G.map.e) { delete e.swap; if (e.tip && (e.k !== 'npc' || knows++)) delete e.tip; } if (G.seenG) G.seenG = G.seenG.map(k => k === 'closet' ? 'chute' : k);
  if (G.battle?.bye && !FAREWELLS[G.battle.bye.s]) G.battle.bye.s = 'opera';
  if (!G.map.home) askClass(G); capVitals(G); return G;
}
function refit(i) {
  if (i.kind !== 'gear') return; if (i.slot === 'weapon') i.ty ||= 'melee'; if (i.slot !== 'pack') return;
  i.slot = 'ring'; if (i.rar < 4) i.name = i.name.replace(/ .*/, '') + ' Class Ring';
}

/** Has this promotion, or enough points in this trait: has(G, 'guts', 5) */
export const has = (G, k, n) => n ? (G.hero.tr[k] || 0) >= n : G.hero.jobs.includes(k);
export function stats(G) {
  const h = G.hero, l = h.lvl - 1;
  const t = { hp: 44 + 7 * l, mp: 12 + 1.5 * l, atk: 8 + 1.35 * l, def: 4 + .85 * l, spd: 8 + .4 * l, luck: 5, crit: 5, steal: 0, thorns: 0, regen: 1, burn: 0, gold: 0, goose: 0, chill: 0, zap: 0, venom: 0, cut: 0, fire: 0, frost: 0, shock: 0, poison: 0, bleed: 0, melee: 0, ranged: 0, magic: 0, wit: 0, bond: 0 };
  const add = (m, n = 1) => { for (const k in m) t[k] += m[k] * n; };
  for (const i of Object.values(h.gear)) if (i) add(i.mods);
  if (h.cls) { add(CLASSES[h.cls].mods); add(CLASSES[h.cls].grow, l); }
  if (G.pet.kind) { add(PETS[G.pet.kind].mods); add(PETS[G.pet.kind].grow, G.pet.lvl - 1); }
  for (const p in h.perks) add(PERKS[p].mods, h.perks[p]);
  for (const k in h.tr) add(TRAITS[k].mods, h.tr[k]); for (const k of h.jobs) add(JOB[k].mods);
  if (has(G, 'posture')) t.hp *= 1.12; if (has(G, 'grip')) t.atk *= 1.1; if (has(G, 'legend')) for (const k of ['hp', 'atk', 'def']) t[k] *= 1.1;
  if (h.perks.glass) { t.atk *= 1.5; t.hp *= .65; }
  for (const k in t) t[k] = Math.max(k === 'hp' ? 10 : 0, Math.round(t[k]));
  return t;
}
/** Skills improve with use: 10% stronger per level, cheaper at 3 and 5, longer effects at 4. */
export const skillLevel = (G, k) => SKILL_USES.filter(n => (G.hero.sk[k] || 0) >= n).length;
export function skill(G, k) {
  const s = { ...SKILLS[k] }, n = skillLevel(G, k) - 1; s.lvl = n + 1; s.mp = Math.max(1, s.mp - (n >= 2) - (n >= 4) - (G.map.twist === 'juice' ? 2 : 0));
  if (s.mult) s.mult *= 1 + .1 * n; if (s.heal) s.heal += .02 * n; if (s.shield) s.shield += .03 * n; if (s.drain) s.drain += .05 * n;
  if (s.st) s.st = [s.st[0], Math.min(1, s.st[1] + .06 * n), s.st[2] + (n >= 3 && s.st[0] !== 'stun' ? 1 : 0)];
  return s;
}
export const xpNeed = l => TUNE.xp[0] + TUNE.xp[1] * (l - 1);

/* ---------- items ---------- */
export function rollRarity(G, bonus = 0) {
  const b = bonus + stats(G).luck / 100 + G.floor * .03 + (G.map?.hard ? .25 : 0);
  const r = rnd(G) * (1 + b) + b * .25;
  return r > 1.45 ? 4 : r > 1.12 ? 3 : r > .86 ? 2 : r > .5 ? 1 : 0;
}
/** Weapons and clothes turn up more often than the small extras. */
const anySlot = G => weighted(G, { weapon: 4, hat: 3, armor: 4, trinket: 3, shoes: 2, gloves: 2, ring: 2 });
/** What you are already good at: the styles and elements of your weapon and skills. */
export function focus(G) {
  const h = G.hero, w = h.gear.weapon, s = new Set(h.cls ? CLASSES[h.cls].arm : []); if (w) { s.add(w.ty || 'melee'); if (w.el) s.add(w.el); }
  for (const k of h.skills.slice(0, 2)) { s.add(SKILLS[k].ty); if (SKILLS[k].el) s.add(SKILLS[k].el); } s.delete(undefined); return s;
}
/** Half of what you find suits you. The rest might give you ideas. */
const flavour = (G, set) => { const arm = G.hero.cls && CLASSES[G.hero.cls].arm.find(k => k in set); return arm && rnd(G) < .5 ? arm : pick(G, Object.keys(set)); };
export function makeGear(G, rar = rollRarity(G), slot = anySlot(G)) {
  const f = G.floor, m = RARITY[rar].mult, mods = {}, add = (k, v) => mods[k] = (mods[k] || 0) + Math.max(1, Math.round(v));
  if (slot === 'weapon') add('atk', (2.5 + 2.7 * f) * m);
  if (slot === 'armor') { add('def', (1.2 + 1.2 * f) * m); add('hp', (3 + 4 * f) * m); }
  if (slot === 'hat') { add('def', (.6 + .6 * f) * m); add('mp', (1.5 + .8 * f) * m); }
  if (slot === 'shoes') add('spd', (2 + .4 * f) * m); if (slot === 'gloves') add('crit', (2 + .3 * f) * m); if (slot === 'ring') { add(flavour(G, rnd(G) < .65 ? ELEMENTS : STYLES), (7 + 1.3 * f) * m); add('luck', (2 + .4 * f) * m); }
  const small = ['shoes', 'gloves', 'ring'].includes(slot), n = (small ? RARITY[rar].affixes >> 1 : RARITY[rar].affixes) + (slot === 'trinket' ? 1 : 0);
  for (const k of shuffle(G, Object.keys(AFFIX)).slice(0, n)) { const b = rnd(G) < .38 ? flavour(G, rnd(G) < .6 ? ELEMENTS : STYLES) : k, [a, c] = BUILD[b] || AFFIX[b]; add(b, (a + c * f) * (.8 + rnd(G) * .4) * (slot === 'trinket' ? 1.3 : 1)); }
  const arm = slot === 'weapon' && { ty: flavour(G, STYLES), ...(rnd(G) < [.15, .45, .7, .9, 1][rar] && { el: flavour(G, ELEMENTS) }) }, base = pick(G, GEAR[arm ? arm.ty : slot]), first = pick(G, PREFIX[rar]), long = [first, arm.el && ELEMENTS[arm.el].word, base].filter(Boolean);
  const i = { id: G.nextId++, kind: 'gear', slot, rar, floor: f, name: (long.length > 2 && long.join(' ').length > 26 ? long.slice(1) : long).join(' '), ...arm, mods };
  return rar && f > 1 && rnd(G) < .09 ? curse(G, i) : i;
}
export const makeOdd = (G, key) => ({ id: G.nextId++, kind: 'odd', key, name: ODD[key].name, rar: ODD[key].junk ? 0 : 2 });
const ODDS = Object.keys(ODD).filter(k => !ODD[k].junk), JUNK = Object.keys(ODD).filter(k => ODD[k].junk);
/** An odd item, more often than not one that does something on this floor. */
export function oddFor(G) {
  const F = FLOORS[G.floor - 1], here = [...F.mobs, F.warden], good = ODDS.filter(k => here.some(m => REACT[k][m[0]] || REACT[k][m[1]]) || SECRETS[F.boss[0]].some(s => s.item === k));
  return makeOdd(G, pick(G, rnd(G) < .7 ? good : ODDS));
}
/** Cursed gear is much stronger, with a catch. */
function curse(G, i) {
  const f = G.floor, k = pick(G, ['hp', 'def', 'spd', 'luck']); for (const m in i.mods) i.mods[m] = Math.round(i.mods[m] * 1.5);
  i.mods[k] = (i.mods[k] || 0) - Math.round({ hp: 8 + 5 * f, def: 2 + 1.2 * f, spd: 5 + .7 * f, luck: 12 }[k]); if (!i.mods[k]) i.mods[k] = -1;
  i.cursed = 1; i.name = 'Cursed ' + i.name.replace(/^\S+ /, ''); return i;
}
export const makeUse = (G, key) => ({ id: G.nextId++, kind: 'use', key, name: CONSUMABLES[key].name, rar: key === 'manual' ? 2 : 0 });
const randomUse = G => makeUse(G, weighted(G, Object.fromEntries(Object.entries(CONSUMABLES).map(([k, c]) => [k, c.w]))));
const makeUnique = (G, f) => { const u = UNIQUES[f - 1]; return { id: G.nextId++, kind: 'gear', slot: u.slot, rar: 4, floor: f, name: u.name, ...(u.ty && { ty: u.ty }), ...(u.el && { el: u.el }), mods: { ...u.mods }, lore: u.lore }; };
export function price(G, i) {
  if (i.kind === 'use') return Math.round(CONSUMABLES[i.key].price * (1 + .22 * (G.floor - 1)));
  if (i.kind === 'odd') return ODD[i.key].junk ? 3 : Math.round(24 * (1 + .22 * (G.floor - 1)));
  return Math.round((16 + 13 * i.floor) * [1, 1.7, 2.8, 4.5, 7][i.rar]);
}
export const sellPrice = (G, i) => Math.max(1, Math.floor(price(G, i) * .35));

/** One number for how good a piece of gear is. A guide for the player, not a rule. */
export function power(i, G) {
  if (!i) return 0; const f = G && focus(G), hit = f ? stats(G).atk / 50 : .5; // a bonus is only worth something if you use that kind of damage
  return Object.entries(i.mods).reduce((t, [k, v]) => t + v * (BUILD[k] ? hit * (!f || f.has(k) ? 1 : .15) : { atk: 2, def: 1.8, hp: .35, crit: .6, steal: 1.2, spd: .5, mp: .5, regen: 3, burn: .3, chill: .3, zap: .3, venom: .3, cut: .3, thorns: .2, luck: .3, gold: .05 }[k] || 0), 0) + (i.el ? hit * 9 : 0);
}
export const isUpgrade = (G, i) => i.kind === 'gear' && power(i, G) > power(G.hero.gear[i.slot], G) * 1.03;

/* ---------- companion ---------- */
export const petNeed = l => 10 + 6 * l;
/** How often your pet jumps in after your own attack, and how hard it hits next to you. Both keep growing; the odds stop at two in three. */
export const petBite = G => ({ odds: G.hero.perks.leash ? 1 : Math.min(.66, .14 + .022 * (G.pet.lvl - 1)), mult: (.34 + .07 * (G.pet.lvl - 1)) * (1 + .06 * (G.hero.tr.heart || 0)) * (G.hero.perks.leash ? 1.4 : 1) });
/** Pets grow from every fight won, and faster from being fed. Returns levels gained. */
export function petGain(G, xp) {
  const p = G.pet; p.xp += xp; let ups = 0;
  while (p.xp >= petNeed(p.lvl)) { p.xp -= petNeed(p.lvl); p.lvl++; ups++; }
  capVitals(G); return ups;
}
export const petFood = i => i.key === 'trout' ? 10 : (i.rar + 1) * 2 + Math.floor(i.floor / 2);
export function feed(G, id) {
  const n = G.bag.findIndex(i => i.id === id), i = G.bag[n], p = G.pet; if (!i || (i.kind !== 'gear' && i.key !== 'trout') || G.battle || !p.kind) return null;
  G.bag.splice(n, 1); const xp = petFood(i); G.s.fed++; const ups = petGain(G, xp); checkAch(G); return { xp, ups };
}
export const petReady = G => G.pet.charge >= PET.charge;

const give = (G, i) => { G.bag.push(i); return i.name; };
/** Something small: a snack, a soda, or an odd thing to try on somebody. */
const trifle = G => rnd(G) < .3 ? oddFor(G) : randomUse(G);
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
  } else if (c.heal) { const v = Math.round(s.hp * c.heal * (has(G, 'snacker') ? 1.5 : 1)); h.hp = Math.min(s.hp, h.hp + v); msg = `Restored ${v} health.`; }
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
/** p: how far into the floor this is, from 0 at the start to 1 at the boss. Everything gets tougher on the way. */
function makeEnemy(G, def, tier, p = .5) {
  const f = G.floor, base = k => TUNE[k][0] + TUNE[k][1] * (f - 1) + TUNE[k][2] * (f - 1) ** 2, [name, spr, pal, special, tw = {}] = def, k = TUNE[tier];
  const gap = LEVELS[f] - LEVELS[f - 1], d = tier === 'mob' ? Math.round(p * gap) + int(G, 0, 1) : { warden: gap, npc: gap, boss: gap + 1 }[tier], hard = G.map.hard ? 1 : 0, T = G.map.twist, grow = (tier === 'mob' ? .84 + .32 * p + .04 * int(G, 0, 1) : 1), up = grow * (hard ? 1.12 : 1) * (T === 'payday' ? 1.1 : T === 'shrink' ? 1.12 : 1);
  const hp = Math.round(base('hp') * k[0] * (tw.hp || 1) * grow * (hard ? 1.2 : 1) * (T === 'shrink' ? .75 : 1));
  return { name, spr, pal, tier, lvl: LEVELS[f - 1] + d + 2 * hard, sp: [].concat(special), hp, max: hp, atk: Math.round(base('atk') * k[1] * (tw.atk || 1) * up), def: Math.round(base('def') * k[2] * (tw.def || 1)), spd: Math.round((6 + 1.3 * f) * (tw.spd || 1)), st: {}, sh: 0, intent: null };
}
export const at = (G, x, y) => G.map.t[y * W + x];
/** The floor in front of a cracked wall nobody has opened yet. Nothing may stand there. */
const atCrack = (G, x, y) => { const s = G.map.secret; return !!s && !s.open && s.fx === x && s.fy === y; };
const free = (G, x, y) => at(G, x, y) && !atCrack(G, x, y) && !(x === G.map.x && y === G.map.y) && !G.map.e.some(e => e.x === x && e.y === y);

/** hard: the scary stairs. Tougher monsters, better loot. */
export function makeFloor(G, hard = false) {
  const t = Array(W * H).fill(0), rooms = [], size = SIZE[G.floor - 1];
  const M = G.map = { t, seen: Array(W * H).fill(0), e: [], x: 0, y: 0, px: 0, py: 0, bed: G.extra?.includes('quilt') ? 2 : 1, twist: G.floor > 1 ? pick(G, Object.keys(TWISTS)) : null, ...(hard && { hard: 1 }) };
  const dig = (x, y) => t[y * W + x] = 1, nb = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [c % COLS + a, Math.floor(c / COLS) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS).map(([a, b]) => b * COLS + a);
  // A long walk with side trips, through as many of the twenty places a room can go as this floor needs.
  const start = int(G, 0, COLS - 1), vis = [start], links = [], next = c => nb(c).filter(i => !vis.includes(i));
  while (vis.length < size) { let c = rnd(G) < .22 ? pick(G, vis) : vis.at(-1); if (!next(c).length) c = pick(G, vis.filter(c => next(c).length)); const d = pick(G, next(c)); links.push([c, d]); vis.push(d); }
  for (let c = 0; c < COLS * ROWS; c++) {
    if (!vis.includes(c)) { rooms.push(blank()); continue; }
    const w = int(G, 4, 7), h = int(G, 4, 7), x = (c % COLS) * CELL + 1 + int(G, 0, 7 - w), y = Math.floor(c / COLS) * CELL + 1 + int(G, 0, 7 - h);
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), n: [] });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dig(x + i, y + j);
  }
  const join = (a, b) => {
    if (rooms[a].n.includes(b)) return; rooms[a].n.push(b); rooms[b].n.push(a);
    let { cx: x, cy: y } = rooms[a]; const { cx, cy } = rooms[b], horiz = Math.floor(a / COLS) === Math.floor(b / COLS);
    const mid = horiz ? (x + cx) >> 1 : (y + cy) >> 1; dig(x, y);
    const go = (tx, ty) => { while (x !== tx || y !== ty) { x += Math.sign(tx - x); if (x === tx) y += Math.sign(ty - y); dig(x, y); } };
    if (horiz) { go(mid, y); go(mid, cy); go(cx, cy); } else { go(x, mid); go(cx, mid); go(cx, cy); }
  };
  const far0 = () => { const dist = Array(COLS * ROWS).fill(-1); dist[start] = 0; for (const q = [start]; q.length;) { const c = q.shift(); for (const d of rooms[c].n) if (dist[d] < 0) { dist[d] = dist[c] + 1; q.push(d); } } return dist; };
  for (const [a, b] of links) join(a, b); const last = far0(), end = vis.reduce((a, b) => last[b] > last[a] ? b : a);
  for (let k = 0; k < 4; k++) { const a = pick(G, vis), l = nb(a).filter(b => vis.includes(b) && b !== end && Math.abs(last[a] - last[b]) < 5); if (a !== end && l.length) join(a, pick(G, l)); } // shortcuts, but never past most of the floor
  const dist = far0(), boss = end, order = [...vis].sort((a, b) => (a === boss) - (b === boss) || dist[a] - dist[b]), safe = order[1], top = Math.max(...vis.map(c => dist[c])), deep = c => dist[c] / top;
  M.rooms = rooms.map(({ x, y, w, h, cx, cy, n }) => ({ x, y, w, h, cx, cy, n }));
  M.x = M.px = rooms[start].cx; M.y = M.py = rooms[start].cy;
  const spot = c => { const r = rooms[c]; for (let k = 0; k < 60; k++) { const x = int(G, r.x, r.x + r.w - 1), y = int(G, r.y, r.y + r.h - 1); if (free(G, x, y)) return { x, y }; } for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(G, x, y)) return { x, y }; };
  const put = (c, e) => M.e.push({ id: G.nextId++, ...spot(c), ...e });
  const F = FLOORS[G.floor - 1];
  M.e.push({ id: G.nextId++, x: rooms[boss].cx, y: rooms[boss].cy, k: 'boss', foes: [makeEnemy(G, F.boss, 'boss')] });
  // Permanent fixtures must never wall off part of the map.
  for (const k of ['bed', 'shop', 'lore']) { const l = quiet(G, rooms[safe]), q = pick(G, k === 'lore' ? l : backed(G, l)); M.e.push({ id: G.nextId++, x: q.x, y: q.y, k }); }
  M.safe = { x: rooms[safe].x, y: rooms[safe].y, w: rooms[safe].w, h: rooms[safe].h };
  const wild = order.filter(c => ![start, safe, boss].includes(c)), far = wild.slice(Math.floor(wild.length / 2)), wr = shuffle(G, far).slice(0, 2).sort((a, b) => dist[a] - dist[b]);
  wr.forEach((c, i) => put(c, { k: 'warden', foes: [makeEnemy(G, F.warden, 'warden'), ...(i && G.floor > 2 ? [makeEnemy(G, pick(G, F.mobs), 'mob', .8)] : [])] }));
  const near = wild.filter(c => !wr.includes(c)), area = c => rooms[c].w * rooms[c].h, den = CASINOS[G.floor] ? near.slice(1).sort((a, b) => area(b) - area(a))[0] : -1, haven = [near[0], ...shuffle(G, near.slice(1).filter(c => c !== den)).slice(0, den < 0 ? 3 : 2)], plain = c => rooms[c].n.every(d => d !== safe && d !== boss && !wr.includes(d));
  if (G.floor === 2 && !haven.some(plain)) { const w = shuffle(G, near.filter(plain))[0]; if (w !== undefined) haven[1] = w; } // whichever way you leave the wizard's room, his big moment fits next door
  const rough = wild.filter(c => !haven.includes(c) && c !== den); M.haven = [...haven];
  if (den >= 0) { M.haven.push(den); M.den = den; wild.splice(wild.indexOf(den), 1); } // rooms where people live, and rooms where they do not
  const packs = 12 + Math.round(G.floor * .8);
  for (let i = 0; i < packs; i++) { // small and sleepy near the start, big and awake near the end
    const c = rough[i % rough.length], p = deep(c), q = rnd(G), f = G.floor, sz = f === 1 ? (q < p * .55 ? 2 : 1) : q < (.05 + f * .026) * p * 1.6 ? 3 : q < .22 + .55 * p ? 2 : 1;
    put(c, { k: 'mob', foes: Array.from({ length: sz }, () => makeEnemy(G, pick(G, F.mobs), 'mob', p)), nap: M.twist !== 'restless' && rnd(G) < .55 - .3 * p ? 1 : 0 });
  }
  for (let i = 0; i < 4 + (M.twist === 'lost' ? 2 : 0) + (hard ? 1 : 0); i++) { const c = pick(G, wild), l = []; for (let y = rooms[c].y; y < rooms[c].y + rooms[c].h; y++) for (let x = rooms[c].x; x < rooms[c].x + rooms[c].w; x++) if (free(G, x, y) && clear(G, rooms[c], x, y)) l.push({ x, y }); put(c, { k: 'chest', ...(l.length && pick(G, backed(G, l))) }); }
  // A hidden room, with something that works on this floor's boss.
  const tricks = SECRETS[F.boss[0]].filter(s => s.item && ODD[s.item]), key = tricks.length ? pick(G, tricks) : null; M.secret = hide(G, order.filter(c => c !== boss)); if (M.secret) M.secret.item = key?.item || oddFor(G).key;
  // People and peculiar things, standing where they are not in the way.
  const stand = (c, e) => { if (inWall(e)) { const s = wallSpot(G, rooms[c]); if (s) M.e.push({ id: G.nextId++, ...s, ...e }); return; } const q = quiet(G, rooms[c]); if (q.length) { const s = pick(G, q); M.e.push({ id: G.nextId++, x: s.x, y: s.y, ...e }); } }, riddles = shuffle(G, SECRETS[F.boss[0]].filter(s => s !== key && (!s.order || s.order.startsWith(G.pet.kind + ':'))));
  // Two people who live here, and now and then somebody who should not be here at all.
  const locals = shuffle(G, [...WANDERERS.keys()].filter(w => WANDERERS[w].f === G.floor)), odd = [...WANDERERS.keys()].filter(w => !WANDERERS[w].f && !G.met?.includes(w)), guests = [...locals.slice(0, 2), ...(odd.length && rnd(G) < .55 ? [pick(G, odd)] : [])];
  guests.forEach((w, i) => { const n = M.e.length; for (const c of [haven[i], ...haven]) { stand(c, { k: 'npc', w, ...(!i && { tip: (key || riddles[0])?.id }) }); if (M.e.length > n) break; } (G.met ||= []).push(w); }); // only one of them knows anything about the boss
  const seenEv = G.seenEv ||= [], evs = shuffle(G, EVENTS.filter(e => e.on.includes(G.floor))).sort((a, b) => seenEv.includes(a.id) - seenEv.includes(b.id));
  for (const [i, c] of shuffle(G, wild).slice(0, 2).entries()) { const ev = evs[i], n = M.e.length; seenEv.push(ev.id); for (const d of [c, ...shuffle(G, wild)]) { stand(d, { k: 'event', ev: ev.id }); if (M.e.length > n) break; } }
  // The game and the puzzle that belong on this floor. Runs from before they had floors may have met one already: they get one they have not.
  const seenG = G.seenG ||= []; for (const kind of ['play', 'puzzle']) { const all = Object.keys(GAMES).filter(k => GAMES[k].kind === kind), own = all.find(k => GAMES[k].f === G.floor), g = seenG.includes(own) ? all.find(k => !seenG.includes(k) && GAMES[k].f < G.floor) || own : own, n = M.e.length; for (const c of [...shuffle(G, haven), ...shuffle(G, rough)]) { stand(c, { k: 'game', g }); if (M.e.length > n) { seenG.push(g); break; } } }
  // Somebody who might join you: always the wizard on floor 2, and usually someone after that.
  const know = G.know ||= [], fishy = G.bag.some(i => i.key === 'trout') && !know.includes('duchess'), who = G.floor === 2 ? 'wizard' : fishy ? 'duchess' : G.floor > 2 && rnd(G) < .75 ? pick(G, Object.keys(ALLIES).filter(k => ALLIES[k].on.includes(G.floor) && !know.includes(k))) : null;
  if (who) { const put1 = (cs, e) => { const n = M.e.length; for (const c of cs) { stand(c, e); if (M.e.length > n) return c; } }, at0 = put1([...shuffle(G, haven).sort((a, b) => who === 'wizard' ? plain(b) - plain(a) : 0), ...rough], { k: 'ally', a: who }); know.push(who); if (ALLIES[who].quest.t === 'item') put1(shuffle(G, wild.filter(c => c !== at0)), { k: 'lost', a: who }); }
  // Somebody already in a fight. Help them or do not.
  if (G.floor === 1 || rnd(G) < .7) { const w = pick(G, locals.slice(2)), n = M.e.length; for (const c of shuffle(G, rough)) { stand(c, { k: 'scrap', w, foes: Array.from({ length: G.floor > 2 ? 2 : 1 }, () => makeEnemy(G, pick(G, F.mobs), 'mob', deep(c))) }); if (M.e.length > n) { G.met.push(w); break; } } }
  if (den >= 0) for (const t of ['bj', 'rl']) stand(den, { k: 'casino', t });
  if (SMITHS[G.floor]) { // one legendary of every kind, never cursed, and never cheap
    const n = M.e.length; for (const c of [...shuffle(G, haven), ...rough]) { stand(c, { k: 'smith' }); if (M.e.length > n) break; }
    M.forge = Object.keys(SLOTS).map(slot => { let i; do i = makeGear(G, 4, slot); while (i.cursed); [i.name, i.lore] = SMITHS[G.floor].items[slot]; for (const k in i.mods) i.mods[k] = Math.round(i.mods[k] * 1.12); return { i, p: Math.round(SMITHS[G.floor].cost * { weapon: 1.15, armor: 1.1, hat: .85, trinket: .9, shoes: .7, gloves: .7, ring: .8 }[slot] * (M.twist === 'sale' ? .6 : 1) * (1 + .25 * Math.min(4, G.s.brawls)) / 5) * 5 }; });
  }
  if (rnd(G) < .75) M.call = pick(G, wild);
  M.shop = [makeUse(G, 'snack'), makeUse(G, 'burrito'), makeUse(G, 'soda'), randomUse(G), makeUse(G, 'manual'), makeGear(G, rollRarity(G, .25), 'weapon'), makeGear(G, rollRarity(G, .25), 'hat'), makeGear(G, rollRarity(G, .25), 'armor'), makeGear(G, rollRarity(G, .4), 'trinket'), makeGear(G, rollRarity(G, .25), pick(G, ['shoes', 'gloves', 'ring'])), oddFor(G), oddFor(G)].map(i => ({ i, p: Math.round(price(G, i) * (M.twist === 'sale' ? .6 : 1) * (1 + .25 * Math.min(4, G.s.brawls))) }));
  M.heard = [];
  see(G);
}

/** Find solid rock beside a room for a hidden one. Returns the cracked wall (x, y), the floor in front of it (fx, fy) and the room r. */
function hide(G, rooms) {
  const M = G.map, solid = (x0, y0, x1, y1) => { if (x0 < 0 || y0 < 0 || x1 >= W || y1 >= H) return false; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(G, x, y)) return false; return true; };
  for (const [w, h] of [[3, 3], [3, 2], [2, 3], [2, 2]]) {
    const all = []; for (const c of rooms) { const r = M.rooms[c]; for (const [dx, dy] of DIRS) for (let i = 0; i < (dx ? r.h : r.w); i++) {
      const fx = dx ? (dx > 0 ? r.x + r.w - 1 : r.x) : r.x + i, fy = dy ? (dy > 0 ? r.y + r.h - 1 : r.y) : r.y + i, x = fx + dx, y = fy + dy, rx = dx ? (dx > 0 ? x + 1 : x - w) : x - (w >> 1), ry = dy ? (dy > 0 ? y + 1 : y - h) : y - (h >> 1);
      const pad = dx ? [rx - (dx < 0), ry - 1, rx + w - 1 + (dx > 0), ry + h] : [rx - 1, ry - (dy < 0), rx + w, ry + h - 1 + (dy > 0)];
      if (!M.e.some(e => e.x === fx && e.y === fy) && !corners(G, fx, fy) && solid(...pad) && solid(x - (dy ? 1 : 0), y - (dx ? 1 : 0), x + (dy ? 1 : 0), y + (dx ? 1 : 0))) all.push({ x, y, fx, fy, r: { x: rx, y: ry, w, h } });
    } } if (all.length) return pick(G, all);
  }
  return null;
}
/** What somebody would say about where the hidden room is, from where you stand. */
export function whereSecret(G) {
  const s = G.map.secret; if (!s || s.open) return null; const dx = s.x - G.map.x, dy = s.y - G.map.y, ns = dy < 0 ? 'north' : 'south', ew = dx < 0 ? 'west' : 'east';
  return 'to the ' + (Math.abs(dx) > 2 * Math.abs(dy) ? ew : Math.abs(dy) > 2 * Math.abs(dx) ? ns : `${ns}${ew}`);
}

export const FIXED = ['home', 'shop', 'lore', 'bed', 'npc', 'event', 'game', 'ally', 'scrap', 'casino', 'smith'];
/** Is (x, y) a spot where someone can stand forever without being in the way? Not in or beside a doorway, and not splitting the floor around it. */
function clear(G, r, x, y) {
  const taken = (a, b) => G.map.e.some(e => FIXED.includes(e.k) && e.x === a && e.y === b), open = (a, b) => !!at(G, a, b) && !taken(a, b);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(G, x + i, y + j) && !inRoom(r, x + i, y + j)) return false;
  const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([a, b]) => open(x + a, y + b)); let runs = 0;
  for (let i = 0; i < 8; i++) if (ring[i] && !ring[(i + 7) % 8]) runs++;
  return runs <= 1;
}
function quiet(G, r) {
  const all = [], front = (x, y) => G.map.e.some(e => e.x === x && e.y === y - 1 && !at(G, x, y - 1)); // never right in front of a door
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(G, x, y) && !front(x, y) && !corners(G, x, y)) all.push({ x, y });
  const best = all.filter(q => clear(G, r, q.x, q.y)); if (best.length) return best;
  const ok = all.filter(q => !seals(G, q.x, q.y)); return ok.length ? ok : all;
}
/** Would somebody standing on (x, y) leave a neighbour with nobody able to reach them, or be unreachable themselves? */
function corners(G, x, y) {
  const fixed = (a, b) => atCrack(G, a, b) || G.map.e.find(e => e.x === a && e.y === b && (FIXED.includes(e.k) || e.k === 'chest')), open = (a, b) => DIRS.some(([i, j]) => at(G, a + i, b + j) && !(a + i === x && b + j === y) && !fixed(a + i, b + j));
  return !open(x, y) || DIRS.some(([i, j]) => fixed(x + i, y + j) && !open(x + i, y + j));
}
/** Would somebody standing on (x, y) cut the floor in two? */
function seals(G, x, y) {
  const M = G.map, no = new Set(M.e.filter(e => FIXED.includes(e.k)).map(e => e.y * W + e.x)); no.add(y * W + x); let open = 0, first = -1; for (let i = 0; i < W * H; i++) if (M.t[i] && !no.has(i)) { open++; first = i; }
  const seen = new Set([first]), q = [first]; while (q.length) { const c = q.pop(); for (const [a, b] of DIRS) { const k = c + a + b * W; if (M.t[k] && !no.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } return seen.size < open;
}
/** Older saves may have someone standing in a doorway: move them aside. */
function tidyRoom(G) {
  for (const k of ['shop', 'lore', 'bed']) { const e = G.map.e.find(e => e.k === k), r = G.map.safe; if (!e) continue; G.map.e.splice(G.map.e.indexOf(e), 1); if (!clear(G, r, e.x, e.y)) { const q = quiet(G, r)[0]; if (q) { e.x = q.x; e.y = q.y; } } G.map.e.push(e); }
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
const HOSTILE = ['mob', 'warden', 'boss', 'scrap'], FOLK = ['shop', 'lore', 'npc', 'game', 'ally', 'event', 'bed', 'casino', 'smith'];
/** How a room should feel right now: 1 is creepy (something hostile is in it), -1 is cozy (only people), 0 is neither. */
export function feel(G, k) { if (G.map.home) return 0; const r = G.map.rooms[k], l = G.map.e.filter(e => inRoom(r, e.x, e.y)); return l.some(e => HOSTILE.includes(e.k)) ? 1 : l.some(e => FOLK.includes(e.k)) ? -1 : 0; }
export const roomAt = (G, x, y) => { const k = Math.floor(y / CELL) * COLS + Math.floor(x / CELL), r = G.map.rooms[k]; return r && inRoom(r, x, y) ? k : -1; };
export const inRoom = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
function see(G) { const { x, y, seen } = G.map; for (let j = Math.max(0, y - 6); j <= Math.min(H - 1, y + 6); j++) for (let i = Math.max(0, x - 6); i <= Math.min(W - 1, x + 6); i++) if (!seen[j * W + i] && visible(G, i, j)) seen[j * W + i] = 1; }
export const wardensLeft = G => G.map.e.filter(e => e.k === 'warden').length;
/* ---------- things that belong in or against a wall ---------- */
/** Doors, machines and mirrors go in the wall at the top of a room, facing you. */
export const inWall = e => (e.k === 'home' && !!HOME.THINGS[e.h].wall) || (e.k === 'game' && (!!GAMES[e.g].room || ['lights', 'chute'].includes(e.g))) || (e.k === 'event' && ['door', 'mirror', 'vending'].includes(e.ev));
/** A free piece of wall above room r: solid all round, away from doorways and the cracked wall, with room to stand in front. */
function wallSpot(G, r) {
  const M = G.map, s = M.secret, l = [], y = r.y - 1; if (y < 0) return null;
  for (let x = r.x; x < r.x + r.w; x++) {
    if (at(G, x, y) || (x > 0 && at(G, x - 1, y)) || at(G, x + 1, y) || !free(G, x, r.y) || corners(G, x, r.y) || M.e.some(e => e.y === y && Math.abs(e.x - x) < 2)) continue;
    if (s && !s.open && ((Math.abs(s.x - x) < 2 && s.y === y) || (x >= s.r.x - 1 && x <= s.r.x + s.r.w && y >= s.r.y - 1 && y <= s.r.y + s.r.h))) continue; l.push({ x, y });
  }
  return l.length ? pick(G, l) : null;
}
/** Runs saved before things were hung up: move them onto the wall of the room they are in. */
function hang(G) { if (!G.map.rooms.length) return; for (const e of G.map.e) if (inWall(e) && at(G, e.x, e.y)) { const r = G.map.rooms[roomAt(G, e.x, e.y)], q = r && wallSpot(G, r); if (q) Object.assign(e, q); } }
/** Runs saved when people could still stand in front of the cracked wall, or box it in: ask them to move over a little. */
function clearCrack(G) {
  const M = G.map, s = M.secret; if (!s || s.open || !M.rooms.length) return; const r = M.rooms[roomAt(G, s.fx, s.fy)]; if (!r) return;
  const there = (x, y) => M.e.find(e => e.x === x && e.y === y), solid = e => e && (FIXED.includes(e.k) || e.k === 'chest');
  for (let n = 0; n < 5; n++) {
    const near = DIRS.map(([a, b]) => [s.fx + a, s.fy + b]).filter(([a, b]) => at(G, a, b)), e = there(s.fx, s.fy) || (near.every(([a, b]) => solid(there(a, b))) && near.map(([a, b]) => there(a, b)).find(e => e)); if (!e) return;
    const q = quiet(G, r).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!q) return; e.x = q.x; e.y = q.y;
  }
}
/** Of some places to stand, the ones with a wall right behind, if there are any. */
const backed = (G, l) => { const b = l.filter(q => !at(G, q.x, q.y - 1)); if (b.length) return b; const c = l.filter(q => DIRS.some(([a, d]) => !at(G, q.x + a, q.y + d))); return c.length ? c : l; };

const inSafe = (G, x, y) => { const s = G.map.safe; return x >= s.x - 1 && y >= s.y - 1 && x <= s.x + s.w && y <= s.y + s.h; };

/** Shortest route over tiles you have seen: around other entities if possible, otherwise through them. */
export const path = (G, tx, ty, all = false) => route(G, tx, ty, all, true) || route(G, tx, ty, all, false);
function route(G, tx, ty, all, avoid) {
  const s = G.map.y * W + G.map.x, g = ty * W + tx, prev = new Map([[s, -1]]), q = [s], block = new Set((avoid ? G.map.e : G.map.e.filter(e => FIXED.includes(e.k))).map(e => e.y * W + e.x));
  const wall = !G.map.t[g] && G.map.e.some(e => e.x === tx && e.y === ty); if ((!G.map.t[g] && !wall) || (!all && !G.map.seen[g])) return null;
  while (q.length) {
    const c = q.shift(); if (c === g) { const p = []; for (let k = c; k !== s; k = prev.get(k)) p.unshift([k % W, Math.floor(k / W)]); return p; }
    for (const [a, b] of DIRS) { const k = c + a + b * W; if ((!G.map.t[k] && !(wall && k === g && (b === -1 || G.map.home))) || prev.has(k) || (!all && !G.map.seen[k]) || (block.has(k) && k !== g)) continue; prev.set(k, c); q.push(k); }
  }
  return null;
}

/** One map step (or wait with 0,0). Returns {msg?, open?, fight?, moved?}. */
export function step(G, dx, dy) {
  if (G.battle || G.dead || G.won || G.pending.length) return {};
  const M = G.map, x = M.x + dx, y = M.y + dy, e = (dx || dy) && M.e.find(e => e.x === x && e.y === y);
  if (e) switch (e.k) {
    case 'shop': case 'lore': case 'stairs': return { open: e.k };
    case 'home': { const d = HOME.THINGS[e.h]; if (d.t !== 'door') return { open: 'home', id: e.id }; const l = chores(G)[0]; if (l === 'pet' || l === 'class') return { msg: l === 'pet' ? (G.hero.cls ? 'Not alone. Never alone. Pick a pet to come with you.' : 'Not like this. You need a pet with you, and something braver to wear.') : 'You cannot go down there as yourself. Look in the costume box.', shut: 1 }; M.e.splice(M.e.indexOf(e), 1); M.t[y * W + x] = 1; see(G); return { msg: 'The door creaks open. It smells like soup down there.', door: 1 }; }
    case 'bed': return { open: 'bed' }; case 'npc': case 'event': case 'game': case 'ally': case 'scrap': case 'casino': case 'smith': return { open: e.k, id: e.id };
    case 'cache': {
      M.e.splice(M.e.indexOf(e), 1); const got = [makeOdd(G, M.secret.item), makeGear(G, Math.max(2, rollRarity(G, .8)))], g = int(G, 12, 20) * G.floor; got.forEach(i => give(G, i)); G.gold += g; checkAch(G); return { got, gold: g };
    }
    case 'lost': M.e.splice(M.e.indexOf(e), 1); M.found = 1; return { msg: `${ALLIES[e.a].quest.got} Somebody will want this back.`, loot: 1 };
    case 'chest': {
      M.e.splice(M.e.indexOf(e), 1); G.s.chests++;
      const g = Math.round(int(G, 6, 14) * G.floor ** .8 * (1 + stats(G).gold / 100)), i = rnd(G) < .55 ? makeGear(G, rollRarity(G, .2)) : trifle(G);
      G.gold += g; const n = give(G, i), o = rnd(G) < .06 && oddFor(G); if (o) give(G, o); checkAch(G); return { msg: `Chest: ${g} gold and ${n}${o ? `, plus something odd: ${o.name}` : ''}.`, loot: 1 };
    }
    case 'boss': if (wardensLeft(G)) return { msg: G.told ? `${e.foes[0].name} ignores you. ${wardensLeft(G)} warden${wardensLeft(G) > 1 ? 's' : ''} left to beat first.` : `${e.foes[0].name} looks right through you. Something is protecting it. Somebody down here must know what.` };
    default: startBattle(G, e, false); return { fight: 1 };
  }
  if (dx || dy) { const s = stageShow(G, x, y); if (s) return s; }
  if ((dx || dy) && !at(G, x, y)) {
    const s = M.secret; if (!s || s.open || s.x !== x || s.y !== y) return {};
    s.open = 1; G.s.rooms++; M.t[y * W + x] = 1; for (let j = 0; j < s.r.h; j++) for (let i = 0; i < s.r.w; i++) M.t[(s.r.y + j) * W + s.r.x + i] = 1;
    M.e.push({ id: G.nextId++, x: s.r.x + (s.r.w >> 1), y: s.r.y + (s.r.h >> 1), k: 'cache' }); see(G); checkAch(G); return { msg: 'The wall gives way. There is a room back here!', secret: 1 };
  }
  M.px = M.x; M.py = M.y; M.x = x; M.y = y; G.s.steps++; see(G);
  if (M.call !== undefined && inRoom(M.rooms[M.call], x, y)) { delete M.call; return { moved: 1, call: 1 }; }
  let news; for (const m of M.e) if (m.k === 'scrap' && m.left && (m.left--, m.left <= 1) && !visible(G, m.x, m.y)) news = settleScrap(G, m);
  for (const m of M.e) {
    if (m.k !== 'mob' || m.show) continue;
    if (m.stun > 0) { m.stun--; continue; }
    const d = Math.abs(m.x - M.x) + Math.abs(m.y - M.y);
    if (m.nap) { if (d <= 3 && sight(G, m.x, m.y, M.x, M.y)) m.nap = 0; continue; }
    if (inSafe(G, M.x, M.y)) continue;
    const chase = d <= 6 && sight(G, m.x, m.y, M.x, M.y);
    if (chase && d === 1) { startBattle(G, m, M.twist !== 'polite'); return { fight: 1, moved: 1 }; }
    if (chase ? rnd(G) < .25 : rnd(G) < .6) continue;
    const dirs = chase ? [[Math.sign(M.x - m.x), 0], [0, Math.sign(M.y - m.y)]].sort(() => Math.abs(M.x - m.x) > Math.abs(M.y - m.y) ? 0 : -1) : [pick(G, DIRS)];
    if (chase && Math.abs(M.x - m.x) < Math.abs(M.y - m.y)) dirs.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    for (const [a, b] of dirs) if ((a || b) && free(G, m.x + a, m.y + b) && !inSafe(G, m.x + a, m.y + b) && (chase || !M.haven?.includes(roomAt(G, m.x + a, m.y + b)))) { m.x += a; m.y += b; break; }
  }
  return news ? { moved: 1, msg: news } : { moved: 1 };
}
/* ---------- the wizard's big scene ----------
   With Zandorf beside you, the first ordinary room you walk to has six monsters from far below in it (show: 1).
   Once he has dealt with them, one very small rat blocks whichever way you try to leave (show: 2). */
const rally = (G, f, list) => { const was = G.floor; G.floor = f; const l = list.map(d => makeEnemy(G, d, 'mob')); G.floor = was; return l; };
function stageShow(G, x, y) {
  const M = G.map, A = G.ally; if (A?.a !== 'wizard' || !M.rooms.length || !at(G, x, y)) return null;
  const from = roomAt(G, M.x, M.y), to = roomAt(G, x, y), gang = M.e.find(e => e.show === 1), go = m => { startBattle(G, m, false); return { fight: 1 }; };
  if (gang) { if (to === gang.room) { M.px = M.x; M.py = M.y; M.x = x; M.y = y; see(G); return { ...go(gang), moved: 1 }; } return null; }
  if (!A.fights && from >= 0 && to < 0) { // stepping out of a room: who is through there?
    const r = M.rooms[from], n = from + (x < r.x ? -1 : x >= r.x + r.w ? 1 : y < r.y ? -COLS : COLS), R = M.rooms[n]; if (!R || !r.n.includes(n)) return null;
    const inn = M.e.filter(e => inRoom(R, e.x, e.y)); if (inSafe(G, R.cx, R.cy) || inn.some(e => ['warden', 'boss', 'stairs'].includes(e.k))) return null;
    M.e = M.e.filter(e => !(e.k === 'mob' && inRoom(R, e.x, e.y))); let q = null; for (let j = R.y; j < R.y + R.h; j++) for (let i = R.x; i < R.x + R.w; i++) if (free(G, i, j) && (!q || Math.hypot(i - R.cx, j - R.cy) < Math.hypot(q.x - R.cx, q.y - R.cy))) q = { x: i, y: j }; if (!q) return null;
    const deep = [...FLOORS[6].mobs, ...FLOORS[7].mobs, ...FLOORS[8].mobs]; M.e.push({ id: G.nextId++, ...q, k: 'mob', show: 1, room: n, foes: rally(G, 9, shuffle(G, deep).slice(0, 6)) }); return null;
  }
  if (A.fights && M.stage === undefined && from >= 0) M.stage = from;
  if (A.fights === 1 && M.stage === from && from >= 0 && to < 0) { // leaving: the rat is always in this doorway
    let e = M.e.find(e => e.show === 2); if (!e) { const [f] = rally(G, 1, [FLOORS[0].mobs[0]]); f.lvl = 1; M.e.push(e = { id: G.nextId++, x, y, k: 'mob', show: 2, foes: [f] }); } else { e.x = x; e.y = y; }
    see(G); return go(e);
  }
  return null;
}
/** After the big fight, the rat takes up its post in a doorway where you can see it. */
function postRat(G) {
  const M = G.map, k = roomAt(G, M.x, M.y), r = M.rooms[k]; if (!r) return; M.stage = k; const l = [], back = [M.px, M.py];
  for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (!inRoom(r, x, y) && free(G, x, y) && DIRS.some(([a, b]) => inRoom(r, x + a, y + b)) && !(G.map.secret?.x === x && G.map.secret?.y === y)) l.push({ x, y, d: Math.hypot(x - back[0], y - back[1]) });
  l.sort((a, b) => b.d - a.d); if (!l.length) return; const [f] = rally(G, 1, [FLOORS[0].mobs[0]]); f.lvl = 1; M.e.push({ id: G.nextId++, x: l[0].x, y: l[0].y, k: 'mob', show: 2, foes: [f] });
}
/* ---------- people in trouble ---------- */
/** Jump in on one side. The people have already done some damage; whoever you help keeps swinging until it is over. */
export function assist(G, e, monster = false) {
  if (G.battle || G.pending.length || e.k !== 'scrap') return false;
  if (monster) {
    const n = WANDERERS[e.w], was = e.foes, f = was[0]; e.foes = [makeEnemy(G, [n.name, 'npc-' + n.look.join('-'), n.pal, 'stun', { hp: .7, atk: .8 }], 'npc')]; e.foes[0].hp = Math.ceil(e.foes[0].max * .75); startBattle(G, e, false); Object.assign(G.battle, { pal: e.w, was, mate: { n: f.name, spr: f.spr, pal: f.pal } }); return true;
  }
  e.foes.forEach(f => { f.hp = Math.min(f.hp, Math.ceil(f.max * .7)); }); startBattle(G, e, false); G.battle.pal = e.w; return true;
}
/** Walk away. It gets settled once you are out of sight. */
export function leaveScrap(G, e) { if (e.k === 'scrap') e.left ||= 9; }
function settleScrap(G, e) {
  const n = WANDERERS[e.w].name, f = e.foes[0]; if (rnd(G) < .5) { e.k = 'npc'; e.sour = 1; delete e.foes; delete e.left; return `Far behind you, a crash, then cheering. ${n} won without you.`; }
  e.k = 'mob'; e.spoils = 1; delete e.left; delete e.w; for (const o of e.foes) { o.hp = o.max; o.atk = Math.round(o.atk * 1.1); } return `Far behind you, running feet. ${n} got away. ${f.name} got ${e.foes.length > 1 ? 'the luggage' : 'the bag'}.`;
}
export function rest(G) {
  if (!G.map.bed) return false; G.map.bed--; G.map.slept = 1; const s = stats(G); G.hero.hp = s.hp; G.hero.mp = s.mp; return true;
}
export function descend(G, hard = false) {
  if (!G.map.e.some(e => e.k === 'stairs')) return false;
  if (!G.map.slept && G.map.bed) G.s.noBed++;
  if (G.floor >= FLOORS.length) { G.won = true; return true; }
  G.floor++; const s = stats(G); G.hero.hp = Math.min(s.hp, G.hero.hp + Math.round(s.hp * .3)); G.hero.mp = s.mp;
  if (hard) G.s.hard++; makeFloor(G, hard); checkAch(G); return true;
}

/* ---------- commerce ---------- */
/** Buy one of the smith's four pieces. Returns the item, or null. */
export function forge(G, n) { const o = G.map.forge?.[n]; if (!o || G.gold < o.p || !G.map.e.some(e => e.k === 'smith')) return null; G.gold -= o.p; G.bag.push(o.i); G.map.forge.splice(n, 1); G.s.bought++; G.s.legends++; checkAch(G); return o.i; }

/* ---------- the casino: play money only, and no limits ---------- */
const table = (G, e, t) => !G.battle && e?.k === 'casino' && e.t === t && G.map.e.includes(e) && CASINOS[G.floor];
const paid = (G, v) => { G.gold += v; if (v <= 0 && G.gold <= 0) G.s.busts++; checkAch(G); return v; };
/** Put money down and get two cards. The hand lives in the save, so closing the app changes nothing. */
export function deal(G, e, v) {
  const C = table(G, e, 'bj'); if (!C || e.hand?.live || !Number.isInteger(v) || v < 1 || G.gold < v) return null; G.gold -= v;
  e.hand = { live: 1, bet: v, me: [], it: [] }; for (const w of ['me', 'it', 'me', 'it']) draw(G, e.hand, w); if (natural(e.hand.me) || natural(e.hand.it)) settleHand(G, e); return e.hand;
}
const draw = (G, H, w) => { let c; do c = int(G, 0, 51); while (H.me.includes(c) || H.it.includes(c)); H[w].push(c); };
export const canDouble = (G, e) => !!e.hand?.live && e.hand.me.length === 2 && G.gold >= e.hand.bet;
/** move: 'hit', 'stand' or 'double'. */
export function play21(G, e, move) {
  const H = e.hand; if (!table(G, e, 'bj') || !H?.live || (move === 'double' && !canDouble(G, e))) return null;
  if (move === 'double') { G.gold -= H.bet; H.bet *= 2; } if (move !== 'stand') draw(G, H, 'me'); if (move !== 'hit' || total(H.me) >= 21) settleHand(G, e); return H;
}
function settleHand(G, e) { // the dealer takes cards to 17 and stands on all of them
  const H = e.hand, me = total(H.me), nat = natural(H.me); H.live = 0; if (me <= 21 && !nat) while (total(H.it) < 17) draw(G, H, 'it');
  const it = total(H.it), dn = natural(H.it); H.r = me > 21 ? 'bust' : nat && !dn ? 'natural' : dn && !nat ? 'lose' : it > 21 || me > it ? 'win' : me === it ? 'push' : 'lose'; if (H.r === 'natural') G.s.naturals++;
  H.pay = paid(G, { natural: Math.ceil(H.bet * 2.5), win: H.bet * 2, push: H.bet }[H.r] || 0);
}
/** bets: { spot: gold }. Returns { n, stake, pay, hits } or null. */
export function spin(G, e, bets) {
  const C = table(G, e, 'rl'), l = Object.entries(bets), stake = l.reduce((t, [, v]) => t + v, 0); if (!C || !l.length || stake > G.gold || l.some(([k, v]) => !Object.hasOwn(SPOTS, k) || !Number.isInteger(v) || v <= 0)) return null;
  G.gold -= stake; const n = int(G, 0, 36), hits = l.filter(([k]) => SPOTS[k][1](n)); if (hits.some(([k]) => k === 'n' + n)) G.s.numbers++; return { n, stake, hits: hits.map(([k]) => k), pay: paid(G, hits.reduce((t, [k, v]) => t + v * SPOTS[k][2], 0)) };
}
/** Out of money? The house will spot you one snack. Once. */
export function comp(G) { const M = G.map; if (M.comped || !CASINOS[G.floor] || G.gold >= CASINOS[G.floor].chips[0]) return null; M.comped = 1; const i = makeUse(G, 'burrito'); give(G, i); return i; }
export function buy(G, n) { const o = G.map.shop[n]; if (!o || G.gold < o.p) return false; G.gold -= o.p; G.bag.push(o.i); G.map.shop.splice(n, 1); G.s.bought++; checkAch(G); return true; }
export function sell(G, id) { const n = G.bag.findIndex(i => i.id === id); if (n < 0) return 0; const g = sellPrice(G, G.bag[n]); G.gold += g; G.bag.splice(n, 1); G.s.sold++; checkAch(G); return g; }
/** Hear one of the storyteller's three topics. Returns a gift the first time all three are heard. */
export function listen(G, n) {
  const H = G.map.heard; if (H.includes(n) || !FLOORS[G.floor - 1].guide.talk[n]) return null; H.push(n); if (H.length < 3) return null;
  G.s.lore++; const gift = trifle(G); give(G, gift); checkAch(G); return gift;
}

/* ---------- strange rooms, phone calls and people ---------- */
export const cost = (G, o) => (o.need || 0) * G.floor;
/** Take one option of a strange room (ent) or phone call. Returns {say, got, notes, fight} or null if you cannot afford it. */
export function decide(G, o, ent) {
  const c = cost(G, o), S = stats(G), h = G.hero, M = G.map; if (G.gold < c || G.battle) return null; G.gold -= c;
  let r = o.out[+weighted(G, Object.fromEntries(o.out.map((r, i) => [i, r.p || 1])))], got = [], notes = [];
  if (r.gold) { const v = Math.max(-G.gold, Math.round(r.gold * G.floor ** .9)); G.gold += v; if (v) notes.push(`${v > 0 ? '+' : ''}${v} gold`); }
  if (r.hp) { const b = h.hp; h.hp = clamp(h.hp + Math.round(S.hp * r.hp), 1, S.hp); if (h.hp !== b) notes.push(`${h.hp > b ? '+' : ''}${h.hp - b} health`); }
  if (r.mp) { const b = h.mp; h.mp = Math.min(S.mp, h.mp + Math.round(S.mp * r.mp)); if (h.mp > b) notes.push(`+${h.mp - b} juice`); }
  if (r.xp) { const v = Math.round(xpNeed(h.lvl) * r.xp); gainXP(G, v); notes.push(`+${v} XP`); }
  if (r.pet) { const n = petGain(G, r.pet); notes.push(n ? `${PETS[G.pet.kind].name} is now level ${G.pet.lvl}!` : `${PETS[G.pet.kind].name} learned something (+${r.pet})`); }
  for (const k of r.items || (r.item ? [r.item] : [])) got.push(k === 'odd' || (k === 'good' && rnd(G) < .7) ? oddFor(G) : k === 'gear' || k === 'good' ? makeGear(G, Math.min(2, rollRarity(G))) : k === 'use' ? randomUse(G) : ODD[k] ? makeOdd(G, k) : makeUse(G, k));
  got.forEach(i => give(G, i)); if (r.box) { r = { ...r, box: r.box === 'gold' ? 'silver' : 'bronze' }; giveBox(G, r.box, ent ? `Earned at ${EVENTS.find(e => e.id === ent.ev).name}` : 'A present from Mom'); notes.push(BOXES[r.box].name); }
  if (r.skill) { const k = learnRandom(G); notes.push(k ? `You learned ${SKILLS[k].name}!` : 'You already know every skill. Show-off.'); }
  if (r.forge) { const g = h.gear[r.forge], k = r.forge === 'weapon' ? 'atk' : 'def', v = 1 + Math.round(G.floor * (k === 'atk' ? 1.1 : .7)); if (g) { g.mods[k] = (g.mods[k] || 0) + v; notes.push(`${g.name}: +${v} ${k === 'atk' ? 'attack' : 'defense'}`); } else { G.gold += 10 * G.floor; notes.push(`+${10 * G.floor} gold`); } }
  if (r.nap) for (const m of M.e) if (m.k === 'mob') m.stun = 25; if (r.hint) notes.push(revealSecret(G)); if (r.sorry) G.s.brawls = Math.max(0, G.s.brawls - 1);
  let fight = false; if (ent) { if (r.fight) { ent.k = 'mob'; ent.foes = ODDFOES[r.fight].map(d => makeEnemy(G, d, 'mob')); G.pending.length || (startBattle(G, ent, false), fight = true); } else M.e.splice(M.e.indexOf(ent), 1); }
  capVitals(G); checkAch(G); return { say: r.say, got, notes, fight };
}
/** Begin a mini game. If the app closes partway through, you get one more go at it. */
export function startGame(G, e) { if (G.battle || (e.tries || 0) >= 2) return false; e.tries = (e.tries || 0) + 1; return true; }
/** A mini game is over. grade: 0 to 3. haul: what was fished up. Returns { got, notes }. */
export function endGame(G, e, grade, haul = []) {
  const g = GAMES[e.g], M = G.map, f = G.floor, got = [], notes = []; if (!M.e.includes(e)) return null; grade = clamp(Math.round(grade) || 0, 0, 3); if (grade) M.won = 1; M.e.splice(M.e.indexOf(e), 1);
  const cash = n => { const v = Math.round(n * f ** .9); G.gold += v; notes.push(`+${v} gold`); }, junk = () => got.push(makeOdd(G, e.g === 'cups' && rnd(G) < .5 ? 'ball' : pick(G, JUNK)));
  for (const k of haul.slice(0, 3)) if (CATCH[k]) { if (k === 'coins') cash(16); else got.push(k === 'odd' ? oddFor(G) : k === 'use' ? randomUse(G) : k === 'gear' ? makeGear(G, Math.max(1, rollRarity(G, .3))) : ODD[k] ? makeOdd(G, k) : makeUse(G, k)); }
  const fishing = e.g === 'fish'; if (fishing && haul.length && !haul.slice(0, 3).includes('trout') && M.e.some(o => o.a === 'duchess')) got.push(makeUse(G, 'trout')); // the catch is most of the prize
  if (!grade) { if (!haul.length) junk(); }
  else {
    G.s.games++; if (!fishing) cash([0, 8, 15, 24][grade]); const v = Math.round(xpNeed(G.hero.lvl) * [0, .06, .12, .2][grade]); gainXP(G, v); notes.push(`+${v} XP`); const up = petGain(G, grade); if (up) notes.push(`${PETS[G.pet.kind].name} is now level ${G.pet.lvl}!`);
    if (!fishing) { if (grade === 1) rnd(G) < .5 ? junk() : got.push(randomUse(G)); else got.push(rnd(G) < .1 ? makeOdd(G, pick(G, JUNK)) : trifle(G)); }
    if (grade === 3) { G.s.perfect++; G.sigs ||= []; if (g.sig && !G.sigs.includes(e.g)) { G.sigs.push(e.g); const i = makeGear(G, Math.max(2, rollRarity(G, .3)), g.sig[0]); i.name = g.sig[1]; i.lore = g.sig[2]; delete i.cursed; for (const k in i.mods) if (i.mods[k] < 0) delete i.mods[k]; got.push(i); } else { giveBox(G, 'silver', `Got a perfect score at ${g.name}`); notes.push(BOXES.silver.name); } if (rnd(G) < .3 && whereSecret(G)) notes.push(revealSecret(G)); }
  }
  if (got.some(i => i.key === 'trout')) notes.push('Do not eat it just yet. Pets love fish, and somebody down here with whiskers would do anything for one');
  G.s.junk += got.filter(i => ODD[i.key]?.junk).length; got.forEach(i => give(G, i)); capVitals(G); checkAch(G); return { got, notes };
}
/** Where you are with somebody's favour: 'ask', 'done', or 'pay' when there is no game left to win. */
export function favour(G, e) { const q = ALLIES[e.a].quest, M = G.map; return q.t === 'fish' ? (G.bag.some(i => i.key === 'trout') ? 'done' : M.e.some(o => o.g === 'fish') ? 'ask' : 'pay') : q.t === 'item' ? (M.found ? 'done' : 'ask') : q.t === 'game' ? (M.won ? 'done' : M.e.some(o => o.k === 'game') ? 'ask' : 'pay') : 'ask'; }
export const bribe = G => 12 * G.floor;
/** They join you. Whoever was with you goes home. */
export function recruit(G, e, pay = false) {
  if (G.battle || !G.map.e.includes(e)) return null; const how = favour(G, e); if (ALLIES[e.a].quest.t !== 'talk' && how !== 'done' && !(pay && how === 'pay' && G.gold >= bribe(G))) return null;
  if (how === 'done' && ALLIES[e.a].quest.t === 'fish') G.bag.splice(G.bag.findIndex(i => i.key === 'trout'), 1); if (G.ally?.a === 'wizard') G.map.e = G.map.e.filter(e => !e.show);
  if (pay) G.gold -= bribe(G); const max = Math.round(stats(G).hp * .6), left = G.ally?.a; G.ally = { a: e.a, hp: max, max, lvl: ALLIES[e.a].lvl || G.hero.lvl + 1, fights: 0, turn: 0 }; G.s.allies++; G.map.e.splice(G.map.e.indexOf(e), 1); checkAch(G); return { left };
}
export function revealSecret(G) { const w = whereSecret(G); if (!w) return 'There is nothing left to find on this floor'; G.map.hint = 1; return `There is a cracked wall ${w} of here`; }
/** How to get off this floor. Nobody is told until they ask. */
export function askWay(G) {
  G.told = 1; G.map.way = 1; const F = FLOORS[G.floor - 1], n = wardensLeft(G), B = F.boss[0], up = G.map.e.some(e => e.k === 'stairs'); if (up) return 'You already cleared the way. The stairs are right where the big one was standing.';
  return n ? `The only stairs down are under ${B}, and nothing touches ${B} while its wardens are standing. ${n > 1 ? 'There are two of them' : 'There is one left'}: ${F.warden[0]}. Big. Hard to miss. Beat ${n > 1 ? 'both' : 'it'}, then go have a word with ${B}.` : `Both wardens are gone? Then nothing is protecting ${B} any more. It is standing on the stairs. Good luck, honey.`;
}
/** Ask a wanderer something: 'secret' or 'boss'. */
export function askNpc(G, e, what) {
  const n = WANDERERS[e.w], B = FLOORS[G.floor - 1].boss[0];
  if (what === 'boss') { e.told = 1; return SECRETS[B].find(s => s.id === e.tip)?.hint || 'No idea. I just live here.'; }
  const w = whereSecret(G); if (!w) return 'You already found the hidden room. Now you are just showing off.'; G.map.hint = 1; e.hid = 1; return n.secret.replace('{d}', w).replace(/([.!?] )to the/, '$1To the');
}
export const nextCall = G => { if (G.s.brawls && !G.s.scolded) { G.s.scolded = 1; return -1; } const o = [...CALLS.keys()].filter(i => !G.rang?.includes(i)); if (!o.length) { G.rang = []; return 0; } const i = pick(G, o); (G.rang ||= []).push(i); return i; };
export const callOf = (G, i) => i < 0 ? { ...MEANCALL, text: MEANCALL.text.replace('{who}', G.lastHit || 'somebody') } : CALLS[i];
/** Pick a fight with somebody who was just standing there. */
export function pickFight(G, e) {
  const n = who(G, e); if (G.battle || G.pending.length || !n) return false; const wiz = e.a === 'wizard';
  if (!e.foes?.length) { e.foes = [makeEnemy(G, [n.name, 'npc-' + n.look.join('-'), n.pal, { shop: 'steal', lore: 'weak', game: 'steal', casino: 'steal', smith: 'burn' }[e.k] || 'stun', e.k === 'smith' ? { hp: 1.5, atk: 1.25, def: 1.3 } : ['npc', 'game', 'event'].includes(e.k) ? { hp: .75, atk: .85 } : {}], 'npc')]; if (wiz) e.foes[0].lvl = ALLIES.wizard.lvl; }
  startBattle(G, e, false); if (wiz) G.battle.enter = 2; return true;
}
/** The person behind an entity, if there is one: { name, look, pal }. A fuse box is not a person. */
export function who(G, e) {
  const F = FLOORS[G.floor - 1], art = (n, p) => p?.look && { name: n, look: p.look, pal: p.pal }; if (!e) return null;
  return { shop: () => F.keeper, lore: () => F.guide, npc: () => WANDERERS[e.w], scrap: () => WANDERERS[e.w], ally: () => ALLIES[e.a], casino: () => CASINOS[G.floor]?.[e.t], smith: () => SMITHS[G.floor], game: () => GAMES[e.g].by || art(GAMES[e.g].host || GAMES[e.g].name, GAMES[e.g].pic), event: () => { const v = EVENTS.find(v => v.id === e.ev); return art(v?.host || v?.name, v?.pic); } }[e.k]?.() || null;
}
/** For the ending screen and the daily run. */
export const score = G => G.floor * 1000 + G.s.kills * 10 + G.s.friends * 25 + G.s.helped * 40 + G.s.mercy * 30 + G.s.bosses * 300 + G.s.tricks * 500 + G.s.rooms * 200 + G.s.games * 40 + G.s.perfect * 60 + G.hero.lvl * 50 + (G.won ? 5000 : 0);
export const socks = G => Math.max(1, G.floor - 1 + G.s.bosses + 2 * G.s.tricks + G.s.rooms + (G.won ? 15 : 0));
export function pin(G, k) { const s = G.hero.skills, i = s.indexOf(k); if (i > 0) { s.splice(i, 1); s.unshift(k); } }

/* ---------- choices ---------- */
export function choose(G, k) {
  const p = G.pending[0]; if (!p || !p.o.includes(k)) return false; G.pending.shift(); const before = stats(G);
  if (p.t === 'pet') G.pet.kind = k; else if (p.t === 'class') { G.hero.cls = k; G.hero.skills.unshift(CLASSES[k].skill); if (!G.s.steps) { const w = G.hero.gear.weapon; w.name = CLASSES[k].weapon; [w.ty, w.el] = CLASSES[k].arm; } }
  grown(G, before); return true;
}
const grown = (G, before) => { const a = stats(G); G.hero.hp += Math.max(0, a.hp - before.hp); G.hero.mp += Math.max(0, a.mp - before.mp); capVitals(G); checkAch(G); };

/* ---------- the skill tree ---------- */
export const treeOf = G => TREES[G.hero.cls] || null;
/** How many times this star has been lit. Most can be made better later on. */
export const rank = (G, n) => G.hero.tree.filter(k => k === n).length;
/** Can this star be lit now? It has to touch one that already is, or the first one (-1). */
export function reachable(G, n) { const t = treeOf(G), h = G.hero; if (rank(G, n)) return !PERKS[t.stars[n].k].rule && h.lvl >= (RANKS[rank(G, n)] || 1e9); return !!t?.stars[n] && t.links.some(([a, b]) => (a === n && (b === -1 || h.tree.includes(b))) || (b === n && (a === -1 || h.tree.includes(a)))); }
/** Spend one point on a star. */
export function light(G, n) {
  const h = G.hero; if (G.battle || G.dead || !(h.pts > 0) || !reachable(G, n)) return false; const before = stats(G), k = treeOf(G).stars[n].k;
  h.pts--; h.tree.push(n); h.perks[k] = PERKS[k].rule ? 1 : (h.perks[k] || 0) + 1; grown(G, before); return true;
}
/* ---------- traits and promotions ---------- */
export function train(G, k) { const h = G.hero; if (G.battle || G.dead || !(h.tp > 0) || !TRAITS[k]) return false; const before = stats(G); h.tp--; h.tr[k] = (h.tr[k] || 0) + 1; grown(G, before); return true; }
/** The three promotions you can pick from now, or none if you are not due for one. The same three until you pick. */
export function offers(G) { const n = G.hero.jobs.length; if (!JOBS[n] || G.hero.lvl < 5 * (n + 1)) return []; const k = Object.keys(JOBS[n]), a = (G.seed + n * 7) % k.length; return [0, 1, 2].map(i => k[(a + i) % k.length]); }
export function promote(G, k) { if (G.battle || G.dead || !offers(G).includes(k)) return false; const before = stats(G); G.hero.jobs.push(k); grown(G, before); return true; }
export const title = G => TITLES[G.hero.cls]?.[G.hero.jobs.length - 1] || CLASSES[G.hero.cls]?.name || 'You';
/** Everything waiting to be chosen. */
export const owed = G => G.hero.pts + G.hero.tp + (offers(G).length ? 1 : 0);
function gainXP(G, n) {
  const h = G.hero; h.xp += n; let up = 0;
  while (h.xp >= xpNeed(h.lvl)) {
    h.xp -= xpNeed(h.lvl); h.lvl++; up++; const s = stats(G); h.hp = Math.min(s.hp, h.hp + Math.round(s.hp * .3)); h.mp = Math.min(s.mp, h.mp + Math.round(s.mp * .4));
    h.pts++; h.tp++;
    if (h.lvl === 3 || h.lvl === 7 || h.lvl === 12) learnRandom(G);
  }
  return up;
}

/* ---------- battle ---------- */
function startBattle(G, e, ambush) {
  G.battle = { eid: e.id, tier: e.foes[0].tier, sec: {}, quiet: 0, foes: e.foes, turn: 1, guard: false, st: {}, sh: 0, ambush, startHp: G.hero.hp };
  e.foes.forEach(f => { f.st = {}; f.sh = 0; f.next = null; plan(G, f); });
  const B = G.battle, h = G.hero; if (has(G, 'guts', STEPS[0])) B.sh = Math.round(stats(G).hp * .12); if (has(G, 'feet', STEPS[0])) B.ambush = false; if (has(G, 'heart', STEPS[0])) G.pet.charge = Math.max(G.pet.charge, h.tr.heart >= STEPS[1] ? PET.charge : 3);
  if (e.show) G.battle.show = e.show; if (G.ally?.a === 'wizard' && (G.ally.fights || (G.battle.tier === 'mob' && e.k !== 'scrap'))) G.battle.enter = 1;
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
const NAMED = { poison: 'poison', burn: 'burning', stun: 'stunned', weak: 'weakened', chill: 'chilled', bleed: 'bleeding', zap: 'shocked' };
const RES = (atk, def) => atk * atk / (atk + def);
/** Rough damage preview for an enemy's intent, shown in the UI. */
export function forecast(G, f) {
  const m = { attack: 1, slam: 2.3, poison: .6, burn: .7, stun: .6, weak: .6, steal: .7, drain: .9, multi: 1.35, lost: 0 }[f.intent] || 0;
  return Math.round(RES(f.atk * (f.st.weak ? .7 : 1) * (f.st.chill ? .8 : 1) * (f.rage ? 1.2 : 1), stats(G).def) * m);
}
export const canFlee = G => ['mob', 'npc'].includes(G.battle.tier);
export const fleeChance = G => { const b = G.battle; if (!canFlee(G)) return 0; const s = Math.max(...b.foes.filter(f => f.hp > 0).map(f => f.spd)); if (has(G, 'feet', STEPS[0])) return 1; return clamp(.55 + (stats(G).spd - s) * .02, .25, .95); };

/** a: {t:'attack'|'skill'|'item'|'guard'|'flee'|'pet', id?, target?}. 'pet' is free: enemies do not get a turn. Returns a list of events for the UI, or {err}. */
/** The kind of talk each monster falls for, and the kind it hates. Always the same for the same monster. */
export function mood(name) { const t = Object.keys(TALK), h = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); return { good: t[h % 3], bad: t[(h % 3 + 1 + (h >>> 3) % 2) % 3] }; }
/** Everything you could say to this enemy: [{id, q}] */
export const talkOptions = (G, f) => [...(SECRETS[f.name] || []).filter(s => s.say).map(s => ({ id: 'sec:' + s.id, q: s.say, boss: 1 })), ...(f.tier === 'npc' ? [{ id: 'sorry', q: 'Apologize and mean it' }] : []), ...Object.entries(TALK).map(([id, t]) => ({ id, q: t.q }))];

export function act(G, a) {
  const B = G.battle; if (!B || G.dead) return { err: 'No fight.' };
  if (B.bye) return goodbye(G, a);
  if (B.enter && a.t !== 'enter') { const r = act(G, { t: 'enter' }), q = G.battle ? act(G, a) : { err: 1 }; return { ev: q.err ? r.ev : [...r.ev, ...q.ev] }; }
  if (a.t === 'enter' && !B.enter) return { err: 'Nobody is waiting to go first.' };
  const h = G.hero, S = stats(G), ev = [], alive = () => B.foes.filter(f => f.hp > 0);
  const say = (m, x = {}) => ev.push({ m, hp: h.hp, mp: h.mp, sh: B.sh, foes: B.foes.map(f => f.hp), ally: G.ally?.hp, ...x });
  let tgt = B.foes[a.target]?.hp > 0 ? B.foes[a.target] : alive()[0], killed = 0, over = null;
  const idx = f => B.foes.indexOf(f);
  const heal = v => { v = Math.min(Math.round(v), S.hp - h.hp); h.hp += v; return v; };
  const afflict = (f, k, t) => { if (k === 'stun' && f.tier !== 'mob' && (f.tier === 'boss' || f.st.stunned)) k = 'weak', t = 2; if (k === 'stun') f.st.stunned = 1; f.st[k] = Math.max(f.st[k] || 0, t); return k; };
  const harm = (f, d, x = {}) => {
    if (f.st.zap > 0 && !x.tick) d *= 1.2 + S.shock / 500;
    d = Math.max(1, Math.round(d)); if (f.sh) { const b = Math.min(f.sh, d); f.sh -= b; d -= b; }
    f.hp = Math.max(0, f.hp - d); if (!x.tick) B.hurt = 1;
    if (f.tier === 'boss' && !f.rage && f.hp > 0 && f.hp < f.max / 2) { f.rage = 1; x.rage = 1; }
    return { d, x: { at: idx(f), n: d, ...x } };
  };
  /** Leave an element's mark on somebody. */
  const mark = (f, el) => {
    if (f.hp <= 0) return; const E = ELEMENTS[el], icy = el === 'frost' && f.st.chill > 0 && !(f.st.stun > 0);
    if (icy && f.tier === 'mob' && rnd(G) < .3 + S.frost / 400) { delete f.st.chill; f.st.stun = 1; f.next = null; return say(`${f.name} freezes solid.`, { at: idx(f), mark: el }); }
    if (el === 'bleed') f.cuts = f.st.bleed > 0 ? Math.min(5, (f.cuts || 1) + 1) : 1; const had = f.st[E.st] > 0; f.st[E.st] = Math.max(f.st[E.st] || 0, E.turns);
    if (!had) say(`${f.name} ${{ fire: 'catches fire', frost: 'is chilled', shock: 'is shocked', poison: 'is poisoned', bleed: 'is bleeding' }[el]}.`, { at: idx(f), mark: el });
  };
  const died = (f, by) => {
    killed++; G.s.kills++; if (by === 'pet') G.s.gooseKills++;
    if (!alive().length && h.hp > 0 && !/swallows/.test(ev.at(-1)?.m) && lastWords(G, f)) return say(f.tier === 'npc' ? `${f.name} drops everything.` : `${f.name} wobbles…`, { die: idx(f), linger: 1 });
    say(f.tier === 'npc' ? `${f.name} gives up and storms off.` : `${f.name} is defeated.`, { die: idx(f) }); if (has(G, 'plate') && h.hp > 0) heal(S.hp * .03);
    if (h.perks.wildfire && f.st.burn > 0) for (const o of alive()) mark(o, 'fire');
  };
  const fillIn = (t, f, i) => t.replaceAll('{n}', f.name).replaceAll('{i}', i?.name.toLowerCase() || ''), use = i => G.bag.splice(G.bag.indexOf(i), 1);
  const leave = (f, how) => { // it goes home instead of being beaten
    f.hp = 0; killed++; if (how === 'friend') { G.s.friends++; if (h.perks.friendly) say(`Making friends feels good. +${heal(S.hp * .2)} health.`, { heal: 1 }); if (h.perks.friendly || rnd(G) < .35) (B.gifts ||= []).push(rnd(G) < .4 ? oddFor(G) : randomUse(G)); }
    say(how === 'friend' ? `${f.name} leaves as a friend.` : `${f.name} is gone.`, { die: idx(f), soft: how });
  };
  /** One step of a secret way to beat a boss. */
  const trick = (f, s, i) => {
    if (s.below && f.hp > f.max * s.below) return say(i ? `${f.name} swats the ${i.name.toLowerCase()} away and it rolls back to you. It is still too fresh. Wear it down first.` : `${f.name} is not listening yet. Wear it down a little first.`, { at: idx(f), shrug: 1 });
    if (s.luck && rnd(G) > s.luck) { const d = Math.min(h.hp - 1, Math.round(S.hp * .1)); h.hp -= d; return say(s.lose, { me: 1, n: d, tick: 'thorns' }); }
    if (i) use(i); B.sec[s.id] = (B.sec[s.id] || 0) + 1; if (B.sec[s.id] < (s.n || 1)) return say(s.step, { at: idx(f), hush: 1 });
    B.trick = { id: s.id, name: s.name, win: s.win, foe: f.name }; for (const o of B.foes) o.hp = 0; say(`${f.name} did not see that coming!`, { at: idx(f), trick: 1 });
  };
  /** Try an item on somebody and see what happens. */
  const react = (f, i) => {
    const key = i.kind === 'gear' ? 'gear' : i.key, s = (SECRETS[f.name] || []).find(s => s.item === key), R = REACT[key]?.[f.name] || REACT[key]?.[f.spr], big = f.tier !== 'mob', at = idx(f);
    say(`You ${i.kind === 'gear' ? 'throw' : 'try'} the ${i.name.toLowerCase()} on ${f.name}.`, { cast: 1, give: 1 });
    if (s) return trick(f, s, i);
    if (f.tier === 'npc' && i.kind !== 'gear') { use(i); over = 'peace'; return say(`${f.name} takes the ${i.name.toLowerCase()}. “Fine. We’re even.”`, { at, react: 'friend' }); }
    if (!R) {
      if (i.kind !== 'gear') return say(fillIn(pick(G, SHRUG), f, i), { at, shrug: 1 });
      use(i); const r = harm(f, RES(S.atk + power(i), f.def) * 1.3); say(`It hits ${f.name} for ${r.d}. That was a perfectly good ${i.name.split(' ').pop().toLowerCase()}.`, r.x); if (f.hp <= 0) died(f); return;
    }
    const [kind, text] = R, ends = ['break', 'friend', 'scare'].includes(kind);
    if (f.tier === 'warden' && ends && f.hp > f.max * .6) return say(`${f.name} notices the ${i.name.toLowerCase()} and hesitates. Something would happen, if it were a little more tired.`, { at, shrug: 1 });
    use(i); G.s.reacts++; const learn = [f.name, key, kind];
    if (f.tier === 'boss' && ends) { const r = harm(f, f.max * .1); say(`${f.name} really does not like the ${i.name.toLowerCase()}: ${r.d} damage.`, { ...r.x, react: 'break' }); if (f.hp <= 0) died(f); return; }
    say(fillIn(text, f, i), { at, react: kind, learn });
    if (kind === 'break') { f.hp = 0; died(f); } else if (ends) leave(f, kind);
    else if (kind === 'sleep') { f.st.stun = f.tier === 'boss' ? 1 : big ? 2 : 3; f.next = null; }
    else if (kind === 'grow') { f.max = Math.round(f.max * 1.15); f.hp = Math.min(f.max, f.hp + Math.round(f.max * .3)); f.atk = Math.round(f.atk * 1.12); (B.gifts ||= []).push(rnd(G) < .5 ? oddFor(G) : makeGear(G, Math.max(2, rollRarity(G, .4)))); say(`${f.name} grows. So does whatever it is carrying.`, { at, regrow: 1 }); }
    else { const o = alive().find(o => o !== f), v = o || f, r = harm(v, o ? RES(f.atk * 1.8, o.def) : f.max * (f.tier === 'boss' ? .07 : .3)); f.intent = 'lost'; f.next = null; say(`${f.name} hits ${o ? o.name : 'itself'} for ${r.d}.`, r.x); if (v.hp <= 0) died(v); }
  };
  const talk = (f, id) => {
    (f.asked ||= []).includes(id) || f.asked.push(id);
    if (id === 'sorry') { if (f.tier === 'npc' && rnd(G) < .55) { over = 'peace'; return say(`“…Apology accepted,” says ${f.name}. “Weird kid.”`, { at: idx(f), react: 'friend' }); } return say(`“Sorry doesn’t fix my hat,” says ${f.name}.`, { at: idx(f), shrug: 1 }); }
    if (id.startsWith('sec:')) return trick(f, SECRETS[f.name].find(s => 'sec:' + s.id === id));
    const T = TALK[id], m = mood(f.name), how = G.map.twist === 'polite' ? 'good' : m.good === id ? 'good' : m.bad === id ? 'bad' : 'meh', learn = G.map.twist === 'polite' ? undefined : [f.name, 'talk:' + id, how]; f.said = (f.said || 0) + 1; const x = { at: idx(f), said: how, learn };
    if (f.said > 3) return say(`${f.name} has stopped listening to you.`, { at: idx(f), shrug: 1 }); say(fillIn(pick(G, T[how]), f), x);
    if (how === 'good') { f.fond = (f.fond || 0) + 1; if (f.tier === 'mob' && (f.fond >= 2 || f.hp < f.max * .5)) leave(f, 'friend'); else { f.intent = 'lost'; f.next = null; } }
    if (how === 'bad' && !f.mad) { f.mad = 1; f.atk = Math.round(f.atk * 1.15); f.def = Math.round(f.def * .75); say(`${f.name} is angry: it hits harder, but forgets to defend itself.`, { at: idx(f) }); }
  };
  const might = (G.map.twist === 'party' ? 1.2 : 1) * (h.perks.crunch && h.hp < S.hp * .35 ? 1.6 : 1) * (h.perks.rich ? 1 + Math.min(.5, G.gold / (400 + 150 * G.floor)) : 1);
  const W = h.gear.weapon, arm = { ty: W?.ty || 'melee', el: W?.el };
  /** One blow. how: { ty, el } of whatever is doing the hitting. Every bonus you have for either one counts. */
  const hit = (f, mult, how = arm, by = 'hero') => {
    if (f.hp <= 0) return 0; mult *= 1 + (S[how.ty] + (how.el ? S[how.el] : 0)) / 100; if (h.perks.shatter && (f.st.chill > 0 || f.st.stun > 0)) mult *= 1.4; if (f.tier !== 'mob' && f.tier !== 'npc' && has(G, 'muscle', STEPS[1])) mult *= 1.2; if (has(G, 'closer') && f.hp < f.max * .4) mult *= 1.3; if (has(G, 'crowd')) mult *= 1 + .12 * (alive().length - 1);
    if (rnd(G) < clamp((f.spd - S.spd) * .012 + .04, .02, .25) + (G.map.twist === 'wet' ? .1 : 0) && how.ty !== 'ranged') { say(`${f.name} dodges.`, { at: idx(f), miss: 1 }); return 0; }
    const sure = !B.opened && has(G, 'muscle', STEPS[0]), crit = rnd(G) * 100 < S.crit + (how.ty === 'ranged' ? 5 : 0) || sure, d0 = RES(S.atk * (B.st.weak ? .7 : 1), f.def * (f.intent === 'guard' && f.up ? 1.8 : 1)) * mult * (.88 + rnd(G) * .24) * (crit ? has(G, 'finish') ? 2.125 : 1.7 : 1) * might; B.opened = 1;
    const r = harm(f, d0, { crit, ...(how.el && { el: how.el }), ...(how.ty !== 'melee' && { ty: how.ty }) }); if (crit) G.s.crits++; G.s.maxHit = Math.max(G.s.maxHit, r.d);
    say(`${crit ? 'Critical! ' : ''}You hit ${f.name} for ${r.d}.`, r.x);
    if (r.x.rage) say(`${f.name} is furious now.`, { at: idx(f) });
    if (S.steal && r.d) heal(r.d * S.steal / 100);
    for (const el in ELEMENTS) if (f.hp > 0 && rnd(G) * 100 < S[ELEMENTS[el].on] + (how.el === el ? how.sure ? 0 : how.odds ?? 25 : 0)) mark(f, el);
    if (f.hp <= 0) died(f);
    const more = h.perks.chain ? alive().filter(o => o !== f) : []; if (more.length) { const o = pick(G, more), j = harm(o, r.d * .4, { el: 'shock', jump: idx(f) }); say(`It jumps to ${o.name} for ${j.d}.`, j.x); if (o.hp <= 0) died(o); }
    return r.d;
  };

  /** The wizard's big moments, before anybody else moves. */
  const hatOf = () => { const i = makeGear(G, 3, 'hat'); [i.name, i.lore] = HAT; for (const k in i.mods) if (i.mods[k] < 0) delete i.mods[k]; delete i.cursed; return give(G, i); };
  const wizard = () => {
    const W = ALLIES.wizard.name, A = G.ally, mad = B.enter === 2; B.enter = 0;
    if (mad) { const f = B.foes[0]; say(`“You DARE?” booms ${W}. The lights go out. The walls bend. He takes one step toward you.`, { cry: 1 }); f.hp = 0; G.s.wizard = 2; say(`The robe goes under the foot. The foot goes over the head. It takes a very long time.`, { at: idx(f), n: 9999, big: 1 }); say(`“…Tell them… it was a dragon.” You keep: ${hatOf()}.`, { die: idx(f) }); killed++; return; }
    if (!A) return;
    if (!A.fights && B.show !== 1) { A.sat = (A.sat || 0) + 1; return say(A.sat > 1 ? `${W} watches, and eats a small sandwich.` : `“ONE monster?” says ${W}. “This is beneath me. Call me when there are six.” He sits down.`, { cry: 1 }); }
    if (!A.fights) {
      A.fights = 1; G.s.wizard = 1; say(`Six of them. Every one could flatten you. ${W} has not stopped smiling.`, { cry: 1 }); say(`“Stand back, child,” he says, and cracks every knuckle he has. It takes a while.`, { cry: 1 }); const n = B.foes.length; for (const f of B.foes) { f.hp = 0; G.s.kills++; killed++; }
      say('He says one word. The room turns white.', { wipe: 1, n: 9999 }); return say(`All ${n} of them stop being things that ever happened. “Was that all?” says ${W}.`, { cry: 1 });
    }
    say(B.show === 2 ? `It is a rat. It is level 1. “Allow ME,” says ${W}, and strides forward. The floor is wet. The robe is long.` : `“Allow ME,” says ${W}. He strides forward. The floor is wet. The robe is long.`, { cry: 1 }); say(`${W} slips, goes up, goes all the way around, and comes down.`, { slip: 1 });
    G.ally = null; G.s.wizard = 2; say(`“…Tell them… it was a dragon,” he whispers. He is gone. You keep: ${hatOf()}.`);
  };
  /** Everyone else hits what you hit, and does something special every third turn. They cannot be healed. */
  const help = () => {
    const A = G.ally, d = ALLIES[A.a], f = tgt.hp > 0 ? tgt : alive()[0], sp = ++A.turn % 3 === 0 && d.move; if (sp) say(`${d.name}: ${sp[1]}!`, { cry: 1 });
    if (sp?.[0] === 'shield') { B.sh = Math.max(B.sh, Math.round(S.hp * .15)); return say(`Shield up: ${B.sh}.`, { guard: 1 }); }
    for (const t of sp?.[0] === 'all' ? alive() : [f]) { const r = harm(t, RES(S.atk, t.def) * (sp?.[0] === 'big' ? 1 : .4) * (.88 + rnd(G) * .24)); say(`${d.name} ${d.verb} ${t.name} for ${r.d}.`, { ...r.x, helper: 1 }); if (sp?.[0] === 'stun' && t.hp > 0) say(`${t.name}: ${NAMED[afflict(t, 'stun', 1)]}.`, { at: idx(t) }); if (t.hp <= 0) died(t); }
  };

  /* validate before spending the turn */
  const sk = a.t === 'skill' && SKILLS[a.id] && skill(G, a.id), it = a.t === 'item' && G.bag.find(i => i.id === a.id), c = it && CONSUMABLES[it.key];
  if (a.t === 'skill' && (!sk || !h.skills.includes(a.id))) return { err: 'You do not know that.' };
  if (sk && h.mp < sk.mp) return { err: 'Not enough juice.' };
  if (a.t === 'item' && (!c || c.teach)) return { err: 'No time to read that now.' };
  const gi = a.t === 'give' && G.bag.find(i => i.id === a.id); if (a.t === 'give' && !gi) return { err: 'You do not have that.' };
  if (a.t === 'talk' && !talkOptions(G, tgt).some(o => o.id === a.id)) return { err: 'You cannot think of what to say.' };
  if (a.t === 'guard' && h.perks.leash) return { err: `You cannot guard. ${PETS[G.pet.kind].name} has the leash now.` };
  if (c?.smoke && !canFlee(G)) return { err: 'There is no escape from this one.' };
  if (a.t === 'flee' && !canFlee(G)) return { err: 'There is no escape from this one.' };

  const order = a.t === 'pet', free = order || a.t === 'enter', P = G.pet, me = PETS[P.kind], ord = order && me.orders[a.id];
  if (order && (!ord || P.lvl < ord.lvl)) return { err: `${me.name} does not know how to do that yet.` };
  if (order && !petReady(G)) return { err: `${me.name} is not ready.` };
  if (order && ord.fx.fetch && B.fetched) return { err: 'Their pockets are already empty.' };
  if (a.t === 'enter') wizard();
  else if (order) {
    P.charge = 0; const g = { pet: 1 }, x = ord.fx, ts = x.all || x.cancel === 'all' ? alive() : [tgt]; say(`${me.name}: ${ord.name}!`, { ...g, order: a.id });
    for (const f of ts) {
      if (x.cancel) { if (['slam', 'charge'].includes(f.intent)) G.s.objected++; f.intent = 'lost'; f.next = null; say(`${f.name} loses its next move.`, { at: idx(f) }); }
      if (x.shred) { f.def = Math.round(f.def * (f.shred ? 1 : x.shred)); f.shred = 1; say(`${me.name} eats ${f.name}’s armor.`, { at: idx(f) }); }
      if (x.dmg) {
        const gulp = x.gulp && f.tier === 'mob' && f.hp <= f.max * x.gulp, d = harm(f, gulp ? f.hp + f.sh : RES(S.atk, f.def) * (x.dmg + .13 * (P.lvl - 1) * (x.all ? .6 : 1) + .25 * S.goose) * (1 + S.bond / 100));
        say(gulp ? `${me.name} swallows ${f.name} whole.` : `${me.name} hits ${f.name} for ${d.d}.`, { ...d.x, ...g });
      }
      if (x.st && f.hp > 0 && rnd(G) < (x.st[2] || 1)) say(`${f.name}: ${NAMED[afflict(f, x.st[0], x.st[1])]}.`, { at: idx(f) });
      if (f.hp <= 0) died(f, 'pet');
    }
    const sc = tgt.hp > 0 && (SECRETS[tgt.name] || []).find(s => s.order === `${P.kind}:${a.id}` || (s.order === P.kind + ':*' && (x.dmg || x.st))); if (sc) trick(tgt, sc);
    if (x.cure) B.st = {};
    if (x.shield) { B.sh = Math.max(B.sh, Math.round(S.hp * x.shield)); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
    if (x.mp) { h.mp = Math.min(S.mp, h.mp + Math.round(S.mp * x.mp)); say('Your juice returns.', { heal: 1 }); }
    if (x.heal) say(`You recover ${heal(S.hp * x.heal)} health.`, { heal: 1 });
    if (x.fetch) { B.fetched = 1; if (rnd(G) < .55) say(`${me.name} brings you: ${give(G, randomUse(G))}.`); else { const n = int(G, 5, 10) * G.floor; G.gold += n; say(`${me.name} brings you ${n} gold.`); } }
  } else P.charge = Math.min(PET.charge, P.charge + 1 + (a.t === 'guard' ? 1 : 0) + (G.map.twist === 'pets' ? 1 : 0) + (rnd(G) < .34 * S.goose ? 1 : 0));

  if (!free) B.guard = false; const stunned = B.st.stun > 0;
  const heroTurn = () => {
    if (a.t === 'attack') {
      const big = B.braced && h.perks.brawler ? 2 : 1; B.braced = 0; hit(tgt, (arm.ty === 'melee' ? 1.1 : 1) * big); if (h.perks.double && tgt.hp > 0) hit(tgt, .45);
      if (arm.ty === 'magic') h.mp = Math.min(S.mp, h.mp + 2);
    } if (gi) react(tgt, gi); if (a.t === 'talk') talk(tgt, a.id);
    if (a.t === 'guard') { B.guard = true; B.braced = 1; h.mp = Math.min(S.mp, h.mp + 3); say('You brace yourself. +3 juice.', { guard: 1 }); }
    if (sk) {
      const full = h.perks.overflow && h.mp >= S.mp / 2 ? 1.35 : 1, how = { ty: sk.ty, el: sk.el || arm.el, sure: sk.el && sk.st, odds: 25 / (sk.hits || 1) ** .5 }, lucky = (h.perks.echo && rnd(G) < .33) || (!B.read && has(G, 'brains', STEPS[0])); B.read = 1; if (!lucky) h.mp -= sk.mp; say(`${sk.name}!`, { cast: 1, skill: a.id }); h.sk[a.id] = (h.sk[a.id] || 0) + (has(G, 'homework') ? 2 : 1); if (skillLevel(G, a.id) > sk.lvl) say(`${sk.name} is now level ${sk.lvl + 1}!`, { up: 1 }); let dealt = 0;
      const ts = sk.all ? alive() : [tgt];
      if (sk.mult) for (const f of ts) for (let n = 0; n < (sk.hits || 1) && f.hp > 0; n++) dealt += hit(f, sk.mult * full * (1 + S.wit / 100), how);
      if (sk.st) for (const f of ts) if (f.hp > 0 && rnd(G) < sk.st[1]) say(`${f.name}: ${NAMED[afflict(f, sk.st[0], sk.st[2])]}.`, { at: idx(f), ...(sk.el && { mark: sk.el }) });
      if (sk.cure) B.st = {};
      if (sk.heal) say(`You recover ${heal(S.hp * sk.heal)} health.`, { heal: 1 });
      if (sk.drain && dealt) say(`You drain ${heal(dealt * sk.drain)} health.`, { heal: 1 });
      if (sk.shield) { B.sh = Math.round(S.hp * sk.shield); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
      if (sk.gold && dealt) { const g = int(G, 3, 7) * G.floor; G.gold += g; say(`${g} gold falls out.`); }
    }
    if (c) {
      const kept = has(G, 'saver') && rnd(G) < .33; if (!kept) G.bag.splice(G.bag.indexOf(it), 1); say(`You use ${it.name}.${kept ? ' There is some left.' : ''}`, { cast: 1, item: it.key });
      if (c.cure) B.st = {};
      if (c.heal) say(`You recover ${heal(S.hp * c.heal * (has(G, 'snacker') ? 1.5 : 1))} health.`, { heal: 1 });
      if (c.mp) { h.mp = Math.min(S.mp, h.mp + Math.round(S.mp * c.mp)); say('Your juice returns.', { heal: 1 }); }
      if (c.shield) { B.sh = Math.round(S.hp * c.shield); say(`Shield up: ${B.sh}.`, { guard: 1 }); }
      if (c.bomb) for (const f of alive()) { const r = harm(f, (10 + 8 * G.floor) * c.bomb * (.9 + rnd(G) * .2)); say(`The blast hits ${f.name} for ${r.d}.`, r.x); if (f.hp <= 0) died(f); }
      if (c.smoke) over = 'fled';
    }
    if (a.t === 'flee') { if (rnd(G) < fleeChance(G)) over = 'fled'; else say('You trip over your own shoelaces. No escape.'); }
    if (['attack', 'skill'].includes(a.t) && !over && alive().length && has(G, 'encore') && rnd(G) < .25) { say('Encore!', { up: 1 }); hit(tgt.hp > 0 ? tgt : alive()[0], .7); }
  };
  const foeTurn = f => {
    if (f.hp <= 0 || h.hp <= 0) return;
    if (f.st.stun > 0) { say(`${f.name} is stunned.`, { at: idx(f) }); f.next = null; return; }
    const I = f.intent; f.up = 0;
    if (I === 'lost') return say(`${f.name} shuffles its papers in confusion.`, { at: idx(f) });
    if (I === 'charge') return say(`${f.name} winds up for something huge. Guard next turn!`, { at: idx(f), warn: 1 });
    if (I === 'guard') { f.up = 1; f.sh = Math.round(f.max * .15); return say(`${f.name} takes cover.`, { at: idx(f), cover: 1 }); }
    if (I === 'heal') { const v = Math.min(Math.round(f.max * .14), f.max - f.hp); f.hp += v; return say(`${f.name} regrows ${v} health.`, { at: idx(f), regrow: 1 }); }
    const A = G.ally; if (A && A.a !== 'wizard' && I !== 'slam' && rnd(G) < .35) {
      const d = Math.max(1, Math.round(forecast(G, f) * (.88 + rnd(G) * .24))), D = ALLIES[A.a]; A.hp = Math.max(0, A.hp - d); say(`${f.name} hits ${D.name} for ${d}.`, { from: idx(f), n: d, hurt: 1, move: I }); if (!A.hp) { const how = pick(G, ['roll', 'half']); G.ally = null; say(how === 'half' ? `${f.name} swings right through the middle. ${D.name} is now in two pieces.` : `${D.name} is sent flying, and rolls, and rolls, and rolls.`, { bye: how }); say(how === 'half' ? D.half || `“Huh,” says the top half of ${D.name}.` : D.bye, { last: 1 }); } return;
    }
    const hits = I === 'multi' ? 3 : 1; let got = 0;
    for (let n = 0; n < hits && h.hp > 0; n++) {
      if (!B.guard && rnd(G) < clamp((S.spd - f.spd) * .012 + .05, .02, .3) + (G.map.twist === 'wet' ? .1 : 0)) { say(`You dodge ${f.name}.`, { me: 1, miss: 1, from: idx(f) }); if (has(G, 'feet', STEPS[1])) { hit(f, .5); if (f.hp <= 0) return; } continue; }
      let d = Math.max(1, Math.round(forecast(G, f) / hits * (.88 + rnd(G) * .24) * (B.guard ? .35 : 1) * (has(G, 'guts', STEPS[1]) ? .88 : 1) * (G.map.twist === 'party' ? 1.2 : 1)));
      if (B.guard && I === 'slam') G.s.blocked++;
      const b = Math.min(B.sh, d); B.sh -= b; d -= b; h.hp = Math.max(0, h.hp - d); got += d + b; B.last = f.name; if (!h.hp && !B.stuck && has(G, 'stubborn')) { B.stuck = 1; h.hp = 1; }
      say(`${f.name} ${I === 'slam' ? 'slams' : 'hits'} you for ${d}${b ? ` (${b} shielded)` : ''}.`, { me: 1, n: d, big: I === 'slam', from: idx(f), move: I });
    }
    if (B.guard && h.perks.wall && got && f.hp > 0) { const r = harm(f, forecast(G, f), { tick: 'thorns' }); say(`${f.name} hits you, and hurts itself for ${r.d}.`, r.x); if (f.hp <= 0) return died(f); }
    if (!got || h.hp <= 0) return;
    if (['poison', 'burn', 'weak', 'stun'].includes(I) && !B.guard && !(['stun', 'weak'].includes(I) && has(G, 'hardhead')) && !(I === 'stun' && (B.st.stunCd > 0 || rnd(G) < .4))) { B.st[I] = I === 'stun' ? 1 : 3; if (I === 'stun') B.st.stunCd = 4; say({ poison: 'You are poisoned.', burn: 'You are on fire.', weak: 'You feel weak.', stun: 'You are stunned!' }[I], { me: 1 }); }
    if (I === 'steal') { const g = Math.min(G.gold, int(G, 2, 5) * G.floor); G.gold -= g; if (g) say(`${f.name} steals ${g} gold.`, { me: 1, stolen: 1 }); }
    if (I === 'drain') { f.hp = Math.min(f.max, f.hp + got); say(`${f.name} feeds on you.`, { at: idx(f) }); }
    if (S.thorns && f.hp > 0) { const r = harm(f, got * S.thorns / 100, { tick: 'thorns' }); say(`Spikes hurt ${f.name} for ${r.d}.`, r.x); if (f.hp <= 0) died(f); }
  };

  if (!free && B.tier === 'boss' && B.turn === 1 && G.saved.length) { // the ones you let go have not forgotten
    for (const o of G.saved.splice(0, 3)) { const f = alive()[0]; if (!f) break; const r = harm(f, Math.min(f.max * .05, f.hp - 1)); say(`${o.n} runs in out of nowhere! “This one was KIND to me!” ${r.d} damage.`, { ...r.x, owed: [o.spr, o.pal] }); } B.hurt = 0;
  }
  if (!free && B.ambush && B.turn === 1) { say('Ambush! They strike first.'); const g = alive()[0]; if (['charge', 'guard'].includes(g.intent)) { g.intent = 'attack'; g.next = null; } foeTurn(g); g.acted = 1; }
  if (!free && h.hp > 0) stunned ? say('You are stunned and lose your turn.', { me: 1 }) : heroTurn();
  if (!free && !over && alive().length && h.hp > 0 && (h.perks.leash || (['attack', 'skill'].includes(a.t) && rnd(G) < petBite(G).odds))) {
    const f = pick(G, alive()), r = harm(f, RES(S.atk, f.def) * petBite(G).mult); say(`${me.name} ${me.verb} ${f.name} for ${r.d}.`, { ...r.x, pet: 1 }); if (f.hp <= 0) died(f, 'pet');
  }
  if (!free && !over && G.ally && G.ally.a !== 'wizard' && alive().length && h.hp > 0 && ['attack', 'skill', 'item'].includes(a.t)) help(); // they hold back while you talk, guard or try things
  if (!free && !over && B.pal !== undefined && alive().length && h.hp > 0) { const n = B.mate ? B.mate.n : WANDERERS[B.pal].name, f = pick(G, alive()), r = harm(f, RES(S.atk, f.def) * .35 * (.88 + rnd(G) * .24)); say(`${n} ${pick(G, B.mate ? ['bites', 'gleefully trips', 'throws itself at', 'gets behind your leg, then ambushes'] : ['swings wildly at', 'kicks', 'throws a shoe at', 'yells at and then hits'])} ${f.name} for ${r.d}.`, { ...r.x, buddy: 1 }); if (f.hp <= 0) died(f); }
  if (!free && !over) for (const f of B.foes) { if (f.acted) { f.acted = 0; continue; } foeTurn(f); }
  G.s.multi = Math.max(G.s.multi, killed);
  if (!free && !over && h.hp > 0) {
    for (const f of alive()) for (const [el, k] of [['poison', 'poison'], ['fire', 'burn'], ['bleed', 'bleed']]) if (f.st[k] > 0 && f.hp > 0) { const r = harm(f, (k === 'bleed' ? S.atk * .1 * (f.cuts || 1) : f.max * (f.tier === 'mob' ? .1 : .025) * (k === 'poison' ? .8 : 1)) * (1 + S[el] / 100) + 1, { tick: k }); say(`${f.name} takes ${r.d} from ${NAMED[k]}.`, r.x); if (k === 'bleed' && h.perks.redmist) { const v = heal(r.d / 2); if (v) say(`You drink in the red mist. +${v} health.`, { heal: 1 }); } if (f.hp <= 0) died(f); }
    if (alive().length) for (const k of ['poison', 'burn']) if (B.st[k] > 0 && h.hp > 0) { const d = Math.max(1, Math.round(S.hp * .035)); if (k === 'poison' && h.perks.toxic) { say(`Mmm. Poison. +${heal(d)} health.`, { heal: 1 }); continue; } h.hp = Math.max(0, h.hp - d); B.last = k === 'poison' ? 'poison' : 'being on fire'; say(`You take ${d} from ${k}.`, { me: 1, n: d, tick: k }); }
  }
  if (!free) for (const s of [B.st, ...B.foes.map(f => f.st)]) for (const k in s) if (k !== 'stunned' && s[k] > 0 && !(k === 'poison' && s !== B.st && h.perks.epidemic) && !(k === 'stun' && s === B.st && !stunned)) s[k]--;
  if (!free) { h.mp = Math.min(S.mp, h.mp + S.regen); if (has(G, 'steady') && h.hp > 0) heal(S.hp * .02); }

  if (!free && !over) { // some bosses can be beaten by leaving them alone
    if (B.hurt) B.quiet = 0; else B.quiet++; B.hurt = 0;
    for (const f of alive()) for (const s of SECRETS[f.name] || []) if (s.quiet && h.hp > 0 && f.hp > 0) { if (B.quiet >= s.quiet) trick(f, { ...s, n: 1 }); else if (B.quiet >= 2) say(s.step, { at: idx(f), hush: 1 }); }
  }
  if (h.hp <= 0 && G.extra?.includes('note') && !G.s.note) { G.s.note = 1; h.hp = Math.round(S.hp * .35); say('A note falls out of your pocket. “Get up, sweetie. Love, Mom.” You get up.', { heal: 1 }); }
  if (h.hp <= 0 && h.perks.second && !G.map.stood) { G.map.stood = 1; h.hp = Math.round(S.hp * .3); say('You go down. Then you think about dinner. You get back up.', { heal: 1 }); }
  const ent = G.map.e.find(e => e.id === B.eid);
  if (h.hp <= 0) { G.dead = { by: B.last || 'the dungeon', floor: G.floor, lvl: h.lvl }; G.battle = null; ev.push({ m: 'You collapse.', end: 'dead' }); }
  else if (over === 'peace') { G.battle = null; delete ent.foes; if (ent.k === 'scrap') { ent.k = 'npc'; ent.sour = 2; delete ent.left; } ev.push({ m: 'You shake on it.', end: 'peace' }); }
  else if (over) {
    G.battle = null; G.s.fled++; ent.stun = 5; ent.foes = B.was || alive(); if (!G.map.e.some(e => e.x === G.map.px && e.y === G.map.py)) { G.map.x = G.map.px; G.map.y = G.map.py; }
    ev.push({ m: 'You get away.', end: 'fled' });
  } else if (!alive().length && B.bye) ev.push({ m: '', end: 'bye' });
  else if (!alive().length) win(G, B, ent, S, ev);
  else if (!free) { B.turn++; alive().forEach(f => plan(G, f)); }
  checkAch(G);
  return { ev };
}

/* ---------- sad endings ---------- */
/** The one ordinary monster on each floor that can get a drawn-out ending, and has a face to go with it. */
export const star = G => FLOORS[G.floor - 1].star;
/** Does this one get a drawn-out ending? Sets G.battle.bye and says so. They are rare: most runs see one or two. */
function lastWords(G, f) {
  const B = G.battle; if (B.trick || B.pal !== undefined || B.bye) return false; const fits = s => s.for ? s.for.includes(f.name) : (s.tier || 'mob') === f.tier, all = Object.keys(FAREWELLS).filter(k => fits(FAREWELLS[k])), own = all.find(k => FAREWELLS[k].always); if (!all.length) return false;
  if (!own && (B.show || (f.tier === 'mob' && f.name !== star(G)) || G.calmFor < 8 || (G.calmFor < 70 && rnd(G) >= { mob: .05, warden: .12, npc: .4 }[f.tier]))) { G.calmFor++; return false; }
  const fresh = all.filter(k => !G.wept.includes(k)), l = fresh.length ? fresh : all, mine = l.filter(k => FAREWELLS[k].for), s = own || pick(G, mine.length && rnd(G) < .6 ? mine : l); if (!fresh.length) G.wept = G.wept.filter(k => !all.includes(k));
  G.wept.push(s); G.calmFor = 0; B.bye = { s, f: B.foes.indexOf(f) }; return true;
}
/** What you can do about it, as [{ id, t }]. */
export const byeChoices = G => { const k = FAREWELLS[G.battle.bye.s].k; return CHOICES[k === 'plea' && G.battle.tier === 'npc' ? 'person' : k].filter(o => o.id !== 'feed' || G.bag.some(i => i.key === 'snack')); };
/** The end of a sad ending. Anything but a real choice counts as the last one on the list. */
function goodbye(G, a) {
  const B = G.battle, sc = FAREWELLS[B.bye.s], opts = byeChoices(G), id = a.t === 'bye' && opts.some(o => o.id === a.id) ? a.id : opts.at(-1).id, f = B.foes[B.bye.f], ent = G.map.e.find(e => e.id === B.eid), S = stats(G), ev = [], say = (m, x = {}) => ev.push({ m, ...x }), person = f.tier === 'npc'; delete B.bye;
  const owed = () => { G.saved.push({ n: f.name, spr: f.spr, pal: f.pal }); if (G.saved.length > 6) G.saved.shift(); };
  if (id === 'save') {
    G.s.kills--; G.s.mercy++;
    if (person) { const i = rnd(G) < .5 ? oddFor(G) : randomUse(G); say(`You put your ${G.hero.gear.weapon ? 'weapon' : 'fists'} down. ${f.name} hugs your leg for much too long, then hands you something: ${give(G, i)}.`, { rest: 'up' }); G.battle = null; delete ent.foes; checkAch(G); ev.push({ m: 'You shake on it.', end: 'peace', fate: 'save' }); return { ev }; }
    G.s.friends++; owed(); say(`You step back. ${f.name} stares at you, wipes its nose, and runs. At the door it stops, and waves.`, { rest: 'leave' });
  } else if (id === 'end') { G.s.cold++; (B.gifts ||= []).push(trifle(G)); say(`It is over quickly. ${PETS[G.pet.kind].name} does not look at you for a while. ${person ? 'There was something in the coat.' : 'It was holding something.'}`, { rest: 'end' }); }
  else if (id === 'feed') { G.bag.splice(G.bag.findIndex(i => i.key === 'snack'), 1); G.s.mercy++; owed(); (B.gifts ||= []).push(oddFor(G)); say('They share the snack, sniffling. Then the smallest one gives you the best thing it owns, and they all go home.', { rest: 'leave' }); }
  else if (sc.k === 'babies') say(rnd(G) < .5 ? 'You walk away. A tiny shoe hits you in the back of the head. You deserve it.' : 'You walk away. Behind you, somebody very small says, “I’ll remember that hoodie.”', { rest: 'end' });
  else say(`Goodbye, ${f.name}.`, { rest: 'end' });
  win(G, B, ent, S, ev); ev.at(-1).fate = id; checkAch(G); return { ev };
}

function win(G, B, ent, S, ev) {
  const f = G.floor, loot = [], M = G.map; let gold = 0, xp = 0; if (has(G, 'brains', STEPS[1])) G.hero.mp = Math.min(S.mp, G.hero.mp + Math.round(S.mp * .3));
  for (const e of B.foes) { const k = { mob: 1, warden: 4, npc: 3, boss: 9 }[e.tier]; xp += Math.round((5 + 5 * f) * k); gold += Math.round(int(G, 3, 6) * (.6 + .5 * f) * (e.tier === 'mob' ? 1 : k * .8)); }
  gold = Math.round(gold * (1 + S.gold / 100)); G.gold += gold;
  let thanks; if (B.mate) { // the monster goes home happy, and it will remember
    M.e.splice(M.e.indexOf(ent), 1); G.s.helped++; G.saved.push({ n: B.mate.n, spr: B.mate.spr, pal: B.mate.pal }); if (G.saved.length > 6) G.saved.shift(); const i = trifle(G); loot.push(i); thanks = { m: B.mate, i: i.name };
  } else if (B.pal !== undefined) { // they are still here, and they are grateful
    ent.k = 'npc'; ent.thanks = 1; delete ent.foes; delete ent.left; delete ent.stun; G.s.helped++; const i = trifle(G); loot.push(i); thanks = { w: B.pal, i: i.name };
  } else M.e.splice(M.e.indexOf(ent), 1);
  if (B.show === 1) postRat(G);
  if (ent.spoils) loot.push(makeGear(G, Math.max(1, rollRarity(G, .4))));
  if (M.twist === 'payday') { G.gold += gold; gold *= 2; } if (M.twist === 'restless') xp = Math.round(xp * 1.4); loot.push(...(B.gifts || []));
  if (B.tier === 'npc' && !B.mate) { // everybody hears about it
    G.s.brawls++; G.lastHit = B.foes[0].name; if (ent.k === 'shop' && M.shop.length) { loot.push(...shuffle(G, M.shop.map(o => o.i)).slice(0, 2)); M.shop = []; } else if (ent.k !== 'smith') loot.push(rnd(G) < .5 ? makeGear(G, Math.max(1, rollRarity(G, .3))) : trifle(G));
    if (ent.k === 'smith' && M.forge?.length) { loot.push(pick(G, M.forge).i); M.forge = []; } if (ent.k === 'casino') { const v = Math.round(CASINOS[f].chips[3] * .6); G.gold += v; gold += v; }
  }
  if (B.tier === 'mob' && !loot.length) { // one thing at most, nearly always
    const drop = () => loot.push(rnd(G) < .5 ? makeGear(G) : trifle(G)); if (rnd(G) < TUNE.drop + .07 * (B.foes.length - 1) + S.luck / 200) { drop(); if (rnd(G) < .05) drop(); }
  }
  if (B.tier === 'warden') { G.s.wardens++; loot.push(makeGear(G, Math.max(1, rollRarity(G, .3)))); giveBox(G, 'silver', `Defeated the warden ${B.foes[0].name}`); }
  if (B.trick) { G.s.tricks++; G.tricks.push(B.trick.id); giveBox(G, 'platinum', `Beat ${B.trick.foe} in a secret way`, B.trick.name); }
  if (B.tier === 'boss') { G.s.bosses++; loot.push(makeUnique(G, f)); giveBox(G, f >= 7 ? 'platinum' : 'gold', `Defeated the boss ${B.foes[0].name}`); M.e.push({ id: G.nextId++, x: ent.x, y: ent.y, k: 'stairs' }); }
  if (G.hero.hp < S.hp * .1) G.s.close++;
  const petUps = petGain(G, { mob: 1, warden: 3, npc: 2, boss: 5 }[B.tier]), names = loot.map(i => give(G, i)); G.battle = null; const ups = gainXP(G, xp);
  ev.push({ m: 'Victory!', end: 'win', gold, xp, loot, names, ups, petUps, tier: B.tier, trick: B.trick, thanks, left: B.tier === 'warden' ? wardensLeft(G) : undefined });
}

/* ---------- save codes ---------- */
export const encode = G => 'S9-' + btoa(unescape(encodeURIComponent(JSON.stringify(G))));
export function decode(s) {
  try {
    const G = JSON.parse(decodeURIComponent(escape(atob(s.trim().replace(/^S9-/, '')))), (k, v) => { if (/[<>"&]/.test(k + v) && typeof v !== 'object') throw 0; return v; });
    return valid(G) ? G : null;
  } catch { return null; }
}
export const valid = G => !!(G && G.v === VERSION && !G.dead && FLOORS[G.floor - 1] && [W * H, OLD].includes(G.map?.t?.length) && Array.isArray(G.bag) && G.hero?.gear);
