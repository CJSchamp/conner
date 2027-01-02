// Plays whole runs with a sensible-but-not-brilliant bot, for balance tuning: node tests/sim.js [runs]. HARDCORE=1 for one life
import * as E from '../js/engine.js';
import { CLASSES, PETS } from '../js/data.js';
import { pathToFileURL } from 'node:url';

const score = (i, G) => E.power(i, G);
const count = (G, k) => G.bag.filter(i => i.key === k).length;
/** Lights stars the way a player with a plan would: whatever suits the build first, then the way to it. */
const LIKE = { avalanche: 9, phase: 4, packmate: 6, hourglass: 8, collector: 7, study: 5, haggle: 2, forage: 2, brute: 9, tank: 9, second: 9, wildfire: 7, chain: 7, epidemic: 7, redmist: 7, double: 9, brawler: 3, overflow: 7, shatter: 6, mean: 6, beef: 8, thick: 6, leech: 9, sharp: 5, crunch: 4, wall: 3, hydrate: 3, juice: 3, goose: 3, echo: 4, spiky: 2, quick: 3, arson: 3 };
export function spend(G) {
  for (let o; (o = E.offers(G)).length;) E.promote(G, ['posture', 'grip', 'plate', 'crowd', 'closer', 'steady', 'legend', 'stubborn', 'iron', 'twohands', 'straw', 'breather', 'giant', 'lead'].find(k => o.includes(k)) || o[0]);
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
/** Which small dungeon a spot is in, or undefined for the floor itself. */
const deepOf = (G, e) => { if (e.y < E.TOP) return; return E.world(G.floor).deeps.findIndex(({ box: b }) => e.x >= b.x && e.x < b.x + b.w && e.y < b.y + b.h); };
/** What to walk to next on the way to e: a ladder, the steps down, a key or a locked door. */
const next = (G, e) => { const M = G.map, d = deepOf(G, e), near = l => l.map(o => [o, E.path(G, o.x, o.y, true)?.length ?? 1e9]).sort((a, b) => a[1] - b[1])[0]?.[0]; if (d !== M.deep) return M.deep !== undefined ? near(M.e.filter(o => o.k === 'up' && o.d === M.deep)) : M.e.find(o => o.k === 'mouth' && o.d === d); if (d === undefined || E.path(G, e.x, e.y, true)) return e; return M.e.find(o => o.k === 'key' && o.d === d) || M.e.find(o => o.k === 'lock' && o.d === d) || e; };
const goTo = (G, e) => { const W0 = G.map; for (let k = 0; k < 900; k++) { if (G.battle) { const d = G.downs; fight(G); if (G.dead) return; tidy(G); if (G.downs > d) return { down: 1 }; } if (G.map !== W0 || !G.map.e.includes(e)) return; const o = next(G, e), p = E.path(G, o.x, o.y, true); if (!p?.length) { E.step(G, 0, 0); if (k > 60) return; continue; } const r = E.step(G, p[0][0] - G.map.x, p[0][1] - G.map.y); if (r.open === 'mouth' && o !== e) E.goIn(G, o.id); else if (r.open && p.length < 2) return r; } };
/** A sensible player: fights near its own level, goes home when hurt, spends gold in town, and sees the boss once it is about ready. ready: how many levels under the boss is close enough. */
export function run(seed, cls = Object.keys(CLASSES)[seed % 6], pet = Object.keys(PETS)[(seed >> 3) % 4], { hardcore = false, ready = 1 } = {}) {
  const G = E.newGame(seed, { hardcore, ...(CLASSES[cls].lock && { extra: ['sheet', 'bot'] }) }), log = []; E.choose(G, pet); E.choose(G, cls); let st = null, over = 0;
  for (let guard = 0; !G.dead && !G.won; guard++) {
    if (guard > 6000) throw Error('stuck on floor ' + G.floor + ' seed ' + seed); if (!st || st.f !== G.floor) st = { f: G.floor, steps: G.s.steps, kills: G.s.kills, downs: G.downs, boss: 0 };
    tidy(G); const M = G.map, S = E.stats(G), h = G.hero, all = k => M.e.filter(e => e.k === k), t = k => M.e.find(e => e.k === 'town' && e.t === k), dist = e => { const o = next(G, e); return (E.path(G, o.x, o.y, true)?.length ?? 999) + (o === e ? 0 : 30); }, boss = all('boss')[0];
    if (!boss) { log.push({ f: G.floor, lvl: h.lvl, gold: G.gold, steps: G.s.steps - st.steps, kills: G.s.kills - st.kills, downs: G.downs - st.downs, boss: st.boss }); goTo(G, all('stairs')[0]); E.descend(G); over = 0; continue; }
    const shopping = () => { if (goTo(G, all('shop')[0])?.down || G.dead) return; for (const i of [...G.bag]) if (i.kind === 'gear') E.sell(G, i.id);
      for (const want of ['gear', 'use']) for (let n = M.shop.length - 1; n >= 0; n--) { const o = M.shop[n]; if (o && G.gold >= o.p && (want === 'gear' ? o.i.kind === 'gear' && score(o.i, G) > score(h.gear[o.i.slot], G) * 1.1 : ['snack', 'burrito', 'manual'].includes(o.i.key) && count(G, o.i.key) < 3)) E.buy(G, n); } tidy(G);
      if (t('furnace')) for (const k of ['weapon', 'armor', 'hat']) while (E.heatCost(G, k) < G.gold * .5 && E.heat(G, k)); for (const k of ['burrito', 'snack']) while (count(G, k) < 3 && E.standCost(G, k) < G.gold * .5) E.snackUp(G, k);
      const forge = all('smith')[0]; if (forge) { goTo(G, forge); if (G.dead) return; for (let n = M.forge.length - 1; n >= 0; n--) if (score(M.forge[n].i, G) > score(h.gear[M.forge[n].i.slot], G) * 1.1) E.forge(G, n); tidy(G); } };
    const mend = () => { if (!M.dry) { goTo(G, t('fountain')); if (G.dead) return; E.sip(G); } if (h.hp < S.hp * .8) { goTo(G, all('bed')[0]); if (!G.dead) E.rest(G); } };
    if (h.hp < S.hp * .4) { heal(G, .5); if (h.hp < S.hp * .5) { mend(); if (!G.dead) shopping(); } continue; }
    if (h.lvl >= boss.foes[0].lvl - ready + Math.min(2, over)) { shopping(); if (G.dead) break; goTo(G, all('bed')[0]); if (G.dead) break; E.rest(G); if (!G.meal) E.cook(G, 'toast') || E.cook(G, 'soup'); const r = goTo(G, all('gate')[0]); if (G.dead || r?.open !== 'gate') continue; if (h.hp < S.hp * .6) heal(G, .85); if (h.hp < S.hp * .5) { mend(); continue; } E.enterArena(G); st.boss++; const d = G.downs; goTo(G, boss); if (G.downs > d) over++; continue; }
    const chest = all('chest')[0], foes = [...all('mob'), ...all('warden')].filter(e => e.foes?.length), least = Math.min(...foes.map(e => Math.max(...e.foes.map(f => f.lvl)))), prey = foes.map(e => [e, Math.max(...e.foes.map(f => f.lvl)) + (e.k === 'warden' ? 1 : 0)]).filter(([, l]) => l <= Math.max(h.lvl + 1, least)).map(([e, l]) => [e, e.foes.reduce((a, f) => a + E.worth(G, f), 0) * (e.k === 'warden' ? 2 : 1) / (dist(e) + 12)]).sort((a, b) => b[1] - a[1])[0];
    if (chest && dist(chest) < 25) { goTo(G, chest); continue; } if (prey) { goTo(G, prey[0]); continue; } goTo(G, all('bed')[0]); if (!G.dead) E.rest(G);
  }
  return { G, log };
}
/** What a lot of runs have in common, floor by floor. */
export function report(l) {
  const avg = (a, k) => (a.reduce((s, o) => s + o[k], 0) / (a.length || 1)).toFixed(1); let left = l.length;
  for (let f = 1; f <= 9; f++) { const a = l.flatMap(o => o.log.filter(q => q.f === f)), d = l.filter(o => o.dead?.floor === f).length; console.log(`floor ${f}: reached ${left}, ended ${d}, level ${avg(a, 'lvl')}, beaten ${avg(a, 'kills')}, steps ${avg(a, 'steps')}, times down ${avg(a, 'downs')}, tries at the boss ${avg(a, 'boss')}, gold ${avg(a, 'gold')}`); left -= d; }
  const by = {}; for (const o of l) if (o.dead) { const k = o.dead.floor + ' ' + o.dead.by; by[k] = (by[k] || 0) + 1; } console.log(`won ${l.filter(o => o.won).length} of ${l.length}`, Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8));
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  if (process.env.TUNE) Object.assign(E.TUNE, JSON.parse(process.env.TUNE)); const n = +process.argv[2] || 24, part = +process.env.PART || 0, of = +process.env.OF || 1, l = [];
  for (let i = part; i < n; i += of) { const { G, log } = run(i * 7919 + 1, process.env.CLASS, process.env.PET, { hardcore: !!process.env.HARDCORE }); l.push({ log, dead: G.dead, won: G.won }); }
  if (of > 1) console.log(JSON.stringify(l)); else report(l);
}
