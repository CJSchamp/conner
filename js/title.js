// The start screen picture: Zandorf, exactly as he looks in the game, waiting by the dryers. Everything is on one grid of big pixels.
import { sprite, npc } from './sprites.js';
import { ALLIES } from './allies.js';

const W = 60, Z = ALLIES.wizard;
let cv = null, cx, H = 0, raf = 0, last = 0, t0 = 0, poke = -9;
const R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
const disc = (x, y, r, c) => { for (let j = -r; j < r; j++) { const w = Math.round(Math.sqrt(r * r - (j + .5) ** 2)); R(x - w, y + j, w * 2, 1, c); } };
const floor = () => Math.round(H * .56);

function dryer(x, t, on) { // 24 wide, 30 tall, standing on the floor
  const y = floor() - 30, X = x + 12, Y = y + 18; R(x, y, 24, 30, '#1b1420'); R(x + 1, y + 1, 22, 28, on ? '#8a86a3' : '#5b5672'); R(x + 1, y + 1, 22, 1, on ? '#b3b0c6' : '#747089'); R(x + 1, y + 5, 22, 1, '#3d3950');
  R(x + 3, y + 2, 2, 2, on ? '#ffd166' : '#3d3950'); R(x + 6, y + 2, 2, 2, '#3d3950'); R(x + 16, y + 2, 5, 2, on ? '#7fe0c3' : '#3d3950');
  disc(X, Y, 10, '#1b1420'); disc(X, Y, 9, on ? '#c5c2d6' : '#747089'); disc(X, Y, 7, on ? '#4a2350' : '#241b30'); if (!on) return;
  disc(X, Y, 5, '#6b2f5c'); for (const [i, c] of ['#7fe0c3', '#ffd166', '#ff8a7a'].entries()) { const a = t * .9 + i * 2.1; R(X + Math.cos(a) * 4 - 1, Y + Math.sin(a) * 4 - 1, 2, 2, c); } // a slow load
}
function frame(t) {
  const f = floor(), since = t - poke; R(0, 0, W, H, '#33294a'); for (let y = 0, n = 0; y < f; y += 6, n++) { R(0, y, W, 1, '#2a213e'); for (let x = n % 2 * 6; x < W; x += 12) R(x, y, 1, 6, '#2a213e'); }
  R(0, f, W, H - f, '#3b3052'); for (let y = f, n = 0; y < H; y += 8, n++) for (let x = n % 2 * 8; x < W; x += 16) R(x, y, 8, 8, '#443861'); R(0, f, W, 1, '#1b1420');
  dryer(-8, t, false); dryer(44, t, false); dryer(18, t, true);
  // one slow breath, moved as a whole so he always stays in one piece; tap him and he hops
  const hop = since < .5 ? Math.round(Math.sin(since / .5 * Math.PI) * 5) : 0, up = hop || (t % 2.4 > 1.2 ? 1 : 0), x = 21, y = f - 4 - up, blink = t % 4 < .16;
  R(24, f + 12, 12, 1, '#241b30'); R(23, f + 13, 14, 1, '#241b30'); cx.drawImage(sprite(npc(Z.look), Z.pal), x, y); if (blink) for (const e of [6, 11]) R(x + e, y + 6, 1, 1, Z.pal[3]);
  if (since < .8) for (let i = 0; i < 8; i++) { const a = i * .785, d = 9 + since * 12; R(30 + Math.cos(a) * d, y + 9 + Math.sin(a) * d, 1, 1, i % 2 ? '#ffd166' : '#7fe0c3'); }
}

const tick = now => { if (!cv?.isConnected || cv.closest('[hidden]')) { raf = 0; return; } if (now - last > 80 && !document.hidden) { last = now; frame((now - t0) / 1000); } raf = requestAnimationFrame(tick); };
function fit() { if (!cv?.isConnected) return; const r = cv.getBoundingClientRect(); if (!r.width) return; const h = Math.round(W * r.height / r.width); if (h === H) return; H = cv.height = h; cv.width = W; frame((performance.now() - t0) / 1000); }
addEventListener('resize', fit);
/** Start painting on a canvas. still: one frame only, for people who prefer less motion. */
export function show(canvas, still) {
  cv = canvas; cx = cv.getContext('2d', { willReadFrequently: true }); H = 0; t0 = performance.now() - 1000; fit(); if (still) return; if (!raf) raf = requestAnimationFrame(tick);
  cv.addEventListener('pointerdown', () => { poke = (performance.now() - t0) / 1000; });
}
