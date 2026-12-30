// Mini games and puzzles: who runs them, their rules, and what they pay. No screen code here; that is in arcade.js.

/** A small repeatable dice roller, so a game looks the same if the app is closed and opened again. */
export function dice(seed) { let a = seed >>> 0; const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = l => l[Math.floor(r() * l.length)]; r.mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = r.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return r; }

export const GRADE = ['Oh well', 'Not bad', 'Very good', 'Perfect'];

// kind: every floor has one 'play' and one 'puzzle'. sig: the prize for a perfect score, once per run.
export const GAMES = {
  cups: { name: 'Cup Swap', host: 'The Cup Man', kind: 'play', pic: { look: ['tophat', 'mustache', 'suit'], pal: ['#7d3a6b', '#4f2145', '#ffd166', '#e9b48c', '#2b2333'] }, text: '“Three cups! One ball! Zero refunds!” The man has set up a folding table in a place where nobody has ever walked by.', how: 'Watch the cup with the ball. Win up to three rounds, each one faster. Stop whenever you like: if you guess wrong, you lose the lot.', sig: ['hat', 'The Winning Cup', 'It is a cup. You are wearing a cup.'] },
  fish: { name: 'The Fishing Hole', host: 'The Fisherman', kind: 'play', pic: { look: ['cap', 'fur', 'sack'], pal: ['#4a7a5a', '#2f5140', '#d9b98a', '#a9854f', '#c4603a'] }, text: 'There is a hole in the floor with water in it. A bear in a hat sits beside it. “Shh,” says the bear. “You will scare the boots.”', how: 'Cast, and wait. When the float goes under, tap at once. Then hold to reel and let go to rest, keeping the line in the green. You get three casts.', sig: ['weapon', 'Rod of Mild Regret', 'The bear cried when he gave you this. So did you.'] },
  bats: { name: 'Bat Season', by: { name: 'The Night Janitor', look: ['cap', 'pale', 'coat'], pal: ['#5a6e8a', '#3c4b61', '#ffd166', '#dfd3c6', '#3c4b61'] }, kind: 'play', pic: { spr: 'bat', pal: ['#8a6fb0', '#5a4480', '#ffd166'] }, text: '“BATS,” whispers the night janitor, from under a mop. “Everywhere.” Out comes a slingshot, and a bucket of balled-up socks. “Go on. They like it, honestly.”', how: 'Tap the bats to bop them with socks. Golden ones count for three. Do not hit the good sheets: those cost you three.', sig: ['weapon', 'Sock Slingshot', 'Washed once. In 1996.'] },
  birds: { name: 'Pigeon Season', by: { name: 'The Sandwich Lady', look: ['bun', 'human', 'dress'], pal: ['#d9705a', '#9c4536', '#ffe08a', '#e9b48c', '#c9ccd8'] }, kind: 'play', pic: { spr: 'bird', pal: ['#8f9bb3', '#5f6a85', '#c9d2e3'] }, text: 'A lady marches up to you with crumbs on her dress and hands you a slingshot. “Pigeons,” she says. “They took my sandwich. They took my SISTER’S sandwich.”', how: 'Tap the pigeons to bop them with socks. Golden ones count for three. Do not hit the good sheets: those cost you three.', sig: ['trinket', 'Medal of Sandwiches', 'For bravery, in the face of pigeons.'] },
  checkers: { name: 'Checkers', host: 'The Hooded Figure', kind: 'play', pic: { look: ['bald', 'skull', 'robe'], pal: ['#3f3a5c', '#28243f', '#c9b8ff', '#e8e2d0', '#e8e2d0'] }, text: 'A figure in a robe sits at a tiny board. “They always ask for chess,” it says. “I am bad at chess. Everyone was too scared to say.”', how: 'You are red and move up the board. Move diagonally, jump to capture, and you must jump if you can. Reach the far side to make a king. Take every piece, or leave no moves.', sig: ['hat', 'King Me', 'Two checkers, stacked. Legally, you are a king.'] },
  lights: { name: 'The Fuse Box', kind: 'puzzle', pic: { spr: 'machine', pal: ['#8a93a3', '#5a6273', '#ffd166'] }, text: 'Nine switches, some lit, some dark. A label says “TURN EVERYTHING ON.” Under that, in crayon: “good luck.”', how: 'Tapping a switch flips it and the ones right beside it. Light up all nine.' },
  pipes: { name: 'Plumbing Emergency', host: 'The Plumber', kind: 'puzzle', pic: { look: ['cap', 'mustache', 'apron'], pal: ['#c94a3a', '#8a2f25', '#4a78c0', '#e9b48c', '#c94a3a'] }, text: '“It is not my fault,” says the plumber, standing in water up to the knee. “Somebody turned all the pipes. It was me. But it is not my fault.”', how: 'Tap a pipe to turn it. Join them all up so the water reaches every piece.' },
  socks: { name: 'Find the Pairs', kind: 'puzzle', pic: { spr: 'basket' }, text: 'A basket of socks sighs when it sees you. “We have been single for so long,” say the socks.', how: 'Turn over two at a time and match every pair. The fewer misses, the better.' },
  tune: { name: 'The Broken Music Box', host: 'The Music Box Doll', kind: 'puzzle', pic: { look: ['tophat', 'doll', 'dress'], pal: ['#c98ad0', '#7f4c8a', '#ffd166', '#f6e3d8', '#5a3522'] }, text: 'A wind-up lady turns slowly on a big music box. She has forgotten the tune. She thinks you might know it. You do. How do you know it?', how: 'Watch and listen, then play the same notes back. It gets one note longer each time.' },
  closet: { name: 'The Locked Closet', kind: 'puzzle', room: 1, pic: { spr: 'doorway', pal: ['#4a78c0', '#2f5188', '#ffd166'] }, text: 'You step into a closet to look for hangers. The door clicks behind you. It has a lock on the INSIDE, with three dials. Who builds these?', how: 'Look at everything, work out the three dials, and get out. Your pet can help if you get stuck.' },
  study: { name: 'The Locked Study', kind: 'puzzle', room: 1, pic: { spr: 'doorway', pal: ['#8a5a33', '#5a3522', '#ffd166'] }, text: 'A cozy little study. The door swings shut. Three portraits turn to look at you, then quickly look away.', how: 'Look at everything, work out the three dials, and get out. Your pet can help if you get stuck.' },
  pantry: { name: 'The Locked Pantry', kind: 'puzzle', room: 1, pic: { spr: 'doorway', pal: ['#5b9a4b', '#3a6a30', '#ffd166'] }, text: 'You went in for a snack. This was a trap, and honestly, a good one. The door locks. Something in a jar says “every time.”', how: 'Search the room. Things you find can open other things. Then set the three dials.' },
  clocks: { name: 'The Clock Room', kind: 'puzzle', room: 1, pic: { spr: 'doorway', pal: ['#a5793f', '#6e4d24', '#ffd166'] }, text: 'Tick. Tock. Tick. The door shuts on “tock.” Every clock in here says something different, and one of them is laughing.', how: 'Look at everything, work out the right time, and set it on the door.' },
};

/** Fishing: what is on the line. Weighted, and a bit better deeper down. */
const WATER = [['trout', 34], ['boot', 14], ['can', 8], ['plate', 7], ['homework', 6], ['spoon', 5], ['odd', 14], ['use', 10], ['coins', 9], ['gear', 4]];
export const CATCH = { trout: 'a fish!', boot: 'a wet boot.', can: 'an empty can. It is your brand.', plate: 'a license plate. From Ohio.', homework: 'homework. It got a C.', spoon: 'a spoon. The fish were done with it.', odd: 'something odd…', use: 'something useful!', coins: 'a purse full of coins!', gear: 'something you can wear!' };
export function hook(r, floor = 1) { const l = WATER.map(([k, w]) => [k, w + (['odd', 'gear', 'coins'].includes(k) ? floor : 0)]); let n = r() * l.reduce((t, [, w]) => t + w, 0); for (const [k, w] of l) if ((n -= w) < 0) return k; return 'boot'; }

/* ---------- checkers, on a 6 by 6 board. 1 and 2 are your man and king, -1 and -2 theirs ---------- */
export const N = 6;
export const board = () => Array.from({ length: N * N }, (_, i) => { const x = i % N, y = Math.floor(i / N); return (x + y) % 2 ? (y < 2 ? -1 : y > 3 ? 1 : 0) : 0; });
const steps = p => p === 1 ? [[-1, -1], [1, -1]] : p === -1 ? [[-1, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const cell = (x, y) => x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
/** Every legal move for a side: { path: squares visited, cap: squares captured }. If any move captures, only those are legal. */
export function moves(b, side) {
  const jumps = [], slides = [];
  b.forEach((p, i) => {
    if (p * side <= 0) return; const x0 = i % N, y0 = Math.floor(i / N);
    for (const [dx, dy] of steps(p)) { const t = cell(x0 + dx, y0 + dy); if (t >= 0 && !b[t]) slides.push({ path: [i, t], cap: [] }); }
    const go = (at, path, cap) => {
      const x = at % N, y = Math.floor(at / N); let more = false;
      if (!(Math.abs(p) === 1 && path.length > 1 && y === (p > 0 ? 0 : N - 1))) for (const [dx, dy] of steps(p)) { // a new king stops
        const m = cell(x + dx, y + dy), t = cell(x + 2 * dx, y + 2 * dy); if (m < 0 || t < 0 || b[m] * side >= 0 || cap.includes(m) || (b[t] && t !== i)) continue;
        more = true; go(t, [...path, t], [...cap, m]);
      }
      if (!more && cap.length) jumps.push({ path, cap });
    }; go(i, [i], []);
  });
  return jumps.length ? jumps : slides;
}
export function play(b, m) { const c = [...b], p = c[m.path[0]], t = m.path.at(-1); c[m.path[0]] = 0; for (const k of m.cap) c[k] = 0; c[t] = Math.abs(p) === 1 && Math.floor(t / N) === (p > 0 ? 0 : N - 1) ? 2 * p : p; return c; }
const worth = (b, side) => b.reduce((t, p, i) => t + side * (Math.abs(p) === 2 ? 1.7 * Math.sign(p) : p ? p * (1 + .04 * (p > 0 ? N - 1 - Math.floor(i / N) : Math.floor(i / N))) : 0), 0);
function look(b, side, depth, lo, hi) { // depth: how many moves further to think
  const l = moves(b, side); if (!l.length) return -100 - depth; if (depth <= 0) return worth(b, side); for (const m of l) { lo = Math.max(lo, -look(play(b, m), -side, depth - 1, -hi, -lo)); if (lo >= hi) break; } return lo; }
/** The opponent. It is meant to be beatable: it looks barely ahead, and sometimes daydreams. */
export function reply(b, side, floor, r) {
  const l = moves(b, side); if (!l.length) return null; const depth = 0; if (r() < .34 - .025 * floor) return r.pick(l);
  return r.mix(l).map(m => [m, -look(play(b, m), -side, depth, -999, 999)]).reduce((a, c) => c[1] > a[1] ? c : a)[0];
}

/* ---------- fuse box: nine switches, as bits ---------- */
export const PRESS = Array.from({ length: 9 }, (_, i) => { const x = i % 3, y = Math.floor(i / 3); let m = 1 << i; for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) if (x + a >= 0 && x + a < 3 && y + b >= 0 && y + b < 3) m |= 1 << ((y + b) * 3 + x + a); return m; });
/** The switches to press, in any order. There is exactly one answer for every pattern. */
export function solve(s) { for (let k = 0; k < 512; k++) { let t = s; for (let i = 0; i < 9; i++) if (k >> i & 1) t ^= PRESS[i]; if (t === 511) return [...Array(9).keys()].filter(i => k >> i & 1); } return []; }
export function fuses(r, floor) { let s = 511; for (const i of r.mix([...Array(9).keys()]).slice(0, floor < 4 ? 2 : floor < 7 ? 3 : 4)) s ^= PRESS[i]; return s; }

/* ---------- pipes on a 4 by 4 grid. Bits: 1 up, 2 right, 4 down, 8 left ---------- */
export const P = 4;
export const turn = m => ((m << 1) | (m >> 3)) & 15;
const next = (i, d) => { const x = i % P + [0, 1, 0, -1][d], y = Math.floor(i / P) + [-1, 0, 1, 0][d]; return x >= 0 && y >= 0 && x < P && y < P ? y * P + x : -1; };
export function pipes(r) {
  const done = Array(P * P).fill(0), seen = new Set([0]), stack = [0];
  while (stack.length) { const i = stack.at(-1), o = [0, 1, 2, 3].filter(d => next(i, d) >= 0 && !seen.has(next(i, d))); if (!o.length) { stack.pop(); continue; } const d = r.pick(o), n = next(i, d); done[i] |= 1 << d; done[n] |= 1 << ((d + 2) % 4); seen.add(n); stack.push(n); }
  let t; do t = done.map(m => { for (let k = r.int(0, 3); k; k--) m = turn(m); return m; }); while (wet(t).size === P * P); return { t, done };
}
/** Which pieces the water reaches from the top left. */
export function wet(t) { const s = new Set([0]), q = [0]; while (q.length) { const i = q.pop(); for (let d = 0; d < 4; d++) { const n = next(i, d); if (n >= 0 && !s.has(n) && t[i] >> d & 1 && t[n] >> ((d + 2) % 4) & 1) { s.add(n); q.push(n); } } } return s; }

/* ---------- escape rooms ----------
   make(dice) returns { wheels: [choices, …], code: [index, …], things: [...], hints: [three, getting more obvious] }.
   A thing: { id, name, pic, say, art: [[sprite, palette, caption], …], gives: item name, needs: item name, shut: what it says until you have it } */
const DIGITS = [...'0123456789'], RED = ['#e8443a', '#9c2a26', '#fff'], BLUE = ['#4a8ae0', '#2a58a0', '#fff'], GREEN = ['#5fbf5a', '#357a32', '#fff'], INK = { red: RED, blue: BLUE, green: GREEN };
const PAPER = ['oddbox', ['#f4f0e6', '#b8b09a', '#4a78c0']], FRAME = ['mirrorframe', ['#d9a441', '#8a5a33', '#fff']];
export const ROOMS = {
  closet(r) {
    const cols = r.mix(['red', 'blue', 'green']), n = { red: r.int(1, 5), blue: r.int(1, 5), green: r.int(1, 5) }; while (n.blue === n.red) n.blue = r.int(1, 5); while (n.green === n.red || n.green === n.blue) n.green = r.int(1, 5);
    return { wheels: [DIGITS, DIGITS, DIGITS], code: cols.map(c => n[c]), things: [
      { id: 'line', name: 'Washing line', pic: ['oddsock', cols.map(c => INK[c])[0]], say: 'Socks, pegged up in no order at all. It is upsetting to look at.', art: r.mix(Object.entries(n).flatMap(([c, k]) => Array(k).fill(['oddsock', INK[c], '']))) },
      { id: 'note', name: 'Note on the door', pic: PAPER, say: `“Dear me. You WILL forget the number again. Count them: ${cols[0]}, then ${cols[1]}, then ${cols[2]}. Love, me.”` },
      { id: 'coat', name: 'Big coat', pic: ['armor', ['#8a5a33', '#5a3522', '#ffd166']], say: 'You check the pockets. There are smaller pockets in the pockets. That is all.' },
      { id: 'cal', name: 'Calendar', pic: PAPER, say: 'It is from 1987. Every single day is marked “laundry.”' }],
      hints: ['The note says what to count. The washing line has something you can count.', `How many ${cols[0]} socks are there? That is the first dial.`, `It is ${cols.map(c => n[c]).join(', ')}.`] };
  },
  study(r) {
    const SH = ['Moon', 'Star', 'Sun', 'Key', 'Fish'], s = r.mix(SH).slice(0, 3), names = r.mix(['Aunt Petunia', 'Uncle Mort', 'Cousin Ghislaine', 'Great-Aunt Bun']).slice(0, 3), y = r.mix([[1842, 'eighteen forty-two'], [1901, 'nineteen oh-one'], [1950, 'nineteen fifty']]);
    const ppl = names.map((n, i) => ({ n, s: s[i], y: y[i][0] })), old = [...ppl].sort((a, b) => a.y - b.y);
    return { wheels: [SH, SH, SH], code: old.map(p => SH.indexOf(p.s)), things: [
      ...ppl.map((p, i) => ({ id: 'p' + i, name: p.n, pic: FRAME, say: `${p.n}, painted in ${p.y}. ${['The eyes follow you. So does the nose.', 'A very stern painting of a very stern person holding a very stern cat.', 'Somebody has drawn a mustache on it. Somebody else has drawn a better one.'][i]} There is a little ${p.s.toLowerCase()} on the frame.` })),
      { id: 'desk', name: 'Desk', pic: PAPER, say: 'A letter: “The family always goes through a door in the same order. OLDEST PAINTING FIRST. Those are the manners we have left.”' },
      { id: 'globe', name: 'Globe', pic: ['oddround', ['#4aa3e0', '#2a68a0', '#5fbf5a']], say: 'You spin it. Every country is called “Downstairs.”' }],
      hints: ['Each portrait has a year and a small picture on its frame.', `The letter says oldest first. ${old[0].n} is the oldest painting.`, `It is ${old.map(p => p.s).join(', ')}.`] };
  },
  pantry(r) {
    const c = [r.int(1, 9), r.int(0, 9), r.int(1, 9)];
    return { wheels: [DIGITS, DIGITS, DIGITS], code: c, things: [
      { id: 'dark', name: 'Dark corner', pic: ['oddbox', ['#2b2333', '#1b1420', '#4a3350']], needs: 'Flashlight', shut: 'Too dark to see. Something in there is humming, and not well.', say: `The flashlight finds numbers scratched in the wall: ${c.join(' ')}. Under them: “TOLD YOU SO.”` },
      { id: 'drawer', name: 'Locked drawer', pic: ['oddbox', ['#8a5a33', '#5a3522', '#ffd166']], needs: 'Tiny Key', shut: 'Locked. The keyhole is tiny, and shaped like a rude face.', say: 'The rude face says “ow.” Inside is a flashlight, with one bar of battery.', gives: 'Flashlight' },
      { id: 'jar', name: 'Pickle jar', pic: ['can', ['#7fbf5a', '#4a8032', '#e9f5c0']], say: 'You reach in. Pickle. Pickle. Pickle. KEY. The jar says “every time.”', gives: 'Tiny Key' },
      { id: 'soup', name: 'Shelf of soup', pic: ['can', ['#e8443a', '#9c2a26', '#fff']], say: 'Forty cans of cream of nothing. They all expire tomorrow. They always expire tomorrow.' }],
      hints: ['Have you put your hand in the pickle jar yet? Somebody has to.', 'The key opens the drawer. What is in the drawer helps with the dark corner.', `It is ${c.join(', ')}.`] };
  },
  clocks(r) {
    const h = r.int(1, 9), m = r.pick([0, 15, 30, 45]), t = (h, m) => `${h}:${String(m).padStart(2, '0')}`, w = (h + r.int(2, 6) - 1) % 9 + 1, names = r.mix(['Cuckoo clock', 'Kitchen clock', 'Grandfather clock']), face = ['oddround', ['#f4f0e6', '#8a5a33', '#1b1420']];
    return { wheels: [DIGITS, DIGITS, DIGITS], code: [h, Math.floor(m / 10), m % 10], things: [
      { id: 'c0', name: names[0], pic: face, say: `It says ${t(h, m)}. Tick. It sounds sure of itself.` }, { id: 'c1', name: names[1], pic: face, say: `It says ${t(w, (m + 15) % 60)}. It is also giggling.` }, { id: 'c2', name: names[2], pic: face, say: `It says ${t(h, m)}. Tock. It sounds tired of this.` },
      { id: 'sign', name: 'Sign', pic: PAPER, say: '“One of our clocks is a liar. The other two are friends. The door opens at the RIGHT time.”' },
      { id: 'mouse', name: 'Mouse hole', pic: ['rat', ['#b5a08a', '#80705f', '#f0b8b8']], say: 'A mouse holds up a tiny watch, shrugs, and goes back to bed.' }],
      hints: ['One clock is lying. The two that agree are telling the truth.', `Do not trust the ${names[1].toLowerCase()}.`, `It is ${t(h, m)}, so ${[h, Math.floor(m / 10), m % 10].join(', ')}.`] };
  },
};
