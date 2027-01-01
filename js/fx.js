// Pixel attack effects, drawn on a small canvas over the battle scene. Every attack in the game maps to one of these.
export const SKILL_FX = { haymaker: 'smash', mop: 'sweep', lob: 'splash', bandage: 'heal', headbutt: 'stars', fire: 'fire', flurry: 'flurry', heckle: 'shout', siphon: 'drain', bulwark: 'shield', audit: 'papers', meteor: 'rocks', bouncer: 'smash', hedge: 'bolt', itemize: 'fire', juggle: 'knives', triage: 'heal', pocket: 'coins', boo: 'curse', laser: 'beam' };
// The plain Attack button, by class: it follows the starting weapon.
export const ATTACK_FX = { bouncer: 'smash', hedge: 'chop', pyro: 'papers', juggler: 'knives', medic: 'stars', goblin: 'slash', ghost: 'curse', robot: 'beam' };
// These play on whoever used them, not on the target.
/** Added on top when a hit has an element. */
export const EL_FX = { fire: 'fire', frost: 'frost', shock: 'zap', poison: 'splash', bleed: 'bleed' };
export const SELF_FX = ['heal', 'juice', 'shield', 'bubbles', 'smoke'];
export const PET_FX = { frog: { bite: 'splash', croak: 'shout', gulp: 'bite', nap: 'heal' }, fish: { bite: 'splash', bubble: 'bubbles', wet: 'splash', deep: 'juice' }, goat: { bite: 'stars', chew: 'bite', scream: 'shout', milk: 'heal' }, goose: { bite: 'bite', object: 'shout', fetch: 'coins', egg: 'heal' }, vacuum: { bite: 'smash', spin: 'sweep', suck: 'coins', dock: 'juice' } };
// What it looks like when an item does something to a monster.
export const REACT_FX = { break: 'bomb', friend: 'heal', scare: 'smoke', sleep: 'notes', grow: 'juice', charm: 'curse' };
export const ITEM_FX = { snack: 'heal', burrito: 'heal', soda: 'juice', bomb: 'bomb', smoke: 'smoke', soap: 'bubbles' };
// A monster's plain attack depends on what it is; its special moves look like what they do.
const BODY_FX = { rat: 'claw', blob: 'splash', machine: 'smash', golem: 'smash', eye: 'beam', spider: 'web', crab: 'claw', doll: 'notes', bat: 'bite', beetle: 'sting', serpent: 'bite', toad: 'splash', octopus: 'splash', skeleton: 'slash', ghost: 'curse', knight: 'chop', lord: 'chop', imp: 'claw', demon: 'claw', moth: 'sting', seraph: 'beam', star: 'stars', folder: 'papers', basket: 'bite', hero: 'slash', pod: 'bubbles', hanger: 'claw', iron: 'smash', trap: 'bite', lampmon: 'beam', mushroom: 'splash', mole: 'claw', turnstile: 'smash', shark: 'bite', plunger: 'splash', jelly: 'sting', urn: 'curse', crow: 'sting', mummy: 'sweep', grill: 'fire', pumpkin: 'bite', stapler: 'bite', sheep: 'stars', alarm: 'shout', hole: 'curse', crane: 'papers', moon: 'smash', gnome: 'chop', hound: 'bite' };
const MOVE_FX = { slam: 'smash', poison: 'splash', burn: 'fire', stun: 'stars', weak: 'curse', steal: 'coins', drain: 'drain', sap: 'drain', boom: 'bomb' };
export const foeFx = (spr, move) => MOVE_FX[move] || BODY_FX[spr] || 'slash';
export const FX = [...new Set([...Object.values(SKILL_FX), ...Object.values(ATTACK_FX), ...Object.values(ITEM_FX), ...Object.values(BODY_FX), ...Object.values(MOVE_FX), ...Object.values(EL_FX), ...Object.values(PET_FX).flatMap(o => Object.values(o))])];

const TINT = { poison: ['#8fd14a', '#4f8f2a', '#d8ff9a'], water: ['#7ec8f0', '#3a7fd0', '#e8f8ff'], fire: ['#ffb03c', '#ff5a2c', '#fff0a5'], gold: ['#ffd166', '#c4912a', '#fff6cf'], hurt: ['#ffffff', '#ffd9d0', '#ff8a7a'], curse: ['#b48aff', '#6a3fd0', '#ecdcff'], heal: ['#7fe0a8', '#3fae78', '#e6fff0'] };
const R = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
let cv, x, bits = [], raf = 0, last = 0, slow = 1; export const speed = v => { slow = v; }; const PX = 3;
export function attach(canvas) { cv = canvas; x = cv.getContext('2d'); }
const add = b => bits.push({ vx: 0, vy: 0, g: 0, age: -(b.wait || 0), life: .5, s: 2, c: '#fff', ...b });
const burst = (n, X, Y, sp, o) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(.3, 1) * sp; add({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R(.25, .6), s: any([1, 2, 2, 3]), ...o, c: any([].concat(o?.c || '#fff')) }); } };
const cut = (X, Y, r, ang, o = {}) => add({ kind: 'cut', x: X, y: Y, r, ang, life: .24, w: 3, ...o }), ring = (X, Y, r, o = {}) => add({ kind: 'ring', x: X, y: Y, r, life: .45, w: 2, ...o });
const MAKE = {
  frost: (X, Y) => { for (let i = 0; i < 6; i++) cut(X, Y, 22, i * .524, { life: .5, w: 2, c: '#bfeaff' }); burst(20, X, Y, 60, { c: ['#fff', '#7fd4ff', '#dff6ff'], g: 90, life: .8 }); },
  zap: (X, Y, o) => { for (let k = 0; k < 3; k++) add({ kind: 'arc', x: o.fx, y: o.fy, tx: X, ty: Y, life: .32, wait: k * .07, c: ['#ffe45c', '#fff', '#fff3a0'][k], j: Array.from({ length: 9 }, () => R(-9, 9)) }); burst(14, X, Y, 100, { c: ['#ffe45c', '#fff'], life: .35 }); },
  bleed: (X, Y) => { cut(X, Y, 18, -.9, { c: '#ff5a6e' }); burst(20, X, Y, 80, { c: ['#c4162c', '#ff5a6e', '#8f0d1e'], g: 260, life: .7 }); },
  slash: (X, Y) => { cut(X, Y, 20, -.8); burst(6, X, Y, 60, { c: TINT.hurt }); },
  chop: (X, Y) => { cut(X, Y, 24, -1.3, { w: 5 }); burst(8, X, Y, 80, { c: ['#fff', '#ffd166'] }); },
  smash: (X, Y) => { ring(X, Y, 26, { c: '#fff6cf', w: 4 }); burst(18, X, Y, 120, { c: ['#fff', '#ffd166', '#ff8a5c'], g: 160 }); },
  sweep: (X, Y) => { for (let i = 0; i < 5; i++) cut(X - 24 + i * 12, Y + 6, 14, .1, { wait: i * .035, c: '#cfeeff' }); burst(12, X, Y + 8, 70, { c: TINT.water }); },
  splash: (X, Y, o) => { burst(22, X, Y, 90, { c: TINT[o.tint] || TINT.poison, g: 220 }); ring(X, Y, 18, { c: (TINT[o.tint] || TINT.poison)[0] }); },
  stars: (X, Y) => { MAKE.smash(X, Y); for (let i = 0; i < 5; i++) add({ kind: 'orbit', x: X, y: Y - 16, a: i * 1.26, r: 16, life: .8, s: 3, c: '#ffd166' }); },
  fire: (X, Y) => { for (let i = 0; i < 34; i++) add({ x: X + R(-18, 18), y: Y + R(6, 20), vx: R(-10, 10), vy: R(-90, -35), life: R(.3, .75), wait: R(0, .25), s: any([2, 3, 4]), c: any(TINT.fire) }); },
  flurry: (X, Y) => cut(X + R(-14, 14), Y + R(-14, 14), 13, R(-2, 1)),
  shout: (X, Y, o) => { for (let i = 0; i < 4; i++) ring(o.fx, o.fy, 26 + i * 16, { wait: i * .08, c: '#fff6cf', life: .5 }); burst(8, X, Y, 50, { c: ['#fff6cf'] }); },
  notes: (X, Y, o) => { for (let i = 0; i < 6; i++) add({ kind: 'to', x: o.fx, y: o.fy, tx: X + R(-10, 10), ty: Y + R(-10, 10), wait: i * .05, life: .4, s: 3, c: any(['#ff9ad0', '#9ff3e4', '#ffd166']) }); burst(6, X, Y, 50, { wait: .4, c: '#ff9ad0' }); },
  drain: (X, Y, o) => { for (let i = 0; i < 16; i++) add({ kind: 'to', x: X + R(-14, 14), y: Y + R(-14, 14), tx: o.fx, ty: o.fy, wait: R(0, .25), life: R(.35, .6), s: any([2, 3]), c: any(['#ff5a7a', '#ff9ab0', '#c4162c']) }); },
  shield: (X, Y) => { for (let i = 0; i < 3; i++) ring(X, Y, 24 - i * 3, { hold: 1, life: .7, wait: i * .06, c: ['#7ec8f0', '#dff4ff', '#3a7fd0'][i] }); },
  papers: (X, Y) => { for (let i = 0; i < 16; i++) add({ x: X + R(-22, 22), y: Y - R(20, 50), vx: R(-20, 20), vy: R(60, 130), wait: R(0, .15), life: R(.4, .7), s: 5, flat: 1, c: any(['#fff', '#f4f0e6', '#d8cfb4']) }); ring(X, Y, 24, { wait: .25, c: '#ff5a4e', w: 4 }); },
  rocks: (X, Y) => { for (let i = 0; i < 9; i++) add({ x: X + R(-26, 26), y: Y - R(60, 110), vy: R(170, 260), wait: R(0, .2), life: .5, s: any([5, 7, 9]), c: any(['#8a7a6a', '#6a5d50', '#a99a88']) }); burst(20, X, Y + 14, 100, { wait: .35, c: ['#8a7a6a', '#d8cfb4'], g: 200 }); },
  bolt: (X, Y) => { for (let k = 0; k < 2; k++) add({ kind: 'bolt', x: X, y: Y, life: .3, wait: k * .08, c: ['#d8ff9a', '#fff'][k], j: Array.from({ length: 9 }, () => R(-8, 8)) }); burst(14, X, Y, 80, { c: ['#5b9a4b', '#8fd14a', '#d8ff9a'], g: 120, life: .7 }); },
  knives: (X, Y, o) => { add({ kind: 'to', x: o.fx, y: o.fy, tx: X, ty: Y, life: .16, s: 4, trail: 1, c: '#e8f0f5' }); cut(X, Y, 11, R(-2, 1), { wait: .14 }); },
  coins: (X, Y) => burst(16, X, Y, 100, { c: TINT.gold, g: 260, life: .7, s: 3 }),
  bite: (X, Y) => { add({ kind: 'jaw', x: X, y: Y, life: .34, c: '#fff' }); burst(8, X, Y, 70, { wait: .2, c: TINT.hurt }); },
  claw: (X, Y) => { for (let i = 0; i < 3; i++) cut(X - 9 + i * 9, Y, 18, -1.1, { wait: i * .04 }); burst(6, X, Y, 60, { wait: .1, c: TINT.hurt }); },
  web: (X, Y) => { for (let i = 0; i < 8; i++) cut(X, Y, 20, i * .785, { life: .5, w: 1 }); ring(X, Y, 12, { hold: 1, w: 1 }); ring(X, Y, 19, { hold: 1, w: 1 }); },
  bubbles: (X, Y) => { for (let i = 0; i < 12; i++) ring(X + R(-20, 20), Y + R(-6, 20), R(3, 7), { hold: 1, vy: R(-45, -20), wait: R(0, .3), life: .6, w: 1, c: any(TINT.water) }); },
  sting: (X, Y) => { cut(X, Y, 16, .2, { w: 2, c: '#fff6cf' }); burst(9, X, Y, 90, { c: ['#fff6cf', '#ffd166'] }); },
  beam: (X, Y, o) => { add({ kind: 'beam', x: o.fx, y: o.fy, tx: X, ty: Y, life: .38, w: 6, c: o.beam || '#9ff3e4' }); burst(12, X, Y, 80, { c: ['#fff', '#9ff3e4'], wait: .08 }); },
  curse: (X, Y) => { for (let i = 0; i < 3; i++) ring(X, Y, 24, { shrink: 1, wait: i * .1, c: TINT.curse[i] }); burst(10, X, Y, 35, { c: TINT.curse, life: .7 }); },
  bomb: (X, Y) => { ring(X, Y, 44, { c: '#fff0a5', w: 7 }); burst(34, X, Y, 170, { c: [...TINT.fire, '#4a3a44'], s: 4 }); },
  heal: (X, Y) => { for (let i = 0; i < 12; i++) add({ kind: 'plus', x: X + R(-18, 18), y: Y + R(-4, 20), vy: R(-55, -25), wait: R(0, .35), life: R(.5, .8), c: any(TINT.heal) }); },
  juice: (X, Y) => { for (let i = 0; i < 16; i++) add({ x: X + R(-18, 18), y: Y + R(0, 20), vy: R(-70, -30), wait: R(0, .3), life: R(.4, .7), s: any([2, 3]), c: any(TINT.water) }); },
  smoke: (X, Y) => burst(30, X, Y, 60, { c: ['#cfc8d2', '#9a92a0', '#6a6270'], s: 7, life: .9 }),
};
/** Play effect `name` at a point in the scene. from: where the attacker stands. Coordinates are CSS pixels inside the canvas. */
export function play(name, at, from = at, o = {}) {
  if (!cv || !MAKE[name]) return; const w = Math.ceil(cv.clientWidth / PX), h = Math.ceil(cv.clientHeight / PX); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  MAKE[name](at.x / PX, at.y / PX, { ...o, fx: from.x / PX, fy: from.y / PX }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
export const clear = () => { bits = []; };
export const busy = () => bits.length;
const dot = (X, Y, s) => x.fillRect(Math.round(X - s / 2), Math.round(Y - s / 2), s, s);
const line = (a, b, c, d, w) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1); for (let i = 0; i <= n; i++) dot(a + (c - a) * i / n, b + (d - b) * i / n, w); };
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000) / slow; last = now; x.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.age < b.life);
  for (const b of bits) {
    b.age += dt; if (b.age < 0) continue; const p = Math.min(1, b.age / b.life); x.fillStyle = b.c; x.globalAlpha = p > .7 ? (1 - p) / .3 : 1; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.kind === 'cut') { const q = Math.min(1, p * 2.2), dx = Math.cos(b.ang) * b.r, dy = Math.sin(b.ang) * b.r; line(b.x - dx, b.y - dy, b.x - dx + 2 * dx * q, b.y - dy + 2 * dy * q, Math.max(1, Math.round(b.w * (1 - p * .6)))); }
    else if (b.kind === 'ring') { const r = b.hold ? b.r : b.shrink ? b.r * (1 - p) : b.r * Math.sqrt(p), n = Math.max(8, r * 4); for (let i = 0; i < n; i++) dot(b.x + Math.cos(i / n * 6.283) * r, b.y + Math.sin(i / n * 6.283) * r, b.w); }
    else if (b.kind === 'orbit') dot(b.x + Math.cos(b.a + p * 7) * b.r, b.y + Math.sin(b.a + p * 7) * 5, b.s);
    else if (b.kind === 'to') { const q = p * p * (3 - 2 * p), X = b.x + (b.tx - b.x) * q, Y = b.y + (b.ty - b.y) * q - Math.sin(p * 3.14) * 8; if (b.trail) line(X, Y, X + (b.x - b.tx) * .12, Y + (b.y - b.ty) * .12, 2); dot(X, Y, b.s); }
    else if (b.kind === 'bolt') { const top = b.y - 60; for (let i = 0; i < 8; i++) line(b.x + b.j[i], top + i * 7.5, b.x + (i === 7 ? 0 : b.j[i + 1]), top + (i + 1) * 7.5, 2); }
    else if (b.kind === 'arc') { let px = b.x, py = b.y; for (let i = 1; i <= 8; i++) { const q = i / 8, e = i === 8 ? 0 : b.j[i], X = b.x + (b.tx - b.x) * q + e, Y = b.y + (b.ty - b.y) * q + (i === 8 ? 0 : b.j[8 - i]); line(px, py, X, Y, 1); px = X; py = Y; } }
    else if (b.kind === 'beam') line(b.x, b.y, b.tx, b.ty, Math.max(1, Math.round(b.w * (1 - p))));
    else if (b.kind === 'plus') { dot(b.x, b.y, 2); x.fillRect(Math.round(b.x) - 3, Math.round(b.y) - 1, 6, 2); x.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 3, 2, 6); }
    else if (b.kind === 'jaw') { const g = 16 * (1 - Math.min(1, p * 1.8)); for (let i = -3; i <= 3; i++) for (let k = 0; k < 5; k++) { const w = 5 - k; x.fillRect(Math.round(b.x + i * 6 - w / 2), Math.round(b.y - g - 6 + k), w, 1); x.fillRect(Math.round(b.x + i * 6 + 3 - w / 2), Math.round(b.y + g + 6 - k), w, 1); } }
    else if (b.flat) x.fillRect(Math.round(b.x), Math.round(b.y), b.s, Math.max(1, Math.round(b.s * Math.abs(Math.cos(b.age * 9)))));
    else dot(b.x, b.y, b.s);
  }
  x.globalAlpha = 1; raf = bits.length ? requestAnimationFrame(frame) : 0; if (!raf) x.clearRect(0, 0, cv.width, cv.height);
}
