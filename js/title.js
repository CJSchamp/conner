// The start screen picture: Zandorf, idling in front of a dryer that goes somewhere. Painted pixel by pixel, no image files.
import { sprite } from './sprites.js';

const W = 150, hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), ramp = l => l.map(hex), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ROBE = ramp(['#191238', '#2a1f66', '#42349c', '#6353cf', '#9284ff', '#d6ccff']), HAT = ramp(['#17123a', '#251f62', '#3a3198', '#5a4fc8', '#8a80f5', '#d0caff']), BEARD = ramp(['#7d7a9c', '#a9a6c4', '#cfcde2', '#efeef8', '#ffffff']), SKIN = ramp(['#9a5f4a', '#c98a66', '#e9b48c', '#ffd3ae']), WOOD = ramp(['#3a2418', '#5f3d26', '#8a5c38', '#b98552']), GOLD = ramp(['#8a5a1e', '#d99a32', '#ffd166', '#fff0b8']), WALL = ramp(['#120c1c', '#1c1430', '#282046', '#372e5e', '#4c4279']), METAL = ramp(['#262b3d', '#3d455d', '#5f6a86', '#8d99b3', '#c5cfe0']), TILE = ramp(['#141022', '#211a38', '#32294f', '#493d6c', '#6a5b92']), DEEP = ramp(['#1a0c2a', '#3b1546', '#7a2550', '#c94a4a', '#ff8f4d', '#ffd98a']), ORB = ramp(['#1f8f86', '#4fd8c0', '#a8fff0', '#ffffff']), FUR = ramp(['#a34a70', '#e07ba3', '#ffb3cf', '#ffe0ec']);
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

let cv = null, cx, H = 0, back = null, img = null, raf = 0, last = 0, t0 = 0, boost = -9, light = [];
/** Put one shaded pixel into the frame. k: 0 dark to 1 bright, dithered between the colors of the ramp. */
function dot(x, y, r, k) {
  x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return;
  const v = cl(k) * (r.length - 1), c = r[Math.min(r.length - 1, Math.floor(v + (r === WALL || r === METAL || r === TILE ? .32 + BAYER[(y & 3) * 4 + (x & 3)] * .023 : (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16)))], i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
}
const F = () => Math.round(H * .722), CY = () => F() - 62, R = 50;

function paintBack() { // everything that never moves
  img = cx.createImageData(W, H); const f = F(), cy = CY();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - 75, y - cy), glow = cl(1.25 - d / 125);
    if (y < f - 14) { // the wall, then the front of the dryer
      const row = Math.floor(y / 11), bx = (x + (row % 2) * 11) % 22, seam = y % 11 === 0 || bx === 0; let r = WALL, k = glow * .72 - (seam ? .22 : 0) + ((row * 7 + Math.floor((x + (row % 2) * 11) / 22) * 13) % 5) * .025;
      if (Math.abs(x - 75) < 68 && y > cy - 74) { const e = Math.min(68 - Math.abs(x - 75), y - (cy - 74)); r = METAL; k = .12 + glow * .42 + (e < 2 ? .22 : 0) - (Math.abs(x - 75) > 64 ? .1 : 0); if (y < cy - 60) { k -= .12; if (y === cy - 61) k = 0; if (Math.hypot(x - 24, y - cy + 67) < 4) k = .85 - Math.hypot(x - 22, y - cy + 69) * .1; if (Math.hypot(x - 38, y - cy + 67) < 3) k = .6; if (x > 96 && x < 130 && y > cy - 71 && y < cy - 63) { r = DEEP; k = .12 + ((x + y) % 5 === 0 ? .1 : 0); } } }
      if (d < R + 9) { const a = Math.atan2(y - cy, x - 75); r = METAL; k = .5 + .42 * Math.cos(a + 2.2) * (d > R + 4.5 ? 1 : -1); if (d > R + 8) k = .02; }
      dot(x, y, r, k);
    } else { // floor tiles running away from you
      const z = (y - f + 15) / (H - f + 15), w = 9 + z * 30, u = Math.floor((x - 75) / w + 100.5), v = Math.floor(Math.log(1 + z * 5) * 4.2), lit = cl(1.05 - Math.abs(x - 75) / 78) * cl(1.05 - z * .75);
      let k = ((u + v) % 2 ? .22 : .06) + lit * .5; const wet = Math.hypot((x - 82) / 40, (y - f - 5) / 7); if (wet < 1) k += .2 + (Math.abs(wet - .92) < .06 ? .3 : 0) + ((x * 3 + y * 7) % 23 === 0 ? .3 : 0); dot(x, y, TILE, k);
    }
  }
  // the sign. it has been here the whole time
  const sx = 20, sy = f + 3; for (let y = 0; y < 23; y++) for (let x = 0; x < 15; x++) { const w = 3 + y * .23, dx = x - 7; if (Math.abs(dx) > w) continue; dot(sx + x, sy - 22 + y, GOLD, Math.abs(dx) > w - 1 ? .25 : y > 17 && Math.abs(dx) < w - 2.5 ? 0 : .72 - dx * .03); }
  for (const [x, y] of [[7, 5], [7, 6], [7, 7], [7, 8], [7, 10], [4, 13], [5, 13], [7, 13], [8, 13], [10, 13], [5, 15], [6, 15], [8, 15], [9, 15]]) dot(sx + x, sy - 22 + y, WOOD, 0);
  back = img;
}
const candles = () => [[9, F() - 4, 14], [140, F() - 5, 20], [131, F() + 3, 10]];

function frame(t) {
  const f = F(), cy = CY(), zap = cl(1 - (t - boost) / 1.1); img = new ImageData(new Uint8ClampedArray(back.data), W, H);
  // the way down, turning slowly behind the glass
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R) continue; const a = Math.atan2(y, x), s = Math.sin(a * 3 + Math.log(d + 4) * 5.2 - t * .9), core = cl(1 - d / R); let k = .16 + core * .72 + s * .15 * (1 - core * .5) + zap * .2; if (d > R - 3) k -= .3; if (a < -1.9 && a > -2.6 && d > R - 9 && d < R - 5) k = .95; dot(75 + x, cy + y, DEEP, k); }
  for (const [x, y, h] of candles()) { for (let j = 0; j < h; j++) for (let i = -2; i <= 2; i++) dot(x + i, y - j, BEARD, .55 - i * .16 - (j < 2 ? .2 : 0)); const w = Math.sin(t * 7 + x) * .8; for (let j = 0; j < 8; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i - w * j / 7) < 2.2 * Math.sin((j + 1.5) / 9 * Math.PI)) dot(x + i, y - h - 1 - j, GOLD, 1 - j * .06 - Math.abs(i) * .15); }
  cx.putImageData(img, 0, 0);
  // laundry, going round
  cx.save(); cx.beginPath(); cx.arc(75, cy, R - 4, 0, 7); cx.clip(); cx.globalAlpha = .55; const hues = [['#7fe0c3', '#3f9a80', '#ff7a8a'], ['#ff8a7a', '#a8443c', '#fff'], ['#8fb0ff', '#4a68b8', '#ffd166'], ['#ffd166', '#b8862a', '#fff']];
  hues.forEach((h, i) => { const a = t * .5 + i * 1.62, d = 37 + Math.sin(t * .7 + i) * 4; cx.save(); cx.translate(75 + Math.cos(a) * d, cy + Math.sin(a) * d); cx.rotate(a * 1.7); cx.drawImage(sprite('oddsock', h), -7, -7, 14, 14); cx.restore(); }); cx.restore();
  img = cx.getImageData(0, 0, W, H); wizard(t, f, zap); cx.putImageData(img, 0, 0);
  // light: soft, on top of everything
  cx.save(); cx.globalCompositeOperation = 'lighter'; const halo = (x, y, r, c, a) => { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); };
  halo(...light, 34 + Math.sin(t * 2.1) * 3 + zap * 40, '90,255,225', .34 + zap * .4); for (const [x, y, h] of candles()) halo(x, y - h - 4, 24 + Math.sin(t * 9 + x) * 1.5, '255,180,80', .3); cx.restore();
  for (let i = 0; i < 16; i++) { const p = (t * .06 + i * .137) % 1, x = (i * 47) % W + Math.sin(t * .8 + i) * 5; cx.globalAlpha = Math.sin(p * Math.PI) * .7; cx.fillStyle = i % 3 ? '#ffd98a' : '#a8fff0'; cx.fillRect(Math.round(x), Math.round(f + 10 - p * 150), 1, 1); } // dust, or magic
  if (zap) for (let i = 0; i < 22; i++) { const a = i * 2.4, d = (1 - zap) * (18 + i % 7 * 6); cx.globalAlpha = zap; cx.fillStyle = i % 2 ? '#fff' : '#7fffe0'; cx.fillRect(Math.round(light[0] + Math.cos(a) * d), Math.round(light[1] + Math.sin(a) * d + (1 - zap) * (1 - zap) * 14), 2, 2); }
  cx.globalAlpha = 1;
}

function wizard(t, f, zap) {
  const br = Math.sin(t * 1.6), wob = t % 23 > 21.6 ? Math.sin(t * 17) * sm(21.6, 22, t % 23) * sm(23, 22.6, t % 23) : 0; // now and then, he nearly goes
  const lift = y => y < -36 ? Math.round(br * .9) : 0, X = (x, y) => 75 + x - 3 + wob * -y * .055, Y = y => f + y + lift(y);
  const P = (x, y, r, k) => dot(X(x, y), Y(y), r, k), glow = (x, y) => cl(1 - Math.hypot(x - 33, y + 104) / 78) * (.34 + zap * .5);
  for (let x = -38; x <= 38; x++) for (let y = 0; y < 5; y++) if ((x / 36) ** 2 + ((y - 1) / 4) ** 2 < 1) { const i = ((f + y + 1) * W + 72 + x) * 4; if (f + y + 1 < H) for (let c = 0; c < 3; c++) img.data[i + c] *= .45; }
  for (const s of [-1, 1]) for (let y = -6; y <= 2; y++) for (let x = -7; x <= 7; x++) if ((x / 7) ** 2 + ((y + 1) / 4.4) ** 2 < 1) dot(75 - 3 + s * 9 + x, f + y + 1, FUR, .62 - y * .08 + x * .02 - (y > 0 ? .2 : 0) + ((x + y) % 3 ? 0 : .08)); // slippers
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) for (const e of [-2, 2]) dot(75 - 3 + s * 9 + e + (e > 0 ? 1 : 0), f - 5 - j, FUR, j > 0 && j < 5 ? .8 : .4);
  // staff, behind the hand
  for (let y = -101; y <= 1; y++) for (let i = -1; i <= 1; i++) P(33 + i + Math.sin(y * .09) * .8, y, WOOD, .5 - i * .28 + (y % 13 === 0 ? -.2 : 0) + glow(33, y));
  for (let a = -.4; a < 3.7; a += .09) for (let w = 0; w < 2.4; w += .8) P(33 + Math.cos(a) * (8 + w), -106 + Math.sin(a) * (8 + w), WOOD, .55 + Math.sin(a) * -.2 + .3);
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d <= 6) P(33 + x, -108 + y, ORB, .95 - Math.hypot(x + 2, y + 2) * .11 + Math.sin(t * 2.1) * .08 + zap * .5); } light = [X(33, -108), Y(-108)];
  // robe
  for (let y = -58; y <= -1; y++) {
    const p = (y + 58) / 57, w = y < -50 ? 11 + (y + 58) * .75 : mix(16.5, 27, Math.pow(p, 1.7)), sw = Math.sin(t * 1.3 + p * 2.2) * 1.3 * p;
    for (let x = -Math.ceil(w) - 1; x <= w + 1; x++) {
      const u = (x - sw) / w; if (Math.abs(u) > 1) continue; const hem = -1 - Math.max(0, Math.sin(x * .42 + t * .9) * 1.5); if (y > hem) continue;
      let k = .36 + u * .13 + Math.sin(u * 11 + p * 2.5 + Math.sin(t * 1.3) * .3) * .15 * sm(.1, .6, p) + glow(x, y) - (Math.abs(u) < .25 && y < -30 ? .12 : 0); if (Math.abs(u) > .93) k += .34; // lit from behind
      let r = ROBE; if (y > hem - 4) { r = GOLD; k = k * .9 + .1; if ((x + 60) % 6 < 2 && y > hem - 3 && y < hem) k -= .3; } if (y > -31 && y < -26) { r = GOLD; k = k * .8 + (Math.abs(x) < 4 ? .3 : 0); }
      P(x, y, r, k);
    }
  }
  for (const [x, y, s] of [[-13, -18, 2], [12, -13, 2], [-5, -10, 1], [16, -38, 1], [4, -20, 1], [-16, -40, 1], [-19, -8, 1]]) { const tw = .55 + .45 * Math.sin(t * 1.7 + x); P(x, y, GOLD, .7 + tw * .3); for (let i = 1; i <= s; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) P(x + a, y + b, GOLD, tw * .8 - i * .1 + .1); }
  // sleeves: one holds the staff, the other keeps a sock in the air
  const arm = (x0, y0, x1, y1, w0, w1) => { for (let s = 0; s <= 1; s += .025) { const w = mix(w0, w1, s * s), x = mix(x0, x1, s), y = mix(y0, y1, s) + Math.sin(s * Math.PI) * 2.5; for (let i = -w * .55; i <= w; i += .7) P(x, y + i, i > w - 1.7 && s > .7 ? GOLD : ROBE, .5 - i * .035 + glow(x, y) + (i < -w * .4 ? .28 : 0) - (s > .93 ? .3 : 0)); } };
  const hand = (x, y) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < 3.3) P(x + i, y + j, SKIN, .62 - j * .09 + glow(x, y) * .7); }, hv = Math.sin(t * 1.9) * 1.5;
  arm(12, -51, 28, -49, 6, 10); hand(32, -51); for (const j of [-2, 0, 2]) P(35, -51 + j, SKIN, .3); arm(-12, -51, -27, -46 + hv * .5, 6, 10); hand(-31, -48 + hv * .5); for (const i of [-3, -1, 1]) P(-32 + i, -52 + hv * .5, SKIN, .8);
  const s0 = sprite('oddsock', ['#7fe0c3', '#3f9a80', '#ff7a8a']), sd = s0.getContext('2d').getImageData(0, 0, s0.width, s0.height), q = s0.width / 15, oy = -70 + hv * 2; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const i = (Math.floor((y + .5) * q) * s0.width + Math.floor((x + .5) * q)) * 4; if (sd.data[i + 3] < 99) continue; const a = Math.round(X(-39 + x, -60)), b = Math.round(Y(oy + y)), o = (b * W + a) * 4; if (a >= 0 && b >= 0 && b < H) img.data.set(sd.data.subarray(i, i + 4), o); }
  for (let i = 0; i < 5; i++) { const p = (t * .8 + i / 5) % 1; P(-31 + Math.sin(i * 9 + t) * 4, -53 - p * 12, ORB, 1 - p * .6); }
  // face
  for (let y = -80; y <= -59; y++) for (let x = -11; x <= 11; x++) if ((x / 10.5) ** 2 + ((y + 69) / 10) ** 2 < 1) P(x, y, SKIN, .56 + x * .022 + glow(x, y) - (y < -74 ? .35 : 0) - Math.abs(x) * .015);
  const look = t % 9 > 6.5 ? 1 : t % 9 > 5.5 ? -1 : 0, shut = t % 3.7 < .13 || (t % 7.4 > .3 && t % 7.4 < .42); for (const s of [-1, 1]) { P(s * 9.5, -68, SKIN, .35); for (let i = -1; i <= 2; i++) for (let j = 0; j < 3; j++) { const x = s * 4 + i - .5; if (shut) { if (j === 1) P(x, -71 + j, SKIN, 0); } else P(x, -71 + j, BEARD, .95); } if (!shut) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) P(s * 4 + look + i - .5, -70 + j, HAT, i + j ? .12 : .75); for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) P(s * 4.5 + i, -74 + j + (i * s < 0 ? 1 : 0) - (look && s === look ? 1 : 0), BEARD, .9 - j * .3); }
  // beard, whiskers, nose
  for (let y = -65; y <= -25; y++) { const p = (y + 65) / 40, w = y < -61 ? 9.5 + (y + 65) * .4 : 11 * Math.pow(1 - p, .62) + .8, sw = Math.sin(t * 1.3 - p * 1.5) * 2.4 * p * p; for (let x = -Math.ceil(w) - 3; x <= w + 3; x++) { if (Math.abs(x - sw) > w + Math.sin(y * 1.3) * .7 || (y < -60 && Math.abs(x) < 3)) continue; P(x, y, BEARD, .66 + (x - sw) / w * .13 + Math.sin((x - sw) * 1.5 + Math.sin(y * .22) * 2) * .19 + glow(x, y) * .8 - p * .12); } }
  for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) for (let j = 0; j < 4 - i * .28; j++) P(s * (1 + i), -63.5 + j + i * i * .035, BEARD, .98 - j * .15); for (let x = -2; x <= 2; x++) P(x, -59 + (br > .6 ? 1 : 0) * 0, SKIN, .08);
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (Math.hypot(x, y * .9) < 3.2) P(x, -65.5 + y, SKIN, .78 - y * .08 - Math.hypot(x + 1, y + 1) * .05);
  // hat
  for (let y = -124; y <= -78; y++) { const p = (-78 - y) / 46, w = mix(13.5, 1.2, Math.pow(p, .86)), bend = p * p * (13 + Math.sin(t * 1.1) * 2.2) + Math.sin(p * 9) * .8; for (let x = -15; x <= 32; x++) { const u = (x - bend) / w; if (Math.abs(u) > 1) continue; let k = .4 + u * .14 + Math.sin(p * 21 + u * 1.5) * .1 + glow(x, y) + (Math.abs(u) > .88 ? .3 : 0), r = HAT; if (p < .15) { r = GOLD; k = k * .8 + .08 + (Math.abs(x) < 3 && p > .02 && p < .13 ? .4 : 0); } P(x, y, r, k); } }
  for (let y = -6; y <= 6; y++) for (let x = -25; x <= 25; x++) { const e = (x / 24) ** 2 + ((y - x * x * .006 + 1) / 4.3) ** 2; if (e < 1) P(x, -78 + y, HAT, .46 - y * .07 + x * .006 + glow(x, -78) + (e > .8 && y < 1 ? .3 : 0)); }
  for (const [x, y] of [[-3, -93], [6, -101], [2, -88], [9, -111]]) { const tw = .5 + .5 * Math.sin(t * 2 + y); P(x, y, GOLD, .75 + tw * .25); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(x + a, y + b, GOLD, tw * .75); }
}

const tick = now => { if (!cv?.isConnected || cv.closest('[hidden]')) { raf = 0; return; } if (now - last > 80 && !document.hidden) { last = now; frame((now - t0) / 1000); } raf = requestAnimationFrame(tick); };
function fit() { if (!cv?.isConnected) return; const r = cv.getBoundingClientRect(); if (!r.width) return; const h = Math.round(W * r.height / r.width); if (h === H && back) return; H = cv.height = h; cv.width = W; paintBack(); frame((performance.now() - t0) / 1000); }
addEventListener('resize', fit);
/** Start painting on a canvas. still: one frame only, for people who prefer less motion. */
export function show(canvas, still) {
  cv = canvas; cx = cv.getContext('2d', { willReadFrequently: true }); H = 0; back = null; t0 = performance.now() - 1000; fit(); if (still) return; if (!raf) raf = requestAnimationFrame(tick);
  cv.addEventListener('pointerdown', () => { boost = (performance.now() - t0) / 1000; }); // he likes an audience
}
