import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { BESTIARY, HOW, did, ACHIEVEMENTS, MUSIC, BOSS_MUSIC, SKILL_USES, FLOORS, UNIQUES, SKILLS, CLASSES, PETS, OPENING, SLOTS } from '../js/data.js';
import { SPRITES, PARTS, npc } from '../js/sprites.js';
import { SKILL_FX, ATTACK_FX, foeFx, FX } from '../js/fx.js';
import { ODD, REACT, SECRETS, WANDERERS, EVENTS, ODDFOES, CALLS, MEANCALL, DRAWER, TALK, TWISTS } from '../js/extras.js';
import * as R from '../js/games.js';
import { ALLIES } from '../js/allies.js';
import { FAREWELLS, CHOICES } from '../js/farewells.js';
import { CASINOS, SMITHS, SPOTS, WHEEL, total, natural } from '../js/casino.js';
import { run } from './sim.js';

const reach = G => { const { t, x, y } = G.map, s = new Set([y * E.W + x]), q = [...s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (t[k] && !s.has(k)) { s.add(k); q.push(k); } } } return s; };
const start = (s, c = 'bouncer', p = 'goose') => { const G = E.newGame(s, { extra: ['sheet', 'bot', 'vac'] }); E.choose(G, p); E.choose(G, c); return G; };
const force = (G, k) => { const e = G.map.e.find(e => e.k === k), d = E.DIRS.find(([a, b]) => E.at(G, e.x - a, e.y - b)); G.map.x = e.x - d[0]; G.map.y = e.y - d[1]; G.map.e = G.map.e.filter(o => o === e || o.x !== G.map.x || o.y !== G.map.y); return E.step(G, ...d); };

test('content is complete', () => {
  assert.equal(FLOORS.length, 9); assert.equal(UNIQUES.length, 9);
  for (const f of FLOORS) for (const m of [...f.mobs, f.warden, f.boss]) assert.ok(SPRITES[m[1]], m[0]);
  const looks = FLOORS.flatMap(f => [f.keeper, f.guide]).map(n => { assert.ok(PARTS.hat[n.look[0]] && PARTS.face[n.look[1]] && PARTS.body[n.look[2]], n.name); npc(n.look); return n.look + '|' + n.pal; });
  assert.equal(new Set(looks).size, 18, 'every townsperson looks different'); for (const f of FLOORS) assert.equal(f.guide.talk.length, 3);
  for (const p of Object.values(PETS)) { assert.ok(SPRITES[p.sprite]); assert.equal(Object.keys(p.orders).length, 4); } assert.deepEqual(OPENING.filter(s => s.pick).map(s => s.pick), ['pet', 'class']);
  for (const c of Object.values(CLASSES)) assert.ok(SKILLS[c.skill]);
  for (const [k, v] of Object.entries(SPRITES)) { const r = v.trim().split('\n'); assert.ok(r.length === 16 && r.every(l => l.length === (['goose', 'bowl', 'goat', 'oddtool', 'oddsock', 'oddboot', 'bird', 'trout'].includes(k) ? 16 : 8)), k); }
});
test('every floor is fully reachable, with fixtures as obstacles', () => {
  for (let s = 1; s <= 60; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); const r = reach(G);
    assert.equal(r.size, G.map.t.filter(Boolean).length);
    for (const e of G.map.e) assert.ok(E.path(G, e.x, e.y, true), `seed ${s} floor ${f} ${e.k}`);
    assert.equal(E.wardensLeft(G), 2); assert.equal(new Set(G.map.e.map(e => e.x + ',' + e.y)).size, G.map.e.length);
    assert.ok(!G.map.t.some((v, k) => v && (k % E.W === 0 || k % E.W === E.W - 1)), 'map has a border');
  }
});
test('boss is locked until both wardens are gone, then opens the stairs', () => {
  const G = start(5); const quiet = force(G, 'boss').msg; assert.ok(!/warden/i.test(quiet), 'nobody tells you unasked'); assert.match(E.askWay(G), /two of them/); assert.match(force(G, 'boss').msg, /2 wardens/); assert.equal(G.battle, null);
  G.map.e = G.map.e.filter(e => e.k !== 'warden'); assert.ok(force(G, 'boss').fight);
  assert.ok(E.act(G, { t: 'flee' }).err); G.battle.foes[0].hp = 1; G.hero.hp = 9999;
  for (let i = 0; i < 20 && G.battle; i++) { G.battle.foes[0].spd = 0; E.act(G, { t: 'attack', target: 0 }); }
  assert.ok(G.map.e.some(e => e.k === 'stairs')); assert.ok(G.bag.some(i => i.name === UNIQUES[0].name)); assert.ok(G.boxes.some(b => b.tier === 'gold'));
  G.pending = []; assert.ok(E.descend(G)); assert.equal(G.floor, 2);
});
test('death ends the run and the save is no longer valid', () => {
  const G = start(9); force(G, 'mob'); G.hero.hp = 1; G.battle.foes[0].hp = 9999; for (let i = 0; i < 60 && !G.dead; i++) { G.hero.hp = Math.min(G.hero.hp, 1); E.act(G, { t: 'attack' }); }
  assert.ok(G.dead); assert.equal(E.valid(G), false); assert.ok(E.act(G, { t: 'attack' }).err);
});
test('invalid actions do not cost a turn', () => {
  const G = start(3); force(G, 'mob'); G.hero.mp = 0; const b = JSON.stringify(G);
  assert.ok(E.act(G, { t: 'skill', id: 'haymaker' }).err); assert.ok(E.act(G, { t: 'skill', id: 'meteor' }).err); assert.ok(E.act(G, { t: 'item', id: 999 }).err); assert.equal(JSON.stringify(G), b);
});
test('buying and selling balance', () => {
  const G = start(11); G.gold = 1e4; const o = G.map.shop[0], n = G.bag.length; assert.ok(E.buy(G, 0)); assert.equal(G.gold, 1e4 - o.p); assert.equal(G.bag.length, n + 1);
  const g = G.gold, v = E.sell(G, o.i.id); assert.equal(G.gold, g + v); assert.ok(v < o.p); assert.equal(E.sell(G, o.i.id), 0);
  G.gold = 0; assert.equal(E.buy(G, 0), false);
});
test('achievements pay out boxes, and boxes pay out loot', () => {
  const G = start(12); G.s.kills = 1; E.checkAch(G); assert.deepEqual(G.ach, ['first']); assert.equal(G.boxes.length, 1); E.checkAch(G); assert.equal(G.boxes.length, 1);
  assert.ok(E.openBox(G, 0).items.length >= 1); assert.equal(G.boxes.length, 0); assert.equal(E.openBox(G, 0), null);
});
test('save codes round-trip mid-battle and reject junk', () => {
  const G = start(4); force(G, 'mob'); const K = E.decode(E.encode(G)); assert.deepEqual(K, JSON.parse(JSON.stringify(G)));
  assert.deepEqual(E.act(K, { t: 'attack' }), E.act(G, { t: 'attack' })); for (const j of ['', 'S9-abc', 'hello', E.encode({ v: 1 })]) assert.equal(E.decode(j), null);
});
test('the same seed gives the same run, and full runs finish', () => {
  assert.equal(JSON.stringify(run(77).G), JSON.stringify(run(77).G)); for (let i = 0; i < 25; i++) { const { G } = run(i + 500); assert.ok(G.dead || G.won); assert.ok(G.gold >= 0 && Number.isFinite(G.hero.xp)); }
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
  let fixed = 0; for (let s = 1; s <= 40; s++) { // put the shopkeeper in a doorway, as the old generator could
    const G = start(s), S = G.map.safe, shop = G.map.e.find(e => e.k === 'shop'); for (let y = S.y; y < S.y + S.h; y++) for (let x = S.x; x < S.x + S.w; x++) if (E.DIRS.some(([a, b]) => E.at(G, x + a, y + b) && !E.inRoom(S, x + a, y + b)) && !G.map.e.some(e => e.x === x && e.y === y)) { shop.x = x; shop.y = y; }
    if (bad(G)) { E.migrate(G); assert.ok(!bad(G)); fixed++; } } assert.ok(fixed > 20);
});
test('every monster has an entry, every box a reason, every attack an effect', () => {
  const names = FLOORS.flatMap(f => [...f.mobs, f.warden, f.boss]); assert.equal(new Set(names.map(m => m[0])).size, 45); for (const m of names) { assert.ok(BESTIARY[m[0]]?.length > 60, m[0]); assert.ok(FX.includes(foeFx(m[1], 'attack'))); }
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
  assert.ok(G.boxes.some(b => b.how === 'Defeated the warden ' + n)); assert.ok(G.boxes.some(b => b.how === 'Defeated your first monster' && b.title));
  G.boxes = [{ tier: 'bronze', why: ACHIEVEMENTS[0][1], floor: 1 }, { tier: 'gold', why: 'Boss defeated', floor: 1 }]; E.migrate(G); assert.equal(G.boxes[0].how, did(ACHIEVEMENTS[0][0])); assert.equal(G.boxes[1].how, 'Boss defeated');
});
/** A fight with one named monster, on the floor it belongs to. */
const meet = (name, seed = 40, c = 'medic', p = 'goose') => {
  const G = start(seed, c, p), f = FLOORS.findIndex(F => [...F.mobs, F.warden, F.boss].some(m => m[0] === name)); G.floor = f + 1; E.makeFloor(G); G.map.twist = null; const F = FLOORS[f], tier = F.boss[0] === name ? 'boss' : F.warden[0] === name ? 'warden' : 'mob';
  if (tier === 'boss') G.map.e = G.map.e.filter(e => e.k !== 'warden'); force(G, tier); if (!G.battle) throw Error('no fight with ' + name); const t = G.battle.foes[0]; Object.assign(t, { name, spr: [...F.mobs, F.warden, F.boss].find(m => m[0] === name)[1], spd: -99, atk: 1 }); G.battle.foes = [t]; G.battle.ambush = false; G.hero.hp = 9999; return [G, t];
};
const odd = (G, k) => { const i = ODD[k] ? E.makeOdd(G, k) : E.makeUse(G, k); G.bag.push(i); return i; };
test('new content points at things that exist', () => {
  const look = l => assert.ok(PARTS.hat[l[0]] && PARTS.face[l[1]] && PARTS.body[l[2]], String(l));
  for (const o of Object.values(ODD)) assert.ok(SPRITES[o.pic[0]], o.name); for (const w of WANDERERS) look(w.look); for (const e of EVENTS) e.pic.look ? look(e.pic.look) : assert.ok(SPRITES[e.pic.spr], e.id); for (const l of Object.values(ODDFOES)) for (const m of l) assert.ok(SPRITES[m[1]], m[0]);
  assert.deepEqual(Object.keys(SECRETS).sort(), FLOORS.map(f => f.boss[0]).sort()); for (const [b, l] of Object.entries(SECRETS)) for (const x of l) assert.ok(x.id && x.name && x.win && x.hint && ((x.n || 1) < 2 || x.step) && (x.item || x.order || x.say || x.quiet), b + ' ' + x.id);
  for (const d of Object.values(DRAWER)) { if (d.cls) assert.ok(CLASSES[d.cls].lock); if (d.pet) assert.ok(PETS[d.pet].lock); }
});
test('every floor hides one room, with a boss item in it, and its wall opens', () => {
  for (let s = 1; s <= 30; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); const S = G.map.secret; assert.ok(S, `seed ${s} floor ${f}`); assert.equal(G.map.t[S.y * E.W + S.x], 0); assert.ok(ODD[S.item]); assert.match(E.whereSecret(G), /^to the (north|south|east|west)/);
    G.map.x = S.fx; G.map.y = S.fy; G.map.e = G.map.e.filter(e => e.x !== S.fx || e.y !== S.fy); assert.ok(E.step(G, S.x - S.fx, S.y - S.fy).secret); assert.equal(G.s.rooms, 1); const c = G.map.e.find(e => e.k === 'cache'); assert.ok(E.path(G, c.x, c.y, true)); assert.equal(force(G, 'cache').got[0].key, S.item); assert.equal(E.whereSecret(G), null);
  }
});
test('two people and two strange rooms per floor, none in a doorway', () => {
  for (let s = 1; s <= 40; s++) for (const f of [1, 4, 8]) { const G = start(s); G.floor = f; E.makeFloor(G); for (const k of ['npc', 'event']) assert.equal(G.map.e.filter(e => e.k === k).length, 2);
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
    assert.equal(end?.end, 'win', `${name}: ${x.id}`); assert.equal(end.trick.id, x.id); assert.equal(G.s.tricks, 1); assert.ok(G.map.e.some(e => e.k === 'stairs')); assert.ok(G.boxes.some(b => b.tier === 'platinum'));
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
test('scary stairs, twists, unlocks and daily runs', () => {
  const G = start(52), H = JSON.parse(JSON.stringify(G)); for (const [g, hard] of [[G, false], [H, true]]) { g.map.e.push({ id: 9999, k: 'stairs', x: 1, y: 1 }); g.map.e = g.map.e.filter(e => e.k !== 'boss'); E.descend(g, hard); } const lv = g => g.map.e.find(e => e.k === 'boss').foes[0]; assert.ok(H.map.hard && !G.map.hard); assert.equal(lv(H).lvl, lv(G).lvl + 2); assert.equal(H.s.hard, 1); assert.ok(TWISTS[G.map.twist]);
  const plain = E.newGame(1); assert.ok(!plain.pending[0].o.includes('vacuum') && !plain.pending[1].o.includes('ghost')); const all = E.newGame(1, { extra: Object.keys(DRAWER) }); assert.ok(all.pending[0].o.includes('vacuum') && all.pending[1].o.includes('robot') && all.pending[1].o.includes('ghost')); assert.ok(all.bag.length > plain.bag.length);
  assert.equal(JSON.stringify(E.newGame(7, { daily: '2026-1-1' })), JSON.stringify(E.newGame(7, { daily: '2026-1-1' }))); assert.ok(E.socks(plain) >= 1 && E.score(plain) > 0);
  const N = start(53); N.extra = ['note']; force(N, 'mob'); N.hero.hp = 1; N.battle.foes[0].hp = 9999; N.battle.foes[0].atk = 999; for (let i = 0; i < 9 && !N.s.note; i++) E.act(N, { t: 'attack', target: 0 }); assert.ok(N.s.note && !N.dead);
});
test('rule perks change the rules', () => {
  const [G] = meet(FLOORS[0].mobs[0][0]); G.hero.perks.leash = 1; assert.ok(E.act(G, { t: 'guard' }).err); G.hero.hp = 20; G.battle.foes[0].hp = 9999; G.hero.perks.toxic = 1; G.battle.st = { poison: 3 }; G.battle.foes[0].st.stun = 3; E.act(G, { t: 'attack', target: 0 }); assert.ok(G.hero.hp > 20);
  const a = start(54), b = E.stats(a); a.hero.perks.glass = 1; const c = E.stats(a); assert.ok(c.atk > b.atk && c.hp < b.hp);
});
test('every floor has a game and a puzzle, and all of them come up', () => {
  const seen = new Set(); for (let s = 1; s <= 12; s++) { const G = start(s); for (let f = 1; f <= 9; f++) { G.floor = f; E.makeFloor(G); const l = G.map.e.filter(e => e.k === 'game'); assert.deepEqual(l.map(e => R.GAMES[e.g].kind).sort(), ['play', 'puzzle'], `seed ${s} floor ${f}`); l.forEach(e => { seen.add(e.g); assert.ok(E.path(G, e.x, e.y, true)); }); } } assert.equal(seen.size, Object.keys(R.GAMES).length);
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
    const c = R.ROOMS.closet(R.dice(s)), line = c.things[0].art, order = c.things[1].say.match(/red|blue|green/g), hue = { red: '#e8443a', blue: '#4a8ae0', green: '#5fbf5a' }; assert.deepEqual(order.map(h => line.filter(a => a[1][0] === hue[h]).length), c.code, 'the socks match the code'); assert.equal(new Set(c.code).size, 3); }
});
const befriend = (who, seed = 60) => { const G = start(seed); G.floor = 3; E.makeFloor(G); G.map.twist = null; G.map.e = G.map.e.filter(e => !['ally', 'lost'].includes(e.k)); const e = { id: 8e4, k: 'ally', a: who, x: 1, y: 1 }; G.map.e.push(e); return [G, e]; };
test('people join after a favour, take hits, cannot be healed, and leave', () => {
  for (const [k, d] of Object.entries(ALLIES)) { npc(d.look); const [G, e] = befriend(k); if (d.quest.t === 'fish') G.bag.push(E.makeUse(G, 'trout')); if (d.quest.t === 'item') { assert.ok(SPRITES[d.quest.pic[0]]); assert.equal(E.recruit(G, e), null); G.map.found = 1; } if (d.quest.t === 'game') { assert.equal(E.recruit(G, e), null); assert.equal(E.favour(G, e), 'ask'); const g = G.map.e.find(o => o.k === 'game'); E.endGame(G, g, 1); assert.equal(E.favour(G, e), 'done'); }
    assert.ok(E.recruit(G, e)); assert.equal(G.ally.a, k); assert.equal(G.s.allies, 1); assert.ok(!G.map.e.includes(e)); assert.ok(E.decode(E.encode(G))); if (k === 'wizard') continue;
    const hp = G.ally.hp -= 5; G.pending = []; for (const i of ['burrito', 'soap']) { const u = E.makeUse(G, i); G.bag.push(u); E.useItem(G, u.id); } E.rest(G); assert.equal(G.ally.hp, hp, 'no healing');
    force(G, 'mob'); const f = G.battle.foes[0]; G.battle.foes = [f]; let helped = 0, bye = 0; for (let n = 0; n < 200 && G.ally && G.battle; n++) { f.hp = f.max = 1e5; G.hero.hp = 9999; const r = E.act(G, { t: 'attack', target: 0 }); helped += r.ev.filter(e => e.helper).length; bye += r.ev.filter(e => e.bye).length; assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); } assert.ok(helped > 0, k); assert.equal(G.ally, null); assert.equal(bye, 1); }
  const [G, e] = befriend('tony'); G.map.e = G.map.e.filter(o => o.k !== 'game'); G.gold = 0; assert.equal(E.favour(G, e), 'pay'); assert.equal(E.recruit(G, e, true), null); G.gold = 999; assert.ok(E.recruit(G, e, true)); assert.equal(G.gold, 999 - E.bribe(G));
});
test('lost things are somewhere on the same floor, and picking one up counts', () => {
  let n = 0; for (let s = 1; s < 60; s++) { const G = start(s); G.floor = 4; E.makeFloor(G); const a = G.map.e.find(e => e.k === 'ally'); if (!a || ALLIES[a.a].quest.t !== 'item') continue; n++; const l = G.map.e.find(e => e.k === 'lost'); assert.equal(l.a, a.a); assert.ok(force(G, 'lost').loot); assert.equal(E.favour(G, a), 'done'); } assert.ok(n > 5);
});
test('the wizard: always on floor 2, sits out small fights, wipes out six, slips on a rat', () => {
  for (let s = 1; s <= 40; s++) { const G = start(s); G.floor = 2; E.makeFloor(G); assert.equal(G.map.e.filter(e => e.k === 'ally' && e.a === 'wizard').length, 1); }
  { const [G, e] = befriend('wizard'); E.recruit(G, e); G.pending = []; force(G, 'warden'); assert.ok(!G.battle.enter); G.battle = null; force(G, 'mob'); const hp = G.battle.foes[0].hp; assert.ok(E.act(G, { t: 'enter' }).ev.some(e => /ONE monster/.test(e.m))); assert.equal(G.battle.foes[0].hp, hp); assert.equal(G.ally.fights, 0, 'he is waiting for something worth it'); }
  let shows = 0, next = 0; for (let s = 1; s <= 60; s++) {
    const G = start(s); G.floor = 2; E.makeFloor(G); G.map.twist = null; delete G.map.call; G.pending = []; const M = G.map, z = M.e.find(e => e.a === 'wizard'), room = E.roomAt(G, z.x, z.y), d = E.DIRS.find(([a, b]) => E.roomAt(G, z.x + a, z.y + b) === room && !M.e.some(e => e.x === z.x + a && e.y === z.y + b)); M.x = z.x + d[0]; M.y = z.y + d[1]; assert.ok(E.recruit(G, z)); G.pending = [];
    const go = (x, y, stop) => { for (let i = 0; i < 90 && !G.battle && !stop?.(); i++) { G.hero.hp = 9999; const p = E.path(G, x, y, true); if (!p?.length) break; const r = E.step(G, p[0][0] - M.x, p[0][1] - M.y); if (r.open || r.msg && !r.moved && !r.loot) break; } }, gang = () => M.e.find(e => e.show === 1);
    for (const k of M.rooms[room].n) { const R = M.rooms[k]; go(R.cx, R.cy, gang); if (gang() || G.battle) break; } if (!gang()) continue; shows++;
    const g = gang(); assert.equal(g.foes.length, 6); assert.ok(g.foes.every(f => f.lvl >= G.hero.lvl + 15)); if (M.rooms[room].n.includes(g.room)) next++; assert.ok(E.decode(E.encode(G)));
    if (G.battle?.show !== 1) { G.battle = null; M.e = M.e.filter(e => e.k !== 'mob' || e === g); go(g.x, g.y); } assert.equal(G.battle.show, 1); assert.ok(G.battle.enter); const xp = G.hero.lvl, r = E.act(G, { t: 'enter' }); assert.ok(r.ev.some(e => e.wipe)); assert.equal(r.ev.at(-1).end, 'win'); assert.ok(G.hero.lvl - xp <= 3, 'a push, not a rocket'); assert.equal(G.ally.fights, 1); G.pending = [];
    const rat = M.e.find(e => e.show === 2); assert.ok(rat && rat.foes[0].lvl === 1, 'a small rat in the doorway'); const here = E.roomAt(G, M.x, M.y), out = M.rooms[here].n.map(k => M.rooms[k]).at(s % 2 ? 0 : -1); M.e = M.e.filter(e => e.k !== 'mob' || e === rat);
    go(out.cx, out.cy); assert.equal(G.battle?.show, 2, `seed ${s}: whichever way you leave`); const n = G.bag.length, q = E.act(G, { t: 'enter' }); assert.ok(q.ev.some(e => e.slip)); assert.equal(G.ally, null); assert.equal(G.s.wizard, 2); assert.equal(G.bag.length, n + 1); assert.match(G.bag.at(-1).name, /Zandorf/); assert.equal(G.battle.foes[0].hp, G.battle.foes[0].max);
    for (let i = 0; i < 30 && G.battle; i++) { G.hero.hp = 999; E.act(G, { t: 'attack', target: 0 }); if (G.battle?.bye) assert.fail('no long goodbye in the middle of the joke'); } assert.ok(!M.e.some(e => e.show));
  } assert.ok(shows >= 58 && next >= 57, `${shows} of 60, ${next} right next door`);
});
test('sometimes the one you help is the monster', () => {
  let swaps = 0, all = 0; for (let s = 1; s <= 120; s++) { const G = start(s); G.floor = 2 + s % 8; E.makeFloor(G); G.map.twist = null; const e = G.map.e.find(e => e.k === 'scrap'); if (!e) continue; all++; if (e.swap === undefined) continue; swaps++;
    const foes = e.foes, name = foes[0].name; assert.ok(E.assist(G, e)); assert.equal(G.battle.tier, 'npc'); assert.equal(G.battle.foes[0].name, WANDERERS[e.w].name); assert.equal(G.battle.mate.n, name); assert.ok(E.decode(E.encode(G)));
    if (swaps % 3 === 0) { for (let i = 0; i < 99 && G.battle; i++) { G.hero.hp = 9999; G.battle.foes[0].hp = 999; E.act(G, { t: 'flee' }); } if (!G.battle) assert.ok(e.k !== 'scrap' || e.foes === foes, 'the monster is back where it was'); continue; }
    let buddy = 0, end; for (let i = 0; i < 90 && G.battle; i++) { G.hero.hp = 9999; if (G.battle.bye) { end = E.act(G, { t: 'bye', id: E.byeChoices(G).at(-1).id }).ev.at(-1); continue; } const r = E.act(G, { t: 'attack', target: 0 }); buddy += r.ev.filter(e => e.buddy).length; end = r.ev.at(-1); assert.ok(!/undefined|NaN/.test(r.ev.map(e => e.m).join())); }
    if (end.end === 'win') { assert.ok(end.loot.length); assert.ok(end.thanks.m); assert.equal(G.s.brawls, 0, 'the shops do not mind'); assert.equal(G.saved.at(-1).n, name); assert.ok(!G.map.e.includes(e)); } }
  assert.ok(swaps / all > .25 && swaps / all < .55, `${swaps} of ${all}`);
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
  const how = new Set(); for (let s = 1; s <= 30; s++) { const [G, e] = seek(s); E.leaveScrap(G, e); assert.equal(e.k, 'scrap'); G.map.e = [e]; const r = G.map.rooms.reduce((a, b) => Math.hypot(b.cx - e.x, b.cy - e.y) > Math.hypot(a.cx - e.x, a.cy - e.y) ? b : a); G.map.x = r.cx; G.map.y = r.cy; let msg; for (let i = 0; i < 12; i++) msg = E.step(G, 0, 0).msg || msg; assert.ok(msg); how.add(e.k); assert.ok(E.decode(E.encode(G))); if (e.k === 'mob') { G.pending = []; force(G, 'mob'); G.battle.foes.forEach(f => f.hp = 1); let end; for (let i = 0; i < 30 && G.battle; i++) { G.hero.hp = 999; end = E.act(G, { t: 'attack', target: 0 }).ev.at(-1); } assert.ok(end.loot.length >= 2, 'it kept their things'); } } assert.deepEqual([...how].sort(), ['mob', 'npc']);
});
test('every person can be fought, and things cannot', () => {
  const G0 = start(9), list = [...Object.keys(R.GAMES).map(g => ({ k: 'game', g })), ...Object.keys(ALLIES).map(a => ({ k: 'ally', a })), ...EVENTS.map(v => ({ k: 'event', ev: v.id })), { k: 'shop' }, { k: 'lore' }, { k: 'npc', w: 3 }]; for (const [f, l] of [[3, { k: 'casino', t: 'bj' }], [6, { k: 'casino', t: 'rl' }], [7, { k: 'smith' }]]) { const G = onFloor(9, f), e = G.map.e.find(e => e.k === l.k && e.t === l.t); assert.ok(E.pickFight(G, e)); G.battle.foes[0].hp = 1; const gold = G.gold; for (let i = 0; i < 60 && G.battle; i++) { G.hero.hp = 9999; E.act(G, { t: 'attack', target: 0 }); } assert.ok(!G.map.e.includes(e) && G.gold > gold); if (l.k === 'smith') assert.ok(G.bag.some(i => i.rar === 4) && !G.map.forge.length); } let people = 0;
  for (const l of list) { const G = start(9), e = { id: 7e5, x: 1, y: 1, ...l }; G.map.e.push(e); const n = E.who(G, e); if (!n) { assert.equal(E.pickFight(G, e), false); continue; } people++; assert.ok(E.pickFight(G, e), JSON.stringify(l)); assert.equal(G.battle.tier, 'npc'); assert.ok(SPRITES[G.battle.foes[0].spr] || npc(n.look)); if (l.a === 'wizard') { const r = E.act(G, { t: 'enter' }); assert.equal(r.ev.at(-1).end, 'win'); assert.equal(G.s.wizard, 2); assert.ok(G.bag.some(i => /Zandorf/.test(i.name)), 'he slips on his own'); } else { G.battle.foes[0].hp = 1; for (let i = 0; i < 40 && G.battle; i++) { G.hero.hp = 999; E.act(G, { t: 'attack', target: 0 }); } } assert.ok(!G.battle && !G.map.e.includes(e)); assert.equal(G.s.brawls, 1); assert.ok(E.decode(E.encode(G))); }
  assert.ok(people >= 7 + 8 + 3 + 3, `${people} people`); assert.ok(G0);
});
test('nobody ever stands across the only way out', () => {
  const cut = G => { const M = G.map, no = new Set(M.e.filter(e => E.FIXED.includes(e.k)).map(e => e.y * E.W + e.x)), s = M.y * E.W + M.x, seen = new Set([s]), q = [s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (M.t[k] && !no.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } return M.t.some((t, i) => t && !no.has(i) && !seen.has(i)); };
  let bad = 0; for (let s = 1; s <= 2500; s++) { const G = start(s); G.floor = s % 9 + 1; E.makeFloor(G); if (cut(G)) bad++; } assert.equal(bad, 0);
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
  let wins = 0, sad = 0; const seen = new Set(); for (let s = 1; s <= 220; s++) { const G = start(s); for (let i = 0; i < 25; i++) { if (i % 5 === 0) { G.floor = (s + i / 5) % 9 + 1; E.makeFloor(G); } G.pending = []; G.battle = null; if (!G.map.e.some(e => e.k === 'mob')) continue; force(G, 'mob'); for (let n = 0; n < 60 && G.battle; n++) { G.hero.hp = 9999; G.battle.foes.forEach(f => f.hp &&= 1); if (G.battle.bye) { sad++; seen.add(G.battle.bye.s); const K = E.decode(E.encode(G)); assert.ok(K.battle.bye); } E.act(G, { t: 'attack', target: G.battle.foes.findIndex(f => f.hp > 0) }); } assert.ok(!G.battle); wins++; } } assert.ok(sad / wins > .01 && sad / wins < .05, `${sad} of ${wins}`); assert.ok(seen.size > 14, `${seen.size} scenes`);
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
  const G = onFloor(3, 4); G.gold = 0; assert.equal(E.forge(G, 0), null); G.gold = 1e5; const p = G.map.forge[0].p, i = E.forge(G, 0); assert.ok(i && G.bag.includes(i)); assert.equal(G.gold, 1e5 - p); assert.equal(G.map.forge.length, 6); assert.ok(G.ach.includes('legend')); assert.ok(E.decode(E.encode(G)));
});
test('blackjack is honest: right totals, right pay, no lost or made-up gold', () => {
  assert.equal(total([0, 12]), 21); assert.equal(total([0, 13, 8]), 21); assert.equal(total([9, 11, 1]), 22); assert.ok(natural([0, 9]) && !natural([4, 5, 11]));
  const G = onFloor(8, 3), e = G.map.e.find(e => e.t === 'bj'), b = CASINOS[3].chips[0], seen = {}; let put = 0, back = 0; assert.equal(E.deal(G, e, 7), null, 'only real chips');
  for (let n = 0; n < 20000; n++) { G.gold = 1000; e.bank = 1e9; let H = E.deal(G, e, b); if (n < 50) assert.ok(E.decode(E.encode(G))); if (H.live) assert.equal(E.deal(G, e, b), null, 'one hand at a time'); while (H.live) { const t = total(H.me), d = total([H.it[0]]); if (t >= 10 && t <= 11 && d < 10 && E.canDouble(G, e)) E.play21(G, e, 'double'); else E.play21(G, e, t < 12 || (t < 17 && d > 6) ? 'hit' : 'stand'); } seen[H.r] = (seen[H.r] || 0) + 1; put += H.bet; back += H.pay; assert.equal(new Set([...H.me, ...H.it]).size, H.me.length + H.it.length); if (['win', 'lose', 'push'].includes(H.r) && !natural(H.it)) assert.ok(total(H.it) >= 17); }
  assert.equal(Object.keys(seen).length, 5, JSON.stringify(seen)); assert.ok(back / put > .94 && back / put < 1.03, `returns ${(back / put).toFixed(3)}`); assert.equal(E.play21(G, e, 'hit'), null);
});
test('roulette is honest: every spot returns the same, and bad bets are refused', () => {
  assert.equal(new Set(WHEEL).size, 37); for (const [k, [, on, pay]] of Object.entries(SPOTS)) { let n = 0; for (let i = 0; i < 37; i++) if (on(i)) n++; assert.equal(n * pay, 36, k); }
  const G = onFloor(8, 6), e = G.map.e.find(e => e.t === 'rl'); G.gold = 500; for (const bad of [{}, { red: -5 }, { red: 1e6 }, { nope: 5 }, { constructor: 5 }, { red: 1.5 }]) assert.equal(E.spin(G, e, bad), null); const hit = Array(37).fill(0); let pay = 0; const N = 37000; for (let i = 0; i < N; i++) { G.gold = 1000; e.bank = 1e9; const r = E.spin(G, e, { red: 10, n17: 10 }); assert.equal(G.gold, 1000 - r.stake + r.pay); hit[r.n]++; pay += r.pay; } assert.ok(Math.min(...hit) > 850 && Math.max(...hit) < 1150, 'every number comes up equally'); assert.ok(Math.abs(pay / (N * 20) - 36 / 37) < .06);
  assert.ok(G.s.numbers > 0); e.bank = 1; G.gold = 1000; let guard = 0; while (!E.broke(e) && guard++ < 999) { G.gold = 1000; E.spin(G, e, { red: 100 }); } assert.ok(E.broke(e)); assert.equal(E.spin(G, e, { red: 100 }), null, 'a broke house takes no bets'); G.gold = 0; assert.ok(E.comp(G)); assert.equal(E.comp(G), null);
});
test('every close-up has a picture, words, and something that sets it off', async () => {
  const { CLOSE, forFoe, forItem } = await import('../js/closeups.js'), { CONSUMABLES } = await import('../js/data.js'), fs = await import('node:fs'), sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const names = new Set([...FLOORS.flatMap(f => [...f.mobs, f.warden, f.boss].map(m => m[0])), ...WANDERERS.map(w => w.name)]);
  for (const [k, c] of Object.entries(CLOSE)) { assert.ok(fs.statSync(new URL(`../img/close/${k}.jpg`, import.meta.url)).size > 9000, k); assert.ok(sw.includes(`img/close/${k}.jpg`), k); assert.ok(c.name && !c.chat && !c.say, k); assert.ok(c.who || c.item, k); for (const n of c.who || []) assert.ok(names.has(n), n); if (c.item) { assert.equal(forItem(c.item), k); assert.ok(ODD[c.item] || CONSUMABLES[c.item], k); } }
  assert.equal(forFoe({ name: 'Sock Rat' }), 'rat'); assert.equal(forFoe({ name: 'Nobody' }), undefined); assert.equal(forItem('magnet'), undefined);
});
test('nothing ever stands in front of the cracked wall, and saved runs are put right', () => {
  let n = 0, moved = 0; for (let s = 1; s <= 60; s++) for (let f = 1; f <= 9; f++) {
    const G = start(s); G.floor = f; E.makeFloor(G); G.pending = []; const M = G.map, c = M.secret; if (!c) continue; n++; const on = () => M.e.find(e => e.x === c.fx && e.y === c.fy), way = () => { const p = E.path(G, c.fx, c.fy, true); return p && !p.some(([x, y]) => M.e.some(e => E.FIXED.includes(e.k) && e.x === x && e.y === y)); };
    assert.ok(!on(), `seed ${s} floor ${f}`); assert.ok(way(), `seed ${s} floor ${f}: there is a way to it`);
    if (s % 6 === 0) { for (let i = 0; i < 40 && !G.battle; i++) { G.hero.hp = 999; E.step(G, 0, 0); assert.ok(!on(), 'and nobody wanders into it'); } G.battle = null; }
    const e = M.e.find(e => e.k === 'npc'); e.x = c.fx; e.y = c.fy; E.migrate(G); assert.ok(!on() && way(), 'somebody standing there in an old save steps aside'); assert.ok(E.at(G, e.x, e.y)); moved++;
  } assert.ok(n > 500 && moved === n);
});
