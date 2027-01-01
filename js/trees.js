// The skill trees: what every star does, and the shape each class makes in the sky. No screen code here; that is in sky.js.

/** Kinds of damage. st: what it leaves behind. turns: for how long. on: the stat that adds to the chance of it. */
export const ELEMENTS = {
  fire: { name: 'Fire', word: 'Flaming', color: '#ff8a3c', st: 'burn', turns: 3, on: 'burn', does: 'Burning hurts every turn.' },
  frost: { name: 'Frost', word: 'Frozen', color: '#7fd4ff', st: 'chill', turns: 3, on: 'chill', does: 'Chilled enemies hit softer. Chill them twice and they may freeze solid.' },
  shock: { name: 'Lightning', word: 'Buzzing', color: '#ffe45c', st: 'zap', turns: 3, on: 'zap', does: 'Shocked enemies take more damage from everything.' },
  poison: { name: 'Poison', word: 'Toxic', color: '#8fe04a', st: 'poison', turns: 4, on: 'venom', does: 'Poison hurts every turn, for longer than fire.' },
  bleed: { name: 'Bleed', word: 'Jagged', color: '#ff5a6e', st: 'bleed', turns: 3, on: 'cut', does: 'Bleeding stacks up to five times. The harder you hit, the more it hurts.' },
};
/** Ways to fight. A weapon is one of these, and so is every skill. */
export const STYLES = {
  melee: { name: 'Melee', color: '#ff9a7a', does: 'Attacks hit 10% harder.' },
  ranged: { name: 'Ranged', color: '#a8e07a', does: 'Attacks never miss, and crit more often.' },
  magic: { name: 'Magic', color: '#c79aff', does: 'Attacks give back 2 juice.' },
};

const el = (k, on, names, big) => ({
  [k]: { names, desc: `+10% ${ELEMENTS[k].name.toLowerCase()} damage, and +4% chance to cause it on any hit`, mods: { [k]: 10, [on]: 4 }, hue: ELEMENTS[k].color },
  [k + '2']: { names: [big], desc: `+22% ${ELEMENTS[k].name.toLowerCase()} damage, and +10% chance to cause it on any hit`, mods: { [k]: 22, [on]: 10 }, hue: ELEMENTS[k].color, big: 1 },
});
const st = (k, names, big) => ({
  [k]: { names, desc: `+7% ${k} damage`, mods: { [k]: 7 }, hue: STYLES[k].color },
  [k + '2']: { names: [big], desc: `+16% ${k} damage`, mods: { [k]: 16 }, hue: STYLES[k].color, big: 1 },
});
/** Stars you can only find in the trees. The rest are the perks in data.js. A rule star changes how the game works. */
export const STARS = {
  ...el('fire', 'burn', ['Kindling', 'Hot Hands', 'Slow Roast', 'Ember', 'Pilot Light'], 'Five Alarm'), ...el('frost', 'chill', ['Cold Feet', 'Brain Freeze', 'Freezer Burn', 'Black Ice', 'Snow Day'], 'Absolute Zero'),
  ...el('shock', 'zap', ['Static Cling', 'Loose Wire', 'Wool Socks', 'Bad Outlet', 'Crackle'], 'Main Breaker'), ...el('poison', 'venom', ['Old Milk', 'Mystery Meat', 'Do Not Lick', 'Green Around', 'Fridge Back'], 'Expired in 1987'),
  ...el('bleed', 'cut', ['Paper Cut', 'Papercut Again', 'Rusty Edge', 'Snag', 'Hangnail'], 'Deep Cut'),
  ...st('melee', ['Elbow', 'Follow Through', 'Big Swing', 'Shoulder', 'Knuckle'], 'Heavy Hands'), ...st('ranged', ['Good Arm', 'Lead the Target', 'Steady', 'Skipping Stone', 'Wrist Flick'], 'Dead Eye'), ...st('magic', ['Finger Wiggle', 'Big Words', 'Candle Wax', 'Old Book', 'Third Eye'], 'Deep Magic'),
  tank: { names: ['Built Like a Fridge'], desc: '+32 max health and +4 defense', mods: { hp: 32, def: 4 }, hue: '#ffb0a0', big: 1 },
  brute: { names: ['Meaner Streak'], desc: '+7 attack', mods: { atk: 7 }, hue: '#ffc09a', big: 1 },
  wildfire: { names: ['Wildfire'], desc: 'When a burning enemy goes down, every other enemy catches fire', rule: 1, hue: ELEMENTS.fire.color },
  shatter: { names: ['Shatter'], desc: 'You do 40% more damage to chilled or stunned enemies', rule: 1, hue: ELEMENTS.frost.color },
  chain: { names: ['Chain Lightning'], desc: 'Every hit jumps to a second enemy for 40% of the damage', rule: 1, hue: ELEMENTS.shock.color },
  epidemic: { names: ['Epidemic'], desc: 'Poison never wears off your enemies', rule: 1, hue: ELEMENTS.poison.color },
  redmist: { names: ['Red Mist'], desc: 'You heal for half of what bleeding does to your enemies', rule: 1, hue: ELEMENTS.bleed.color },
  brawler: { names: ['Wind Up'], desc: 'After you guard, your next Attack does double damage', rule: 1, hue: STYLES.melee.color },
  double: { names: ['Two for One'], desc: 'Attack hits a second time for 45% damage', rule: 1, hue: STYLES.ranged.color },
  overflow: { names: ['Overflow'], desc: 'Skills do 35% more damage while your juice is at least half full', rule: 1, hue: STYLES.magic.color },
  wall: { names: ['Immovable'], desc: 'When something hits you while you guard, it takes the full hit too', rule: 1, hue: '#ffd9a0' },
  // the crown, above every tree
  avalanche: { names: ['Avalanche'], desc: 'Every third Attack or skill in a fight does double damage', rule: 1, hue: '#ffd9a0' },
  phase: { names: ['Not Home'], desc: 'The first hit in every fight goes straight through you', rule: 1, hue: '#cfe0ff' },
  packmate: { names: ['Tag Team'], desc: 'Your pet joins in every time you Attack', rule: 1, hue: '#a8e07a' },
  hourglass: { names: ['Five More Minutes'], desc: 'One turn in six, time stops and you go again', rule: 1, hue: '#c9b8ff' },
  collector: { names: ['Trophy Shelf'], desc: 'You do 1% more damage for every achievement you have earned this run', rule: 1, hue: '#ffe07a' },
  // downtown, below every tree
  study: { names: ['Night School', 'Extra Credit'], desc: '+10% XP from every fight', hue: '#8fd0ff' },
  haggle: { names: ['Regular Customer', 'Knows the Owner'], desc: 'Everything in town costs 10% less', hue: '#ffd166' },
  forage: { names: ['Finds Things'], desc: '+8 luck and +12% gold', mods: { luck: 8, gold: 12 }, hue: '#a8e07a' },
  feast: { names: ['Second Breakfast'], desc: 'Meals from the kitchen last twice as long', rule: 1, hue: '#ffb07a' },
  spring: { names: ['Bottomless'], desc: 'The fountain never runs dry for you', rule: 1, hue: '#7fd4ff' },
  second: { names: ['Second Wind'], desc: 'Once per floor, get back up with 30% health instead of going down', rule: 1, hue: '#ffb0c8' },
};
for (const s of Object.values(STARS)) { s.name = s.names[0]; s.mods ||= {}; }

/* ---------- the shapes ----------
   Every tree grows from one star at the bottom (50, 134). A line of stars starts from a star that is already there (-1 is the first one).
   x runs 0 to 100 and y 0 to 140, but a tree can reach outside that. */
export const ROOT = [50, 134];
function shape(title, hue, build, crown) {
  build.crown = crown.split(' ');
  const stars = [], links = [];
  const line = (from, keys, at) => keys.split(' ').map((k, i) => { const id = stars.length; stars.push({ k, x: at[2 * i], y: at[2 * i + 1] }); links.push([i ? id - 1 : from, id]); return id; });
  const flip = at => at.map((v, i) => i % 2 ? v : 100 - v), join = (a, b) => links.push([a, b]);
  const pair = (a, b, left, right, at) => [line(a, left, at), line(b, right, flip(at))];
  build({ line, pair, join });
  pair(-1, -1, 'goose goose leash', build.right || 'lucky coupon rich', [35, 143, 20, 149, 4, 143]); // everybody gets a pet corner and a money corner
  // Everybody gets a crown past the top star, for the long road down, and a little downtown under the roots.
  const peak = stars.reduce((a, q, i) => q.y < stars[a].y ? i : a, 0), { x, y } = stars[peak], n = {}; for (const q of stars) if (STARS[q.k + '2']) n[q.k] = (n[q.k] || 0) + 1; const [a, b = a] = Object.keys(n).sort((p, q) => n[q] - n[p]), [u, v, w] = build.crown;
  line(peak, `brute tank ${w}`, [x, y - 16, x, y - 31, x, y - 52]); line(peak, `${a} beef ${a}2 ${u}`, [x - 14, y - 9, x - 27, y - 19, x - 29, y - 35, x - 16, y - 47]); line(peak, `${b} sharp ${b}2 ${v}`, [x + 14, y - 9, x + 27, y - 19, x + 29, y - 35, x + 16, y - 47]);
  const d = line(-1, 'study haggle study', [50, 148, 50, 161, 50, 175]); line(d[1], 'forage feast', [33, 166, 18, 160]); line(d[1], 'haggle spring', [67, 166, 82, 160]);
  const used = {}; for (const s of stars) { const n = STARS[s.k]?.names; if (n) { s.n = n[(used[s.k] || 0) % n.length]; used[s.k] = (used[s.k] || 0) + 1; } }
  return { title, hue, stars, links };
}
export const TREES = {
  bouncer: shape('The Shield at the Door', ['#ff7a5c', '#7a2a4a'], ({ line, pair, join }) => {
    const c = line(-1, 'beef leech melee', [50, 114, 50, 97, 50, 80]), up = line(c[2], 'melee2 mean sharp brawler', [50, 63, 50, 47, 50, 32, 50, 9]);
    pair(c[2], c[2], 'thick spiky', 'mean melee', [37, 76, 25, 70]);
    const [L, R] = pair(-1, -1, 'bleed beef bleed bleed2 bleed redmist', 'thick spiky beef tank spiky wall', [33, 120, 18, 104, 9, 84, 6, 62, 9, 38, 21, 20]);
    const [a, b] = pair(L[5], R[5], 'crunch', 'glass', [35, 38]); join(a[0], up[2]); join(b[0], up[2]);
  }, 'avalanche packmate phase'),
  hedge: shape('An Actual Tree', ['#7fe04a', '#1f5a4a'], ({ line, pair }) => {
    const c = line(-1, 'beef leech magic', [50, 117, 49, 101, 51, 86]), [L, R] = pair(c[2], c[2], 'poison hydrate poison poison2 poison epidemic', 'shock quick shock shock2 shock chain', [38, 77, 24, 71, 11, 61, 5, 46, 14, 33, 28, 38]);
    const t = line(c[2], 'magic juice magic2 mean overflow', [50, 70, 45, 56, 56, 43, 46, 29, 51, 14]); pair(L[1], R[1], 'beef toxic', 'mean echo', [15, 84, 1, 82]);
    line(t[1], 'magic', [33, 58]); line(t[2], 'sharp', [70, 49]); line(t[3], 'hydrate', [33, 19]); line(t[3], 'thick', [64, 20]);
  }, 'hourglass packmate collector'),
  pyro: shape('The Audit', ['#ff7a1c', '#8a1f2a'], ({ line, pair, join }) => {
    const [L, R] = pair(-1, -1, 'fire juice fire fire2 fire', 'magic mean magic magic2 magic', [33, 119, 17, 102, 12, 81, 20, 61, 31, 45]);
    const a = line(L[4], 'wildfire', [40, 26]), b = line(R[4], 'overflow', [61, 25]), top = line(a[0], 'glass', [53, 5]); join(b[0], top[0]);
    const i = line(-1, 'beef leech sharp brute crunch', [50, 114, 41, 99, 45, 82, 54, 68, 49, 50]); line(i[0], 'hydrate juice echo', [61, 101, 68, 87, 68, 66]);
    pair(L[2], R[2], 'beef bleed', 'thick arson', [0, 70, 3, 52]);
  }, 'collector avalanche hourglass'),
  juggler: shape('The Last Laugh', ['#e05ad0', '#3a2a8a'], ({ line, pair, join }) => {
    const [l, r] = pair(-1, -1, 'ranged quick', 'sharp bleed', [36, 121, 21, 114]), [L, R] = pair(l[1], r[1], 'ranged quick ranged ranged2 ranged double', 'bleed sharp bleed bleed2 bleed redmist', [16, 95, 18, 75, 11, 57, -2, 49, -13, 60, -11, 78]);
    const m = line(-1, 'beef leech sharp brute sharp glass', [50, 110, 46, 90, 51, 71, 58, 53, 50, 35, 43, 17]); const [a, b] = pair(m[1], m[1], 'thick', 'mean', [32, 91]); join(a[0], L[0]); join(b[0], R[0]);
    line(m[3], 'crunch', [74, 45]); line(m[2], 'echo', [35, 62]); line(m[4], 'poison', [66, 26]);
  }, 'packmate collector avalanche'),
  medic: shape('The Big Red Heart', ['#ff5a7a', '#2a4a8a'], ({ line, pair, join }) => {
    const [L, R] = pair(-1, -1, 'poison beef poison poison2 poison epidemic', 'shock thick shock shock2 shock chain', [33, 113, 16, 95, 6, 73, 8, 48, 23, 34, 40, 41]);
    const c = line(-1, 'leech beef leech', [50, 115, 50, 99, 50, 83]); pair(c[2], c[2], 'hydrate juice', 'juice hydrate', [36, 83, 24, 83]); const u = line(c[2], 'leech tank second', [50, 70, 50, 57, 50, 24]); join(L[5], u[1]); join(R[5], u[1]);
    pair(L[2], R[2], 'magic toxic', 'mean magic2', [-8, 82, -17, 66]);
  }, 'phase packmate hourglass'),
  goblin: shape('The Face in the Vault', ['#ffc93c', '#2a5a2a'], Object.assign(({ line, pair, join }) => {
    const [l, r] = pair(-1, -1, 'poison beef poison', 'melee mean melee', [35, 120, 24, 104, 20, 86]), [L, R] = pair(l[2], r[2], 'quick poison2 poison epidemic', 'quick melee2 melee brawler', [3, 78, -14, 62, -26, 43, -1, 53]);
    const [a, b] = pair(L[3], R[3], 'lucky coupon', 'coupon lucky', [21, 44, 35, 32]), top = line(a[1], 'rich', [50, 22]); join(b[1], top[0]);
    const n = line(-1, 'beef leech', [50, 114, 50, 95]); pair(n[1], n[1], 'sharp', 'coupon', [36, 74]); line(n[1], 'crunch', [50, 68]); pair(n[0], n[0], 'mean', 'thick', [38, 103]);
  }, { right: 'juice hydrate echo' }), 'collector packmate avalanche'),
  ghost: shape('The Good Sheet', ['#a8d8ff', '#4a3a9a'], ({ line, pair, join }) => {
    const [l, r] = pair(-1, -1, 'frost beef', 'quick magic', [37, 122, 24, 129]), [L, R] = pair(l[1], r[1], 'frost juice frost frost2 frost shatter', 'magic juice magic magic2 hydrate overflow', [12, 116, 7, 95, 6, 72, 10, 50, 21, 32, 36, 20]);
    const top = line(L[5], 'second', [50, 14]); join(R[5], top[0]); const c = line(-1, 'beef leech quick', [50, 112, 50, 94, 50, 77]); pair(c[2], c[2], 'sharp friendly', 'mean crunch', [36, 62, 34, 47]);
    pair(L[2], R[2], 'poison toxic', 'shock echo', [-9, 80, -19, 66]);
  }, 'phase collector hourglass'),
  robot: shape('Best Robot, First Prize', ['#7ff0e0', '#8a5a2a'], ({ line, pair, join }) => {
    const c = line(-1, 'beef leech', [50, 120, 50, 107]), [L, R] = pair(c[1], c[1], 'shock thick shock shock2 beef shock', 'ranged thick ranged ranged2 beef ranged', [32, 107, 14, 107, 14, 87, 14, 66, 14, 45, 33, 45]);
    const t = line(L[5], 'juice', [50, 45]); join(R[5], t[0]); line(t[0], 'hydrate chain', [50, 29, 50, 11]); const f = line(c[1], 'sharp mean', [50, 92, 50, 77]); pair(f[1], f[1], 'echo', 'crunch', [35, 66]);
    pair(L[3], R[3], 'spiky wall', 'quick double', [-2, 66, -14, 54]);
  }, 'avalanche phase collector'),
};
