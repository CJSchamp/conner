import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { FLOORS, UNIQUES, SKILLS, CLASSES } from '../js/data.js';
import { SPRITES } from '../js/sprites.js';
import { run } from './sim.js';

const reach = G => { const { t, x, y } = G.map, s = new Set([y * E.W + x]), q = [...s]; while (q.length) { const c = q.pop(); for (const [a, b] of E.DIRS) { const k = c + a + b * E.W; if (t[k] && !s.has(k)) { s.add(k); q.push(k); } } } return s; };
const force = (G, k) => { const e = G.map.e.find(e => e.k === k), d = E.DIRS.find(([a, b]) => E.at(G, e.x - a, e.y - b)); G.map.x = e.x - d[0]; G.map.y = e.y - d[1]; G.map.e = G.map.e.filter(o => o === e || o.x !== G.map.x || o.y !== G.map.y); return E.step(G, ...d); };

test('content is complete', () => {
  assert.equal(FLOORS.length, 9); assert.equal(UNIQUES.length, 9);
  for (const f of FLOORS) for (const m of [...f.mobs, f.warden, f.boss]) assert.ok(SPRITES[m[1]], m[0]);
  for (const c of Object.values(CLASSES)) assert.ok(SKILLS[c.skill]);
  for (const [k, v] of Object.entries(SPRITES)) { const r = v.trim().split('\n'); assert.ok(r.length === 16 && r.every(l => l.length === (k === 'goose' ? 16 : 8)), k); }
});
test('every floor is fully reachable, with fixtures as obstacles', () => {
  for (let s = 1; s <= 60; s++) for (let f = 1; f <= 9; f++) {
    const G = E.newGame(s); G.floor = f; E.makeFloor(G); const r = reach(G);
    assert.equal(r.size, G.map.t.filter(Boolean).length);
    for (const e of G.map.e) assert.ok(E.path(G, e.x, e.y, true), `seed ${s} floor ${f} ${e.k}`);
    assert.equal(E.wardensLeft(G), 2); assert.equal(new Set(G.map.e.map(e => e.x + ',' + e.y)).size, G.map.e.length);
    assert.ok(!G.map.t.some((v, k) => v && (k % E.W === 0 || k % E.W === E.W - 1)), 'map has a border');
  }
});
test('boss is locked until both wardens are gone, then opens the stairs', () => {
  const G = E.newGame(5); assert.match(force(G, 'boss').msg, /2 wardens/); assert.equal(G.battle, null);
  G.map.e = G.map.e.filter(e => e.k !== 'warden'); assert.ok(force(G, 'boss').fight);
  assert.ok(E.act(G, { t: 'flee' }).err); G.battle.foes[0].hp = 1; G.hero.hp = 9999;
  for (let i = 0; i < 20 && G.battle; i++) { G.battle.foes[0].spd = 0; E.act(G, { t: 'attack', target: 0 }); }
  assert.ok(G.map.e.some(e => e.k === 'stairs')); assert.ok(G.bag.some(i => i.name === UNIQUES[0].name)); assert.ok(G.boxes.some(b => b.tier === 'gold'));
  G.pending = []; assert.ok(E.descend(G)); assert.equal(G.floor, 2);
});
test('death ends the run and the save is no longer valid', () => {
  const G = E.newGame(9); force(G, 'mob'); G.hero.hp = 1; G.battle.foes[0].hp = 9999; for (let i = 0; i < 60 && !G.dead; i++) { G.hero.hp = Math.min(G.hero.hp, 1); E.act(G, { t: 'attack' }); }
  assert.ok(G.dead); assert.equal(E.valid(G), false); assert.ok(E.act(G, { t: 'attack' }).err);
});
test('invalid actions do not cost a turn', () => {
  const G = E.newGame(3); force(G, 'mob'); G.hero.mp = 0; const b = JSON.stringify(G);
  assert.ok(E.act(G, { t: 'skill', id: 'haymaker' }).err); assert.ok(E.act(G, { t: 'skill', id: 'meteor' }).err); assert.ok(E.act(G, { t: 'item', id: 999 }).err); assert.equal(JSON.stringify(G), b);
});
test('buying, selling and trading balance', () => {
  const G = E.newGame(11); G.gold = 1e4; const o = G.map.shop[0], n = G.bag.length; assert.ok(E.buy(G, 0)); assert.equal(G.gold, 1e4 - o.p); assert.equal(G.bag.length, n + 1);
  const g = G.gold, v = E.sell(G, o.i.id); assert.equal(G.gold, g + v); assert.ok(v < o.p); assert.equal(E.sell(G, o.i.id), 0);
  const of = G.map.offers[0], it = E.makeGear(G, 3, of.slot); G.bag.push(it); assert.ok(E.trade(G, 0, it.id)); assert.ok(G.bag.includes(of.get)); assert.ok(!G.bag.includes(it)); assert.equal(E.trade(G, 0, it.id), false);
  G.gold = 0; assert.equal(E.buy(G, 0), false);
});
test('achievements pay out boxes, and boxes pay out loot', () => {
  const G = E.newGame(12); G.s.kills = 1; E.checkAch(G); assert.deepEqual(G.ach, ['first']); assert.equal(G.boxes.length, 1); E.checkAch(G); assert.equal(G.boxes.length, 1);
  assert.ok(E.openBox(G, 0).items.length >= 1); assert.equal(G.boxes.length, 0); assert.equal(E.openBox(G, 0), null);
});
test('save codes round-trip mid-battle and reject junk', () => {
  const G = E.newGame(4); force(G, 'mob'); const K = E.decode(E.encode(G)); assert.deepEqual(K, JSON.parse(JSON.stringify(G)));
  assert.deepEqual(E.act(K, { t: 'attack' }), E.act(G, { t: 'attack' })); for (const j of ['', 'S9-abc', 'hello', E.encode({ v: 1 })]) assert.equal(E.decode(j), null);
});
test('the same seed gives the same run, and full runs finish', () => {
  assert.equal(JSON.stringify(run(77).G), JSON.stringify(run(77).G)); for (let i = 0; i < 25; i++) { const { G } = run(i + 500); assert.ok(G.dead || G.won); assert.ok(G.gold >= 0 && Number.isFinite(G.hero.xp)); }
});
