// Plays whole runs with a sensible-but-not-brilliant bot, for balance tuning: node tests/sim.js [runs]
import * as E from '../js/engine.js';
import { CLASSES, PETS } from '../js/data.js';
import { pathToFileURL } from 'node:url';

const score = (i, G) => E.power(i, G);
const count = (G, k) => G.bag.filter(i => i.key === k).length;
/** Lights stars the way a player with a plan would: whatever suits the build first, then the way to it. */
const LIKE = { brute: 9, tank: 9, second: 9, wildfire: 7, chain: 7, epidemic: 7, redmist: 7, double: 9, brawler: 3, overflow: 7, shatter: 6, mean: 6, beef: 8, thick: 6, leech: 9, sharp: 5, crunch: 4, wall: 3, hydrate: 3, juice: 3, goose: 3, echo: 4, spiky: 2, quick: 3, arson: 3 };
export function spend(G) {
  for (let o; (o = E.offers(G)).length;) E.promote(G, ['posture', 'grip', 'plate', 'crowd', 'closer', 'steady', 'legend', 'stubborn'].find(k => o.includes(k)) || o[0]);
  for (const t = G.hero.tr; G.hero.tp > 0;) E.train(G, (t.muscle || 0) < 5 ? (t.guts || 0) < (t.muscle || 0) ? 'guts' : 'muscle' : (t.guts || 0) < 10 ? 'guts' : (t.muscle || 0) < 10 ? 'muscle' : 'heart');
  for (let t = E.treeOf(G); t && G.hero.pts > 0;) {
    const f = E.focus(G), like = k => k === 'leash' || k === 'glass' ? 0 : LIKE[k] ?? (f.has(k.replace('2', '')) ? k.endsWith('2') ? 9 : 5 : 1), next = n => t.links.flatMap(([a, b]) => a === n ? [b] : b === n && a >= 0 ? [a] : []).filter(m => !G.hero.tree.includes(m));
    const o = t.stars.map((s, n) => [n, like(s.k) + .6 * Math.max(0, ...next(n).map(m => like(t.stars[m].k)))]).filter(([n]) => E.reachable(G, n)).sort((a, b) => b[1] - a[1])[0]; if (!o || !E.light(G, o[0])) break;
  }
}
function tidy(G) {
  while (G.boxes.length) E.openBox(G, 0);
  for (const i of [...G.bag]) if (i.kind === 'gear' && score(i, G) > score(G.hero.gear[i.slot], G)) E.equip(G, i.id);
  for (const i of G.bag.filter(i => i.key === 'manual')) E.useItem(G, i.id);
  for (const i of [...G.bag]) if (i.kind === 'gear' && i.rar < 2 && G.pet.lvl < 6) E.feed(G, i.id);
  while (G.pending.length) E.choose(G, G.pending[0].o[0]); spend(G);
}
function heal(G, to = .6) { for (const k of ['snack', 'burrito']) while (G.hero.hp < E.stats(G).hp * to) { const i = G.bag.find(i => i.key === k); if (!i) break; E.useItem(G, i.id); } }
export function fight(G) {
  for (let n = 0; G.battle && !G.dead; n++) {
    if (n > 400) throw Error('endless battle');
    if (G.battle.bye) { E.act(G, { t: 'bye', id: E.byeChoices(G)[0].id }); continue; }
    const B = G.battle, S = E.stats(G), h = G.hero, alive = B.foes.map((f, i) => [f, i]).filter(([f]) => f.hp > 0), target = alive.sort((a, b) => a[0].hp - b[0].hp)[0][1];
    const inc = alive.reduce((t, [f]) => t + E.forecast(G, f), 0), slam = alive.some(([f]) => f.intent === 'slam');
    let a = { t: 'attack', target };
    const food = G.bag.find(i => i.key === 'burrito') || G.bag.find(i => i.key === 'snack'), can = k => h.skills.includes(k) && h.mp >= E.skill(G, k).mp;
    const best = h.skills.filter(k => can(k) && E.skill(G, k).mult).map(k => [k, E.skill(G, k).mult * (1 + ((S[E.skill(G, k).ty] || 0) + (S[E.skill(G, k).el] || 0)) / 200) * (E.skill(G, k).hits || 1) * (E.skill(G, k).all ? alive.length : 1)]).sort((x, y) => y[1] - x[1])[0];
    if (best && best[1] > 1.2) a = { t: 'skill', id: best[0], target };
    if (B.tier !== 'mob' && alive.length && G.bag.some(i => i.key === 'bomb')) a = { t: 'item', id: G.bag.find(i => i.key === 'bomb').id };
    if (h.hp < Math.max(S.hp * .35, inc * 1.2)) { if (can('triage')) a = { t: 'skill', id: 'triage' }; else if (can('bandage')) a = { t: 'skill', id: 'bandage' }; else if (food) a = { t: 'item', id: food.id }; else if (B.tier === 'mob' && h.hp < S.hp * .2) a = { t: 'flee' }; }
    if (slam) a = { t: 'guard' };
    if (E.petReady(G)) {
      const hard = alive.find(([f]) => f.intent === 'slam'), have = Object.entries(PETS[G.pet.kind].orders).filter(([, o]) => G.pet.lvl >= o.lvl && !(o.fx.fetch && B.fetched)), get = p => have.find(([, o]) => p(o.fx))?.[0], hurt = h.hp < S.hp * .5;
      const ord = (hurt && get(x => x.heal || x.shield)) || (hard && get(x => x.cancel)) || (B.tier !== 'mob' && get(x => x.cancel) ? null : B.tier !== 'mob' && !B.foes[target].shred && get(x => x.shred)) || (B.tier !== 'mob' && get(x => x.cancel) ? null : get(x => x.gulp) || get(x => x.dmg));
      if (ord) { const q = E.act(G, { t: 'pet', id: ord, target: hard ? hard[1] : target }); if (q.err) throw Error(q.err); continue; }
    }
    const r = E.act(G, a); if (r.err) throw Error(r.err + JSON.stringify(a));
  }
}
const goTo = (G, e) => { for (let k = 0; k < 300; k++) { if (G.battle) { fight(G); if (G.dead) return; tidy(G); } if (!G.map.e.includes(e)) return; const p = E.path(G, e.x, e.y, true); if (!p) return E.step(G, 0, 0); const r = E.step(G, p[0][0] - G.map.x, p[0][1] - G.map.y); if (r.open || r.msg) return r; if (G.battle) { fight(G); if (G.dead) return; tidy(G); } } };
export function run(seed, cls = Object.keys(CLASSES)[seed % 6], pet = Object.keys(PETS)[(seed >> 3) % 4]) {
  const G = E.newGame(seed, CLASSES[cls].lock ? { extra: ['sheet', 'bot'] } : {}), log = []; E.choose(G, pet); E.choose(G, cls);
  for (let guard = 0; !G.dead && !G.won; guard++) {
    if (guard > 2000) throw Error('stuck on floor ' + G.floor + ' seed ' + seed);
    tidy(G); const f = G.floor, M = G.map, S = E.stats(G), near = k => M.e.filter(e => e.k === k).map(e => [e, E.path(G, e.x, e.y, true)?.length ?? 999]).sort((a, b) => a[1] - b[1])[0]?.[0];
    const shopping = () => { const s = near('shop'); goTo(G, s); if (G.dead) return; for (const i of [...G.bag]) if (i.kind === 'gear') E.sell(G, i.id);
      for (const want of ['gear', 'use']) for (let n = M.shop.length - 1; n >= 0; n--) { const o = M.shop[n]; if (o && G.gold >= o.p && (want === 'gear' ? o.i.kind === 'gear' && score(o.i, G) > score(G.hero.gear[o.i.slot], G) * 1.1 : ['snack', 'burrito', 'manual'].includes(o.i.key))) E.buy(G, n); } tidy(G);
      const forge = near('smith'); if (forge && !process.env.NOFORGE) { goTo(G, forge); if (G.dead) return; for (let n = M.forge.length - 1; n >= 0; n--) if (score(M.forge[n].i, G) > score(G.hero.gear[M.forge[n].i.slot], G) * 1.1) E.forge(G, n); tidy(G); } };
    heal(G, .5);
    if (G.hero.hp < S.hp * .45 && M.bed) { goTo(G, near('bed')); if (!G.dead) E.rest(G); continue; }
    const t = near('chest') || near('mob') || near('warden');
    if (t) { goTo(G, t); continue; }
    if (near('boss')) { shopping(); if (G.dead) break; if (M.bed) { goTo(G, near('bed')); if (!G.dead) E.rest(G); } heal(G, .85); if (!G.dead) goTo(G, near('boss')); continue; }
    log.push({ f, lvl: G.hero.lvl, gold: G.gold }); goTo(G, near('stairs')); E.descend(G);
  }
  return { G, log };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.env.TUNE) Object.assign(E.TUNE, JSON.parse(process.env.TUNE));
  const n = +process.argv[2] || 120, d = Array(11).fill(0), by = {}, lv = {}; let wins = 0;
  for (let i = 0; i < n; i++) { const { G, log } = run(i * 7919 + 1, process.env.CLASS, process.env.PET); for (const l of log) (lv[l.f] ||= []).push(l.lvl); if (G.won) wins++; else { d[G.dead.floor]++; const k = G.dead.floor + ' ' + G.dead.by; by[k] = (by[k] || 0) + 1; } }
  let left = n; for (let f = 1; f <= 9; f++) { console.log(`floor ${f}: reached ${left}, died ${d[f]} (${(100 * d[f] / left || 0).toFixed(0)}%), avg level leaving ${(lv[f]?.reduce((a, b) => a + b, 0) / lv[f]?.length || 0).toFixed(1)}`); left -= d[f]; }
  console.log('wins', wins, '/', n); console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 10));
}
