// The skill tree on screen. The rest of the game is made of big square pixels. This is not.
import { ROOT, STARS } from './trees.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - (1 - t) ** 4, soft = t => t * t * (3 - 2 * t), noise = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgba = (h, a) => `rgba(${rgb(h)},${a})`;
let now = null; // the open sky, if there is one
export const isOpen = () => !!now;
/** For tests: where a star is on the screen, and what is selected. */
export const probe = { at: n => now?.at(n), get picked() { return now?.picked; }, skip: () => now?.skip(), get draws() { return now?.draws || 0; } };

const CLOUDS = `precision highp float;uniform vec2 r,o;uniform float t,g;uniform vec3 a,b;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float v=0.,k=.5;for(int i=0;i<5;i++){v+=k*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;k*=.5;}return v;}
void main(){vec2 p=(gl_FragCoord.xy-.5*r)/r.y*2.4+o;vec2 q=vec2(f(p+t*.03),f(p+vec2(5.2,1.3)-t*.02));vec2 w=vec2(f(p+2.6*q+vec2(1.7,9.2)+t*.025),f(p+2.6*q+vec2(8.3,2.8)));
float d=f(p+2.4*w),e=smoothstep(.32,.86,d);vec3 c=mix(vec3(.012,.012,.04),b*.62,smoothstep(.2,.75,q.x*1.25));c=mix(c,a*.8,e*e*.95);c+=pow(e,4.)*(a+.45)*.75;c+=pow(max(0.,w.y-.52),2.)*4.*b;
float v=length((gl_FragCoord.xy-.5*r)/r.y);c*=1.12-v*1.15;c*=smoothstep(.0,.35,gl_FragCoord.y/r.y)*.75+.25;gl_FragColor=vec4(c*(1.+g),1.);}`;
/** Clouds of gas, slowly folding over each other. Returns null where there is no WebGL; the sky is then a plain gradient. */
function clouds(c, [hot, cold]) {
  const g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!g) return null;
  const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [g.FRAGMENT_SHADER, CLOUDS]]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); g.attachShader(p, q); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); const l = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  const u = k => g.getUniformLocation(p, k), [r, o, t, f] = ['r', 'o', 't', 'g'].map(u); g.uniform3fv(u('a'), rgb(hot).map(v => v / 255)); g.uniform3fv(u('b'), rgb(cold).map(v => v / 255));
  return { draw(time, x, y, flash) { g.viewport(0, 0, c.width, c.height); g.uniform2f(r, c.width, c.height); g.uniform2f(o, x, y); g.uniform1f(t, time); g.uniform1f(f, flash); g.drawArrays(g.TRIANGLES, 0, 3); }, end() { g.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
const glows = {}; // soft round lights, drawn once for each color
function glow(color) {
  if (glows[color]) return glows[color]; const c = document.createElement('canvas'), S = c.width = c.height = 128, x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 1], [.12, .62], [.3, .22], [.6, .06], [1, 0]]) g.addColorStop(at, rgba(color, a)); x.fillStyle = g; x.fillRect(0, 0, S, S); return glows[color] = c;
}
const GOLD = '#ffe9b8';

/** o: { tree, name, points(), taken(), can(n), learn(n), hero (picture), sfx, calm, quick, close() } */
export function open(o) {
  if (now) return; const { tree, sfx, calm } = o, box = document.createElement('section'); box.id = 'sky'; box.setAttribute('aria-label', `${o.name}: skill tree`);
  box.innerHTML = `<canvas class="gas"></canvas><canvas class="stars" role="img" aria-label="${tree.title}: a skill tree drawn in stars"></canvas><img class="me" alt="" src="${o.hero}"><header><p>${o.name}</p><h2>${tree.title}</h2><b class="pts" aria-live="polite"></b></header><div class="card" aria-live="polite"></div>`;
  document.body.append(box); const $ = s => box.querySelector(s), c = $('.stars'), x = c.getContext('2d'), gas = $('.gas'), G = clouds(gas, tree.hue); if (!G) gas.style.background = `radial-gradient(circle at 50% 40%,${tree.hue[0]}66,${tree.hue[1]} 45%,#05040c)`;
  const N = tree.stars.map((s, i) => ({ ...s, i, ...STARS[s.k], ...(o.info(i)), X: (s.x - 50), Y: (s.y - 72) * 1.18, Z: (noise(i + 3) - .5) * 34 })), root = { X: 0, Y: (ROOT[1] - 72) * 1.18, Z: 0 };
  for (const n of N) n.r = n.rule ? 6.6 : n.big ? 5.4 : 3.7;
  const links = tree.links.map(([a, b]) => ({ a, b, A: a < 0 ? root : N[a], B: b < 0 ? root : N[b] })), depth = N.map(() => 99); for (let k = 0; k < 40; k++) for (const { a, b } of links) { const da = a < 0 ? 0 : depth[a], db = b < 0 ? 0 : depth[b]; if (a >= 0) depth[a] = Math.min(da, db + 1); if (b >= 0) depth[b] = Math.min(db, da + 1); }
  const far0 = tree.title.length * 3.7 % 11, far = Math.max(...depth), dust = Array.from({ length: 260 }, (_, i) => ({ x: noise(i) * 2 - 1, y: noise(i + 500) * 2 - 1, d: .15 + .85 * noise(i + 900) ** 2, w: noise(i + 1300), s: .4 + 1.5 * noise(i + 1700) ** 3, c: ['#ffffff', '#cfe0ff', '#ffe6c8'][i % 3] }));
  const xs = N.map(n => n.X), wide = Math.max(...xs.map(Math.abs)) * 2 + 18, tall = 212, lo = Math.min(...N.map(n => n.Y)), hi = Math.max(...N.map(n => n.Y)); let w = 0, h = 0, dpr = 1, fit = 2, cam = { x: 0, y: 0, z: 1 }, to = { x: 0, y: 0, z: 1 }, v = { x: 0, y: 0 }, tilt = { x: 0, y: 0 }, picked = -1, T0 = performance.now(), last = T0, raf = 0, flash = 0, sparks = [], rings = [], surge = null, frame = 0;
  const IN = calm || !o.scene ? 0 : 3; let intro = IN; // seconds of falling into the sky
  const size = () => { w = box.clientWidth; h = box.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); c.width = w * dpr; c.height = h * dpr; const k = Math.min(1, 300 / w); gas.width = Math.round(w * k); gas.height = Math.round(h * k); fit = Math.min(w / wide, (h - 290) / tall * 1.12); }; size(); addEventListener('resize', size);
  const mid = () => ({ x: w / 2, y: (h - 190) / 2 + 42 });
  /** Where a point of the tree lands on the screen, and how close it is. */
  const put = (p, sway) => { const X = p.X - cam.x, Y = p.Y - cam.y, a = tilt.x + sway[0], b = tilt.y + sway[1], x1 = X * Math.cos(a) + p.Z * Math.sin(a), z1 = p.Z * Math.cos(a) - X * Math.sin(a), y1 = Y * Math.cos(b) - z1 * Math.sin(b), z2 = z1 * Math.cos(b) + Y * Math.sin(b), k = 320 / (320 + z2), s = fit * cam.z * k, c = Math.cos(sway[2]), n = Math.sin(sway[2]), m = mid(); return [m.x + (x1 * c - y1 * n) * s, m.y + (x1 * n + y1 * c) * s, s]; };
  let sway = [0, 0, 0];
  const state = n => o.can(n) ? 1 : o.taken().includes(n) ? 2 : 0;
  function card() {
    const p = o.points(), n = N[picked], s = n && state(picked); $('.pts').textContent = p ? `${p} point${p === 1 ? '' : 's'} to spend` : 'No points to spend';
    $('.card').innerHTML = n ? `<h3 style="color:${n.hue}">${n.name}</h3><p>${n.desc}</p>${n.rule ? '<small>Changes how you play</small>' : `<small>${o.rank(picked)}</small>`}<footer><button data-sky="close">Done</button>${s === 2 ? '<span>Learned</span>' : s && p ? `<button class="gold" data-sky="learn">${o.taken().includes(picked) ? 'Make it better' : 'Learn'}</button>` : `<span>${s ? 'Level up for a point' : 'Light a star next to it first'}</span>`}</footer>` : `<p>${p ? 'Pick a glowing star. Drag to look around, pinch to get closer.' : 'You earn a point every time you level up. Drag to look around.'}</p><footer><button data-sky="close">Done</button></footer>`;
  }
  const pick = i => { picked = i; if (i >= 0) { to.x = clamp(N[i].X, -60, 60); to.y = N[i].Y; to.z = Math.max(to.z, 1.7); sfx.hit('ping'); } card(); };
  function burst(i) {
    const n = N[i]; flash = n.rule ? 1.6 : n.big ? 1 : .55; rings.push({ i, t: 0 }, { i, t: -.16 }, ...(n.rule || n.big ? [{ i, t: -.34 }] : [])); if (!calm) for (let k = 0; k < (n.rule ? 150 : n.big ? 100 : 60); k++) { const a = Math.random() * TAU, q = 10 + Math.random() ** 2 * 70; sparks.push({ X: n.X, Y: n.Y, Z: n.Z, a: Math.cos(a) * q, b: Math.sin(a) * q, t: 0, l: .6 + Math.random() * 1.3, h: Math.random() < .4 ? GOLD : n.hue }); }
    sfx.hit(n.rule || n.big ? 'keystar' : 'starlit'); try { navigator.vibrate?.(n.rule ? [30, 40, 90] : 25); } catch { /* no buzz */ }
  }
  function learn() {
    const i = picked, before = o.taken(); if (surge || !o.learn(i)) return; if (before.includes(i)) { card(); return burst(i); } const from = tree.links.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).find(k => k < 0 || before.includes(k)) ?? -1; card(); if (calm) return burst(i); surge = { A: from < 0 ? root : N[from], B: N[i], i, t: 0 };
  }
  const close = () => { if (!now) return; now = null; cancelAnimationFrame(raf); removeEventListener('resize', size); clearInterval(hum); G?.end(); box.classList.add('out'); setTimeout(() => box.remove(), calm ? 0 : 260); o.close(); };
  box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-sky]'); if (b) ({ close: () => { sfx.tap(); close(); }, learn })[b.dataset.sky](); });
  /* one finger moves, two fingers zoom, a tap chooses */
  const P = new Map(); let moved = 0, gap = 0;
  c.addEventListener('pointerdown', e => { if (intro > 0) { intro = Math.min(intro, .35); return; } c.setPointerCapture?.(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; else { moved = 99; const [a, b] = [...P.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); } v = { x: 0, y: 0 }; });
  c.addEventListener('pointermove', e => {
    const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); if (moved < 7) return; const s = fit * cam.z;
    if (P.size === 1) { to.x -= dx / s; to.y -= dy / s; v = { x: -dx / s, y: -dy / s }; cam.x = to.x; cam.y = to.y; } else if (P.size === 2) { const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); to.z = clamp(to.z * g / (gap || g), .8, 4); gap = g; to.x -= dx / 2 / s; to.y -= dy / 2 / s; }
  });
  const lift = e => {
    if (!P.delete(e.pointerId) || moved >= 7 || e.type !== 'pointerup') return; const l = N.map(n => { const [a, b] = put(n, sway); return [n.i, Math.hypot(a - e.clientX, b - e.clientY)]; }).sort((a, b) => a[1] - b[1])[0]; pick(l[1] < 34 ? l[0] : -1);
  }; for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, lift);
  c.addEventListener('wheel', e => { e.preventDefault(); to.z = clamp(to.z * Math.exp(-e.deltaY / 500), .8, 4); }, { passive: false });

  const lamp = (color, X, Y, r, a) => { x.globalAlpha = a; x.drawImage(glow(color), X - r, Y - r, r * 2, r * 2); };
  /** A star with long thin points. */
  const flare = (X, Y, r, k, turn, fill) => { x.beginPath(); for (let i = 0; i < k * 2; i++) { const a = turn + i * Math.PI / k, q = i % 2 ? r * .2 : i % 4 && k > 4 ? r * .6 : r; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fillStyle = fill; x.fill(); };
  function draw(at) {
    if (!now) return; raf = requestAnimationFrame(draw); const dt = Math.min(.05, (at - last) / 1000); last = at; const t = calm ? 4 : (at - T0) / 1000; frame++; now.draws = frame;
    if (intro > 0) intro = Math.max(0, intro - dt); const q = IN ? 1 - intro / IN : 1, fall = ease(clamp(q * 1.25 - .12, 0, 1)), grow = clamp((q - .22) / .72, 0, 1) * (far + 1.5), warp = IN ? (1 - fall) : 0;
    if (!P.size) { to.x += v.x; to.y += v.y; v.x *= .92; v.y *= .92; } to.x = clamp(to.x, -80, 80); to.y = clamp(to.y, lo, hi); const k = calm ? 1 : 1 - Math.exp(-dt * 7); for (const a of ['x', 'y', 'z']) cam[a] += (to[a] - cam[a]) * k; tilt.x += (v.x * .02 - tilt.x) * .08; tilt.y += (v.y * .02 - tilt.y) * .08;
    sway = [Math.sin(t * .23) * .13 + warp * .9, Math.cos(t * .19) * .07, warp * -1.1]; const z0 = cam.z, y0 = cam.y; if (warp) { cam.z = z0 * (1 + warp ** 2 * 11); cam.y = y0 + (root.Y - y0) * soft(warp); }
    flash = Math.max(0, flash - dt * 1.8); if (G && (frame % 2 || flash > 0 || warp)) G.draw(t + 20, far0 + cam.x * .006 + warp * 2, -cam.y * .006, flash * .8 + warp * .5);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; const m = mid();
    for (const d of dust) { // three depths of stars, and streaks while you fall
      const s = 1 + (cam.z - 1) * d.d * .3, a = ((d.x * .5 + .5) * w * 1.6 - cam.x * d.d * 1.6) % (w * 1.6) - w * .3, b = ((d.y * .5 + .5) * h * 1.4 - cam.y * d.d * 1.6) % (h * 1.4) - h * .2, X = m.x + (a - m.x) * s, Y = m.y + (b - m.y) * s, tw = .45 + .55 * Math.sin(t * (.6 + d.w * 2.4) + d.w * 40) ** 2; x.globalAlpha = tw * (.35 + .65 * d.d); 
      if (warp > .02) { x.strokeStyle = d.c; x.lineWidth = d.s; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (X - m.x) * warp * .5, Y + (Y - m.y) * warp * .5); x.stroke(); } else { x.fillStyle = d.c; x.beginPath(); x.arc(X, Y, d.s * .75, 0, TAU); x.fill(); if (d.s > 1.25) lamp(d.c, X, Y, 7, tw * .4); }
    }
    { // an old brass instrument behind everything, still turning
      const [X, Y, s] = put({ X: 0, Y: 0, Z: 60 }, sway), R = 88 * s; x.strokeStyle = GOLD; x.lineWidth = .8; x.globalAlpha = .13 * q; for (const [r, n, d, l] of [[1, 72, .02, .03], [.93, 24, -.035, .05], [.55, 12, .05, .06]]) { x.beginPath(); x.arc(X, Y, R * r, 0, TAU); x.stroke(); x.beginPath(); for (let i = 0; i < n; i++) { const a = t * d + i * TAU / n; x.moveTo(X + Math.cos(a) * R * r, Y + Math.sin(a) * R * r); x.lineTo(X + Math.cos(a) * R * (r + l), Y + Math.sin(a) * R * (r + l)); } x.stroke(); }
      x.beginPath(); for (let i = 0; i <= 8; i++) { const a = -t * .03 + i * 3 * TAU / 8; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * R * .93, Y + Math.sin(a) * R * .93); } x.stroke();
    }
    const have = o.taken(), pts = o.points(), pos = N.map(n => put(n, sway)), R0 = put(root, sway), spot = (n, r) => n < 0 ? R0 : r[n];
    for (const { a, b, A, B } of links) { // the lines, growing out from the first star
      const lit = (a < 0 || have.includes(a)) && have.includes(b) || (b < 0 || have.includes(b)) && have.includes(a), open = !lit && ((a < 0 || have.includes(a)) || (b < 0 || have.includes(b))), d = Math.min(a < 0 ? 0 : depth[a], b < 0 ? 0 : depth[b]), g = clamp(grow - d, 0, 1); if (!g || surge && surge.i === b && surge.A === A) continue;
      const p = spot(a, pos), e = spot(b, pos), X = p[0] + (e[0] - p[0]) * g, Y = p[1] + (e[1] - p[1]) * g, hue = (N[b] || N[a]).hue;
      const line = (col, wd, al) => { x.globalAlpha = al; x.strokeStyle = col; x.lineWidth = wd; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(X, Y); x.stroke(); };
      if (lit) { line(hue, 9, .12); line(hue, 4, .3); line('#ffffff', 1.5, .95); for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3 + noise(b + 9)) % 1; lamp(GOLD, p[0] + (e[0] - p[0]) * u, p[1] + (e[1] - p[1]) * u, 7, .9 * Math.sin(u * Math.PI)); } }
      else { if (open && pts) line(hue, 3, .16 + .1 * Math.sin(t * 3)); line(open ? hue : '#9fb0d8', open ? 1.2 : .9, open ? .75 : .34); }
    }
    { const [X, Y, s] = R0, r = 5 * Math.min(s, 6); lamp(GOLD, X, Y, r * 4.2, .9); flare(X, Y, r * 1.5, 8, t * .1, '#ffffff'); }
    const names = [], order = N.map(n => n.i).sort((a, b) => pos[a][2] - pos[b][2]);
    for (const i of order) {
      const n = N[i], [X, Y, s] = pos[i], g = clamp((grow - depth[i] + .6) * 1.6, 0, 1); if (!g || X < -80 || X > w + 80 || Y < -80 || Y > h + 80) continue; const on = have.includes(i) && surge?.i !== i, can = !on && o.can(i), up = on && pts > 0 && o.can(i), times = on ? have.filter(k => k === i).length : 0, r = n.r * Math.min(s, 7) * .82 * (1 + (1 - g) * 1.5), pulse = .5 + .5 * Math.sin(t * 2.6 + i), sel = i === picked;
      if (on) { lamp(n.hue, X, Y, r * (4.4 + pulse * .5), .95 * g); lamp('#ffffff', X, Y, r * 1.7, .9 * g); x.globalAlpha = g; flare(X, Y, r * 2.1, n.rule ? 8 : n.big ? 6 : 4, n.rule ? t * .25 : Math.PI / 4 * (n.big ? 0 : 0) + Math.sin(t + i) * .06, '#ffffff'); }
      else if (can) { lamp(n.hue, X, Y, r * (2.6 + (pts ? pulse * 1.3 : 0)), (pts ? .85 : .45) * g); x.globalAlpha = g; x.fillStyle = n.hue; x.beginPath(); x.arc(X, Y, r * .5, 0, TAU); x.fill(); if (pts) { x.strokeStyle = '#ffffff'; x.lineWidth = 1.3; x.globalAlpha = g * (1 - pulse) * .9; x.beginPath(); x.arc(X, Y, r * (.8 + pulse * 1.1), 0, TAU); x.stroke(); } }
      else { lamp('#8fa3d8', X, Y, r * 1.7, .34 * g); x.globalAlpha = .75 * g; x.fillStyle = '#b9c6ea'; x.beginPath(); x.arc(X, Y, r * .3, 0, TAU); x.fill(); }
      if (n.rule || n.big) { x.globalAlpha = (on ? .95 : can ? .8 : .42) * g; x.strokeStyle = on || can ? n.hue : '#aebbe2'; x.lineWidth = n.rule ? 1.5 : 1; const u = r * (n.rule ? 1.55 : 1.3), y = t * (n.rule ? .35 : -.2) + i; x.beginPath(); if (n.rule) { for (let j = 0; j < 2; j++) for (let e = 0; e <= 4; e++) { const a = y * (j ? -1 : 1) + e * TAU / 4; x[e ? 'lineTo' : 'moveTo'](X + Math.cos(a) * u, Y + Math.sin(a) * u); } } else x.arc(X, Y, u, y, y + TAU * .8); x.stroke(); }
      if (up) { x.globalAlpha = (1 - pulse) * .9 * g; x.strokeStyle = '#ffffff'; x.lineWidth = 1.3; x.beginPath(); x.arc(X, Y, r * (1.6 + pulse * 1.4), 0, TAU); x.stroke(); }
      for (let j = 0; j < times && times > 1; j++) { x.globalAlpha = g; x.fillStyle = GOLD; x.beginPath(); x.arc(X + (j - (times - 1) / 2) * 9, Y - r * 2 - 5, 2.6, 0, TAU); x.fill(); }
      if (sel) { x.globalAlpha = 1; x.strokeStyle = GOLD; x.lineWidth = 1.6; for (let j = 0; j < 4; j++) { const a = t * .8 + j * TAU / 4; x.beginPath(); x.arc(X, Y, r * 2.2 + 4, a, a + .9); x.stroke(); } }
      if (sel || (n.rule || n.big) && cam.z > 1.25 || cam.z > 2.1) names.push([sel ? 1e9 : s + (on || can ? 9 : 0), i, X, Y + r * 2.2 + 20, (sel ? 1 : on || can ? .85 : .55) * g, sel]);
    }
    x.globalCompositeOperation = 'source-over'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#05040ccc'; const used = []; for (const [, i, X, Y, a, sel] of names.sort((a, b) => b[0] - a[0])) { // the names that matter most first, and none on top of another
      x.font = `700 ${sel ? 15 : 12}px Cinzel,serif`; const q = x.measureText(N[i].name).width / 2 + 6; if (used.some(u => Math.abs(u[1] - Y) < 19 && Math.abs(u[0] - X) < u[2] + q)) continue; used.push([X, Y, q]); x.globalAlpha = a; x.strokeText(N[i].name, X, Y); x.fillStyle = sel ? GOLD : '#e6ecff'; x.fillText(N[i].name, X, Y);
    }
    x.globalCompositeOperation = 'lighter';
    if (surge) { surge.t += dt * 1.9; const u = soft(Math.min(1, surge.t)), a = put(surge.A, sway), b = put(surge.B, sway), X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, hue = N[surge.i].hue; x.globalAlpha = 1; x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(X, Y); x.stroke(); lamp(hue, X, Y, 46, 1); lamp('#ffffff', X, Y, 16, 1); if (surge.t >= 1) { const { i } = surge; surge = null; burst(i); } }
    rings = rings.filter(r => (r.t += dt) < 1.3); for (const r of rings) if (r.t > 0) { const [X, Y] = pos[r.i], u = r.t / 1.3; x.globalAlpha = (1 - u) ** 1.5; x.strokeStyle = N[r.i].hue; x.lineWidth = 5 * (1 - u) + .5; x.beginPath(); x.arc(X, Y, ease(u) * w * .62, 0, TAU); x.stroke(); }
    sparks = sparks.filter(p => (p.t += dt) < p.l); for (const p of sparks) { p.X += p.a * dt; p.Y += p.b * dt; p.a *= .965; p.b = p.b * .965 + 6 * dt; const [X, Y] = put(p, sway); lamp(p.h, X, Y, 6 * (1 - p.t / p.l) + 2, 1 - p.t / p.l); }
    if (flash > .02) { x.globalAlpha = Math.min(.6, flash * .38); x.fillStyle = N[Math.max(0, picked)].hue; x.fillRect(0, 0, w, h); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; cam.z = z0; cam.y = y0; box.classList.toggle('ready', intro <= .5);
  }
  const hum = setInterval(() => document.hidden || sfx.hit('sky'), 7600); sfx.hit('sky'); if (IN > 2) sfx.hit('plunge'); box.classList.toggle('slow', IN > 2); if (calm) box.classList.add('still');
  now = { at: n => put(N[n], sway), get picked() { return picked; }, skip: () => { intro = 0; }, draws: 0, close }; card(); raf = requestAnimationFrame(draw);
}
export const close = () => now?.close();
