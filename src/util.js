export const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, floor, sqrt, PI, exp, random } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (a = 1, b) => b === undefined ? random() * a : a + random() * (b - a), pick = a => a[random() * a.length | 0];
export const hash = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const cache = {};
const rgb = h => cache[h] || (cache[h] = h.length === 4 ? [1, 2, 3].map(i => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => (lerp(v, q[i], clamp(t)) + .5 | 0).toString(16).padStart(2, '0')).join(''); };
export const dk = (h, t) => mix(h, '#2a1236', t), lt = (h, t) => mix(h, '#fffdf4', t);
export const al = (h, a) => { const p = rgb(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
export const hsl = (h, s = .95, l = .62) => { h = ((h % 1) + 1) % 1; const f = n => { const k = (n + h * 12) % 12; return l - s * min(l, 1 - l) * max(-1, min(k - 3, 9 - k, 1)); }; return '#' + [0, 8, 4].map(n => (f(n) * 255 + .5 | 0).toString(16).padStart(2, '0')).join(''); };
export const CANDY = ['#ff4f9a', '#ffd21f', '#22d3d6', '#a6e635', '#8f5bff', '#ff8a2b'];
export const E = (c, x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, max(0, a), max(0, b), r, 0, TAU); };
export const RR = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export const fs = (c, f, s, w = 5) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
export const line = (c, pts, s, w, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
export const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
export const rg = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
export const smooth = (c, p, close = true) => { const n = p.length; c.beginPath(); if (close) { c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); } c.closePath(); } else { c.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[n - 1]); } };
// равномерно расставить точки по контуру
export const resample = (p, n) => { const L = [0]; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; L.push(L[i] + hypot(q[0] - p[i][0], q[1] - p[i][1])); } const T = L[p.length], o = []; let j = 0; for (let i = 0; i < n; i++) { const d = T * i / n; while (L[j + 1] < d) j++; const t = (d - L[j]) / (L[j + 1] - L[j] || 1), a = p[j], b = p[(j + 1) % p.length]; o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } o.len = T; return o; };
// пушистый контур: каждая шерстинка гнётся отдельно
export const fluff = (c, p, len, bx = 0, by = 0, seed = 0) => { const n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d, l = (typeof len === 'function' ? len(i, n, a) : len) * (.6 + .8 * hash(i + seed)), k = l * .06, sk = (hash(i * 3 + seed) - .3) * .5; const tx = (a[0] + b[0]) / 2 + nx * l + bx * k + dx * sk, ty = (a[1] + b[1]) / 2 + ny * l + by * k + dy * sk; c.quadraticCurveTo(a[0] + nx * l * .55 + dx * .12, a[1] + ny * l * .55 + dy * .12, tx, ty); c.quadraticCurveTo(b[0] + nx * l * .25 - dx * .1, b[1] + ny * l * .25 - dy * .1, b[0], b[1]); } c.closePath(); };
export const heart = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); c.closePath(); };
export const star = (c, x, y, r, k = .5, n = 5, a0 = -PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * PI / n, q = i % 2 ? r * k : r; i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); };
export const T = (c, f) => { c.save(); f(); c.restore(); };
export class Spring { constructor(k = 120, d = 10, x = 0) { this.k = k; this.d = d; this.x = x; this.v = 0; this.t = x; } step(dt) { this.v += ((this.t - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; } }
