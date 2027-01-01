// All sound is synthesised live: no audio files. Music is generated from MUSIC and BOSS_MUSIC in data.js.
import { HOME_MUSIC, DREAD_MUSIC, SAD_MUSIC, MUSIC, BOSS_MUSIC } from './data.js';

let ac = null, live = null, out = {}, on = { sfx: true, music: true };
const hz = m => 440 * 2 ** ((m - 69) / 12), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

function build(ctx) { // master chain: buses -> compressor, plus a shared cave of a reverb
  const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .002; comp.connect(g(.82)).connect(ctx.destination);
  const o = { sfx: g(.9), music: g(1.25), wet: g(.5) }, len = ctx.sampleRate * 2.6, imp = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  const verb = ctx.createConvolver(); verb.buffer = imp; o.sfx.connect(comp); o.music.connect(comp); o.wet.connect(verb).connect(comp);
  const n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; o.noise = n; return o;
}
function wire(node, g, { bus = out.sfx, wet = 0, pan = 0 }) {
  let last = g; node.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; } last.connect(bus);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; last.connect(w).connect(out.wet); }
}
const env = (g, t, d, v, a) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, a + .02)); };
function tone(t, f, d, o = {}) {
  const { type = 'sine', to = f, v = .1, a = .005, vib = 0, rate = 5, cut = 0, det = 0 } = o, s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.detune.value = det;
  s.frequency.setValueAtTime(f, t); if (to !== f) s.frequency.exponentialRampToValueAtTime(Math.max(15, to), t + d); env(g, t, d, v, a);
  if (vib) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = rate; k.gain.value = vib; l.connect(k).connect(s.frequency); l.start(t); l.stop(t + d + .05); }
  let n = s; if (cut) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; s.connect(b); n = b; } wire(n, g, o); s.start(t); s.stop(t + d + .05);
}
function hiss(t, d, o = {}) {
  const { f = 1200, to = f, q = 1, v = .1, a = .005, kind = 'bandpass' } = o, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = out.noise; s.loop = true;
  b.type = kind; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d); env(g, t, d, v, a); s.connect(b); wire(b, g, o); s.start(t, Math.random()); s.stop(t + d + .05);
}
const many = (n, gap, fn) => { for (let i = 0; i < n; i++) fn(i * gap, i); };

/* ---------- things in the dark ---------- */
const EVENTS = {
  buzz: (t, o) => tone(t, 58, 1.1, { type: 'square', v: .05, cut: 420, a: .03, ...o }),
  creak: (t, o) => many(9, .09, (d, i) => tone(t + d + R(0, .03), 170 + i * R(6, 16), .07, { type: 'sawtooth', v: .035, cut: 900, ...o })),
  drum: (t, o) => many(4, .23, d => { hiss(t + d, .16, { f: 130, v: .3, kind: 'lowpass', ...o }); tone(t + d, 70, .14, { to: 45, v: .12, ...o }); }),
  knock: (t, o) => many(3, .24, d => { tone(t + d, 150, .09, { to: 80, v: .22, ...o }); hiss(t + d, .04, { f: 700, v: .15, ...o }); }),
  fire: (t, o) => { hiss(t, 1.6, { f: 300, to: 900, v: .12, a: .5, kind: 'lowpass', ...o }); many(7, .19, d => hiss(t + d + R(0, .1), .02, { f: 3000, v: .1, ...o })); },
  giggle: (t, o) => many(6, .11, (d, i) => tone(t + d, 1050 - i * 60 + R(-40, 40), .09, { to: 820, type: 'triangle', v: .05, ...o })),
  scratch: (t, o) => many(5, .13, d => hiss(t + d + R(0, .04), .1, { f: 2600, to: 1500, q: 4, v: .3, ...o })),
  scuttle: (t, o) => many(12, .05, d => hiss(t + d, .015, { f: 4200, q: 6, v: .4, ...o })),
  breath: (t, o) => { hiss(t, 1.2, { f: 500, to: 1100, q: 2, v: .07, a: .8, ...o }); hiss(t + 1.4, 1.5, { f: 900, to: 300, q: 2, v: .09, a: .3, ...o }); },
  drip: (t, o) => tone(t, R(900, 1500), .12, { to: R(1800, 2400), v: .09, ...o }),
  gurgle: (t, o) => many(9, .09, d => tone(t + d, R(120, 320), .09, { to: R(200, 480), v: .07, ...o })),
  hum: (t, o) => many(5, .5, (d, i) => tone(t + d, hz(62 + [0, 3, 7, 6, 3][i]), .6, { v: .045, a: .12, vib: 4, ...o })),
  bell: (t, o) => [1, 2.01, 2.76, 5.4].forEach((k, i) => tone(t, 147 * k, 3.2 / (i + 1), { v: .09 / (i + 1), ...o })),
  rattle: (t, o) => many(8, .055, d => tone(t + d, R(700, 1300), .035, { type: 'square', v: .04, ...o })),
  whisper: (t, o) => many(6, .19, d => hiss(t + d, R(.09, .2), { f: R(1800, 4200), q: 3, v: .11, a: .03, ...o })),
  ding: (t, o) => [1318, 1046].forEach((f, i) => tone(t + i * .35, f, 1, { v: .07, ...o })),
  chuckle: (t, o) => many(5, .17, (d, i) => tone(t + d, 130 - i * 9, .13, { type: 'sawtooth', to: 85, v: .09, cut: 700, ...o })),
  wail: (t, o) => tone(t, 520, 2.2, { to: 260, v: .06, a: .6, vib: 14, rate: 6, type: 'triangle', ...o }),
  clank: (t, o) => [310, 473, 887].forEach(f => tone(t, f, .5, { type: 'square', v: .035, cut: 2500, ...o })),
  swell: (t, o) => { [0, 7, 12].forEach(k => tone(t, hz(57 + k), 2.6, { v: .04, a: 2.3, det: R(-9, 9), ...o })); hiss(t, 2.5, { f: 400, to: 5000, v: .05, a: 2.3, ...o }); },
  chime: (t, o) => many(5, .16, d => tone(t + d, hz(84 + pick([0, 2, 5, 7, 11, 14])), 1.6, { v: .03, ...o })),
  deep: (t, o) => tone(t, 62, 3.4, { to: 31, type: 'sawtooth', v: .2, a: .7, cut: 240, ...o }),
  fold: (t, o) => many(3, .42, d => hiss(t + d, .34, { f: 700, to: 3200, q: .8, v: .11, a: .2, ...o })),
};

/* ---------- music ---------- */
// The tune your mom hums. Every floor plays it, further and further from how it goes. Scale steps, one per eighth note.
const _ = null, TUNE = [4, _, 2, _, 0, _, 2, _, 4, _, 4, _, 5, _, 4, _, 3, _, 1, _, -1, _, 1, _, 3, _, 2, _, 1, _, 0, _];
const note = (m, d, up = 0) => { const n = m.scale.length; return m.root + 12 * (Math.floor(d / n) + up) + m.scale[((d % n) + n) % n]; };
const LEADS = {
  box: (t, f, d, b) => { tone(t, f * 2, 1.4, { type: 'triangle', v: .075, bus: b, wet: .3 }); tone(t, f * 6.01, .3, { v: .018, bus: b }); },
  piano: (t, f, d, b) => { tone(t, f, 1.3, { type: 'triangle', v: .1, bus: b, wet: .4, det: -14 }); tone(t, f, 1.1, { type: 'triangle', v: .06, bus: b, det: 13 }); },
  pluck: (t, f, d, b) => tone(t, f, .35, { type: 'sawtooth', v: .08, cut: 1000, bus: b, wet: .35 }),
  glass: (t, f, d, b) => { tone(t, f * 2, 2.2, { v: .06, bus: b, wet: .7 }); tone(t, f * 5.52, .9, { v: .014, bus: b, wet: .6 }); },
  organ: (t, f, d, b) => { tone(t, f, d * 1.9, { type: 'square', v: .035, cut: 1500, a: .02, bus: b, wet: .4 }); tone(t, f / 2, d * 1.9, { type: 'square', v: .03, cut: 900, a: .02, bus: b }); },
  reed: (t, f, d, b) => tone(t, f, d * 2, { type: 'sawtooth', v: .05, cut: 1500, a: .04, vib: f * .012, bus: b, wet: .4 }),
  swell: (t, f, d, b) => { tone(t, f, d * 3.4, { v: .07, a: d * 2.6, bus: b, wet: .8 }); tone(t, f * 2, d * 3, { v: .025, a: d * 2.4, bus: b, wet: .8, det: 8 }); },
};
const PERC = {
  t: (t, b) => { tone(t, 95, .2, { to: 42, v: .26, bus: b }); }, k: (t, b) => { hiss(t, .06, { f: 1900, q: 5, v: .1, bus: b, wet: .3 }); tone(t, 620, .04, { type: 'square', v: .02, bus: b }); },
  s: (t, b) => hiss(t, .035, { f: 6500, v: .05, kind: 'highpass', bus: b }), r: (t, b) => hiss(t, .3, { f: 210, v: .16, a: .06, kind: 'lowpass', bus: b }), d: (t, b) => tone(t, 1250, .1, { to: 2100, v: .035, bus: b, wet: .8 }),
  h: (t, b) => { tone(t, 58, .28, { to: 38, v: .34, bus: b }); }, x: (t, b) => { hiss(t, .17, { f: 1500, q: .6, v: .2, bus: b, wet: .15 }); tone(t, 210, .1, { to: 120, v: .12, bus: b }); },
};
function calmStep(m, i, t, d, b) {
  const s = i % 32, bar = Math.floor(i / 32), n = TUNE[s];
  if (n !== null && Math.random() > m.rest) LEADS[m.lead](t + (m.rest > .3 ? R(0, d * .25) : 0), hz(note(m, bar % 4 === 3 ? 4 - n : n, m.root < 50 ? 1 : 0)), d, b);
  PERC[m.perc[i % 16]]?.(t, b);
  const chord = [0, 3, 4, 0][Math.floor(i / 16) % 4], L = d * 17;
  if (m.bass === 'warm' && i % 8 === 0) [0, 2, 4].forEach((k, j) => tone(t + j * d, hz(note(m, chord + k, -1)), d * 6, { type: 'triangle', v: .06, a: .02, bus: b }));
  if (m.bass === 'pulse' && i % 4 === 0) tone(t, hz(note(m, chord, -2)), d * 3, { type: 'triangle', v: .16, bus: b });
  if (m.bass === 'walk' && i % 2 === 0) tone(t, hz(note(m, chord + [0, 2, 4, 5, 6, 5, 4, 2][(i / 2) % 8], -2)), d * 1.8, { type: 'triangle', v: .16, bus: b });
  if (i % 16) return;
  if (m.bass === 'drone') [0, 4].forEach((k, j) => tone(t, hz(note(m, k, -1)), L, { type: 'sawtooth', v: .045, a: d * 5, cut: 260, det: j * 9 - 4, bus: b }));
  if (m.bass === 'growl') tone(t, hz(note(m, chord ? 1 : 0, 0)), L, { type: 'sawtooth', v: .1, a: d * 2, cut: 300, vib: 1.5, rate: 7, bus: b });
  if (m.bass === 'organ') [0, 2, 4].forEach(k => tone(t, hz(note(m, chord + k, 0)), L, { type: 'square', v: .022, a: .3, cut: 700, bus: b, wet: .4 }));
  if (m.bass === 'choir') [0, 2, 4, 6].forEach((k, j) => tone(t, hz(note(m, chord + k, m.root < 50 ? 1 : 0)), L, { type: 'triangle', v: .03, a: d * 7, det: R(-12, 12), vib: 2, bus: b, wet: .8, pan: j * .4 - .6 }));
}
function fightStep(m, i, t, d, b) {
  tone(t, hz(note(m, [0, 0, 4, 0, 0, 1, 0, 4][i % 8], m.root < 50 ? -1 : -2)), d * .9, { type: 'sawtooth', v: .13, cut: 620, bus: b }); PERC['t.s.x.s.t.t.x.ss'[i % 16]]?.(t, b);
  const n = TUNE[(i * 2) % 32]; if (Math.floor(i / 16) % 2 && n !== null) LEADS[m.lead](t, hz(note(m, n, m.root < 50 ? 1 : 0)), d, b);
}
function bossStep(m, z, i, t, d, b, rage) {
  const up = rage ? 1 : 0, r = z.riff[i % z.riff.length], low = m.root < 50 ? -1 : -2, tr = [0, 0, z.turn, 0][Math.floor(i / 16) % 4], k = 2 ** (up / 12);
  if (r !== null) { const f = hz(note(m, r + tr, low)) * k; tone(t, f, d * 1.1, { type: 'sawtooth', v: .17, cut: 900, bus: b }); tone(t, f * 2, d * .8, { type: 'square', v: .05, cut: 1400, bus: b }); }
  PERC[z.drum[i % 16]]?.(t, b); if (rage && i % 2) PERC.s(t, b);
  if (i % 16 === 0) [0, 2, 4, 7].forEach((q, j) => tone(t, hz(note(m, q + tr, m.root < 50 ? 1 : 0)) * k, d * 14, { type: 'sawtooth', v: .022, cut: 1100, a: .12, det: R(-14, 14), vib: 2, bus: b, wet: .7, pan: j * .4 - .6 }));
  const bar = Math.floor(i / 16) % 8, n = z.hook[i % z.hook.length]; if (bar > 1 && n !== null) LEADS[z.lead](t, hz(note(m, n + (bar > 5 ? 2 : 0), m.root < 50 ? 2 : 1)) * k, d, b);
  if (i % 64 === 0) EVENTS[z.cry](t, { bus: b, wet: .6 });
}
const songs = { home: HOME_MUSIC, dread: DREAD_MUSIC, sad: SAD_MUSIC };
function advance(p, until) {
  const m = songs[p.id] || MUSIC[p.id], z = BOSS_MUSIC[p.id], d = 30 / (p.mode === 'boss' ? z.bpm * (p.rage ? 1.12 : 1) : m.bpm * (p.mode === 'fight' ? Math.max(1.25, 118 / m.bpm) : 1));
  while (p.t < until) {
    const g = p.g.g; if (p.mode === 'boss') bossStep(m, z, p.i, p.t, d, g, p.rage); else if (p.mode === 'fight') fightStep(m, p.i, p.t, d, g); else { calmStep(m, p.i, p.t, d, g); if (p.i > 6 && Math.random() < m.odds) EVENTS[pick(m.events)](p.t, { bus: g, wet: .7, pan: R(-.9, .9) }); }
    p.t += d; p.i++;
  }
}
const player = (id, mode, rage) => { const g = ac.createGain(); g.connect(out.music); return { id, mode, rage, i: 0, t: ac.currentTime + .08, g: { g } }; };
let want = null;
export const playing = () => live && ac?.state === 'running' ? `${live.id} ${live.mode}${live.rage ? ' rage' : ''}` : 'silence';
/** id: 'home', 'dread', a floor index, or null for silence. mode: 'calm', 'fight' or 'boss'. Fades from whatever was playing. */
export function setMusic(id, mode = 'calm', rage = false) {
  want = { id, mode, rage }; if (!ac || ac.state !== 'running') return;
  if (live && live.id === id && live.mode === mode && live.rage === rage) return; const t = ac.currentTime;
  if (live) { const g = live.g.g; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + .7); setTimeout(() => g.disconnect(), 1500); live = null; }
  if (on.music && id !== null) { live = player(id, mode, rage); live.g.g.gain.setValueAtTime(0, t); live.g.g.gain.linearRampToValueAtTime(1, t + (mode === 'calm' ? 1.4 : .15)); }
}
setInterval(() => { if (live && ac.state === 'running') { if (live.t < ac.currentTime) live.t = ac.currentTime + .05; advance(live, ac.currentTime + .45); } }, 110);
export function setAudio(o) { on = { ...on, ...o }; if (!on.music && live) { live.g.g.disconnect(); live = null; } else if (on.music && want) setMusic(want.id, want.mode, want.rage); }
// Phones only allow sound after a tap, and pause it whenever the app loses focus.
function wake() {
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = build(ac); } const go = () => want && setMusic(want.id, want.mode, want.rage); if (ac.state !== 'running') ac.resume().then(go).catch(() => {}); else if (!live) go(); } catch { /* no audio here: play on in silence */ }
}
if (typeof window !== 'undefined') { for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, wake, true); document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); }); }

/* ---------- effects ---------- */
const S = fn => (...a) => { if (ac && ac.state === 'running' && on.sfx) fn(ac.currentTime + .01, ...a); };
const chord = (t, ns, gap, o) => ns.forEach((n, i) => tone(t + i * gap, hz(n), o.d || .4, o));
// One sound per attack effect. Names match fx.js.
const HITS = {
  slash: t => { hiss(t, .13, { f: 5200, to: 1100, v: .22 }); hiss(t + .07, .08, { f: 400, v: .25, kind: 'lowpass' }); },
  smash: t => { tone(t, 150, .3, { to: 38, v: .42 }); hiss(t, .2, { f: 700, to: 120, v: .4, kind: 'lowpass' }); },
  sweep: t => { hiss(t, .32, { f: 700, to: 3000, v: .2, a: .12 }); hiss(t + .2, .16, { f: 500, v: .2, kind: 'lowpass' }); },
  splash: t => { hiss(t, .28, { f: 2400, to: 500, v: .26 }); many(4, .05, d => tone(t + .06 + d, R(300, 700), .08, { to: R(600, 1100), v: .08 })); },
  stars: t => { HITS.smash(t); many(4, .07, (d, i) => tone(t + .1 + d, 1300 + i * 210, .14, { type: 'triangle', v: .07 })); },
  fire: t => { hiss(t, .55, { f: 260, to: 1900, v: .34, a: .08, kind: 'lowpass' }); many(5, .07, d => hiss(t + d + .05, .02, { f: 3500, v: .16 })); },
  flurry: t => hiss(t, .07, { f: R(3500, 6000), to: 1400, v: .6 }),
  shout: t => { tone(t, 420, .4, { to: 190, type: 'sawtooth', v: .13, cut: 1700, vib: 26, rate: 17 }); },
  drain: t => { tone(t, 700, .55, { to: 130, v: .12, vib: 20, rate: 9, wet: .4 }); hiss(t, .5, { f: 2000, to: 300, v: .1, q: 3 }); },
  shield: t => chord(t, [60, 67, 72], .05, { type: 'triangle', v: .1, d: .6, wet: .5 }),
  papers: t => { many(6, .04, d => hiss(t + d, .05, { f: R(2500, 5000), v: .16 })); tone(t + .26, 115, .22, { to: 60, v: .34 }); tone(t + .27, 1760, .35, { v: .06 }); },
  rocks: t => { hiss(t, .75, { f: 420, to: 70, v: .5, kind: 'lowpass' }); many(5, .1, d => tone(t + d, R(70, 130), .2, { to: 34, v: .28 })); },
  bolt: t => { hiss(t, .1, { f: 7000, v: .28, kind: 'highpass' }); tone(t, 1900, .26, { to: 90, type: 'sawtooth', v: .16, cut: 3500 }); hiss(t + .1, .3, { f: 1800, to: 500, v: .13 }); },
  knives: t => { hiss(t, .06, { f: 7000, v: .2 }); tone(t + .04, R(2100, 3000), .14, { type: 'triangle', v: .08 }); },
  coins: t => many(5, .055, d => tone(t + d, pick([1976, 2349, 2637, 3136]), .16, { type: 'square', v: .035 })),
  bite: t => { hiss(t, .06, { f: 900, v: .32 }); tone(t + .07, 190, .1, { to: 80, type: 'square', v: .16, cut: 900 }); hiss(t + .08, .09, { f: 2600, v: .22 }); },
  claw: t => many(3, .05, d => hiss(t + d, .09, { f: 4600, to: 1500, v: .2 })),
  web: t => { tone(t, 300, .2, { to: 900, type: 'triangle', v: .1 }); hiss(t + .05, .25, { f: 3500, to: 900, q: 5, v: .16 }); },
  bubbles: t => many(7, .05, d => tone(t + d, R(500, 1200), .07, { to: R(1200, 2200), v: .07 })),
  sting: t => { tone(t, 2600, .1, { to: 700, type: 'square', v: .06 }); hiss(t + .05, .06, { f: 1600, v: .24 }); },
  beam: t => { tone(t, 1500, .45, { to: 210, type: 'square', v: .08, cut: 2600, vib: 40, rate: 28 }); tone(t, 750, .45, { to: 105, v: .12 }); },
  curse: t => { tone(t, 330, .55, { to: 156, type: 'triangle', v: .13, vib: 9, wet: .5 }); tone(t, 349, .55, { to: 165, type: 'triangle', v: .1, wet: .5 }); },
  chop: t => { HITS.slash(t); [420, 663].forEach(f => tone(t + .08, f, .28, { type: 'square', v: .05, cut: 3000 })); },
  notes: t => chord(t, [71, 74, 70, 75], .07, { type: 'square', v: .05, d: .13 }),
  bomb: t => { hiss(t, .9, { f: 1500, to: 50, v: .6, kind: 'lowpass' }); tone(t, 110, .6, { to: 25, v: .5 }); },
  heal: t => { chord(t, [72, 76, 79, 84, 88], .07, { type: 'triangle', v: .085, d: .7, wet: .55 }); chord(t + .03, [84, 88, 91, 96], .08, { v: .03, d: .9, wet: .7 }); tone(t, hz(48), .9, { v: .1, a: .2 }); },
  juice: t => { many(5, .07, (d, i) => tone(t + d, 500 + i * 130, .09, { to: 800 + i * 150, v: .08 })); hiss(t + .35, .5, { f: 7000, v: .06, kind: 'highpass' }); },
  smoke: t => hiss(t, .8, { f: 2500, to: 200, v: .3, a: .05 }),
};
// What each kind of creature sounds like. k scales pitch, so wardens and bosses are deeper.
const VOICES = {
  rat: (t, k) => many(3, .09, d => tone(t + d, 1500 * k, .08, { to: 2300 * k, type: 'square', v: .05 })), blob: (t, k) => many(4, .1, d => tone(t + d, R(110, 190) * k, .13, { to: R(60, 90) * k, v: .24 })),
  machine: (t, k) => { EVENTS.buzz(t, { v: .1 }); many(3, .14, d => HITS.smash(t + d)); }, golem: (t, k) => { hiss(t, .9, { f: 160 * k, q: 3, v: .5, a: .2 }); tone(t, 62 * k, .9, { type: 'sawtooth', v: .22, cut: 260, vib: 5, rate: 11 }); },
  eye: (t, k) => tone(t, 300 * k, 1, { to: 470 * k, v: .16, vib: 32 * k, rate: 7, wet: .5 }), spider: (t, k) => { EVENTS.scuttle(t, { v: .2 }); hiss(t + .3, .6, { f: 5200 * k, v: .16, a: .1 }); },
  crab: (t, k) => many(6, .08, d => tone(t + d, 900 * k, .03, { type: 'square', v: .09 })), doll: (t, k) => { EVENTS.giggle(t, { v: .09, wet: .5 }); chord(t + .6, [76, 75], .2, { type: 'triangle', v: .06, d: .5, wet: .5 }); },
  bat: (t, k) => many(4, .1, d => tone(t + d, 3100 * k, .09, { to: 2000 * k, type: 'sawtooth', v: .05 })), beetle: (t, k) => many(10, .035, d => tone(t + d, 240 * k, .03, { type: 'square', v: .1, cut: 2000 })),
  serpent: (t, k) => hiss(t, .9, { f: 6200 * k, to: 4000 * k, v: .24, a: .15 }), toad: (t, k) => many(2, .3, d => tone(t + d, 95 * k, .24, { to: 135 * k, type: 'sawtooth', v: .22, cut: 700, vib: 22, rate: 30 })),
  octopus: (t, k) => { EVENTS.gurgle(t, { v: .16 }); tone(t, 90 * k, 1, { to: 55 * k, type: 'sawtooth', v: .2, cut: 300 }); }, skeleton: t => EVENTS.rattle(t, { v: .09, wet: .3 }),
  ghost: (t, k) => tone(t, 380 * k, 1.1, { to: 560 * k, type: 'triangle', v: .15, a: .3, vib: 16, rate: 6, wet: .8 }), knight: (t, k) => { EVENTS.clank(t, { v: .07, wet: .3 }); EVENTS.clank(t + .25, { v: .05 }); },
  lord: (t, k) => many(4, .19, (d, i) => tone(t + d, (190 - i * 13) * k * 1.4, .16, { to: 100 * k, type: 'sawtooth', v: .17, cut: 900, wet: .4 })), imp: (t, k) => many(6, .08, d => tone(t + d, R(520, 760) * k, .07, { to: 420 * k, type: 'sawtooth', v: .09, cut: 2400 })),
  demon: (t, k) => { tone(t, 98 * k, 1.1, { to: 52 * k, type: 'sawtooth', v: .32, cut: 520, vib: 9, rate: 23, wet: .3 }); hiss(t, 1, { f: 420, v: .16, a: .1 }); }, moth: t => many(12, .04, d => hiss(t + d, .03, { f: 900, v: .16 })),
  seraph: (t, k) => [0, 4, 6, 11].forEach(n => tone(t, hz(64 + n) * k ** .5, 1.4, { type: 'triangle', v: .06, a: .4, vib: 4, wet: .9 })), star: t => EVENTS.chime(t, { v: .07, wet: .5 }), folder: t => { EVENTS.deep(t, { v: .34 }); EVENTS.fold(t, { v: .2, wet: .5 }); },
};
for (const [like, l] of Object.entries({ rat: 'mole sheep', blob: 'pod mushroom', machine: 'iron lampmon grill turnstile', crab: 'trap stapler', bat: 'hanger crow', octopus: 'shark plunger hole', ghost: 'urn mummy', toad: 'pumpkin', moth: 'crane', imp: 'gnome', eye: 'jelly', golem: 'moon', demon: 'hound' })) for (const k of l.split(' ')) VOICES[k] ||= VOICES[like];
VOICES.alarm = (t, k) => many(8, .09, (d, i) => tone(t + d, (i % 2 ? 1760 : 1480) * k, .07, { type: 'square', v: .06 }));
/** The loud one. Several rough voices at once, bent out of shape, over a thump you can feel. */
function scream(t, o = {}) {
  const c = ac, mix = c.createGain(), sh = c.createWaveShaper(), k = new Float32Array(1024); for (let i = 0; i < 1024; i++) k[i] = Math.tanh((i / 512 - 1) * 5); sh.curve = k;
  const am = c.createGain(), l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 68; lg.gain.value = .5; am.gain.value = .6; l.connect(lg).connect(am.gain); l.start(t); l.stop(t + 1.3); // the flutter is what makes it a scream
  for (const [f, d] of [[430, 0], [455, 9], [870, -7], [1310, 14], [655, 4]]) { const q = c.createOscillator(); q.type = 'sawtooth'; q.detune.value = d; q.frequency.setValueAtTime(f * .7, t); q.frequency.exponentialRampToValueAtTime(f * 1.9, t + .09); q.frequency.linearRampToValueAtTime(f * 1.6, t + .55); q.frequency.exponentialRampToValueAtTime(f * .6, t + 1.15); const g = c.createGain(); g.gain.value = .22; q.connect(g).connect(am); q.start(t); q.stop(t + 1.3); }
  const n = c.createBufferSource(); n.buffer = out.noise; const ng = c.createGain(); ng.gain.value = .5; n.connect(ng).connect(am); n.start(t); n.stop(t + 1.3); am.connect(sh);
  for (const [f, Q, v] of [[1150, 1.6, 1], [2700, 2.2, .9], [3700, 3, .5]]) { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q; g.gain.value = v; sh.connect(b).connect(g).connect(mix); }
  mix.gain.setValueAtTime(0, t); mix.gain.linearRampToValueAtTime(.8, t + .012); mix.gain.setValueAtTime(.8, t + .7); mix.gain.exponentialRampToValueAtTime(.001, t + 1.2); mix.connect(out.sfx); const w = c.createGain(); w.gain.value = .35; mix.connect(w).connect(out.wet);
  tone(t, 95, .7, { to: 28, v: .5 }); hiss(t, .12, { f: 900, v: .5 });
}
HITS.scream = scream;
HITS.choir = t => [48, 60, 64, 67, 72, 76].forEach((n, i) => { tone(t + i * .05, hz(n), 2.6, { type: i < 2 ? 'triangle' : 'sawtooth', v: .045, a: .5, vib: 4, rate: 5, cut: 1300, wet: .8 }); }); // the sound of a very good brick
HITS.frost = t => { many(6, .035, (d, i) => tone(t + d, 2100 + i * 330, .22, { type: 'triangle', v: .06, wet: .5 })); hiss(t, .3, { f: 5200, v: .12 }); };
HITS.zap = t => { many(5, .035, d => tone(t + d, R(500, 1900), .05, { type: 'square', v: .08, cut: 4200 })); hiss(t, .2, { f: 3800, v: .16 }); };
HITS.bleed = t => { HITS.slash(t); hiss(t + .08, .22, { f: 500, v: .24, kind: 'lowpass' }); };
HITS.sky = t => [36, 43, 48, 55, 60, 67].forEach((n, i) => tone(t + i * .22, hz(n), 7.5 - i * .3, { type: i < 2 ? 'sawtooth' : 'triangle', v: i < 2 ? .035 : .05, a: 2.4, vib: 3, rate: 3 + i * .3, cut: i < 2 ? 420 : 1500, wet: 1, pan: i * .3 - .75 })); // a very large room with nothing in it
HITS.plunge = t => { hiss(t, 2.2, { f: 300, v: .3, a: 1.1 }); tone(t, 46, 2.6, { to: 184, v: .3, a: .5, wet: .6 }); HITS.keystar(t + 1.5); };
HITS.ping = t => [84, 91].forEach((n, i) => tone(t + i * .05, hz(n), .9, { type: 'triangle', v: .07, a: .01, wet: .9 }));
HITS.starlit = t => [60, 67, 72, 76, 79, 84].forEach((n, i) => tone(t + i * .06, hz(n), 1.8, { type: 'triangle', v: .09, a: .02, wet: 1, pan: i % 2 ? .5 : -.5 }));
HITS.keystar = t => { HITS.choir(t); HITS.starlit(t + .1); tone(t, 55, 1.6, { to: 41, v: .4, wet: .5 }); };
HITS.thud = t => { tone(t, 90, .3, { to: 34, v: .4 }); hiss(t, .18, { f: 300, v: .3, kind: 'lowpass' }); };
HITS.sob = t => many(3, .3, (d, i) => { tone(t + d, 760 - i * 70, .2, { to: 520 - i * 50, type: 'triangle', v: .13, a: .03, vib: 26, rate: 11, wet: .4 }); hiss(t + d + .19, .08, { f: 2200, v: .06, a: .02 }); }); // sniff
HITS.violin = t => [[69, 0, .8], [72, .7, .6], [71, 1.2, 1.5]].forEach(([n, d, l]) => { tone(t + d, hz(n), l, { type: 'sawtooth', v: .07, a: .16, vib: 5, rate: 5.5, cut: 2100, wet: .6 }); tone(t + d, hz(n - 12), l, { type: 'triangle', v: .07, a: .2, wet: .5 }); });
/** One letter of somebody talking: a buzz through two filters set the way a mouth would be for that letter. */
const MOUTH = { a: [820, 1250], e: [530, 1850], i: [330, 2300], o: [500, 900], u: [350, 760], y: [340, 2100] };
function letter(t, ch, { f, rough }, { shout, ask } = {}) {
  const vowel = MOUTH[ch], [m1, m2] = vowel || [[300, 1100], [420, 1500], [260, 1900]][ch.charCodeAt(0) % 3], d = vowel ? .075 : .05, k = 1 + ((ch.charCodeAt(0) * 7) % 9 - 4) * .028, p = f * k * (shout ? 1.22 : 1), o = ac.createOscillator(), g = ac.createGain(), mix = ac.createGain();
  o.type = rough > .4 ? 'sawtooth' : 'square'; o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * (ask ? 1.28 : .96), t + d); env(g, t, d, (vowel ? .34 : .2) * (shout ? 1.45 : 1), .008); const small = Math.max(1, f / 230) ** .5; // small creatures have small mouths
  for (const [m, q, v] of [[m1, 5, 1], [m2, 8, .55]]) { const b = ac.createBiquadFilter(), w = ac.createGain(); b.type = 'bandpass'; b.frequency.value = m * small; b.Q.value = q; w.gain.value = v; o.connect(b).connect(w).connect(mix); }
  const low = ac.createGain(); low.gain.value = .1; o.connect(low).connect(mix); wire(mix, g, { wet: .05 }); o.start(t); o.stop(t + d + .05); if (rough > .55) tone(t, p / 2, d, { type: 'sawtooth', v: .03, cut: 700 }); if (!vowel && 'stfkpcxz'.includes(ch)) hiss(t, .02, { f: 4200, v: .025 });
}
export const sfx = {
  letter: S(letter),
  tap: S(t => tone(t, 620, .03, { type: 'square', v: .02 })), loot: S(t => chord(t, [72, 76, 79, 84], .07, { type: 'square', v: .04, d: .16 })), level: S(t => chord(t, [67, 72, 76, 79, 84], .08, { type: 'triangle', v: .12, d: .35, wet: .3 })),
  die: S(t => { chord(t, [64, 62, 60, 56, 52], .28, { type: 'triangle', v: .13, d: .9, wet: .6 }); tone(t + 1.3, 60, 2, { to: 28, type: 'sawtooth', v: .22, cut: 300 }); }), foeDie: S(t => { tone(t, 330, .5, { to: 45, type: 'square', v: .11, cut: 1500 }); hiss(t + .1, .4, { f: 1200, to: 150, v: .16 }); }),
  crit: S(t => { tone(t, 1600, .2, { to: 2400, type: 'triangle', v: .1 }); tone(t, 120, .22, { to: 40, v: .32 }); }), warn: S(t => { tone(t, 82, .7, { to: 185, type: 'sawtooth', v: .2, a: .3, cut: 800 }); hiss(t, .7, { f: 200, to: 1500, v: .1, a: .5 }); }),
  miss: S(t => hiss(t, .16, { f: 1100, to: 2900, v: .1, a: .05 })), pet: S((t, [a, b]) => { tone(t, a, .13, { to: (a + b) / 2, type: 'sawtooth', v: .11, cut: 3000 }); tone(t + .14, (a + b) / 2, .18, { to: b, type: 'sawtooth', v: .11, cut: 3000 }); }),
  note: S((t, n) => tone(t, hz([64, 67, 71, 74][n]), .42, { type: 'triangle', v: .2, a: .01, wet: .35 })), splash: S(t => { hiss(t, .35, { f: 1400, to: 500, v: .28 }); tone(t, 420, .18, { to: 140, v: .14 }); }),
  ring: S(t => many(2, 1.1, d => many(14, .045, (e, i) => tone(t + d + e, i % 2 ? 1180 : 940, .05, { type: 'square', v: .06, cut: 3500 })))), found: S(t => { HITS.rocks(t); chord(t + .5, [67, 71, 74, 79, 83], .1, { type: 'triangle', v: .1, d: .6, wet: .5 }); }),
  hit: S((t, name) => (HITS[name] || HITS.slash)(t)), voice: S((t, spr, tier) => (VOICES[spr] || VOICES[spr.startsWith('npc') || spr === 'hero' ? 'lord' : 'blob'])(t, { warden: .75, boss: .55 }[tier] || 1)), event: S((t, name) => EVENTS[name]?.(t, { wet: .5 })), step: S(t => hiss(t, .03, { f: 320, v: .05, kind: 'lowpass' })),
};
export const NAMES = { hits: Object.keys(HITS), voices: Object.keys(VOICES), events: Object.keys(EVENTS), leads: Object.keys(LEADS) };

/** Render a few seconds off-line, for tests: returns { rms, peak } of a song, effect, voice or event. */
export async function measure(kind, id, mode, secs = 6) {
  const keep = [ac, out], ctx = new OfflineAudioContext(2, 44100 * secs, 44100); ac = ctx; out = build(ctx);
  try { if (kind === 'song') { const p = player(id, mode, false); advance(p, secs); } else if (kind === 'letters') [...id].forEach((c, i) => letter(.05 + i * .06, c, { f: mode || 220, rough: .5 })); else ({ hits: HITS, voices: VOICES, events: EVENTS })[kind][id](.05, kind === 'voices' ? 1 : {}); } finally { [ac, out] = keep; }
  const d = (await ctx.startRendering()).getChannelData(0); let s = 0, peak = 0; for (const v of d) { s += v * v; peak = Math.max(peak, Math.abs(v)); } return { rms: Math.sqrt(s / d.length), peak };
}
