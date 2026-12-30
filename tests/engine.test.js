import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { BESTIARY, HOW, did, ACHIEVEMENTS, MUSIC, BOSS_MUSIC, SKILL_USES, FLOORS, UNIQUES, SKILLS, CLASSES, PETS, OPENING } from '../js/data.js';
import { SPRITES, PARTS, npc } from '../js/sprites.js';
import { SKILL_FX, ATTACK_FX, foeFx, FX } from '../js/fx.js';
import { run } from './sim.js';

const reach = G => { const { t, x, y } = G.map, s = new Set([y * E.W + x]), q = [...s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (t[k] && !s.has(k)) { s.add(k); q.push(k); } } } return s; };
const start = (s, c = 'bouncer', p = 'goose') => { const G = E.newGame(s); E.choose(G, p); E.choose(G, c); return G; };
const force = (G, k) => { const e = G.map.e.find(e => e.k === k), d = E.DIRS.find(([a, b]) => E.at(G, e.x - a, e.y - b)); G.map.x = e.x - d[0]; G.map.y = e.y - d[1]; G.map.e = G.map.e.filter(o => o === e || o.x !== G.map.x || o.y !== G.map.y); return E.step(G, ...d); };

test('content is complete', () => {
  assert.equal(FLOORS.length, 9); assert.equal(UNIQUES.length, 9);
  for (const f of FLOORS) for (const m of [...f.mobs, f.warden, f.boss]) assert.ok(SPRITES[m[1]], m[0]);
  const looks = FLOORS.flatMap(f => [f.keeper, f.guide]).map(n => { assert.ok(PARTS.hat[n.look[0]] && PARTS.face[n.look[1]] && PARTS.body[n.look[2]], n.name); npc(n.look); return n.look + '|' + n.pal; });
  assert.equal(new Set(looks).size, 18, 'every townsperson looks different'); for (const f of FLOORS) assert.equal(f.guide.talk.length, 3);
  for (const p of Object.values(PETS)) { assert.ok(SPRITES[p.sprite]); assert.equal(Object.keys(p.orders).length, 4); } assert.deepEqual(OPENING.filter(s => s.pick).map(s => s.pick), ['pet', 'class']);
  for (const c of Object.values(CLASSES)) assert.ok(SKILLS[c.skill]);
  for (const [k, v] of Object.entries(SPRITES)) { const r = v.trim().split('\n'); assert.ok(r.length === 16 && r.every(l => l.length === (['goose', 'bowl', 'goat'].includes(k) ? 16 : 8)), k); }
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
  const G = start(5); assert.match(force(G, 'boss').msg, /2 wardens/); assert.equal(G.battle, null);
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
  const G = start(8); for (const s of ['weapon', 'hat', 'armor', 'trinket']) { const was = G.hero.gear[s], i = E.makeGear(G, 2, s); G.bag.push(i); E.equip(G, i.id); assert.equal(G.hero.gear[s], i); assert.ok(!G.bag.includes(i)); if (was) assert.ok(G.bag.includes(was)); }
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
  for (const k in SKILLS) assert.ok(SKILL_FX[k], k); for (const k in CLASSES) { assert.ok(ATTACK_FX[k]); assert.ok(CLASSES[k].costume); npc(CLASSES[k].look); } assert.equal(new Set(Object.values(CLASSES).map(c => c.look + c.pal)).size, 6);
  assert.equal(MUSIC.length, 9); assert.equal(BOSS_MUSIC.length, 9); for (const m of BOSS_MUSIC) for (const k of ['riff', 'drum', 'hook']) assert.equal(m[k].length, 16);
});
test('skills level up with use, and get stronger and cheaper', () => {
  const G = start(31, 'hedge'), a = E.skill(G, 'hedge'); assert.equal(a.lvl, 1); force(G, 'mob'); G.battle.ambush = false; const f = G.battle.foes[0]; f.hp = f.max = 9999; G.hero.sk.hedge = SKILL_USES[1] - 1; G.hero.mp = 99;
  const r = E.act(G, { t: 'skill', id: 'hedge', target: 0 }); assert.ok(r.ev.some(e => e.up)); assert.equal(E.skill(G, 'hedge').lvl, 2); assert.ok(E.skill(G, 'hedge').mult > a.mult);
  G.hero.sk.hedge = SKILL_USES[4]; const m = E.skill(G, 'hedge'); assert.equal(m.lvl, 5); assert.equal(m.mp, a.mp - 2); assert.ok(G.ach.includes('master') || (E.act(G, { t: 'guard' }), G.ach.includes('master')));
});
test('pets grow from winning, and boxes say what earned them', () => {
  const G = start(32); G.map.e = G.map.e.filter(e => e.k !== 'mob'); force(G, 'warden'); G.battle.foes = [G.battle.foes[0]]; const n = G.battle.foes[0].name; G.battle.foes[0].hp = 1; G.battle.foes[0].spd = -99; G.battle.ambush = false; const x = G.pet.xp; assert.equal(E.act(G, { t: 'attack', target: 0 }).ev.at(-1).end, 'win'); assert.equal(G.pet.xp, x + 3);
  assert.ok(G.boxes.some(b => b.how === 'Defeated the warden ' + n)); assert.ok(G.boxes.some(b => b.how === 'Defeated your first monster' && b.title));
  G.boxes = [{ tier: 'bronze', why: ACHIEVEMENTS[0][1], floor: 1 }, { tier: 'gold', why: 'Boss defeated', floor: 1 }]; E.migrate(G); assert.equal(G.boxes[0].how, did(ACHIEVEMENTS[0][0])); assert.equal(G.boxes[1].how, 'Boss defeated');
});
