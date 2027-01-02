import node from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { BESTIARY, HOW, did, ACHIEVEMENTS, MUSIC, BOSS_MUSIC, SKILL_USES, FLOORS, minis, UNIQUES, SKILLS, CLASSES, PETS, OPENING, SLOTS, PERKS } from '../js/data.js';
import { SPRITES, PARTS, npc } from '../js/sprites.js';
import { SKILL_FX, ATTACK_FX, foeFx, FX } from '../js/fx.js';
import { ODD, REACT, SECRETS, WANDERERS, EVENTS, ODDFOES, CALLS, MEANCALL, DRAWER, TALK, TWISTS } from '../js/extras.js';
import * as R from '../js/games.js';
import { ALLIES } from '../js/allies.js';
import { FAREWELLS, CHOICES } from '../js/farewells.js';
import { TREES, STARS, ELEMENTS, STYLES } from '../js/trees.js';
import { CASINOS, SMITHS, SPOTS, WHEEL, total, natural } from '../js/casino.js';
import { run } from './sim.js';
import { world } from '../js/world.js';

// To run a share of the tests, as in PART=0 OF=4: see README.md.
let nth = 0; const PART = +process.env.PART || 0, OF = +process.env.OF || 1, test = (name, fn) => { if (nth++ % OF === PART) node(name, fn); };
const reach = G => { const { t, x, y } = G.map, s = new Set([y * E.W + x]), q = [...s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (t[k] === 1 && !s.has(k)) { s.add(k); q.push(k); } } } return s; };
const start = (s, c = 'bouncer', p = 'goose') => { const G = E.newGame(s, { extra: ['sheet', 'bot', 'vac'] }); E.choose(G, p); E.choose(G, c); return G; };
/** As if every achievement were already earned, so that none of them hand out coins in the middle of a sum. */
const done = G => { G.ach = ACHIEVEMENTS.map(a => a[0]); return G; };
/** Everywhere you can get to from here on foot, with the people and things that never move in the way. */
const walk = G => { const M = G.map, no = new Set(M.e.filter(e => E.FIXED.includes(e.k)).map(e => e.y * E.W + e.x)), s = M.y * E.W + M.x, seen = new Set([s]), q = [s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (M.t[k] === 1 && !no.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } return { no, seen }; };
const inArena = (G, e) => E.inRoom(G.map.rooms[G.map.arena], e.x, e.y);
/** The small dungeon a spot is in, or -1 for the floor itself. */
const deepOf = (G, e) => e.y < E.TOP ? -1 : world(G.floor).deeps.findIndex(({ box: b }) => e.x >= b.x && e.x < b.x + b.w && e.y < b.y + b.h);
const force = (G, k) => { const e = G.map.e.find(e => e.k === k), d = E.DIRS.find(([a, b]) => E.at(G, e.x - a, e.y - b)); G.map.x = e.x - d[0]; G.map.y = e.y - d[1]; G.map.e = G.map.e.filter(o => o === e || o.x !== G.map.x || o.y !== G.map.y); return E.step(G, ...d); };

test('content is complete', () => {
  assert.equal(FLOORS.length, 9); assert.equal(UNIQUES.length, 9);
  for (const f of FLOORS) for (const m of [...f.mobs, ...minis(f), f.boss]) assert.ok(SPRITES[m[1]], m[0]);
  const looks = FLOORS.flatMap(f => [f.keeper, f.guide]).map(n => { assert.ok(PARTS.hat[n.look[0]] && PARTS.face[n.look[1]] && PARTS.body[n.look[2]], n.name); npc(n.look); return n.look + '|' + n.pal; });
  assert.equal(new Set(looks).size, 18, 'every townsperson looks different'); for (const f of FLOORS) assert.equal(f.guide.talk.length, 3);
  for (const p of Object.values(PETS)) { assert.ok(SPRITES[p.sprite]); assert.equal(Object.keys(p.orders).length, 4); } assert.ok(OPENING.every(s => ['stairs', 'laundry', 'open'].includes(s.bg)));
  for (const c of Object.values(CLASSES)) assert.ok(SKILLS[c.skill]);
  for (const [k, v] of Object.entries(SPRITES)) { const r = v.trim().split('\n'); assert.ok(r.length === 16 && r.every(l => l.length === (['goose', 'bowl', 'goat', 'oddtool', 'oddsock', 'oddboot', 'bird', 'trout'].includes(k) ? 16 : 8)), k); }
});
test('every floor is fully reachable, with fixtures as obstacles', () => {
  for (let s = 1; s <= 24; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); const M = G.map, r = reach(G), { no, seen } = walk(G);
    assert.equal(r.size, M.t.filter((v, i) => v === 1 && i < E.TOP * E.W).length); for (let i = 0; i < E.TOP * E.W; i++) if (M.t[i] === 1 && !no.has(i)) { const o = { x: i % E.W, y: Math.floor(i / E.W) }; assert.equal(seen.has(i), !inArena(G, o) && !(seen.size && M.e.some(e => e.k === 'gate' && Math.abs(e.x - o.x) + Math.abs(e.y - o.y) === 1) && !seen.has(i)), `seed ${s} floor ${f} ${o.x},${o.y}`); }
    for (const e of M.e) if (!inArena(G, e) && e.y < E.TOP) assert.ok(E.path(G, e.x, e.y, true), `seed ${s} floor ${f} ${e.k}`);
    assert.equal(M.e.filter(e => e.k === 'warden').length, FLOORS[f - 1].more.length + 1); assert.equal(new Set(M.e.map(e => e.x + ',' + e.y)).size, M.e.length);
    assert.ok(!M.t.some((v, k) => v && (k % E.W === 0 || k % E.W === E.W - 1)), 'map has a border');
  }
});
test('every floor has two or three small dungeons, each with its own mini boss behind a locked door', () => {
  const names = new Set(), places = new Set(); let total = 0;
  for (let f = 1; f <= 9; f++) for (let s = 1; s <= 6; s++) { const G = start(s); G.floor = f; E.makeFloor(G); const M = G.map, w = world(f), n = w.deeps.length, one = (k, d) => M.e.filter(e => e.k === k && deepOf(G, e) === d); assert.ok(n === 2 || n === 3); if (s === 1) total += n; assert.equal(minis(FLOORS[f - 1]).length, n);
    assert.equal(one('mouth', -1).length, n); assert.equal(one('warden', -1).length, 0); for (let d = 0; d < n; d++) {
      const mouth = one('mouth', -1).find(e => e.d === d), p = E.path(G, mouth.x, mouth.y, true); [M.x, M.y] = p.at(-2) || [M.x, M.y]; const at = [M.x, M.y]; assert.equal(E.step(G, mouth.x - M.x, mouth.y - M.y).open, 'mouth'); assert.ok(E.goIn(G, mouth.id)); assert.equal(deepOf(G, M), d); assert.ok(E.decode(E.encode(G)));
      const way = e => E.path(G, e.x, e.y, true), [key] = one('key', d), [lock] = one('lock', d), [chief] = one('warden', d), ups = one('up', d); assert.equal(ups.length, 2); assert.equal(one('chest', d).length, 1); assert.ok(one('mob', d).length >= 5); names.add(chief.foes[0].name); places.add(w.deeps[d].name);
      assert.equal(chief.foes[0].name, minis(FLOORS[f - 1])[d][0]); for (const e of [key, lock, ups[0], ...one('chest', d), ...one('mob', d)]) assert.ok(way(e), `floor ${f} ${w.deeps[d].name} ${e.k}`); assert.equal(way(chief), null, 'locked');
      const use = e => { const q = way(e), [x, y] = q.at(-2) || [M.x, M.y]; M.x = x; M.y = y; return E.step(G, e.x - x, e.y - y); }; assert.ok(use(lock).shut); assert.ok(use(key).loot); assert.ok(use(lock).door); assert.ok(way(chief) && way(ups[1])); assert.ok(E.decode(E.encode(G)));
      assert.ok(use(s % 2 ? ups[0] : ups[1]).up); assert.deepEqual([M.x, M.y], at); assert.ok(!('deep' in M)); } }
  assert.equal(total, 22); assert.equal(names.size, 22); assert.equal(places.size, 22);
  for (const k of ['mob', 'warden']) { const G = start(4), M = G.map; E.goIn(G, M.e.find(e => e.k === 'mouth').id); const e = M.e.find(e => e.k === k && deepOf(G, e) === 0); [M.x, M.y] = [e.x + 1, e.y]; M.e = M.e.filter(o => o === e || o.x !== M.x || o.y !== M.y); E.step(G, -1, 0); G.battle.foes.forEach(f => { f.atk = 9999; f.hp = 9999; }); for (let i = 0; i < 60 && G.battle; i++) { G.hero.hp = 1; E.act(G, { t: 'attack', target: 0 }); } assert.ok(E.inRoom(M.safe, M.x, M.y) && !('deep' in M), 'you wake up in town'); }
});
test('the gate is always open, shuts behind you, and the boss guards the stairs', () => {
  const G = start(5); assert.match(E.askWay(G), /locks behind you.*The Laundry Chute and The Dispenser/); const g = G.map.e.find(e => e.k === 'gate'); assert.equal(force(G, 'gate').open, 'gate'); assert.equal(G.map.e.filter(e => e.k === 'warden').length, 2, 'nobody asks about the mini bosses'); assert.ok(E.enterArena(G)); assert.ok(inArena(G, G.map)); assert.equal(E.enterArena(G), false);
  const t = G.map.town, T = G.map.rooms[t]; assert.equal(E.path(G, T.cx, T.cy, true), null, 'no way back'); let p = E.path(G, g.x, g.y, true); if (p) for (const [x, y] of p) E.step(G, x - G.map.x, y - G.map.y); assert.ok(inArena(G, G.map), 'the gate holds');
  const b = G.map.e.find(e => e.k === 'boss'); for (let i = 0; i < 40 && !G.battle; i++) { p = E.path(G, b.x, b.y, true); E.step(G, p[0][0] - G.map.x, p[0][1] - G.map.y); }
  assert.equal(G.battle.tier, 'boss'); assert.ok(E.act(G, { t: 'flee' }).err); G.battle.foes[0].hp = 1; G.hero.hp = 9999; const boxes = G.boxes.length;
  for (let i = 0; i < 20 && G.battle; i++) { G.battle.foes[0].spd = 0; E.act(G, { t: 'attack', target: 0 }); }
  assert.ok(G.map.e.some(e => e.k === 'stairs')); assert.ok(G.bag.some(i => i.name === UNIQUES[0].name)); assert.ok(G.boxes.length - boxes <= 1, 'the prize is the prize'); assert.ok(E.path(G, T.cx, T.cy, true), 'and you can walk back to town');
  G.pending = []; assert.ok(E.descend(G)); assert.equal(G.floor, 2);
});
test('hardcore: death ends the run and the save is no longer valid', () => {
  const G = E.newGame(9, { hardcore: true }); E.choose(G, 'goose'); E.choose(G, 'bouncer'); force(G, 'mob'); G.hero.hp = 1; G.battle.foes[0].hp = 9999; for (let i = 0; i < 60 && !G.dead; i++) { G.hero.hp = Math.min(G.hero.hp, 1); E.act(G, { t: 'attack' }); }
  assert.ok(G.dead); assert.equal(E.valid(G), false); assert.ok(E.act(G, { t: 'attack' }).err);
});
test('normal: going down costs a quarter of your gold, and you wake up in town', () => {
  for (const k of ['mob', 'warden', 'boss']) { const G = done(start(9)); G.gold = 100; G.hero.lvl = 4; G.hero.xp = 7; if (k === 'boss') { force(G, 'gate'); E.enterArena(G); } force(G, k); const f = G.battle.foes[0], bag = G.bag.length; f.hp = f.max = 9999; f.atk = 9999; let end; for (let i = 0; i < 60 && G.battle; i++) { G.hero.hp = 1; end = E.act(G, { t: 'attack', target: 0 }).ev.at(-1); }
    assert.equal(end.end, 'down', k); assert.equal(end.lost, 25); assert.ok(!G.dead && E.valid(G)); assert.equal(G.gold, 75); assert.equal(G.downs, 1); assert.deepEqual([G.hero.lvl, G.hero.xp, G.bag.length], [4, 7, bag]); assert.equal(G.hero.hp, E.stats(G).hp); assert.ok(E.inRoom(G.map.safe, G.map.x, G.map.y)); assert.ok(!G.map.trap); assert.equal(f.hp, f.max, 'it gets its breath back'); assert.ok(E.decode(E.encode(G))); }
});
test('things you beat come back, mini bosses too, but never in town', () => {
  const G = start(14); G.map.twist = null; const M = G.map, count = k => M.e.filter(e => e.k === k).length, was = [count('mob'), count('warden')]; for (const k of ['mob', 'warden']) { force(G, k); for (let i = 0; i < 40 && G.battle; i++) { G.hero.hp = 9999; G.battle.foes.forEach(f => { f.hp &&= 1; f.spd = -99; }); E.act(G, G.battle.bye ? { t: 'bye', id: 'go' } : { t: 'attack', target: G.battle.foes.findIndex(f => f.hp > 0) }); } G.pending = []; }
  assert.deepEqual([count('mob'), count('warden')], [was[0] - 1, was[1] - 1]); const T = M.rooms[M.town]; M.x = T.cx; M.y = T.cy; M.e = M.e.filter(e => e.x !== M.x || e.y !== M.y); for (let i = 0; i < E.BACK.warden + 2; i++) { E.step(G, 0, 0); G.battle = null; G.pending = []; if (i === 5) assert.equal(count('mob'), was[0] - 1, 'not at once'); }
  assert.deepEqual([count('mob'), count('warden')], was); for (let s = 1; s < 30; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); E.rest(G); for (const e of G.map.e) if (e.k === 'mob') assert.ok(!G.map.haven.includes(E.roomAt(G, e.x, e.y))); }
});
test('every town has somewhere to sleep, eat, drink and shop, and all of it works', () => {
  for (let f = 1; f <= 9; f++) { const G = start(f); G.floor = f; E.makeFloor(G); const has = E => G.map.e.some(e => e.k === E || e.t === E); for (const k of ['shop', 'bed', 'fountain', 'stove', ...([1, 4, 6, 7, 9].includes(f) ? ['furnace'] : []), 'stall', 'lore', 'gate']) assert.ok(has(k), `${k} on floor ${f}`); assert.equal(has('furnace'), [1, 4, 6, 7, 9].includes(f)); assert.equal(has('smith'), [4, 7, 9].includes(f)); if (has('smith')) { const e = G.map.e.find(e => e.k === 'smith'); assert.equal(world(f).rooms[E.roomAt(G, e.x, e.y)].kind, 'armory'); } }
  const G = done(start(3)), S = E.stats(G); G.gold = 0; assert.equal(E.cook(G, 'toast'), false); assert.equal(E.heat(G, 'weapon'), false); assert.equal(E.snackUp(G, 'snack'), null); G.gold = 1e5; assert.ok(E.cook(G, 'toast')); assert.ok(E.stats(G).atk > S.atk); assert.equal(E.cook(G, 'nope'), false);
  G.hero.hp = 1; G.hero.mp = 0; assert.ok(E.sip(G).hp > 0); assert.equal(E.sip(G), null, 'it has to fill up'); E.rest(G); assert.ok(E.sip(G)); const w = G.hero.gear.weapon || (G.hero.gear.weapon = E.makeGear(G, 1, 'weapon')); let last = 0; for (let i = 0; i < E.HEATS; i++) { const c = E.heatCost(G, 'weapon'), a = w.mods.atk; assert.ok(c > last); last = c; assert.ok(E.heat(G, 'weapon')); assert.ok(w.mods.atk > a); } assert.equal(E.heat(G, 'weapon'), false); assert.ok(E.snackUp(G, 'snack')); assert.ok(E.decode(E.encode(G)));
});
test('invalid actions do not cost a turn', () => {
  const G = start(3); force(G, 'mob'); G.hero.mp = 0; const b = JSON.stringify(G);
  assert.ok(E.act(G, { t: 'skill', id: 'haymaker' }).err); assert.ok(E.act(G, { t: 'skill', id: 'meteor' }).err); assert.ok(E.act(G, { t: 'item', id: 999 }).err); assert.equal(JSON.stringify(G), b);
});
test('buying and selling balance', () => {
  const G = done(start(11)); G.gold = 1e4; const o = G.map.shop[0], n = G.bag.length; assert.ok(E.buy(G, 0)); assert.equal(G.gold, 1e4 - o.p); assert.equal(G.bag.length, n + 1);
  const g = G.gold, v = E.sell(G, o.i.id); assert.equal(G.gold, g + v); assert.ok(v < o.p); assert.equal(E.sell(G, o.i.id), 0);
  G.gold = 0; assert.equal(E.buy(G, 0), false);
});
test('achievements pay out boxes, and boxes pay out loot', () => {
  const G = start(12); G.s.kills = 1; const g = G.gold; E.checkAch(G); assert.deepEqual(G.ach, ['first']); assert.equal(G.boxes.length, 0, 'small ones pay coins'); assert.equal(G.gold, g + G.news[0].coins); E.checkAch(G); assert.equal(G.news.length, 1); G.ach = ACHIEVEMENTS.filter(a => a[2] !== 'gold').map(a => a[0]); Object.keys(G.s).forEach(k => G.s[k] = 9999); E.checkAch(G); assert.ok(G.boxes.length > 0); G.boxes.length = 1;
  assert.ok(E.openBox(G, 0).items.length >= 1); assert.equal(G.boxes.length, 0); assert.equal(E.openBox(G, 0), null);
});
test('save codes round-trip mid-battle and reject junk', () => {
  const G = start(4); force(G, 'mob'); const K = E.decode(E.encode(G)); assert.deepEqual(K, JSON.parse(JSON.stringify(G)));
  assert.deepEqual(E.act(K, { t: 'attack' }), E.act(G, { t: 'attack' })); for (const j of ['', 'S9-abc', 'hello', E.encode({ v: 1 })]) assert.equal(E.decode(j), null);
});
test('the same seed gives the same run, and full runs finish', () => {
  assert.equal(JSON.stringify(run(77).G), JSON.stringify(run(77).G)); for (let i = 0; i < 10; i++) { const { G } = run(i + 500, undefined, undefined, { hardcore: i % 2 > 0 }); assert.ok(G.dead || G.won); assert.ok(G.gold >= 0 && Number.isFinite(G.hero.xp)); }
});
test('pet then class are the first choices and blocks play until made', () => {
  const G = E.newGame(2); assert.deepEqual(G.pending.map(p => p.t), ['pet', 'class']); assert.deepEqual(G.pending[0].o, ['frog', 'fish', 'goat', 'goose']); assert.deepEqual(E.step(G, 0, 0), {}); E.choose(G, 'goat'); assert.equal(G.pet.kind, 'goat'); assert.equal(G.pending[0].o.length, 6); assert.deepEqual(E.step(G, 0, 0), {}); const a = E.stats(G).hp; E.choose(G, 'bouncer'); assert.ok(E.stats(G).hp > a); assert.equal(G.hero.skills[0], 'bouncer');
});
test('saves from the first version still load', () => {
  const G = start(6); force(G, 'mob'); const old = JSON.parse(JSON.stringify(G)); delete old.pet; delete old.scene; delete old.map.heard; delete old.s.lore; old.map.offers = []; old.map.e.find(e => e.k === 'lore').k = 'trade'; delete old.map.rooms; delete old.hero.gear.hat; delete old.s.fed; delete old.s.objected; old.hero.cls = null; old.hero.skills = ['haymaker'];
  assert.ok(E.valid(old)); E.migrate(old); assert.equal(old.pet.kind, 'goose'); assert.ok(old.map.e.some(e => e.k === 'lore') && !old.map.e.some(e => e.k === 'trade')); assert.equal(old.pending.filter(p => p.t === 'class').length, 1); E.migrate(old); assert.equal(old.pending.length, 1); assert.deepEqual(E.exits(old).list, []);
  E.choose(old, 'medic'); assert.ok(!E.act(old, { t: 'attack' }).err); const hat = E.makeGear(old, 2, 'hat'); old.battle = null; old.bag.push(hat); assert.ok(E.equip(old, hat.id)); assert.equal(old.hero.gear.hat, hat);
});
test('gear swaps go to the matching slot and the old piece returns to the bag', () => {
  const G = start(8); for (const s of Object.keys(SLOTS)) { const was = G.hero.gear[s], i = E.makeGear(G, 2, s); G.bag.push(i); E.equip(G, i.id); assert.equal(G.hero.gear[s], i); assert.ok(!G.bag.includes(i)); if (was) assert.ok(G.bag.includes(was)); }
});
test('Gerald grows when fed, and his orders are free and cancel huge hits', () => {
  const G = start(10); for (let i = 0; i < 6; i++) { const g = E.makeGear(G, 2, 'hat'); G.bag.push(g); assert.ok(E.feed(G, g.id)); } assert.ok(G.pet.lvl >= 2); G.pet.lvl = Math.max(3, G.pet.lvl); assert.ok(G.ach.includes('fed'));
  force(G, 'mob'); G.battle.ambush = false; const f = G.battle.foes[0]; f.hp = f.max = 500; f.intent = 'slam'; f.next = null; G.pet.charge = 4; assert.ok(E.act(G, { t: 'pet', id: 'object' }).err); G.pet.charge = 5; const hp = G.hero.hp;
  assert.ok(E.act(G, { t: 'pet', id: 'object', target: 0 }).ev.length); assert.equal(f.intent, 'lost'); assert.equal(G.battle.turn, 1); assert.equal(G.pet.charge, 0); assert.equal(G.hero.hp, hp);
  G.battle.foes = [f]; E.act(G, { t: 'guard' }); assert.equal(G.hero.hp, hp); assert.equal(G.pet.charge, 2);
  G.pet.charge = 5; f.hp = 1; const r = E.act(G, { t: 'pet', id: 'bite', target: 0 }); assert.equal(r.ev.at(-1).end, 'win'); assert.equal(G.battle, null);
});
test('every room next door can be reached', () => {
  for (let s = 1; s < 40; s++) { const G = start(s); const x = E.exits(G); assert.ok(x.inside && x.list.length); for (const o of x.list) { const r = G.map.rooms[o.room]; assert.ok(E.path(G, r.cx, r.cy, true)); } }
});
test('every order of every pet works, for free, and never on an empty meter', () => {
  for (const [k, p] of Object.entries(PETS)) for (const id of Object.keys(p.orders)) {
    const G = start(21, 'medic', k); G.pet.lvl = 5; force(G, 'mob'); const f = G.battle.foes[0]; G.battle.foes = [f]; f.hp = f.max = 900; f.def = 40; f.sh = 0; f.intent = 'slam'; f.next = null; G.battle.st = { poison: 3 }; G.hero.hp = 10; G.hero.mp = 0; G.pet.charge = 5;
    const x = p.orders[id].fx, r = E.act(G, { t: 'pet', id, target: 0 }); assert.ok(r.ev?.length, k + id); assert.equal(G.battle.turn, 1); assert.ok(E.act(G, { t: 'pet', id, target: 0 }).err);
    if (x.dmg) assert.ok(f.hp < 900); if (x.cancel) assert.equal(f.intent, 'lost'); if (x.shred) assert.equal(f.def, 20); if (x.heal) assert.ok(G.hero.hp > 10); if (x.cure) assert.deepEqual(G.battle.st, {}); if (x.shield) assert.ok(G.battle.sh > 0); if (x.mp) assert.ok(G.hero.mp > 0);
  }
});
test('the frog swallows weakened ordinary enemies but not bosses', () => {
  const G = start(22, 'medic', 'frog'); G.pet.lvl = 3; force(G, 'mob'); const f = G.battle.foes[0]; G.battle.foes = [f]; f.max = 1000; f.hp = 390; G.pet.charge = 5; assert.equal(E.act(G, { t: 'pet', id: 'gulp', target: 0 }).ev.at(-1).end, 'win');
  const B = start(23, 'medic', 'frog'); B.pet.lvl = 3; B.map.e = B.map.e.filter(e => e.k !== 'warden'); force(B, 'boss'); const b = B.battle.foes[0]; b.max = 1000; b.hp = 100; B.pet.charge = 5; E.act(B, { t: 'pet', id: 'gulp', target: 0 }); assert.ok(b.hp > 0);
});
test('hearing a whole story earns one gift', () => {
  const G = start(24), n = G.bag.length; assert.equal(E.listen(G, 0), null); assert.equal(E.listen(G, 0), null); assert.equal(E.listen(G, 1), null); assert.ok(E.listen(G, 2)); assert.equal(G.bag.length, n + 1); assert.equal(E.listen(G, 2), null); assert.ok(G.ach.includes('lore'));
});
test('nobody stands in a doorway or splits a room, on any floor, even in older saves', () => {
  const bad = G => G.map.e.filter(e => ['shop', 'lore', 'bed'].includes(e.k)).some(e => E.DIRS.some(([a, b]) => E.at(G, e.x + a, e.y + b) && !E.inRoom(G.map.safe, e.x + a, e.y + b)));
  for (let s = 1; s <= 80; s++) for (const f of [1, 2, 5, 9]) { const G = start(s); G.floor = f; E.makeFloor(G); assert.ok(!bad(G), `seed ${s} floor ${f}`); }
});
test('every monster has an entry, every box a reason, every attack an effect', () => {
  const names = FLOORS.flatMap(f => [...f.mobs, ...minis(f), f.boss]); assert.equal(new Set(names.map(m => m[0])).size, 85); for (const m of names) { assert.ok(BESTIARY[m[0]]?.length > 60, m[0]); assert.ok(FX.includes(foeFx(m[1], 'attack'))); }
  for (const a of ACHIEVEMENTS) { assert.ok(HOW[a[0]], a[0]); assert.ok(!did(a[0]).startsWith('undefined') && did(a[0]) !== HOW[a[0]], a[0]); }
  for (const k in SKILLS) assert.ok(SKILL_FX[k], k); for (const k in CLASSES) { assert.ok(ATTACK_FX[k]); assert.ok(CLASSES[k].costume); npc(CLASSES[k].look); } assert.equal(new Set(Object.values(CLASSES).map(c => c.look + c.pal)).size, 8);
  assert.equal(MUSIC.length, 9); assert.equal(BOSS_MUSIC.length, 9); for (const m of BOSS_MUSIC) for (const k of ['riff', 'drum', 'hook']) assert.equal(m[k].length, 16);
});
test('skills level up with use, and get stronger and cheaper', () => {
  const G = start(31, 'hedge'), a = E.skill(G, 'hedge'); assert.equal(a.lvl, 1); force(G, 'mob'); G.battle.ambush = false; const f = G.battle.foes[0]; f.hp = f.max = 9999; G.hero.sk.hedge = SKILL_USES[1] - 1; G.hero.mp = 99;
  const r = E.act(G, { t: 'skill', id: 'hedge', target: 0 }); assert.ok(r.ev.some(e => e.up)); assert.equal(E.skill(G, 'hedge').lvl, 2); assert.ok(E.skill(G, 'hedge').mult > a.mult);
  G.hero.sk.hedge = SKILL_USES[4]; const m = E.skill(G, 'hedge'); assert.equal(m.lvl, 5); assert.equal(m.mp, a.mp - 2); assert.ok(G.ach.includes('master') || (E.act(G, { t: 'guard' }), G.ach.includes('master')));
});
test('pets grow from winning, and boxes say what earned them', () => {
  const G = start(32); G.map.e = G.map.e.filter(e => e.k !== 'mob'); force(G, 'warden'); G.battle.foes = [G.battle.foes[0]]; const n = G.battle.foes[0].name; G.battle.foes[0].hp = 1; G.battle.foes[0].spd = -99; G.battle.ambush = false; const x = G.pet.xp; let last = E.act(G, { t: 'attack', target: 0 }).ev.at(-1); if (last.end === 'bye') last = E.act(G, { t: 'bye', id: 'go' }).ev.at(-1); assert.equal(last.end, 'win'); assert.equal(G.pet.xp, x + 3);
  assert.ok(n && last.loot.some(i => i.kind === 'gear' && i.rar >= 1), 'wardens drop better things'); assert.equal(G.boxes.length, 0); assert.ok(G.news.some(b => b.how === 'Defeated your first monster' && b.coins));
  G.boxes = [{ tier: 'bronze', why: ACHIEVEMENTS[0][1], floor: 1 }, { tier: 'gold', why: 'Boss defeated', floor: 1 }]; E.migrate(G); assert.equal(G.boxes[0].how, did(ACHIEVEMENTS[0][0])); assert.equal(G.boxes[1].how, 'Boss defeated');
});
/** A fight with one named monster, on the floor it belongs to. */
const meet = (name, seed = 40, c = 'medic', p = 'goose') => {
  const G = start(seed, c, p), f = FLOORS.findIndex(F => [...F.mobs, ...minis(F), F.boss].some(m => m[0] === name)); G.floor = f + 1; E.makeFloor(G); G.map.twist = null; const F = FLOORS[f], tier = F.boss[0] === name ? 'boss' : F.warden[0] === name ? 'warden' : 'mob';
  if (tier === 'boss') G.map.e = G.map.e.filter(e => e.k !== 'warden'); force(G, tier); if (!G.battle) throw Error('no fight with ' + name); const t = G.battle.foes[0]; Object.assign(t, { name, spr: [...F.mobs, ...minis(F), F.boss].find(m => m[0] === name)[1], spd: -99, atk: 1 }); G.battle.foes = [t]; G.battle.ambush = false; G.hero.hp = 9999; return [G, t];
};
const odd = (G, k) => { const i = ODD[k] ? E.makeOdd(G, k) : E.makeUse(G, k); G.bag.push(i); return i; };
test('new content points at things that exist', () => {
  const look = l => assert.ok(PARTS.hat[l[0]] && PARTS.face[l[1]] && PARTS.body[l[2]], String(l));
  for (const o of Object.values(ODD)) assert.ok(SPRITES[o.pic[0]], o.name); for (const w of WANDERERS) look(w.look); for (const e of EVENTS) e.pic.look ? look(e.pic.look) : assert.ok(SPRITES[e.pic.spr], e.id); for (const l of Object.values(ODDFOES)) for (const m of l) assert.ok(SPRITES[m[1]], m[0]);
  assert.deepEqual(Object.keys(SECRETS).sort(), FLOORS.map(f => f.boss[0]).sort()); for (const [b, l] of Object.entries(SECRETS)) for (const x of l) assert.ok(x.id && x.name && x.win && x.hint && ((x.n || 1) < 2 || x.step) && (x.item || x.order || x.say || x.quiet), b + ' ' + x.id);
  for (const d of Object.values(DRAWER)) { if (d.cls) assert.ok(CLASSES[d.cls].lock); if (d.pet) assert.ok(PETS[d.pet].lock); }
});
test('every floor hides one room, with a boss item in it, and its wall opens', () => {
  for (let s = 1; s <= 20; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); const S = G.map.secret; assert.ok(S, `seed ${s} floor ${f}`); assert.equal(G.map.t[S.y * E.W + S.x], 0); assert.ok(ODD[S.item]); assert.match(E.whereSecret(G), /^to the (north|south|east|west)/);
    G.map.x = S.fx; G.map.y = S.fy; G.map.e = G.map.e.filter(e => e.x !== S.fx || e.y !== S.fy); assert.ok(E.step(G, S.x - S.fx, S.y - S.fy).secret); assert.equal(G.s.rooms, 1); const c = G.map.e.find(e => e.k === 'cache'); assert.ok(E.path(G, c.x, c.y, true)); assert.equal(force(G, 'cache').got[0].key, S.item); assert.equal(E.whereSecret(G), null);
  }
});
test('two locals, sometimes an odd visitor, and two strange rooms per floor, none in a doorway', () => {
  for (let s = 1; s <= 40; s++) for (const f of [1, 4, 8]) { const G = start(s); G.floor = f; E.makeFloor(G); const l = G.map.e.filter(e => e.k === 'npc'), odd = l.filter(e => !WANDERERS[e.w].f); assert.ok(odd.length <= 1 && l.length >= 3 + odd.length); for (const e of l) assert.ok(G.map.haven.includes(E.roomAt(G, e.x, e.y + E.inWall(e))), 'at home'); assert.equal(G.map.e.filter(e => e.k === 'event').length, 2);
    for (const e of G.map.e.filter(e => ['npc', 'event'].includes(e.k))) { const up = E.inWall(e), r = G.map.rooms.find(r => E.inRoom(r, e.x, e.y + up)); assert.ok(r); if (up) { assert.ok(!E.at(G, e.x, e.y), 'on the wall'); assert.ok(E.path(G, e.x, e.y, true)); } else assert.ok(!E.DIRS.some(([a, b]) => E.at(G, e.x + a, e.y + b) && !E.inRoom(r, e.x + a, e.y + b))); } }
});
test('items do things to monsters: every written reaction works on ordinary ones', () => {
  for (const F of FLOORS) for (const [name, spr] of F.mobs) for (const k in REACT) { const R = REACT[k][name] || REACT[k][spr]; if (!R || k === 'gear') continue;
    const [G, f] = meet(name), i = odd(G, k), r = E.act(G, { t: 'give', id: i.id, target: 0 }), e = r.ev.find(e => e.react); assert.ok(e, name + ' ' + k); assert.equal(e.react, R[0]); assert.deepEqual(e.learn, [name, k, R[0]]); assert.ok(!G.bag.includes(i)); assert.ok(!/[{}]|undefined/.test(r.ev.map(e => e.m || '').join()), e.m);
    if (['break', 'friend', 'scare'].includes(R[0])) assert.equal(r.ev.at(-1).end, 'win'); if (R[0] === 'friend') assert.equal(G.s.friends, 1); }
});
test('an item that does nothing is kept, and spare gear can be thrown', () => {
  const name = FLOORS[0].mobs[0][0], [G, f] = meet(name), k = Object.keys(ODD).find(k => !REACT[k][name] && !REACT[k][f.spr]), i = odd(G, k); f.hp = f.max = 9999; assert.ok(E.act(G, { t: 'give', id: i.id, target: 0 }).ev.some(e => e.shrug)); assert.ok(G.bag.includes(i)); assert.equal(G.battle.turn, 2);
  const g = E.makeGear(G, 2, 'weapon'); G.bag.push(g); E.act(G, { t: 'give', id: g.id, target: 0 }); assert.ok(!G.bag.includes(g)); assert.ok(E.act(G, { t: 'give', id: 98765, target: 0 }).err);
});
test('every boss can be beaten in every secret way', () => {
  for (const [name, l] of Object.entries(SECRETS)) for (const x of l) {
    const pet = x.order?.split(':')[0] || 'goose', [G, f] = meet(name, 41, 'medic', pet); G.pet.lvl = 5; f.max = f.hp = 1e5; if (x.below) f.hp = Math.floor(f.max * x.below) - 9; f.def = 1e6; let end;
    for (let n = 0; n < 60 && !end; n++) { G.hero.hp = 9999; if (x.below) f.hp = Math.min(f.hp, Math.floor(f.max * x.below) - 9); if (!x.quiet) G.battle.quiet = 0; let a = { t: 'guard' };
      if (x.item) a = { t: 'give', target: 0, id: odd(G, x.item === 'gear' ? 'snack' : x.item).id }; if (x.item === 'gear') { const g = E.makeGear(G, 1, 'hat'); G.bag.push(g); a.id = g.id; }
      if (x.say) a = { t: 'talk', id: 'sec:' + x.id, target: 0 }; if (x.order) { G.pet.charge = 5; const o = x.order.split(':')[1]; a = { t: 'pet', target: 0, id: o === '*' ? Object.keys(PETS[pet].orders).find(k => PETS[pet].orders[k].fx.dmg) : o }; }
      const r = E.act(G, a); if (r.err && /[Oo]nce/.test(r.err)) G.battle.fetched = false; else assert.ok(!r.err, `${name} ${x.id}: ${r.err}`); const q = r.ev?.at(-1); if (q?.end) end = q; }
    assert.equal(end?.end, 'win', `${name}: ${x.id}`); assert.equal(end.trick.id, x.id); assert.equal(G.s.tricks, 1); assert.ok(G.map.e.some(e => e.k === 'stairs')); assert.ok(G.boxes.some(b => b.tier === 'gold'));
  }
});
test('talking: each monster likes one thing and hates another', () => {
  for (const m of FLOORS.flatMap(F => F.mobs)) { const o = E.mood(m[0]); assert.ok(TALK[o.good] && TALK[o.bad] && o.good !== o.bad); }
  const name = FLOORS[0].mobs[0][0], [G, f] = meet(name), o = E.mood(name); f.hp = f.max = 500; E.act(G, { t: 'talk', id: o.good, target: 0 }); assert.equal(E.act(G, { t: 'talk', id: o.good, target: 0 }).ev.at(-1).end, 'win'); assert.equal(G.s.friends, 1);
  const [H, g] = meet(name), a = g.atk = 100; E.act(H, { t: 'talk', id: o.bad, target: 0 }); assert.ok(g.atk > a);
});
test('levels are shown and rise with depth', () => {
  let last = 0; for (let f = 1; f <= 9; f++) { const G = start(50); G.floor = f; E.makeFloor(G); const l = k => G.map.e.find(e => e.k === k).foes[0].lvl; for (const e of G.map.e) for (const x of e.foes || []) assert.ok(Number.isInteger(x.lvl) && x.lvl > 0); assert.ok(l('boss') > last && l('boss') > l('mob') - 1); last = l('boss'); }
});
test('people can be fought, run from, and made up with, and it raises prices', () => {
  const G = start(51); G.map.twist = null; const e = G.map.e.find(e => e.k === 'shop'), p = G.map.shop.length; assert.ok(E.pickFight(G, e)); assert.equal(G.battle.tier, 'npc'); assert.ok(E.fleeChance(G) > 0); const f = G.battle.foes[0]; f.hp = 1; f.spd = -99; f.def = 0; G.hero.hp = 9999;
  let r; for (let i = 0; i < 9 && G.battle; i++) r = E.act(G, { t: 'attack', target: 0 }); assert.equal(r.ev.at(-1).end, 'win'); assert.equal(G.map.shop.length, 0); assert.ok(p > 0); assert.ok(!G.map.e.includes(e)); assert.equal(G.s.brawls, 1); assert.equal(E.nextCall(G), -1); assert.ok(E.callOf(G, -1).text.includes(f.name));
  const w = G.map.e.find(e => e.k === 'npc'); G.pending = []; assert.ok(E.pickFight(G, w)); for (let i = 0; i < 40 && G.battle; i++) { G.hero.hp = 9999; r = E.act(G, { t: 'talk', id: 'sorry', target: 0 }); } assert.equal(r.ev.at(-1).end, 'peace'); assert.ok(G.map.e.includes(w)); assert.ok(E.valid(JSON.parse(JSON.stringify(G)))); assert.ok(E.decode(E.encode(G)));
});
test('every strange room and phone call resolves, whatever you pick', () => {
  for (const [v, opts] of [...EVENTS.map(v => [v, v.opts]), ...[...CALLS, MEANCALL].map(c => [null, c.opts])]) for (const o of opts) for (let s = 1; s < 12; s++) {
    const G = start(s); G.pending = []; G.gold = 999; let e; if (v) { e = G.map.e.find(e => e.k === 'event'); e.ev = v.id; } const r = E.decide(G, o, e); assert.ok(r.say); assert.ok(!/undefined|NaN|[{}]/.test(r.say + r.notes.join() + r.got.map(i => i.name).join()), v?.id); assert.ok(G.hero.hp >= 1 && G.gold >= 0); if (r.fight) assert.ok(G.battle); else if (e) assert.ok(!G.map.e.includes(e)); assert.ok(E.decode(E.encode(G)), 'still saves');
  }
  const G = start(1); G.gold = 0; const paid = EVENTS.flatMap(v => v.opts).find(o => o.need); assert.equal(E.decide(G, paid, G.map.e.find(e => e.k === 'event')), null);
});
test('scary stairs, twists, unlocks and hardcore', () => {
  const G = start(52), H = JSON.parse(JSON.stringify(G)); for (const [g, hard] of [[G, false], [H, true]]) { g.map.e.push({ id: 9999, k: 'stairs', x: 1, y: 1 }); g.map.e = g.map.e.filter(e => e.k !== 'boss'); E.descend(g, hard); } const lv = g => g.map.e.find(e => e.k === 'boss').foes[0]; assert.ok(H.map.hard && !G.map.hard); assert.equal(lv(H).lvl, lv(G).lvl + 2); assert.equal(H.s.hard, 1); assert.ok(TWISTS[G.map.twist]);
  const plain = E.newGame(1); assert.ok(!plain.pending[0].o.includes('vacuum') && !plain.pending[1].o.includes('ghost')); const all = E.newGame(1, { extra: Object.keys(DRAWER) }); assert.ok(all.pending[0].o.includes('vacuum') && all.pending[1].o.includes('robot') && all.pending[1].o.includes('ghost')); assert.ok(all.bag.length > plain.bag.length);
  const hc = E.newGame(7, { hardcore: true }); assert.equal(hc.mode, 'hardcore'); assert.equal(E.newGame(7).mode, 'normal'); assert.ok(E.bedCost(hc) > 0 && E.bedCost(plain) === 0); assert.ok(E.socks(plain) >= 1 && E.score(plain) > 0);
  const N = E.newGame(53, { hardcore: true }); E.choose(N, 'goose'); E.choose(N, 'bouncer'); N.extra = ['note']; force(N, 'mob'); N.hero.hp = 1; N.battle.foes[0].hp = 9999; N.battle.foes[0].atk = 999; for (let i = 0; i < 9 && !N.s.note; i++) E.act(N, { t: 'attack', target: 0 }); assert.ok(N.s.note && !N.dead);
});
test('rule perks change the rules', () => {
  const [G] = meet(FLOORS[0].mobs[0][0]); G.hero.perks.leash = 1; assert.ok(E.act(G, { t: 'guard' }).err); G.hero.hp = 20; G.battle.foes[0].hp = 9999; G.hero.perks.toxic = 1; G.battle.st = { poison: 3 }; G.battle.foes[0].st.stun = 3; E.act(G, { t: 'attack', target: 0 }); assert.ok(G.hero.hp > 20);
  const a = start(54), b = E.stats(a); a.hero.perks.glass = 1; const c = E.stats(a); assert.ok(c.atk > b.atk && c.hp < b.hp);
});
test('every floor has a game and a puzzle, and all of them come up', () => {
  const seen = new Set(); for (let s = 1; s <= 12; s++) { const G = start(s), mine = []; for (let f = 1; f <= 9; f++) { if (f > 1) { G.floor = f; E.makeFloor(G); } const l = G.map.e.filter(e => e.k === 'game'); mine.push(...l.map(e => e.g)); for (const e of l) assert.equal(R.GAMES[e.g].f, f, 'it belongs here'); assert.deepEqual(l.map(e => R.GAMES[e.g].kind).sort(), ['play', 'puzzle'], `seed ${s} floor ${f}`); l.forEach(e => { seen.add(e.g); assert.ok(E.path(G, e.x, e.y, true)); }); } assert.equal(new Set(mine).size, 18, 'no repeats'); } assert.equal(seen.size, Object.keys(R.GAMES).length);
  for (const g of Object.values(R.GAMES)) { if (g.by) npc(g.by.look); if (/“/.test(g.text) && g.kind === 'play') assert.ok(g.by || g.pic.look, `${g.name}: somebody is there to say it`); }
  for (const g of Object.values(R.GAMES)) g.pic.look ? npc(g.pic.look) : assert.ok(SPRITES[g.pic.spr], g.name);
});
test('games pay out by grade, useful or not, and can be resumed once', () => {
  const kinds = new Set(); for (const k in R.GAMES) for (let grade = 0; grade < 4; grade++) for (let s = 1; s < 9; s++) {
    const G = start(s); G.floor = s; G.map.e = G.map.e.filter(e => e.k !== 'game'); const e = { id: 9e4, k: 'game', g: k, x: 1, y: 1 }; G.map.e.push(e); assert.ok(E.startGame(G, e) && E.startGame(G, e) && !E.startGame(G, e)); const n = G.gold, r = E.endGame(G, e, grade, k === 'fish' ? Object.keys(R.CATCH).slice(s % 7, s % 7 + grade) : []);
    assert.ok(!G.map.e.includes(e)); assert.equal(E.endGame(G, e, 3), null); assert.ok(r.got.length || r.notes.length); assert.ok(!/undefined|NaN/.test(r.notes.join() + r.got.map(i => i.name).join())); assert.ok(E.decode(E.encode(G))); if (grade && k !== 'fish') assert.ok(G.gold > n); if (grade === 3) assert.equal(G.s.perfect, 1); r.got.forEach(i => kinds.add(ODD[i.key]?.junk ? 'junk' : i.kind)); }
  assert.deepEqual([...kinds].sort(), ['gear', 'junk', 'odd', 'use']); const G = start(3); for (let i = 0; i < 300; i++) assert.ok(!ODD[E.oddFor(G).key].junk, 'junk never replaces a useful odd item');
});
test('checkers follows the rules and always finishes', () => {
  const at = (l) => { const b = Array(36).fill(0); for (const [i, p] of l) b[i] = p; return b; };
  assert.equal(R.moves(R.board(), 1).length, 5); assert.deepEqual(R.moves(at([[25, 1], [20, -1], [27, 1]]), 1).map(m => m.cap), [[20], [20]], 'must jump'); const two = R.moves(at([[30, 1], [25, -1], [15, -1]]), 1)[0]; assert.deepEqual(two, { path: [30, 20, 10], cap: [25, 15] }); assert.equal(R.play(at([[8, 1]]), { path: [8, 1], cap: [] })[1], 2, 'reaching the far side makes a king');
  let wins = 0; for (let s = 1; s <= 60; s++) { const r = R.dice(s); let b = R.board(), side = 1, n = 0; for (; n < 300; n++, side = -side) { const l = R.moves(b, side); if (!l.length) { if (side < 0) wins++; break; } const m = side > 0 ? r.mix(l).sort((a, c) => c.cap.length - a.cap.length)[0] : R.reply(b, -1, 5, r); assert.ok(l.some(o => String(o.path) === String(m.path))); b = R.play(b, m); } } assert.ok(wins > 12, `even careless play wins sometimes (${wins} of 60)`);
});
test('puzzles can always be solved, and the hints are true', () => {
  for (let s = 1; s <= 200; s++) { const r = R.dice(s), f = s % 9 + 1; let b = R.fuses(r, f); assert.notEqual(b, 511); const k = R.solve(b); assert.ok(k.length && k.length <= 4); for (const i of k) b ^= R.PRESS[i]; assert.equal(b, 511);
    const p = R.pipes(r); assert.ok(R.wet(p.t).size < 16); assert.equal(R.wet(p.done).size, 16);
    for (const [k, make] of Object.entries(R.ROOMS)) { const o = make(r); assert.equal(o.code.length, 3); assert.ok(o.code.every((c, i) => o.wheels[i][c] !== undefined), k); assert.equal(o.hints.length, 3); assert.ok(o.hints[2].includes(o.code.map((c, i) => o.wheels[i][c]).join(', ')), k); for (const t of o.things) { assert.ok(SPRITES[t.pic[0]], t.name); if (t.needs) assert.ok(o.things.some(u => u.gives === t.needs)); } }
} });
test('everything from the laundry chute can be caught', () => {
  for (let s = 1; s <= 300; s++) { const l = R.chute(R.dice(s), s % 9 + 1), good = l.filter(d => d.k !== 'brick'); assert.ok(good.length > 20 && l.some(d => d.k === 'brick')); for (let i = 1; i < good.length; i++) { const a = good[i - 1], b = good[i], gap = b.t + b.s - a.t - a.s; assert.ok(gap > 0 && Math.abs(b.x - a.x) / 2.6 < gap + .08, `seed ${s}: ${Math.abs(b.x - a.x).toFixed(2)} in ${gap.toFixed(2)}`); } const all = good.reduce((t, d) => t + R.CHUTE[d.k], 0); assert.equal(R.chuteGrade(all, l), 3); assert.equal(R.chuteGrade(0, l), 0); }
});
const befriend = (who, seed = 60) => { const G = start(seed); G.floor = 3; E.makeFloor(G); G.map.twist = null; G.map.e = G.map.e.filter(e => !['ally', 'lost'].includes(e.k)); const e = { id: 8e4, k: 'ally', a: who, x: 1, y: 1 }; G.map.e.push(e); return [G, e]; };
test('people join after a favour, take hits, cannot be healed, and leave', () => {
  for (const [k, d] of Object.entries(ALLIES)) { npc(d.look); const [G, e] = befriend(k); if (d.quest.t === 'fish') G.bag.push(E.makeUse(G, 'trout')); if (d.quest.t === 'item') { assert.ok(SPRITES[d.quest.pic[0]]); assert.equal(E.recruit(G, e), null); G.map.found = 1; } if (d.quest.t === 'game') { assert.equal(E.recruit(G, e), null); assert.equal(E.favour(G, e), 'ask'); const g = G.map.e.find(o => o.k === 'game'); E.endGame(G, g, 1); assert.equal(E.favour(G, e), 'done'); }
    assert.ok(E.recruit(G, e)); assert.equal(G.ally.a, k); assert.equal(G.s.allies, 1); assert.ok(!G.map.e.includes(e)); assert.ok(E.decode(E.encode(G))); if (k === 'wizard') continue;
    const hp = G.ally.hp -= 5; G.pending = []; for (const i of ['burrito', 'soap']) { const u = E.makeUse(G, i); G.bag.push(u); E.useItem(G, u.id); } E.rest(G); assert.equal(G.ally.hp, hp, 'no healing');
    force(G, 'mob'); const f = G.battle.foes[0]; G.battle.foes = [f]; let helped = 0, bye = 0; for (let n = 0; n < 200 && G.ally && G.battle; n++) { f.hp = f.max = 1e5; G.hero.hp = 9999; const r = E.act(G, { t: 'attack', target: 0 }); helped += r.ev.filter(e => e.helper).length; bye += r.ev.filter(e => e.bye).length; assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); } assert.ok(helped > 0, k); assert.equal(G.ally, null); assert.equal(bye, 1); }
  const [G, e] = befriend('tony'); done(G); G.map.e = G.map.e.filter(o => o.k !== 'game'); G.gold = 0; assert.equal(E.favour(G, e), 'pay'); assert.equal(E.recruit(G, e, true), null); G.gold = 999; assert.ok(E.recruit(G, e, true)); assert.equal(G.gold, 999 - E.bribe(G));
});
test('lost things are somewhere on the same floor, and picking one up counts', () => {
  let n = 0; for (let s = 1; s < 60; s++) { const G = start(s); G.floor = 3; E.makeFloor(G); const a = G.map.e.find(e => e.k === 'ally'); if (!a || ALLIES[a.a].quest.t !== 'item') continue; n++; const l = G.map.e.find(e => e.k === 'lost'); assert.equal(l.a, a.a); assert.ok(force(G, 'lost').loot); assert.equal(E.favour(G, a), 'done'); } assert.ok(n > 5);
});
test('the wizard: always on floor 2, sits out small fights, wipes out six, slips on a rat', () => {
  for (let s = 1; s <= 40; s++) { const G = start(s); G.floor = 2; E.makeFloor(G); assert.equal(G.map.e.filter(e => e.k === 'ally' && e.a === 'wizard').length, 1); }
  { const [G, e] = befriend('wizard'); E.recruit(G, e); G.pending = []; force(G, 'warden'); assert.ok(!G.battle.enter); G.battle = null; force(G, 'mob'); const hp = G.battle.foes[0].hp; assert.ok(E.act(G, { t: 'enter' }).ev.some(e => /ONE monster/.test(e.m))); assert.equal(G.battle.foes[0].hp, hp); assert.equal(G.ally.fights, 0, 'he is waiting for something worth it'); }
  let shows = 0, next = 0; for (let s = 1; s <= 60; s++) {
    const G = start(s); G.floor = 2; E.makeFloor(G); G.map.twist = null; delete G.map.call; G.pending = []; const M = G.map, z = M.e.find(e => e.a === 'wizard'); let room = E.roomAt(G, z.x, z.y); const d = E.DIRS.find(([a, b]) => E.roomAt(G, z.x + a, z.y + b) === room && !M.e.some(e => e.x === z.x + a && e.y === z.y + b)); M.x = z.x + d[0]; M.y = z.y + d[1]; assert.ok(E.recruit(G, z)); G.pending = []; room = M.town; [M.x, M.y] = world(2).start;
    const go = (x, y, stop) => { for (let i = 0; i < 90 && !G.battle && !stop?.(); i++) { G.hero.hp = 9999; const p = E.path(G, x, y, true); if (!p?.length) break; const r = E.step(G, p[0][0] - M.x, p[0][1] - M.y); if (r.open || r.msg && !r.moved && !r.loot) break; } }, gang = () => M.e.find(e => e.show === 1);
    for (const k of M.rooms[room].n) { const R = M.rooms[k]; go(R.cx, R.cy, gang); if (gang() || G.battle) break; } if (!gang()) continue; shows++;
    const g = gang(); assert.equal(g.foes.length, 6); assert.ok(g.foes.every(f => f.lvl >= G.hero.lvl + 15)); if (M.rooms[room].n.includes(g.room)) next++; assert.ok(E.decode(E.encode(G)));
    if (G.battle?.show !== 1) { G.battle = null; M.e = M.e.filter(e => e.k !== 'mob' || e === g); go(g.x, g.y); } assert.equal(G.battle.show, 1); assert.ok(G.battle.enter); const xp = G.hero.lvl, r = E.act(G, { t: 'enter' }); assert.ok(r.ev.some(e => e.wipe)); assert.equal(r.ev.at(-1).end, 'win'); assert.ok(G.hero.lvl - xp <= 3, 'a push, not a rocket'); assert.equal(G.ally.fights, 1); G.pending = [];
    const rat = M.e.find(e => e.show === 2); assert.ok(rat && rat.foes[0].lvl === 1, 'a small rat in the doorway'); const here = E.roomAt(G, M.x, M.y), out = M.rooms[here].n.map(k => M.rooms[k]).at(s % 2 ? 0 : -1); M.e = M.e.filter(e => e.k !== 'mob' || e === rat);
    go(out.cx, out.cy); assert.equal(G.battle?.show, 2, `seed ${s}: whichever way you leave`); const n = G.bag.length, q = E.act(G, { t: 'enter' }); assert.ok(q.ev.some(e => e.slip)); assert.equal(G.ally, null); assert.equal(G.s.wizard, 2); assert.equal(G.bag.length, n + 1); assert.match(G.bag.at(-1).name, /Zandorf/); assert.equal(G.battle.foes[0].hp, G.battle.foes[0].max);
    for (let i = 0; i < 30 && G.battle; i++) { G.hero.hp = 999; E.act(G, { t: 'attack', target: 0 }); if (G.battle?.bye) assert.fail('no long goodbye in the middle of the joke'); } assert.ok(!M.e.some(e => e.show));
  } assert.ok(shows >= 58 && next >= 57, `${shows} of 60, ${next} right next door`);
});
test('you can help the monster instead', () => {
  let swaps = 0, all = 0; for (let s = 1; s <= 120; s++) { const G = start(s); G.floor = 2 + s % 8; E.makeFloor(G); G.map.twist = null; const e = G.map.e.find(e => e.k === 'scrap'); if (!e) continue; all++; swaps++;
    const foes = e.foes, name = foes[0].name; assert.ok(E.assist(G, e, true)); assert.equal(G.battle.tier, 'npc'); assert.equal(G.battle.foes[0].name, WANDERERS[e.w].name); assert.equal(G.battle.mate.n, name); assert.ok(E.decode(E.encode(G)));
    if (swaps % 3 === 0) { for (let i = 0; i < 99 && G.battle; i++) { G.hero.hp = 9999; G.battle.foes[0].hp = 999; E.act(G, { t: 'flee' }); } if (!G.battle) assert.ok(e.k !== 'scrap' || e.foes === foes, 'the monster is back where it was'); continue; }
    let buddy = 0, end; for (let i = 0; i < 90 && G.battle; i++) { G.hero.hp = 9999; if (G.battle.bye) { end = E.act(G, { t: 'bye', id: E.byeChoices(G).at(-1).id }).ev.at(-1); continue; } const r = E.act(G, { t: 'attack', target: 0 }); buddy += r.ev.filter(e => e.buddy).length; end = r.ev.at(-1); assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); }
    if (end.end === 'win') { assert.ok(end.loot.length); assert.ok(end.thanks.m); assert.equal(G.s.brawls, 0, 'the shops do not mind'); assert.equal(G.saved.at(-1).n, name); assert.ok(!G.map.e.includes(e)); } }
  assert.ok(swaps > 40);
});
test('the fish is worth keeping: a cat wants it, pets love it, some monsters too', () => {
  const G = start(4), fish = E.makeUse(G, 'trout'); G.pending = []; G.bag.push(fish); const x = [G.pet.lvl, G.pet.xp]; assert.equal(E.petFood(fish), 10); assert.ok(E.feed(G, fish.id)); assert.notDeepEqual([G.pet.lvl, G.pet.xp], x); assert.ok(!G.bag.includes(fish));
  let cats = 0; for (let s = 1; s <= 40; s++) { const G = start(s); G.floor = 4; G.bag.push(E.makeUse(G, 'trout')); E.makeFloor(G); if (G.map.e.some(e => e.a === 'duchess')) cats++; } assert.equal(cats, 40, 'she can smell it');
  const [H, e] = befriend('duchess'); H.map.e = H.map.e.filter(o => o.k !== 'game'); assert.equal(E.favour(H, e), 'pay'); const g = { id: 9e4, k: 'game', g: 'fish', x: 2, y: 2 }; H.map.e.push(g); assert.equal(E.favour(H, e), 'ask'); const r = E.endGame(H, g, 1, ['boot']); assert.ok(r.got.some(i => i.key === 'trout'), 'one bite and you have what she wants'); assert.equal(E.favour(H, e), 'done'); assert.ok(E.recruit(H, e)); assert.ok(!H.bag.some(i => i.key === 'trout'));
});
test('rooms with monsters are creepy, rooms with only people are cozy, and clearing one changes it', () => {
  let cozy = 0; for (let s = 1; s <= 30; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); const at = e => G.map.rooms.findIndex(r => E.inRoom(r, e.x, e.y)); for (const e of G.map.e) if (['mob', 'warden', 'boss'].includes(e.k)) assert.equal(E.feel(G, at(e)), 1); assert.equal(E.feel(G, at(G.map.e.find(e => e.k === 'shop'))), -1); for (const e of G.map.e.filter(e => e.k === 'npc')) if (E.feel(G, at(e)) < 0) cozy++; const m = G.map.e.find(e => e.k === 'boss'), k = at(m); G.map.e = G.map.e.filter(e => at(e) !== k); assert.equal(E.feel(G, k), 0); } assert.ok(cozy > 50, `people usually live somewhere safe (${cozy} of 60)`);
});
test('somebody in trouble can be helped or left', () => {
  const seek = s => { const G = start(s); const e = G.map.e.find(e => e.k === 'scrap'); assert.ok(e, 'always one on floor one'); assert.ok(E.path(G, e.x, e.y, true)); return [G, e]; };
  { const [G, e] = seek(4); assert.equal(force(G, 'scrap').open, 'scrap'); assert.equal(G.battle, null, 'bumping them asks first'); assert.ok(E.assist(G, e)); assert.ok(G.battle.foes[0].hp < G.battle.foes[0].max); assert.ok(E.decode(E.encode(G))); let buddy = 0, end; for (let i = 0; i < 60 && G.battle; i++) { G.hero.hp = 999; const r = E.act(G, { t: 'attack', target: 0 }); buddy += r.ev.filter(e => e.buddy).length; end = r.ev.at(-1); assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); } assert.ok(end.thanks && end.loot.length); assert.equal(G.s.helped, 1); assert.equal(e.k, 'npc'); assert.ok(e.thanks && G.map.e.includes(e)); assert.ok(E.askNpc(G, e, 'boss')); assert.ok(G.ach.includes('help')); }
  { const [G, e] = seek(5); assert.ok(E.assist(G, e)); for (let i = 0; i < 99 && G.battle; i++) { G.hero.hp = 999; G.battle.foes[0].hp = 999; E.act(G, { t: 'flee' }); } assert.equal(e.k, 'scrap', 'running away leaves them to it'); }
  const how = new Set(); for (let s = 1; s <= 30; s++) { const [G, e] = seek(s); E.leaveScrap(G, e); assert.equal(e.k, 'scrap'); G.map.e = [e]; const r = G.map.rooms.reduce((a, b) => Math.hypot(b.cx - e.x, b.cy - e.y) > Math.hypot(a.cx - e.x, a.cy - e.y) ? b : a); G.map.x = r.cx; G.map.y = r.cy; let msg; for (let i = 0; i < 12; i++) msg = E.step(G, 0, 0).msg || msg; assert.ok(msg); how.add(e.k); assert.ok(E.decode(E.encode(G))); if (e.k === 'mob') { G.pending = []; force(G, 'mob'); G.battle.foes.forEach(f => f.hp = 1); let end; for (let i = 0; i < 30 && G.battle; i++) { G.hero.hp = 999; end = E.act(G, { t: 'attack', target: 0 }).ev.at(-1); } assert.ok(end.loot.length >= 1, 'it kept their things'); } } assert.deepEqual([...how].sort(), ['mob', 'npc']);
});
test('every person can be fought, and things cannot', () => {
  const G0 = start(9), list = [...Object.keys(R.GAMES).map(g => ({ k: 'game', g })), ...Object.keys(ALLIES).map(a => ({ k: 'ally', a })), ...EVENTS.map(v => ({ k: 'event', ev: v.id })), { k: 'shop' }, { k: 'lore' }, { k: 'npc', w: 3 }]; for (const [f, l] of [[3, { k: 'casino', t: 'bj' }], [6, { k: 'casino', t: 'rl' }], [7, { k: 'smith' }]]) { const G = onFloor(9, f), e = G.map.e.find(e => e.k === l.k && e.t === l.t); assert.ok(E.pickFight(G, e)); G.battle.foes[0].hp = 1; const gold = G.gold; for (let i = 0; i < 60 && G.battle; i++) { G.hero.hp = 9999; E.act(G, { t: 'attack', target: 0 }); } assert.ok(!G.map.e.includes(e) && G.gold > gold); if (l.k === 'smith') assert.ok(G.bag.some(i => i.rar === 4) && !G.map.forge.length); } let people = 0;
  for (const l of list) { const G = start(9), e = { id: 7e5, x: 1, y: 1, ...l }; G.map.e.push(e); const n = E.who(G, e); if (!n) { assert.equal(E.pickFight(G, e), false); continue; } people++; assert.ok(E.pickFight(G, e), JSON.stringify(l)); assert.equal(G.battle.tier, 'npc'); assert.ok(SPRITES[G.battle.foes[0].spr] || npc(n.look)); if (l.a === 'wizard') { const r = E.act(G, { t: 'enter' }); assert.equal(r.ev.at(-1).end, 'win'); assert.equal(G.s.wizard, 2); assert.ok(G.bag.some(i => /Zandorf/.test(i.name)), 'he slips on his own'); } else { G.battle.foes[0].hp = 1; for (let i = 0; i < 40 && G.battle; i++) { G.hero.hp = 999; E.act(G, { t: 'attack', target: 0 }); } } assert.ok(!G.battle && !G.map.e.includes(e)); assert.equal(G.s.brawls, 1); assert.ok(E.decode(E.encode(G))); }
  assert.ok(people >= 7 + 8 + 3 + 3, `${people} people`); assert.ok(G0);
});
test('nobody ever stands across the only way out', () => {
  const cut = G => { const { no, seen } = walk(G); return G.map.t.some((t, i) => i < E.TOP * E.W && t === 1 && !no.has(i) && !seen.has(i) && !inArena(G, { x: i % E.W, y: Math.floor(i / E.W) }) && !G.map.e.some(e => e.k === 'gate' && Math.abs(e.x - i % E.W) + Math.abs(e.y - Math.floor(i / E.W)) === 1)); };
  let bad = 0; for (let s = 1; s <= 900; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); if (cut(G)) bad++; } assert.equal(bad, 0);
});
const doom = (G, k, id, s) => { G.map.twist = null; const e = G.map.e.find(e => e.k === k); G.pending = []; G.hero.hp = 9999; if (k === 'npc') E.pickFight(G, e); else { e.foes.length = 1; force(G, k); } G.map.twist = null; const f = G.battle.foes[0]; f.hp = 0; G.battle.bye = { s, f: 0 }; G.wept.push(s); return [e, f, E.act(G, { t: 'bye', id })]; };
test('sad endings: every scene is playable, survives saving, and pays out', () => {
  for (const [k, s] of Object.entries(FAREWELLS)) { assert.ok(CHOICES[s.k] && s.beats.length > 1, k); for (const [p, t] of s.beats) assert.ok(['kneel', 'up', 'down', 'reach', 'still', 'ghost', 'kids'].includes(p) && t.length < 150, `${k}: ${t.length} ${t}`); if (s.k === 'babies') assert.ok(s.beats.some(b => b[0] === 'kids'), k); for (const n of s.for || []) assert.ok(BESTIARY[n] || WANDERERS.some(w => w.name === n), n); }
  { const G = start(3), kills = G.s.kills, [e, f, r] = doom(G, 'mob', 'save', 'beg'); assert.equal(r.ev.at(-1).fate, 'save'); assert.ok(!G.map.e.includes(e)); assert.equal(G.saved[0].n, f.name); assert.equal(G.s.mercy, 1); assert.ok(G.s.kills <= kills); assert.ok(E.decode(E.encode(G))); G.map.e = G.map.e.filter(e => e.k !== 'warden'); force(G, 'boss'); G.battle.foes[0].spd = -99; const q = E.act(G, { t: 'attack', target: 0 }); assert.ok(q.ev.some(e => e.owed), 'it comes back for the boss'); assert.equal(G.saved.length, 0); }
  { const G = start(3), [, , r] = doom(G, 'mob', 'end', 'beg'); assert.ok(r.ev.at(-1).loot.length); assert.equal(G.s.cold, 1); }
  { const G = start(4), n = G.bag.filter(i => i.key === 'snack').length, [, , r] = doom(G, 'mob', 'feed', 'party'); assert.equal(r.ev.at(-1).fate, 'feed'); assert.equal(G.bag.filter(i => i.key === 'snack').length - r.ev.at(-1).loot.filter(i => i.key === 'snack').length, n - 1); }
  { const G = start(4); G.bag = []; const [, , r] = doom(G, 'mob', 'feed', 'party'); assert.equal(r.ev.at(-1).fate, 'go', 'no snack, no feeding'); }
  { const G = start(5), [e, , r] = doom(G, 'npc', 'save', 'spare'); assert.equal(r.ev.at(-1).end, 'peace'); assert.ok(G.map.e.includes(e)); assert.equal(G.s.brawls, 0); }
});
test('sad endings turn up often enough to matter, not so often they wear out', () => {
  let wins = 0, sad = 0; const seen = new Set(); for (let s = 1; s <= 220; s++) { const G = start(s); for (let i = 0; i < 25; i++) { if (i % 5 === 0) { G.floor = (s + i / 5) % 9 + 1; E.makeFloor(G); } G.pending = []; G.battle = null; if (!G.map.e.some(e => e.k === 'mob')) continue; force(G, 'mob'); for (let n = 0; n < 60 && G.battle; n++) { G.hero.hp = 9999; G.battle.foes.forEach(f => f.hp &&= 1); if (G.battle.bye) { sad++; seen.add(G.battle.bye.s); const K = E.decode(E.encode(G)); assert.ok(K.battle.bye); } E.act(G, { t: 'attack', target: G.battle.foes.findIndex(f => f.hp > 0) }); } assert.ok(!G.battle); wins++; } } assert.ok(sad / wins > .004 && sad / wins < .02, `${sad} of ${wins}`); assert.ok(seen.size > 9, `${seen.size} scenes`);
});
const onFloor = (s, f) => { const G = start(s); G.floor = f; E.makeFloor(G); G.pending = []; return G; };
test('casinos on 3, 6 and 9, smiths on 4, 7 and 9, always, and all reachable', () => {
  for (let s = 1; s <= 270; s++) {
    const f = s % 9 + 1, G = onFloor(s, f), M = G.map, c = M.e.filter(e => e.k === 'casino'), m = M.e.filter(e => e.k === 'smith'); assert.deepEqual(c.map(e => e.t).sort(), CASINOS[f] ? ['bj', 'rl'] : [], `seed ${s} floor ${f}`); assert.equal(m.length, SMITHS[f] ? 1 : 0, `seed ${s} floor ${f}`);
    for (const e of [...c, ...m]) { assert.ok(E.path(G, e.x, e.y, true), `seed ${s} floor ${f} ${e.k}`); npc(E.who(G, e).look); } if (c.length) { const r = M.rooms[M.den]; assert.ok(!M.e.some(e => ['mob', 'warden', 'boss', 'scrap'].includes(e.k) && E.inRoom(r, e.x, e.y)), 'no monsters in the casino'); assert.equal(E.feel(G, M.den), -1); }
    if (m.length) { assert.deepEqual(M.forge.map(o => o.i.slot).sort(), Object.keys(SLOTS).sort()); for (const o of M.forge) { assert.equal(o.i.rar, 4); assert.ok(!o.i.cursed && o.i.lore && o.p > 300); } }
  }
});
test('a legendary can be bought once, if you can pay', () => {
  const G = done(onFloor(3, 4)); G.gold = 0; assert.equal(E.forge(G, 0), null); G.gold = 1e5; const p = G.map.forge[0].p, i = E.forge(G, 0); assert.ok(i && G.bag.includes(i)); assert.equal(G.gold, 1e5 - p); assert.equal(G.map.forge.length, 6); assert.ok(G.ach.includes('legend')); assert.ok(E.decode(E.encode(G)));
});
test('blackjack is honest: right totals, right pay, no lost or made-up gold', () => {
  assert.equal(total([0, 12]), 21); assert.equal(total([0, 13, 8]), 21); assert.equal(total([9, 11, 1]), 22); assert.ok(natural([0, 9]) && !natural([4, 5, 11]));
  const G = onFloor(8, 3), e = G.map.e.find(e => e.t === 'bj'), b = CASINOS[3].chips[0], seen = {}; let put = 0, back = 0; G.gold = 5000; for (const bad of [0, -5, 1.5, 5001, NaN, '50']) assert.equal(E.deal(G, e, bad), null); { const K = onFloor(8, 3), k = K.map.e.find(e => e.t === 'bj'); K.gold = 123457; assert.ok(E.deal(K, k, 123457), 'no limit'); }
  for (let n = 0; n < 20000; n++) { G.gold = 1000; let H = E.deal(G, e, b); if (n < 50) assert.ok(E.decode(E.encode(G))); if (H.live) assert.equal(E.deal(G, e, b), null, 'one hand at a time'); while (H.live) { const t = total(H.me), d = total([H.it[0]]); if (t >= 10 && t <= 11 && d < 10 && E.canDouble(G, e)) E.play21(G, e, 'double'); else E.play21(G, e, t < 12 || (t < 17 && d > 6) ? 'hit' : 'stand'); } seen[H.r] = (seen[H.r] || 0) + 1; put += H.bet; back += H.pay; assert.equal(new Set([...H.me, ...H.it]).size, H.me.length + H.it.length); if (['win', 'lose', 'push'].includes(H.r) && !natural(H.it)) assert.ok(total(H.it) >= 17); }
  assert.equal(Object.keys(seen).length, 5, JSON.stringify(seen)); assert.ok(back / put > .94 && back / put < 1.03, `returns ${(back / put).toFixed(3)}`); assert.equal(E.play21(G, e, 'hit'), null);
});
test('roulette is honest: every spot returns the same, and bad bets are refused', () => {
  assert.equal(new Set(WHEEL).size, 37); for (const [k, [, on, pay]] of Object.entries(SPOTS)) { let n = 0; for (let i = 0; i < 37; i++) if (on(i)) n++; assert.equal(n * pay, 36, k); }
  const G = done(onFloor(8, 6)), e = G.map.e.find(e => e.t === 'rl'); G.gold = 500; for (const bad of [{}, { red: -5 }, { red: 1e6 }, { nope: 5 }, { constructor: 5 }, { red: 1.5 }]) assert.equal(E.spin(G, e, bad), null); const hit = Array(37).fill(0); let pay = 0; const N = 37000; for (let i = 0; i < N; i++) { G.gold = 1000; const r = E.spin(G, e, { red: 10, n17: 10 }); assert.equal(G.gold, 1000 - r.stake + r.pay); hit[r.n]++; pay += r.pay; } assert.ok(Math.min(...hit) > 850 && Math.max(...hit) < 1150, 'every number comes up equally'); assert.ok(Math.abs(pay / (N * 20) - 36 / 37) < .06);
  assert.ok(G.s.numbers > 0); G.gold = 1e6; assert.ok(E.spin(G, e, { red: 1e6 }), 'no limit'); G.gold = 0; assert.ok(E.comp(G)); assert.equal(E.comp(G), null);
});
test('every close-up has a picture, words, and something that sets it off', async () => {
  const { CLOSE, forFoe, forItem } = await import('../js/closeups.js'), { CONSUMABLES } = await import('../js/data.js'), fs = await import('node:fs'), sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const names = new Set([...FLOORS.flatMap(f => [...f.mobs, ...minis(f), f.boss].map(m => m[0])), ...WANDERERS.map(w => w.name)]);
  for (const [k, c] of Object.entries(CLOSE)) { assert.ok(fs.statSync(new URL(`../img/close/${k}.jpg`, import.meta.url)).size > 9000, k); assert.ok(sw.includes(`img/close/${k}.jpg`), k); assert.ok(c.name && !c.chat && !c.say, k); assert.ok(c.who || c.item, k); for (const n of c.who || []) assert.ok(names.has(n), n); if (c.item) { assert.equal(forItem(c.item), k); assert.ok(ODD[c.item] || CONSUMABLES[c.item], k); } }
  for (const f of FLOORS) { assert.ok(f.mobs.some(m => m[0] === f.star), f.star); assert.ok(forFoe({ name: f.star }), f.star); } assert.equal(Object.values(CLOSE).flatMap(c => c.who || []).length, 9, 'one monster on each floor'); assert.equal(forFoe({ name: 'Mother of Legs' }), undefined); assert.equal(forFoe({ name: 'Sock Rat' }), 'rat'); assert.equal(forFoe({ name: 'Nobody' }), undefined); assert.equal(forItem('magnet'), undefined);
});
test('nothing ever stands in front of the cracked wall', () => {
  let n = 0; for (let s = 1; s <= 30; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); G.pending = []; const M = G.map, c = M.secret; if (!c) continue; n++; const on = () => M.e.find(e => e.x === c.fx && e.y === c.fy), way = () => { const p = E.path(G, c.fx, c.fy, true); return p && !p.some(([x, y]) => M.e.some(e => E.FIXED.includes(e.k) && e.x === x && e.y === y)); };
    assert.ok(!on(), `seed ${s} floor ${f}`); assert.ok(way(), `seed ${s} floor ${f}: there is a way to it`);
    if (s % 6 === 0) { for (let i = 0; i < 40 && !G.battle; i++) { G.hero.hp = 999; E.step(G, 0, 0); assert.ok(!on(), 'and nobody wanders into it'); } G.battle = null; }
  } assert.ok(n > 265);
});

test('every class has its own tree, and every star in it can be reached', () => {
  assert.deepEqual(Object.keys(TREES).sort(), Object.keys(CLASSES).sort()); assert.equal(new Set(Object.values(TREES).map(t => t.title)).size, 8);
  for (const c in TREES) {
    const t = TREES[c], G = start(5, c, 'goose'); assert.equal(G.hero.cls, c); assert.ok(t.stars.length >= 46 && t.stars.length <= 56, `${c}: ${t.stars.length}`); assert.ok(t.stars.filter(s => PERKS[s.k].rule).length >= 10, c); for (const k of ['study', 'haggle', 'feast', 'spring']) assert.ok(t.stars.some(s => s.k === k), `${c} ${k}`); assert.ok(t.stars.filter(s => ['avalanche', 'phase', 'packmate', 'hourglass', 'collector'].includes(s.k)).length === 3, c); for (const s of t.stars) assert.ok(PERKS[s.k]?.desc && PERKS[s.k].hue, `${c} ${s.k}`);
    for (const k of ['beef', 'leech']) assert.ok(t.stars.findIndex(s => s.k === k) >= 0, `${c} ${k}`); for (let i = 0; i < t.stars.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(t.stars[i].x - t.stars[j].x, t.stars[i].y - t.stars[j].y) > 8, `${c}: stars ${j} and ${i} are too close to tap`);
    assert.equal(E.light(G, 0), false, 'no points, no star'); G.hero.pts = 99; assert.equal(E.light(G, t.links.find(([a]) => a >= 0)[1]), false, 'not without the star before it'); for (let n = 0; n < t.stars.length; n++) { const i = t.stars.findIndex((_, i) => E.reachable(G, i)); assert.ok(i >= 0, c); assert.ok(E.light(G, i)); assert.equal(E.light(G, i), false, 'once'); } assert.equal(G.hero.tree.length, t.stars.length); assert.equal(G.hero.pts, 99 - t.stars.length); assert.ok(Object.values(E.stats(G)).every(Number.isFinite)); assert.ok(E.decode(E.encode(G)));
  }
});
test('a level is a point, and it never stops you', () => { const [G, f] = meet(FLOORS[0].mobs[0][0]); f.hp = 1; f.xp = 100; G.hero.xp = E.xpNeed(1) - 1; const l = G.hero.lvl; for (let i = 0; i < 9 && G.battle; i++) E.act(G, { t: G.battle.bye ? 'bye' : 'attack', id: 'go', target: 0 }); assert.ok(G.hero.lvl > l); assert.equal(G.hero.pts, G.hero.lvl - l); assert.equal(G.pending.length, 0); });
test('each kind of damage does its own thing, and your build makes it stronger', () => {
  const calm = (el, ty = 'melee', name = FLOORS[0].mobs[0][0]) => { const [G, f] = meet(name); f.hp = f.max = 1e6; f.def = 0; G.hero.gear.weapon.ty = ty; G.hero.gear.weapon.el = el; f.intent = 'attack'; return [G, f]; };
  for (const el in ELEMENTS) { const [G, f] = calm(el); G.hero.gear.weapon.mods[ELEMENTS[el].on] = 200; const r = E.act(G, { t: 'attack', target: 0 }); assert.ok(f.st[ELEMENTS[el].st] > 0 || f.st.stunned || f.st.stun, el); assert.ok(r.ev.some(e => e.mark === el), el); assert.ok(r.ev.some(e => e.el === el)); assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); assert.ok(E.decode(E.encode(G))); }
  { const [G, f] = calm(); f.atk = 500; f.intent = 'attack'; const a = E.forecast(G, f); f.st.chill = 3; assert.ok(E.forecast(G, f) < a, 'chilled enemies hit softer'); }
  const avg = (set, el, ty) => { let t = 0, n = 0; for (let i = 0; i < 60; i++) { const [G, f] = calm(el, ty); G.s0 = i; for (let k = 0; k < i; k++) E.rnd?.(G); set(G, f); const hp = f.hp, r = E.act(G, { t: 'attack', target: 0 }), h = r.ev.find(e => e.at === 0 && e.n !== undefined && !e.tick && !e.pet && !e.crit); if (h) { t += h.n; n++; } } return t / n; };
  const mod = (k, v) => G => { G.hero.gear.weapon.mods.atk = 100; if (k) G.hero.gear.weapon.mods[k] = v; }; const plain = avg(mod(), 'fire'); assert.ok(avg(mod('fire', 100), 'fire') > plain * 1.7); assert.ok(avg(mod('melee', 100), 'fire') > plain * 1.7); assert.ok(Math.abs(avg(mod('frost', 100), 'fire') / plain - 1) < .15, 'the wrong bonus does nothing');
});
test('the rule stars do what they say', () => {
  const two = (perk, el) => { const [G, f] = meet(FLOORS[0].mobs[0][0]); f.hp = f.max = 1e5; f.def = 0; f.sp = ['weak']; f.intent = 'attack'; f.next = null; f.name = 'One'; const g = JSON.parse(JSON.stringify(f)); g.name = 'Two'; G.battle.foes.push(g); G.hero.perks[perk] = 1; if (el) G.hero.gear.weapon.el = el; G.map.twist = null; return [G, f, g]; }, hit = G => E.act(G, { t: 'attack', target: 0 });
  { const [G, f, g] = two('wildfire'); f.st.burn = 3; f.hp = 1; hit(G); assert.ok(g.st.burn > 0, 'wildfire'); }
  { const [G, , g] = two('chain'), hp = g.hp, r = hit(G); assert.ok(g.hp < hp && r.ev.some(e => e.jump === 0), 'chain'); }
  { const [G, f] = two('epidemic'); f.st.poison = 1; for (let i = 0; i < 4; i++) { G.hero.hp = 999; hit(G); } assert.ok(f.st.poison > 0, 'epidemic'); }
  { const [G, f] = two('redmist'); G.hero.gear.weapon.mods.atk = 200; f.st.bleed = 3; f.cuts = 5; for (const o of G.battle.foes) { o.atk = 1; o.intent = 'attack'; } G.hero.hp = 15; const r = hit(G); assert.ok(r.ev.some(e => /red mist/.test(e.m))); }
  { const [G] = two('double'), r = hit(G); assert.ok(r.ev.filter(e => e.at === 0 && e.n !== undefined && !e.tick && !e.pet).length >= 2, 'two for one'); }
  { const [G, f] = two('wall'); f.atk = 40; f.intent = 'attack'; const hp = f.hp; E.act(G, { t: 'guard' }); assert.ok(f.hp < hp, 'immovable'); }
  { const [G] = two('second'); G.mode = 'hardcore'; for (const f of G.battle.foes) f.atk = 1e5; G.hero.hp = 1; for (let i = 0; i < 9 && !G.map.stood; i++) hit(G); assert.ok(G.map.stood && !G.dead); for (let i = 0; i < 20 && !G.dead; i++) hit(G); assert.ok(G.dead, 'but only once'); }
  { const [G, f] = two('avalanche'); f.def = 0; G.hero.perks.avalanche = 1; const d = [], up = []; for (let i = 0; i < 6; i++) { G.hero.hp = 9999; f.hp = f.max; const r = hit(G); up.push(r.ev.some(e => /Avalanche/.test(e.m))); } assert.deepEqual(up, [false, false, true, false, false, true], 'avalanche'); }
  { const [G] = two('phase'); for (const f of G.battle.foes) { f.intent = 'attack'; f.atk = 40; f.next = null; } const r = E.act(G, { t: 'guard' }); assert.equal(r.ev.filter(e => /through you/.test(e.m)).length, 1, 'not home'); }
  { const [G, f] = two('packmate'); G.battle.foes.length = 1; assert.ok(hit(G).ev.some(e => e.pet && /helps/.test(e.m)), 'tag team'); assert.ok(f.hp < f.max); }
  { const [G] = two('hourglass'); let n = 0; for (let i = 0; i < 240; i++) { G.hero.hp = 9999; if (E.act(G, { t: 'guard' }).ev.some(e => /Time stops/.test(e.m))) n++; } assert.ok(n > 18 && n < 66, `five more minutes: ${n}`); }
  { const G = start(4), M = G.map; G.hero.perks.spring = 1; G.hero.hp = 1; assert.ok(E.sip(G) && E.sip(G), 'bottomless'); const c = E.mealCost(G, 'cookies'); G.hero.perks.haggle = 2; assert.ok(E.mealCost(G, 'cookies') < c); G.hero.perks.feast = 1; G.gold = 999; E.cook(G, 'toast'); assert.equal(G.meal.n, 2 * E.MEAL_FIGHTS); }
  { const [G, f] = two('brawler'); G.hero.gear.weapon.mods.atk = 100; E.act(G, { t: 'guard' }); assert.ok(G.battle.braced); f.intent = 'attack'; f.sh = 0; hit(G); assert.ok(!G.battle.braced); assert.ok(f.hp < f.max); }
});
test('the bag holds everything, and anything a monster drops can be put on', () => {
  const G = start(6), n = G.bag.length; G.gold = 1e7; for (let i = 0; i < 200; i++) G.bag.push(E.makeGear(G, 2, Object.keys(SLOTS)[i % 7])); assert.ok(E.buy(G, 0)); assert.equal(G.bag.length, n + 201); for (const k in SLOTS) { const i = G.bag.findLast(i => i.slot === k); assert.ok(E.equip(G, i.id)); assert.equal(G.hero.gear[k], i); } assert.ok(SLOTS.ring && !SLOTS.pack);
});
test('loot is one thing at a time, nearly always, and people give small things', () => {
  let many = 0, some = 0, none = 0, chests = 0, extra = 0; for (let s = 1; s <= 150; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); G.map.twist = null; for (let k = 0; k < 3 && G.map.e.some(e => e.k === 'mob'); k++) { G.pending = []; G.battle = null; force(G, 'mob'); G.battle.foes.forEach(f => { f.hp = 1; f.spd = -99; f.def = 0; }); let end; for (let i = 0; i < 40 && G.battle; i++) { G.hero.hp = 9999; end = E.act(G, G.battle.bye ? { t: 'bye', id: 'go' } : { t: 'attack', target: G.battle.foes.findIndex(f => f.hp > 0) }).ev.at(-1); } const l = end.loot?.length || 0; l > 1 ? many++ : l ? some++ : none++; }
    if (G.map.e.some(e => e.k === 'chest')) { const n = G.bag.length; force(G, 'chest'); chests++; if (G.bag.length - n > 1) extra++; } }
  assert.ok(many / (many + some + none) < .06, `${many} of ${many + some + none}`); assert.ok(some / (many + some + none) > .2); assert.ok(extra / chests < .15, `${extra} of ${chests} chests`);
  for (let s = 1; s <= 40; s++) { const G = start(s); for (const n of [0, 1]) E.listen(G, n); const g = E.listen(G, 2); assert.ok(g.kind !== 'gear', g.name); }
});
test('one person on each floor knows about the boss', () => { for (let s = 1; s <= 90; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); const l = G.map.e.filter(e => e.tip); assert.equal(l.length, 1); assert.equal(l[0].k, 'npc'); const other = G.map.e.find(e => e.k === 'npc' && !e.tip); assert.ok(!SECRETS[FLOORS[G.floor - 1].boss[0]].some(x => x.hint === E.askNpc(G, other, 'boss'))); assert.ok(SECRETS[FLOORS[G.floor - 1].boss[0]].some(x => x.hint === E.askNpc(G, l[0], 'boss'))); } });
test('runs from before rings, stars and the chute still load', () => {
  const G = start(6), old = JSON.parse(JSON.stringify(G)), pack = id => ({ id, kind: 'gear', slot: 'pack', rar: 2, floor: 2, name: 'Certified School Bag', mods: { luck: 4, gold: 9 } }); delete old.hero.pts; delete old.hero.tree; delete old.hero.gear.ring; old.hero.gear.pack = pack(9001); old.bag.push(pack(9002)); old.map.shop.push({ i: pack(9003), p: 50 }); delete old.hero.gear.weapon.ty; old.pending = [{ t: 'perk', o: ['beef', 'mean', 'glass'] }, { t: 'perk', o: ['beef', 'mean', 'glass'] }]; old.hero.perks = { beef: 2 }; old.map.e.find(e => e.k === 'game').g = 'closet'; old.seenG = ['closet']; for (const e of old.map.e) if (e.k === 'npc') e.tip = 'brick';
  assert.ok(E.valid(old)); E.migrate(old); assert.equal(old.hero.gear.ring.id, 9001); assert.ok(!('pack' in old.hero.gear)); assert.equal(old.hero.pts, 2); assert.deepEqual(old.pending, []); assert.equal(old.hero.perks.beef, 2); assert.ok(![...old.bag, ...old.map.shop.map(o => o.i)].some(i => i.slot === 'pack')); assert.equal(old.hero.gear.weapon.ty, 'melee'); assert.ok(!old.map.e.some(e => e.g === 'closet') && old.map.e.some(e => e.g === 'chute')); assert.equal(old.map.e.filter(e => e.tip).length, 1); const pts = old.hero.pts; E.migrate(old); assert.equal(old.hero.pts, pts); assert.ok(E.decode(E.encode(old))); assert.ok(Object.values(E.stats(old)).every(Number.isFinite));
});
test('a friend who falls goes one of two ways', () => { const how = new Set(); for (let s = 1; s <= 14; s++) { const [G, e] = befriend('tony', 60 + s); G.map.found = 1; G.map.e = G.map.e.filter(o => o.k !== 'game'); G.gold = 9999; assert.ok(E.recruit(G, e, true)); G.pending = []; force(G, 'mob'); const f = G.battle.foes[0]; G.battle.foes = [f]; f.hp = f.max = 1e6; f.atk = 1e4; for (let i = 0; i < 60 && G.ally && G.battle; i++) { G.hero.hp = 1e7; for (const e of E.act(G, { t: 'attack', target: 0 }).ev) if (e.bye) how.add(e.bye); } } assert.deepEqual([...how].sort(), ['half', 'roll']); });

/* ---------- bigger floors, locals, and the house ---------- */
import * as HOME from '../js/home.js';
import { JOBS, STEPS, TITLES, TRAITS } from '../js/growth.js';
test('people, games, strange rooms and allies stay on the floors they belong to', () => {
  for (let f = 1; f <= 9; f++) { assert.ok(WANDERERS.filter(w => w.f === f).length >= 4, `four locals on floor ${f}`); assert.ok(EVENTS.filter(v => v.on.includes(f)).length >= 2, `two events on floor ${f}`); for (const k of ['play', 'puzzle']) assert.equal(Object.values(R.GAMES).filter(g => g.f === f && g.kind === k).length, 1); }
  const odd = new Set(); for (let s = 1; s <= 25; s++) { const G = start(s), met = []; for (let f = 1; f <= 9; f++) { if (f > 1) { G.floor = f; E.makeFloor(G); } for (const e of G.map.e) {
    if (e.k === 'npc' || e.k === 'scrap') { const w = WANDERERS[e.w]; if (w.f) assert.equal(w.f, f, w.name); else { assert.equal(e.k, 'npc'); odd.add(w.name); } met.push(e.w); } if (e.k === 'event') assert.ok(EVENTS.find(v => v.id === e.ev).on.includes(f), e.ev); if (e.k === 'ally') assert.ok(ALLIES[e.a].on.includes(f), e.a);
  } } assert.equal(new Set(met).size, met.length, 'nobody turns up twice'); } assert.ok(odd.has('A Lost Pizza Guy') && odd.has('Great-Aunt Ruth') && odd.size === 5);
});
test('a floor is a town with the wilds around it, twice the old size, and it gets harder on the way to the boss', () => {
  let near = 0, deep = 0; for (let s = 1; s <= 12; s++) for (let f = 1; f <= 9; f++) { const G = start(s); G.floor = f; E.makeFloor(G); const M = G.map, w = world(f); assert.ok(M.t.filter((v, i) => v === 1 && i < E.TOP * E.W).length > 1500); if (s === 1) assert.deepEqual(M.t.filter(Boolean).length, w.t.filter(Boolean).length, 'always the same place');
    const far = e => E.path(G, e.x, e.y, true).length, mobs = M.e.filter(e => e.k === 'mob' && e.y < E.TOP).sort((a, b) => a.p - b.p), q = mobs.length >> 2, lvl = l => l.reduce((t, e) => t + e.foes.reduce((a, b) => a + b.lvl, 0) / e.foes.length, 0) / l.length; assert.ok(mobs.length >= 20, `${mobs.length}`); deep += lvl(mobs.slice(-q)); near += lvl(mobs.slice(0, q)); assert.ok(lvl(mobs.slice(-q)) > lvl(mobs.slice(0, q)) + .8, `seed ${s} floor ${f}`);
    assert.ok(far(mobs.at(-1)) > far(mobs[0]), 'the easy ones are by the town'); assert.ok(far(M.e.find(e => e.k === 'gate')) > 25, `floor ${f} gate`); for (const e of mobs) for (const o of e.foes) assert.ok(o.lvl >= E.LEVELS[f - 1]); } assert.ok(deep - near > 108 * 1.5, 'a couple of levels between the gates of the town and the boss');
  for (let f = 1; f <= 9; f++) { const seen = new Set(); for (let s = 1; s <= 30; s++) { const G = start(s); G.floor = f; E.makeFloor(G); for (const e of G.map.e) if (e.k === 'mob') for (const o of e.foes) seen.add(o.name); } assert.equal(FLOORS[f - 1].mobs.length, 6); assert.equal(seen.size, 6, `all six live on floor ${f}`); }
});
test('pets never stop growing, and jump in harder and more often', () => {
  const G = start(3), at = l => { G.pet.lvl = l; return E.petBite(G); }; let was = at(1); assert.ok(was.odds < .2); for (let l = 2; l <= 60; l++) { const b = at(l); assert.ok(b.mult > was.mult && b.odds >= was.odds && b.odds <= .66); was = b; }
  G.pet.lvl = 30; G.pet.xp = 0; assert.equal(E.petGain(G, E.petNeed(30) + E.petNeed(31)), 2); assert.equal(G.pet.lvl, 32); const i = E.makeGear(G, 2, 'hat'); G.bag.push(i); assert.ok(E.feed(G, i.id));
});
test('the house is the same every time, and you cannot leave your room without a pet and a costume', () => {
  const home = s => E.newGame(s, { home: true }), strip = G => JSON.stringify(G.map); assert.equal(strip(home(1)), strip(home(99)));
  const G = home(5), id = h => G.map.e.find(e => e.h === h), bump = e => { const p = E.path(G, e.x, e.y, true); let r; for (const [x, y] of p) r = E.step(G, x - G.map.x, y - G.map.y); return r; };
  assert.equal(G.pending.length, 0); assert.ok(!G.pet.kind && !G.hero.cls && !G.bag.length); assert.equal(E.path(G, 22, 13, true), null, 'the door is shut'); assert.ok(!id('vacuum'), 'locked pets are not in the room'); assert.ok(bump(id('door')).shut); assert.ok(E.adopt(G, 'frog')); assert.ok(!id('frog')); assert.ok(bump(id('door')).shut); assert.ok(!E.adopt(G, 'vacuum')); assert.ok(E.adopt(G, 'goat')); assert.ok(id('frog') && !id('goat'), 'you can change your mind');
  assert.ok(E.dress(G, 'medic') && E.dress(G, 'juggler')); assert.deepEqual(G.hero.skills, ['juggle', 'haymaker'], 'one costume, one skill'); assert.equal(G.hero.hp, E.stats(G).hp); assert.ok(E.decode(E.encode(G))); assert.ok(bump(id('door')).door); assert.ok(!E.leaveHome(G), 'Mom first'); assert.equal(E.chores(G)[0], 'mom'); assert.equal(bump(id('mom')).open, 'home'); assert.equal(E.greet(G).length, 2); assert.equal(E.greet(G), null); assert.equal(bump(id('down')).open, 'home');
  for (const [h, d] of Object.entries(HOME.THINGS)) { if (d.t !== 'pet') { d.look ? npc(d.look) : assert.ok(SPRITES[d.pic[0]], h); assert.ok(d.t || d.say.length, h); } if (id(h)) assert.ok(E.path(G, d.x, d.y, true), h); }
  const back = E.migrate(JSON.parse(JSON.stringify(G))); assert.ok(back.map.home && !back.pending.length); assert.ok(E.leaveHome(G)); assert.equal(G.scene, 0); E.begin(G); assert.ok(!G.map.home && G.scene === undefined && G.floor === 1 && G.map.e.some(e => e.k === 'boss')); assert.equal(G.pending.length, 0);
});
test('runs from before the towns keep what they carry and start their floor again', () => {
  for (const [W, H] of [[27, 36], [36, 45], [56, 64]]) for (let f = 1; f <= 9; f++) { const G = start(f), old = JSON.parse(JSON.stringify(G)); old.floor = f; old.gold = 77; delete old.mode; delete old.downs; old.daily = '2026-1-1'; old.map.t = Array(W * H).fill(1); old.map.seen = Array(W * H).fill(0); old.map.x = old.map.y = 3; for (const e of old.map.e) { e.x %= W; e.y %= H; } delete old.map.town; delete old.map.gone; delete old.map.tick; delete old.map.arena;
    assert.ok(E.valid(old)); E.migrate(old); assert.equal(old.map.t.length, E.W * E.H); assert.ok(old.rebuilt && old.mode === 'normal' && !('daily' in old)); assert.equal(old.gold, 77); assert.equal(old.floor, f); assert.ok(old.hero.lvl >= E.LEVELS[f - 1]); assert.equal(old.bag.length, G.bag.length); assert.ok(E.inRoom(old.map.safe, old.map.x, old.map.y)); E.step(old, 0, 0); const again = JSON.stringify(old); E.migrate(old); assert.equal(JSON.stringify(old), again); assert.ok(E.decode(E.encode(old))); }
  const G = E.newGame(4); G.scene = 3; E.migrate(G); assert.ok(G.map.home && G.scene === undefined && !G.pending.length, 'halfway through the old opening: start in your room');
});
test('the new games can be won, and lost', () => {
  const all = [...R.RACK.keys()]; let best = 0, worst = 10; for (let x = .14; x < .87; x += .02) for (let a = -.15; a <= .15; a += .01) { const n = R.bowl(all, x, a).length; best = Math.max(best, n); worst = Math.min(worst, n); } assert.equal(best, 10); assert.equal(worst, 0); assert.equal(new Set(R.bowl(all, .5, 0)).size, R.bowl(all, .5, 0).length); assert.equal(R.bowlGrade(20), 3); assert.equal(R.bowlGrade(0), 0);
  for (let s = 1; s < 60; s++) { const l = R.whack(R.dice(s), 7), open = Array(9).fill(0); assert.ok(l.length > 20); for (const o of l) { assert.ok(o.t >= open[o.h] && o.s > .35, 'one at a time'); open[o.h] = o.t + o.s; } const top = l.reduce((t, o) => t + Math.max(0, R.WHACK[o.k]), 0); assert.equal(R.whackGrade(top, l), 3); assert.equal(R.whackGrade(0, l), 0); }
  let pile = { x: 100, w: 120 }; assert.equal(R.drop(pile, 103).w, 120); pile = R.drop(pile, 130); assert.deepEqual(pile, { x: 130, w: 90 }); assert.equal(R.drop(pile, 230), null); assert.equal(R.stackGrade(12), 3);
  let q = [0, 0, 0, 0], n = 0; while (!(q[0] && q[1] && q[2])) { const k = R.ferry(q); q[3] ^= 1; if (k >= 0) q[k] ^= 1; assert.equal(R.trouble(q), null); assert.ok(++n < 9); } assert.equal(n, 7); assert.equal(R.trouble([0, 0, 1, 1]), 'dog');
});
test('every level gives a trait point, and traits, promotions and stars all count', () => {
  const G = start(8), h = G.hero, was = E.stats(G); assert.equal(E.train(G, 'muscle'), false, 'no points'); h.tp = 60; for (const [k, t] of Object.entries(TRAITS)) { const a = E.stats(G); assert.ok(E.train(G, k)); const b = E.stats(G); for (const m in t.mods) assert.ok(b[m] > a[m], `${k} ${m}`); assert.equal(t.perks.length, STEPS.length); assert.ok(SPRITES[t.icon[0]], k); } assert.equal(E.train(G, 'nonsense'), false); assert.ok(E.stats(G).atk > was.atk);
  assert.equal(E.offers(G).length, 0); assert.equal(E.title(G), 'Bouncer'); h.lvl = 40; assert.equal(JOBS.length, 8); for (let n = 0; n < 8; n++) { const o = E.offers(G); assert.equal(new Set(o).size, 3); assert.deepEqual(E.offers(G), o, 'the same three until you pick'); assert.equal(E.promote(G, 'nope'), false); assert.ok(E.promote(G, o[n % 3])); assert.equal(E.title(G), TITLES.bouncer[n]); } assert.equal(E.offers(G).length, 0);
  for (const c of Object.keys(CLASSES)) assert.equal(TITLES[c].length, JOBS.length, c); for (const l of JOBS) assert.ok(Object.keys(l).length >= 4); assert.ok(E.decode(E.encode(G)));
  const S = start(8); S.hero.pts = 9; assert.ok(E.light(S, 0)); assert.equal(E.light(S, 0), false, 'not twice yet'); S.hero.lvl = 12; assert.ok(E.light(S, 0)); assert.equal(E.light(S, 0), false); S.hero.lvl = 24; assert.ok(E.light(S, 0)); S.hero.lvl = 99; assert.equal(E.light(S, 0), false, 'three is the most'); assert.equal(E.rank(S, 0), 3); assert.equal(S.hero.perks[E.treeOf(S).stars[0].k], 3);
  const O = start(2); delete O.hero.tr; delete O.hero.tp; delete O.hero.jobs; O.hero.lvl = 11; E.migrate(O); assert.equal(O.hero.tp, 10); assert.equal(E.offers(O).length, 3); assert.ok(E.stats(O).hp > 0);
});
test('what traits and promotions unlock works in a fight', () => {
  const set = (tr, jobs = []) => { const g = meet(FLOORS[0].mobs[0][0]), [G, f] = g; G.map.twist = null; Object.assign(G.hero.tr, tr); G.hero.jobs = jobs; f.hp = f.max = 1e5; f.def = 0; f.spd = 0; return g; };
  { const [G] = set({ muscle: 5 }), r = E.act(G, { t: 'attack', target: 0 }); assert.ok(/Critical/.test(r.ev.find(e => e.at === 0 && e.n).m)); }
  { const [G] = set({ brains: 5 }); G.hero.mp = 10; E.act(G, { t: 'skill', id: G.hero.skills[0], target: 0 }); assert.ok(G.hero.mp >= 10, 'the first one is free'); const m = G.hero.mp; E.act(G, { t: 'skill', id: G.hero.skills[0], target: 0 }); assert.ok(G.hero.mp < m); }
  { const [G] = set({ feet: 5 }); assert.equal(E.fleeChance(G), 1); }
  { const [G, f] = set({}, ['stubborn']); G.hero.hp = 5; f.atk = 900; f.intent = 'attack'; for (let i = 0; i < 9 && G.battle && !G.battle.stuck; i++) E.act(G, { t: 'attack', target: 0 }); assert.equal(G.hero.hp, 1); assert.ok(!G.dead); }
  { let n = 0; for (let i = 0; i < 40; i++) { const [G] = set({}, ['encore']); G.rng = i * 977; if (E.act(G, { t: 'attack', target: 0 }).ev.some(e => e.m === 'Encore!')) n++; } assert.ok(n > 2 && n < 22, String(n)); }
});
