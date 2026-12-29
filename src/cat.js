import { hsl, TAU, PI, sin, cos, abs, min, max, hypot, atan2, clamp, lerp, ss, rnd, hash, damp, mix, dk, lt, al, E, fs, lg, rg, smooth, resample, fluff, T, Spring, exp } from './util.js';
import { drawWear } from './wear.js';

export const COATS = {
  ginger: { name: 'Рыжик', base: '#ffa233', dark: '#f2661d', white: '#fff4e2', st: 1, iris: ['#7fc24a', '#2f8a4e'], nose: '#ef7d86' },
  gray: { name: 'Полосатик', base: '#a7b4d6', dark: '#5f6cab', white: '#f7f8fc', st: 1, iris: ['#ffd24a', '#d98a1c'], nose: '#e58a97' },
  tux: { name: 'Смокинг', base: '#4a4560', dark: '#363149', white: '#ffffff', st: 0, iris: ['#c5e04f', '#6fa32c'], nose: '#f08c9c' },
  white: { name: 'Снежок', base: '#fdf6ee', dark: '#ecd9cb', white: '#ffffff', st: .6, iris: ['#7fd4f7', '#2c7fd0'], nose: '#f797a3', out: '#a98a92' },
  calico: { name: 'Трёхцветка', base: '#fff3e0', dark: '#ec8a35', dark2: '#574a55', white: '#fffaf2', st: 0, patch: 1, iris: ['#ffd873', '#c07f1c'], nose: '#f28d96', out: '#8f5f56' },
  siam: { name: 'Сиам', base: '#f6e6cd', dark: '#7a5648', white: '#fff6e6', st: 0, point: 1, iris: ['#86d3ff', '#2869d6'], nose: '#8a5a55', out: '#6b4a45' },
  pink: { name: 'Зефирка', base: '#ff9fcb', dark: '#ff4f9a', white: '#fff6fa', st: 1, iris: ['#cda2ff', '#7a48cf'], nose: '#ff6f95' },
  mint: { name: 'Мохито', base: '#9beb5b', dark: '#3dbb5a', white: '#fbfff0', st: 1, iris: ['#ff9fe0', '#c13ad0'], nose: '#ff6fa8', out: '#2c6b46' },
  rain: { name: 'Радуга', base: '#fff3fb', dark: '#ff4f9a', white: '#ffffff', st: 1, rain: 1, iris: ['#ffe14a', '#ff4f9a'], nose: '#ff5fa0', out: '#8b4bb8' },
  blue: { name: 'Черничка', base: '#6fc3ff', dark: '#3b7bf5', white: '#f4f8ff', st: 1, iris: ['#ffdf73', '#e07a22'], nose: '#f286a6' }
};

// Поза = где бёдра, грудь, голова и четыре лапы (вид вправо, ноль — на полу)
const S0 = { hx: -58, hy: -88, hr: 46, cx: 50, cy: -94, cr: 43, bx: -4, by: -84, br: 44, hdx: 84, hdy: -178, rot: 0, fx: .55, fy: .05, nfx: 66, nfy: 0, ffx: 34, ffy: -5, nbx: -50, nby: 0, fbx: -80, fby: -5, ta: -2.3, tc: .1, tw: .1, tf: 1.5, tbx: -96, tby: -104, ha: .3, front: 0, ear: 0, sq: 0 };
const FR = { hx: 0, hy: -58, hr: 62, cx: 0, cy: -110, cr: 45, bx: 0, by: -62, br: 60, hdx: 0, hdy: -192, fx: 0, fy: 0, nfx: 21, nfy: 0, ffx: -21, ffy: 0, nbx: 62, nby: -1, fbx: -62, fby: -1, ta: -.25, tc: -.24, tw: .1, tbx: 50, tby: -30, ha: 0, front: 1 };
export const POSES = {
  stand: {}, front: FR,
  sit: { hx: -26, hy: -56, hr: 58, cx: 20, cy: -106, cr: 42, bx: 0, by: -66, br: 52, hdx: 36, hdy: -190, fx: .4, nfx: 48, ffx: 22, nbx: 8, fbx: -14, ta: 2.75, tc: .22, tbx: -76, tby: -28, ha: 1 },
  lie: { hx: -62, hy: -47, hr: 47, cx: 44, cy: -48, cr: 42, bx: -6, by: -44, br: 44, hdx: 74, hdy: -122, nfx: 108, ffx: 84, nbx: -22, fbx: -40, ta: 2.6, tc: .2, tbx: -104, tby: -36, ha: 1 },
  sleep: { hx: -34, hy: -50, hr: 54, cx: 28, cy: -46, cr: 46, bx: 0, by: -44, br: 50, hdx: 56, hdy: -62, rot: .2, fx: .1, fy: .35, nfx: 60, nfy: 0, ffx: 34, nbx: -6, fbx: -30, ta: 2.2, tc: -.34, tw: .02, tf: .5, tbx: -70, tby: -20, ha: 1, ear: .25, tailFront: 1 },
  eat: { cx: 56, cy: -76, cr: 43, hdx: 112, hdy: -88, rot: .22, fx: .6, fy: .75, nfx: 56, ffx: 30, ta: -2.0, tc: .12, ear: .1 },
  crouch: { hx: -56, hy: -70, hr: 47, cx: 44, cy: -50, cr: 41, bx: -6, by: -56, br: 44, hdx: 86, hdy: -108, nfx: 82, ffx: 60, nbx: -40, ta: -2.7, tc: .05, tw: .3, tf: 4, ha: .8, ear: -.1 },
  leap: { hx: -72, hy: -96, cx: 54, cy: -112, hdx: 98, hdy: -180, rot: -.12, nfx: 138, nfy: -96, ffx: 116, ffy: -112, nbx: -148, nby: -52, fbx: -132, fby: -40, ta: -2.9, tc: .03, tw: .05 },
  up: { hx: -8, hy: -60, hr: 57, cx: 10, cy: -138, cr: 42, bx: 0, by: -86, br: 52, hdx: 20, hdy: -222, fx: .3, fy: -.4, nfx: 66, nfy: -170, ffx: 48, ffy: -186, nbx: 26, fbx: -30, ta: 2.8, tc: .2, tbx: -58, tby: -26, ha: .7 },
  belly: { hx: -66, hy: -48, hr: 48, cx: 38, cy: -46, cr: 43, bx: -8, by: -54, br: 47, hdx: 104, hdy: -66, rot: 1.95, fx: 0, fy: -.1, nfx: 48, nfy: -118, ffx: 16, ffy: -124, nbx: -52, nby: -116, fbx: -92, fby: -104, ta: 2.9, tc: -.1, tw: .2, tbx: -108, tby: -40, ha: 0, inv: 1, ear: .1 },
  stretch: { hx: -60, hy: -104, cx: 60, cy: -52, cr: 41, bx: 0, by: -76, br: 42, hdx: 104, hdy: -96, fy: -.3, nfx: 122, ffx: 100, ta: -1.5, tc: .15 },
};
POSES.bat = { ...POSES.sit, nfx: 88, nfy: -120, fy: -.1, tf: 3, tw: .2 }; POSES.groom = { ...POSES.sit, nfx: 62, nfy: -150, rot: .14, fx: .5, fy: .5 };
POSES.batf = { ...FR, nfx: 74, nfy: -120 }; POSES.happy = { ...FR };
for (const k in POSES) POSES[k] = { tailFront: 0, inv: 0, ...S0, ...POSES[k] };
const FEET = /^[nf][fb][xy]$/;

export class Cat {
  constructor() {
    this.x = 0; this.y = 0; this.dir = 1; this.ds = 1; this.S = 1; this.p = { ...POSES.front }; this.pose = 'front'; this.rate = 9; this.t = rnd(9); this.speed = 0; this.gait = 0;
    this.tail = Array.from({ length: 10 }, () => ({ a: 0, v: 0 })); this.ears = [new Spring(180, 9), new Spring(180, 9)]; this.wh = new Spring(200, 8); this.sq = new Spring(260, 13); this.bx = new Spring(90, 8); this.by = new Spring(90, 8); this.hl = new Spring(70, 9);
    this.look = null; this.lx = 0; this.ly = 0; this.blinkT = 2; this.lid = 0; this.lidT = 0; this.happy = 0; this.mouth = 0; this.mouthT = 0; this.pup = .5; this.pupT = .5; this.blush = .5; this.wet = 0; this.fluffy = 0; this.fat = 0; this.wind = [0, 0]; this.foam = []; this.earT = 2; this.vx = 0; this.vy = 0; this.lastX = 0; this.lastY = 0; this.wear = {}; this.hue = 0;
    this.dirt = [['b', .15, .2], ['b', .5, -.35], ['b', .85, .35], ['b', .35, .7], ['h', -.55, -.35], ['h', .5, .55], ['b', .7, .0], ['h', .15, -.72], ['b', .02, -.5]].map((a, i) => ({ part: a[0], u: a[1], v: a[2], r: 17 + hash(i) * 13, a: 0, s: i }));
    this.burrs = [['b', .2, .55], ['b', .75, .6], ['h', .8, -.62], ['b', .5, .1], ['h', -.86, .42]].map((a, i) => ({ part: a[0], u: a[1], v: a[2], a: 0, k: i, sh: 0 })); this.setCoat('ginger');
  }
  setCoat(k) { this.coat = COATS[k] ? k : 'ginger'; this.c = COATS[this.coat]; }
  set(p, rate = 9) { if (p !== this.pose) { this.pose = p; this.rate = rate; this.pt = 0; } return this; }
  go(x, { run = false, cb = null, stop = 6 } = {}) { this.path = { x, run, cb, stop }; this.set('stand', 12); }
  halt() { this.path = null; }
  jump(x, y, { h = 120, T = .5, wait = .3, cb } = {}) { this.path = null; if (abs(x - this.x) > 20) this.dir = x > this.x ? 1 : -1; this.air = { x0: this.x, y0: this.y, x, y, h, T, k: -wait, cb }; this.set('crouch', 16); }
  poke(v = 1) { this.sq.v += v * 5; }
  W(lx, ly) { return [this.x + lx * this.ds * this.S, this.y + ly * this.S]; }
  L(x, y) { return [(x - this.x) / this.S * (this.ds < 0 ? -1 : 1), (y - this.y) / this.S]; }
  head() { return this.W(this.p.hdx, this.p.hdy); }
  mouthW() { const p = this.p, a = p.rot, x = p.fx * 30, y = p.fy * 18 + 38; return this.W(p.hdx + x * cos(a) - y * sin(a), p.hdy + x * sin(a) + y * cos(a)); }
  anchor(part, u, v) { const p = this.p; if (part === 'h') { const x = u * 78, y = v * 62; return [p.hdx + x * cos(p.rot) - y * sin(p.rot), p.hdy + x * sin(p.rot) + y * cos(p.rot)]; } const ax = p.cx - p.hx, ay = p.cy - p.hy, d = hypot(ax, ay) || 1, r = lerp(p.hr, p.cr, u); return [lerp(p.hx, p.cx, u) + ay / d * v * r, lerp(p.hy, p.cy, u) - ax / d * v * r]; }
  // что под пальцем?
  hit(x, y, pad = 0) {
    const [lx, ly] = this.L(x, y), p = this.p, hx = lx - p.hdx, hy = ly - p.hdy, a = -p.rot, X = hx * cos(a) - hy * sin(a), Y = hx * sin(a) + hy * cos(a);
    if ((X / (92 + pad)) ** 2 + (Y / (76 + pad)) ** 2 < 1) return { part: Y > 34 ? 'chin' : 'head', x: X, y: Y };
    if (Y < -30 && Y > -125 - pad && abs(X) < 95 + pad) return { part: 'ear', x: X, y: Y };
    for (const [cx, cy, r] of [[p.hx, p.hy, p.hr], [p.bx, p.by, p.br], [p.cx, p.cy, p.cr]]) if (hypot(lx - cx, ly - cy) < r + pad) return { part: p.inv > .5 || (p.front > .5 && abs(lx) < 34) ? 'belly' : 'back', x: lx, y: ly };
    for (const k of ['nf', 'ff', 'nb', 'fb']) if (hypot(lx - p[k + 'x'], ly - p[k + 'y'] + 12) < 28 + pad) return { part: 'paw', x: lx, y: ly };
    if (this.tp) for (const q of this.tp) if (hypot(lx - q[0], ly - q[1]) < 20 + pad) return { part: 'tail', x: lx, y: ly };
    return null;
  }
  update(dt) {
    this.t += dt; this.pt = (this.pt || 0) + dt; const t = this.t, p = this.p; let want = 0;
    if (this.path && !this.air) { const q = this.path, d = q.x - this.x; if (abs(d) < q.stop) { this.path = null; q.cb && q.cb(); } else { this.dir = d > 0 ? 1 : -1; want = min(q.run ? 560 : 190, 50 + abs(d) * 3.4) * (abs(this.ds - this.dir) < .6 ? 1 : .1); } }
    this.speed = damp(this.speed, want, 9, dt); if (this.speed > 4) this.x += this.dir * this.speed * dt; else if (!want) this.speed = 0;
    if (this.air) { const a = this.air; a.k += dt; if (a.k >= 0) { if (this.pose === 'crouch') this.set('leap', 18); const u = min(1, a.k / a.T); this.x = lerp(a.x0, a.x, u); this.y = lerp(a.y0, a.y, u) - 4 * a.h * u * (1 - u); this.ar = lerp(-.22, .3, u); if (u >= 1) { this.air = null; this.ar = 0; this.set('stand', 16); this.sq.v += 5; a.cb && a.cb(); } } }
    this.ds = damp(this.ds, this.dir, 16, dt); if (abs(this.ds - this.dir) < .02) this.ds = this.dir;
    const Q = { ...(POSES[this.pose] || POSES.front) }, mv = this.speed > 8 && this.pose === 'stand';
    if (mv) {
      const run = ss(230, 430, this.speed), per = lerp(.62, .36, ss(80, 480, this.speed)), str = clamp(this.speed * per * .55, 14, lerp(66, 104, run)), lf = lerp(20, 34, run); this.gait = (this.gait + dt / per) % 1;
      const leg = (n, o, x0) => { const q = (this.gait + o) % 1; let z, y = 0; if (q < .55) z = lerp(.5, -.5, q / .55); else { const u = (q - .55) / .45; z = lerp(-.5, .5, u * u * (3 - 2 * u)); y = sin(u * PI); } Q[n + 'x'] = x0 + z * str; Q[n + 'y'] = (n[0] === 'f' ? -5 : 0) - y * lf; };
      leg('nf', 0, 56); leg('fb', lerp(.06, .5, run), -72); leg('ff', lerp(.5, .1, run), 40); leg('nb', lerp(.56, .6, run), -54);
      const w = this.gait * TAU; Q.hy += sin(w * 2) * 3 + sin(w) * 9 * run; Q.cy += sin(w * 2 + 1) * 3 - sin(w) * 9 * run; Q.hdy += sin(w * 2 + 1.6) * 4 - sin(w + .5) * 8 * run; Q.rot = sin(w * 2) * .02; Q.ta = lerp(-1.95, -2.6, run); Q.fx = .7;
    }
    if (this.pose === 'groom') { const q = sin(t * 7); Q.nfy += q * 9; Q.rot += q * .06; Q.hdy += q * 4; this.lick = .5 + .5 * sin(t * 7 + 1); } else if (this.pose === 'drink') this.lick = .5 + .5 * sin(t * 15); else this.lick = 0;
    if (this.pose === 'bat' || this.pose === 'batf') { Q.nfx += cos(t * 11) * 14; Q.nfy += sin(t * 11) * 22; }
    if (this.pose === 'belly') { Q.nfy += sin(t * 5) * 6; Q.ffy += sin(t * 5 + 2) * 7; Q.nbx += sin(t * 4) * 6; Q.rot += sin(t * 2.4) * .08; Q.hx += sin(t * 2.4) * 3; }
    if (this.pose === 'eat') { Q.hdy += sin(t * 9) * 5; Q.rot += sin(t * 9 + 1) * .03; }
    const k = 1 - exp(-dt * this.rate), kf = mv ? 1 - exp(-dt * 30) : k * 1.2; for (const n in Q) p[n] += (Q[n] - p[n]) * (FEET.test(n) ? min(1, kf) : k);
    // дыхание, пружинки, взгляд
    this.br = sin(t * (this.pose === 'sleep' ? 1.7 : 2.8)) * (this.pose === 'sleep' ? 2.6 : 1.3); this.sq.step(dt); this.hl.step(dt); if (this.purr > .05) this.shk = sin(t * 95) * .9 * this.purr; else this.shk = 0;
    let lx = 0, ly = 0; if (this.look) { const [hx, hy] = this.head(), dx = (this.look[0] - hx) * (this.ds < 0 ? -1 : 1), dy = this.look[1] - hy; lx = clamp(dx / 260, -1, 1); ly = clamp(dy / 260, -1, 1); }
    this.lx = damp(this.lx, lx, 8, dt); this.ly = damp(this.ly, ly, 8, dt);
    const vx = (this.x - this.lastX) / dt, vy = (this.y - this.lastY) / dt; this.lastX = this.x; this.lastY = this.y; const ax = clamp((vx - this.vx) / dt, -9000, 9000); this.vx = vx; this.vy = vy;
    this.bx.t = clamp(-vx * .05 * (this.ds < 0 ? -1 : 1), -26, 26) + this.wind[0] * (this.ds < 0 ? -1 : 1); this.by.t = clamp(-vy * .04, -20, 20) + this.wind[1] + this.wet * 9; this.bx.step(dt); this.by.step(dt);
    this.wh.v += (rnd(-1, 1) * 6 + this.bx.v * .02 + this.wind[0] * rnd(-1, 1) * 4) * dt * 10; this.wh.step(dt);
    this.earT -= dt; if (this.earT < 0) { this.earT = rnd(1.2, 4); this.ears[Math.random() * 2 | 0].v += rnd(3, 7); } this.ears.forEach((e, i) => { e.v += (this.wind[0] * rnd(-.4, .4) + ax * .0002 * (i ? 1 : -1)) * dt * 40; e.step(dt); });
    this.tail.forEach((q, i) => { const tgt = (i ? p.tc : p.ta) + sin(t * p.tf * 2 - i * .55) * p.tw * (this.wag || 1) * (i ? .55 + i * .08 : .6); q.v += ((tgt - q.a) * (i ? 95 : 140) - q.v * (i ? 9 : 14)) * dt; if (i) q.v += (clamp(ax, -4000, 4000) * (this.ds < 0 ? -1 : 1) * .00035 + this.wind[0] * .5 * rnd(-1, 1)) * dt * 8; q.a += q.v * dt; });
    // мордочка
    this.blinkT -= dt; let bl = 0; if (this.blinkT < 0) { bl = ss(0, .06, -this.blinkT) * ss(.18, .1, -this.blinkT); if (this.blinkT < -.18) this.blinkT = Math.random() < .2 ? .12 : rnd(1.4, 4.5); }
    this.lid = damp(this.lid, this.pose === 'sleep' ? 1 : this.lidT, 11, dt); this.lidN = max(this.lid, bl); this.pup = damp(this.pup, this.pupT, 6, dt); this.mh = max(0, (this.mh || 0) - dt);
    this.mouth = damp(this.mouth, max(this.mouthT, this.mh > 0 ? 1 : 0, this.pose === 'eat' ? .3 + .4 * max(0, sin(t * 18)) : 0), 20, dt); this.fluffy = max(0, this.fluffy - dt * .035);
    for (const b of this.burrs) b.sh *= exp(-6 * dt); for (const f of this.foam) { f.g = min(1, f.g + dt * 5); }
  }
  sc(i, K) { return this.c.rain ? (this.wet > .1 ? dk(hsl(this.t * .12 + i * .13), this.wet * .2) : hsl(this.t * .12 + i * .13)) : K.dark; }
  col() { const w = this.wet * .24, c = this.c, k = x => w > .01 ? dk(x, w) : x; return { base: k(c.base), dark: k(c.dark), dark2: k(c.dark2 || c.dark), white: k(c.white), out: k(c.out || dk(mix(c.dark, c.base, .3), .48)) }; }

  draw(c, o = {}) {
    const p = this.p, S = this.S, K = this.col(), t = this.t, sq = clamp(this.sq.x * .5, -.22, .22), bend = [this.bx.x, this.by.x], fl = (1 + this.fluffy * 1.5) * (1 - this.wet * .45), LW = 5.5, C0 = this.c;
    c.save(); c.translate(this.x + this.shk, this.y); if (!o.noShadow) { const h = clamp(((o.ground ?? this.y) - this.y) / 260); E(c, (p.hx + p.cx) / 2 * this.ds * S, (o.ground ?? this.y) - this.y + 3, 104 * S * (1 - h * .4), 15 * S * (1 - h * .4)); c.fillStyle = `rgba(50,20,50,${.26 * (1 - h * .6)})`; c.fill(); }
    c.scale(this.ds * S * (1 + sq * .7), S * (1 - sq)); if (this.ar) { c.translate(0, -100); c.rotate(this.ar); c.translate(0, 100); } c.lineJoin = c.lineCap = 'round';
    // хвост
    let x = p.tbx, y = p.tby, a = 0; const tp = [[x, y]]; for (const q of this.tail) { a += q.a; x += cos(a) * 16.5; y = y + sin(a) * 16.5; if (y > -13) y = lerp(y, -13, .8); tp.push([x, y]); } this.tp = tp;
    const tail = () => { const n = tp.length, up = [], dn = []; for (let i = 0; i < n; i++) { const q = tp[min(n - 1, i + 1)], r = tp[max(0, i - 1)], d = hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / d, ny = (q[0] - r[0]) / d, u = i / (n - 1), w = lerp(13, 19, ss(0, .7, u)) * (1 - ss(.86, 1.05, u) * .55) * (1 - this.wet * .3); up.push([tp[i][0] + nx * w, tp[i][1] + ny * w]); dn.unshift([tp[i][0] - nx * w, tp[i][1] - ny * w]); }
      const e = tp[n - 1], e2 = tp[n - 2]; const poly = resample([...up, [e[0] * 1.45 - e2[0] * .45, e[1] * 1.45 - e2[1] * .45], ...dn].reverse(), 34); fluff(c, poly, 7 * fl, bend[0], bend[1], 5); fs(c, K.base, K.out, LW * 2); c.save(); c.clip(); c.fillStyle = K.base; c.fill();
      if (C0.st || C0.patch || C0.point) for (let i = 2; i < n - 2; i += C0.st ? 2 : 1) { if (C0.st) { c.strokeStyle = this.sc(i * .5, K); c.globalAlpha = C0.st; c.lineWidth = C0.rain ? 22 : 11; c.beginPath(); c.moveTo(...up[i]); c.lineTo(...dn[n - 1 - i]); c.stroke(); } else { c.globalAlpha = C0.point ? ss(2, 6, i) : 1; c.fillStyle = C0.point ? K.dark : i > 5 ? K.dark2 : K.dark; E(c, tp[i][0], tp[i][1], 26); c.fill(); } }
      c.globalAlpha = 1; if (!C0.point && !C0.patch) { c.fillStyle = K.white; E(c, e[0], e[1], 24); c.fill(); } else { c.fillStyle = C0.point ? K.dark : K.dark2; E(c, e[0], e[1], 26); c.fill(); }
      c.globalAlpha = .13; c.fillStyle = '#3a1450'; c.translate(3, 13); smooth(c, [...dn, ...up.map(q => q).reverse().slice(0, 0)]); c.restore(); };
    // лапы
    const J = { nf: [p.cx + lerp(2, 20, p.front), p.cy + (p.inv > .5 ? -8 : 16)], ff: [p.cx - lerp(12, 20, p.front), p.cy + (p.inv > .5 ? -8 : 14)], nb: [p.hx + lerp(4, 40, p.front), p.hy + lerp(12, 24, p.front) * (p.inv > .5 ? -1 : 1)], fb: [p.hx - lerp(14, 40, p.front), p.hy + lerp(10, 24, p.front) * (p.inv > .5 ? -1 : 1)] };
    const leg = (n, pass, far) => { const [jx, jy] = J[n], fx = p[n + 'x'], fy = p[n + 'y'] - 14, f = n[1] === 'f', w = f ? 33 : 35, d = hypot(fx - jx, fy - jy), bow = clamp(100 - d, 0, 70) * (f ? -.35 : .5) * (1 - p.front), mx = (jx + fx) / 2 + bow, my = (jy + fy) / 2, col = far ? dk(K.base, .13) : K.base, wh = C0.point ? K.dark : far ? dk(K.white, .1) : K.white, raised = p[n + 'y'] < -40, pa = raised ? clamp((-p[n + 'y'] - 40) / 60) : 0;
      const L = () => { c.beginPath(); c.moveTo(jx, jy); c.quadraticCurveTo(mx, my, fx, fy); }, paw = () => E(c, fx + lerp(7, 0, max(pa, p.front)), fy + lerp(1, -3, pa), lerp(25, 21, max(pa, p.front * .6)), lerp(15.5, 20, pa));
      if (pass === 0) { L(); c.strokeStyle = K.out; c.lineWidth = w + LW * 2; c.stroke(); paw(); fs(c, K.out, K.out, LW * 2); return; }
      L(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (C0.st && !far) { c.strokeStyle = this.sc(n === 'nf' ? 2 : 5, K); c.globalAlpha = C0.st * .85; c.lineWidth = 7; for (const u of [.42, .62]) { const qx = lerp(lerp(jx, mx, u), lerp(mx, fx, u), u), qy = lerp(lerp(jy, my, u), lerp(my, fy, u), u); c.beginPath(); c.moveTo(qx + w * .47, qy - 3); c.lineTo(qx + 2, qy + 2); c.stroke(); } c.globalAlpha = 1; }
      c.save(); L(); c.strokeStyle = wh; c.lineWidth = w; c.setLineDash([d * .2, 999]); c.lineDashOffset = -d * .84; c.lineCap = 'butt'; c.stroke(); c.restore(); paw(); c.fillStyle = wh; c.fill();
      const px = fx + lerp(7, 0, max(pa, p.front)); if (pa > .5) { c.fillStyle = '#f79aa8'; E(c, px, fy, 9, 7); c.fill(); for (const q of [-10, 0, 10]) { E(c, px + q, fy - 11 + abs(q) * .25, 4, 4.6); c.fill(); } } else { c.strokeStyle = al(K.out, .75); c.lineWidth = 3; for (const q of p.front > .5 ? [-7, 7] : [5, 15]) { c.beginPath(); c.moveTo(px + q, fy + 5); c.lineTo(px + q, fy + 13); c.stroke(); } } };
    // туловище
    const sag = this.fat * 12, cs = [[p.hx, p.hy, p.hr + this.br * .5], [p.bx, p.by + (p.inv > .5 ? -sag * .5 : sag * .2), p.br + this.br + sag * (p.front > .5 ? .8 : .7)], [p.cx, p.cy, p.cr + this.br * .6]], raw = []; for (let i = 0; i < 90; i++) { const q = i / 90 * TAU, nx = cos(q), ny = sin(q); let b = -1e9, r = null; for (const s of cs) { const d = s[0] * nx + s[1] * ny + s[2]; if (d > b) { b = d; r = s; } } raw.push([r[0] + nx * r[2], min(r[1] + ny * r[2], -1)]); }
    const body = resample(raw, 40), bodyPath = () => fluff(c, body, (i, n, q) => (q[1] > -8 ? 2 : 8.5) * fl, bend[0], bend[1]);
    const behind = p.tailFront < .5; if (behind) tail(); leg('fb', 0, 1); leg('ff', 0, 1); const far = p.front < .5 || p.inv > .5; if (far) { leg('fb', 1, 1); leg('ff', 1, 1); }
    bodyPath(); fs(c, K.out, K.out, LW * 2); leg('nb', 0); if (p.inv < .5) leg('nf', 0); if (!far) { leg('fb', 1); }
    if (p.front > .5) leg('nb', 1); bodyPath(); c.fillStyle = K.base; c.fill(); c.save(); c.clip();
    const ax = p.cx - p.hx, ay = p.cy - p.hy, ad = hypot(ax, ay) || 1, sgn = p.inv > .5 ? -1 : 1, nx = ay / ad * sgn, ny = -ax / ad * sgn;
    if (C0.patch) { c.fillStyle = K.dark; E(c, lerp(p.hx, p.cx, .12) + nx * 20, lerp(p.hy, p.cy, .12) + ny * 20, 44, 36); c.fill(); c.fillStyle = K.dark2; E(c, lerp(p.hx, p.cx, .72) + nx * 34, lerp(p.hy, p.cy, .72) + ny * 30, 36, 30); c.fill(); }
    if (C0.st) { c.fillStyle = K.dark; c.globalAlpha = C0.st; for (let i = 0; i < 6; i++) { c.fillStyle = this.sc(i, K); const u = lerp(-.28, 1.05, i / 5), r = lerp(p.hr, p.cr, clamp(u)); for (const s of p.front > .5 ? [1, -1] : [1]) { const bx = lerp(p.hx, p.cx, u) + nx * s * (r + 16), by = lerp(p.hy, p.cy, u) + ny * s * (r + 16), ln = p.front > .5 ? 46 : 58 - abs(i - 2.5) * 4, tx = bx - nx * s * ln + ax / ad * 7, ty = by - ny * s * ln + ay / ad * 7, q = 8.5; c.beginPath(); c.moveTo(bx - ax / ad * q, by - ay / ad * q); c.quadraticCurveTo(lerp(bx, tx, .6) - ax / ad * q, lerp(by, ty, .6) - ay / ad * q, tx, ty); c.quadraticCurveTo(lerp(bx, tx, .5) + ax / ad * q, lerp(by, ty, .5) + ay / ad * q, bx + ax / ad * q, by + ay / ad * q); c.fill(); } } c.globalAlpha = 1; }
    // светлый животик
    c.fillStyle = K.white; if (p.front > .5) { fluff(c, resample(ringE(p.bx, p.by + 2, 38 + sag * .6, 60), 22), 7, bend[0], bend[1], 9); c.fill(); } else { const q = p.inv > .5 ? 1 : 0; fluff(c, resample(ringE(lerp(p.bx, p.cx, .45), lerp(p.by, p.cy, .4) + (q ? -40 : 38), 78 * (1 - .55 * p.ha), 30 * (1 - .5 * p.ha)), 22), 7, 0, 0, 9); c.fill(); fluff(c, resample(ringE(p.cx + 20, p.cy + (q ? -16 : 4), 32, 40), 16), 8, bend[0], bend[1], 3); c.fill(); }
    c.fillStyle = lg(c, 0, min(p.hy, p.cy) - 50, 0, 0, 'rgba(255,240,200,.16)', 'rgba(80,20,90,0)', 'rgba(70,16,90,.2)'); c.fillRect(-300, -400, 600, 402);
    c.fillStyle = 'rgba(60,14,80,.17)'; E(c, p.hdx - 4, p.hdy + 22, 88, 76, p.rot); c.fill(); this.spots(c, 'b'); c.restore();
    // шерстинки внутри
    c.strokeStyle = al(K.dark, .5); c.lineWidth = 3; for (let i = 0; i < 9; i++) { const [qx, qy] = this.anchor('b', hash(i + 20), hash(i + 40) * 1.2 - .5); if (p.front > .5 && abs(qx) < 44) continue; c.beginPath(); c.moveTo(qx, qy); c.quadraticCurveTo(qx - 3 + bend[0] * .2, qy + 5, qx - 7 + bend[0] * .4, qy + 9 + bend[1] * .3); c.stroke(); }
    if (p.front > .5) { leg('ff', 0); leg('nf', 0); leg('ff', 1); leg('nf', 1); c.fillStyle = K.white; E(c, 0, p.cy + 14, 30, 30); c.fill(); }
    else { if (p.ha > .02) { c.strokeStyle = al(K.out, .65 * p.ha); c.lineWidth = 4; c.beginPath(); c.arc(p.hx + 10, p.hy + 10, p.hr * .78, -2.0, .55); c.stroke(); } if (p.inv > .5) leg('nf', 0); leg('nb', 1); leg('nf', 1); }
    if (!behind) tail(); this.foams(c, 'b'); this.burrD(c, 'b'); if (this.wear.neck) T(c, () => { c.translate(lerp(p.cx, p.hdx, .42), lerp(p.cy, p.hdy, .42) + 16 - (p.front > .5 ? 0 : 2)); c.rotate(p.rot * .5 + (p.front > .5 ? 0 : .12)); drawWear(c, 'neck', this.wear.neck, this); });
    this.drawHead(c, K, bend, fl, LW); c.restore();
  }
  drawHead(c, K, bend, fl, LW) {
    const p = this.p, C0 = this.c, t = this.t, fx = clamp(p.fx + this.lx * .55, -1, 1), fy = clamp(p.fy + this.ly * .5, -1, 1), ox = fx * 25, oy = fy * 16;
    c.save(); c.translate(p.hdx + (this.eyeShake || 0), p.hdy + this.br * .7); c.rotate(p.rot + this.hl.x * .3);
    // уши
    const ear = s => T(c, () => {  const e = this.ears[s > 0 ? 1 : 0].x; c.translate(s * 52 - fx * 8 + (s * fx > 0 ? -fx * 4 : 0), -50 - fy * 5); c.rotate(s * (e * .12 + p.ear * 1.1 + .06) + bend[0] * .006); c.scale(s * (1 - max(0, s * fx) * .22), 1 - this.wet * .08);
      const P = [[-32, 14], [-26, -26], [2, -66], [12, -70], [21, -62], [32, -22], [34, 18]]; smooth(c, P, false); c.closePath(); const col = C0.rain ? this.sc(s > 0 ? 0 : 3, K) : C0.point ? K.dark : C0.patch ? (s > 0 ? K.dark : K.dark2) : K.base; fs(c, col, K.out, LW * 2); c.fillStyle = col; c.fill(); smooth(c, [[-14, 10], [-10, -18], [8, -49], [15, -48], [22, -14], [22, 14]], false); c.closePath(); c.fillStyle = mix('#f9a3ad', K.base, .15); c.fill();
      c.fillStyle = K.white; fluff(c, [[-20, 16], [-12, -4], [-2, -16], [4, 0], [10, 14]].reverse(), 7 * fl, bend[0], bend[1], 2); c.fill(); });
    ear(-1); ear(1);
    const N = 46, H = []; for (let i = 0; i < N; i++) { const a = -PI / 2 + i / N * TAU, ca = cos(a), sa = sin(a), k = sa > 0 ? 1 + .07 * sin(min(1, sa * 1.4) * PI) : 1; H.push([Math.sign(ca) * abs(ca) ** .92 * 88 * k + ox * .12, sa * (sa > 0 ? 70 : 74) + oy * .1]); }
    const HP = () => fluff(c, H, (i, n, q) => { const u = abs(q[0]) / 88, v = q[1] / 70; return lerp(4.5, 17, ss(.55, .95, u) * ss(-.25, .25, v) * ss(1.05, .6, v)) * fl; }, bend[0], bend[1], 1);
    HP(); fs(c, K.base, K.out, LW * 2); c.fillStyle = K.base; c.fill(); c.save(); c.clip();
    if (C0.patch) { c.fillStyle = K.dark; E(c, 62 + ox * .7, -44, 58, 52, .3); c.fill(); c.fillStyle = K.dark2; E(c, -72 + ox * .7, -52, 48, 42, -.3); c.fill(); }
    if (C0.point) { c.fillStyle = rg(c, ox, 18 + oy, 18, 66, K.dark, al(K.dark, .75), al(K.dark, 0)); c.fillRect(-120, -100, 240, 220); }
    if (C0.st) { c.fillStyle = K.dark; c.globalAlpha = C0.st; const w = (x0, y0, x1, y1, q) => { const d = hypot(x1 - x0, y1 - y0), a = -(y1 - y0) / d * q, b = (x1 - x0) / d * q; c.beginPath(); c.moveTo(x0 + a, y0 + b); c.quadraticCurveTo(lerp(x0, x1, .6) + a, lerp(y0, y1, .6) + b, x1, y1); c.quadraticCurveTo(lerp(x0, x1, .6) - a, lerp(y0, y1, .6) - b, x0 - a, y0 - b); c.fill(); }; const o = ox * .8, q0 = k => c.fillStyle = this.sc(k, K); q0(1); w(o * .5, -86, o, -34, 7.5); q0(2); w(-25 + o * .5, -84, -18 + o, -42, 6.5); q0(0); w(25 + o * .5, -84, 18 + o, -42, 6.5); for (const s of [-1, 1]) { q0(3 + s); w(s * 98, 4, s * 62 + o * .8, 10, 5.5); w(s * 98, 27, s * 60 + o * .8, 27, 5.5); } c.globalAlpha = 1; }
    c.fillStyle = K.white; if (!C0.point) { fluff(c, resample(ringE(ox * 1.05, 40 + oy, 47, 31), 22), 6, 0, 0, 4); c.fill(); c.beginPath(); c.moveTo(ox - 13, 26 + oy); c.quadraticCurveTo(ox * .9 - 6, -14, ox * .8, -40 + oy); c.quadraticCurveTo(ox * .9 + 6, -14, ox + 13, 26 + oy); c.fill(); }
    c.fillStyle = lg(c, 0, -80, 0, 76, 'rgba(255,244,210,.22)', 'rgba(255,240,220,0)', 'rgba(80,16,90,.16)'); c.fillRect(-130, -110, 260, 220); this.spots(c, 'h');
    // румянец
    c.fillStyle = al('#ff4f8a', .3 + .32 * this.blush); for (const s of [-1, 1]) { E(c, ox + s * 60 - fx * 6, 28 + oy, 15, 10); c.fill(); } c.restore();
    // глаза
    const lid = this.lidN, L = clamp(1 - lid, .02, 1), ex = this.lx * 4, ey = this.ly * 4;
    for (const s of [-1, 1]) T(c, () => { const nar = 1 - max(0, s * fx) * .26; c.translate(ox + s * 38 * (1 - abs(fx) * .1), 1 + oy); c.lineCap = 'round';
      if (L < .2) { c.strokeStyle = dk(K.out, .35); c.lineWidth = 5.5; c.beginPath(); if (this.happy > .4 && this.pose !== 'sleep') c.arc(0, 11, 18 * nar, PI * 1.13, PI * 1.87); else c.arc(0, -7, 18 * nar, PI * .13, PI * .87); c.stroke(); c.lineWidth = 3.5; if (this.pose === 'sleep' || this.happy <= .4) { c.beginPath(); c.moveTo(s * 17 * nar, 3); c.lineTo(s * 24 * nar, 6); c.stroke(); } return; }
      c.scale(nar, 1); E(c, 0, 0, 24, 27 * L); fs(c, '#2a1430', dk(K.out, .35), 5); c.save(); c.clip(); c.fillStyle = lg(c, 0, -26, 0, 28, C0.iris[1], C0.iris[0]); c.fillRect(-26, -30, 52, 60); c.fillStyle = al(lt(C0.iris[0], .5), .6); E(c, ex, 20 + ey, 15, 9); c.fill(); c.fillStyle = '#1c0d24'; E(c, ex, ey - 1, lerp(6, 18, this.pup), lerp(20, 21, this.pup)); c.fill(); c.fillStyle = 'rgba(30,8,40,.28)'; c.fillRect(-26, -30, 52, 14 * L + 3);
      c.fillStyle = '#fff'; E(c, -7 + ex * .4, -10 * L + ey * .4, 8, 9 * L); c.fill(); E(c, 9 + ex * .4, 10 * L + ey * .4, 4, 4 * L); c.fill(); if (this.sparkle) { c.globalAlpha = this.sparkle; heartS(c, 0, 1, 11); c.globalAlpha = 1; } c.restore(); c.strokeStyle = dk(K.out, .45); c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 24, 27 * L, 0, PI * 1.08, PI * 1.92); c.stroke(); });
    // нос, рот, усы
    c.strokeStyle = C0.point ? '#4a2f2c' : dk(K.out, .2); c.lineWidth = 4; const mx = ox * 1.12, my = 34 + oy * 1.1, m = this.mouth; if (m > .06) { c.beginPath(); c.moveTo(mx - 13, my + 8); c.quadraticCurveTo(mx - 13, my + 10 + 24 * m, mx, my + 10 + 24 * m); c.quadraticCurveTo(mx + 13, my + 10 + 24 * m, mx + 13, my + 8); c.closePath(); c.save(); c.fillStyle = '#7d2438'; c.fill(); c.clip(); c.fillStyle = '#ff8b98'; E(c, mx, my + 14 + 22 * m, 11, 11); c.fill(); c.restore(); c.stroke(); }
    else if (this.lick > .3) { c.fillStyle = '#ff8b98'; E(c, mx, my + 12 + this.lick * 5, 7, 5 + this.lick * 7); c.fill(); c.lineWidth = 2.5; c.stroke(); c.lineWidth = 4; }
    c.beginPath(); c.moveTo(mx - 17, my + 4); c.quadraticCurveTo(mx - 9, my + 14, mx, my + 4); c.quadraticCurveTo(mx + 9, my + 14, mx + 17, my + 4); c.moveTo(mx, my + 4); c.lineTo(mx, my - 4); c.stroke();
    c.beginPath(); c.moveTo(mx - 9, my - 12); c.quadraticCurveTo(mx, my - 16, mx + 9, my - 12); c.quadraticCurveTo(mx + 8, my - 5, mx, my - 1); c.quadraticCurveTo(mx - 8, my - 5, mx - 9, my - 12); fs(c, C0.nose, dk(C0.nose, .35), 2.5); c.fillStyle = 'rgba(255,255,255,.7)'; E(c, mx - 3, my - 11, 2.6, 1.6); c.fill();
    c.strokeStyle = C0.base === '#4a4560' ? 'rgba(255,255,255,.85)' : al('#fffaf0', .95); for (const pass of [0, 1]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = (i - 1) * .2 + this.wh.x * .02 * s + sin(t * 2 + i) * .02 + this.wet * .25, l = 60 - abs(i - 1) * 7, x0 = ox + s * 34, y0 = my - 2 + i * 6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * l * .5, y0 + a * l * .5 - 6, x0 + s * l * cos(a) - bend[0] * -.4, y0 + a * l + bend[1] * .3); if (!pass) { c.strokeStyle = al(K.out, .45); c.lineWidth = 4; } else { c.strokeStyle = '#fffdf6'; c.lineWidth = 2; } c.stroke(); }
    this.foams(c, 'h'); this.burrD(c, 'h'); if (this.wear.face) T(c, () => { c.translate(ox, 1 + oy); drawWear(c, 'face', this.wear.face, this); }); if (this.wear.hat) T(c, () => { c.translate(-fx * 5, -66 - fy * 3); c.rotate(this.hl.x * .2); drawWear(c, 'hat', this.wear.hat, this); });
    c.restore();
  }
  loc(o) { if (o.part === 'h') return [o.u * 78, o.v * 62]; return this.anchor('b', o.u, o.v); }
  where(o) { const [x, y] = this.anchor(o.part, o.u, o.v); return this.W(x, y); }
  spots(c, part) { for (const d of this.dirt) if (d.part === part && d.a > .02) { const [x, y] = this.loc(d); c.globalAlpha = clamp(d.a) * .8; c.fillStyle = '#7a5235'; fluff(c, resample(ringE(x, y, d.r * (.7 + .3 * d.a), d.r * .75), 11), 6, 0, 0, d.s * 7); c.fill(); c.fillStyle = '#5c3a24'; E(c, x + 4, y + 3, d.r * .4, d.r * .28); c.fill(); E(c, x - d.r * .9, y - d.r * .6, 4, 3.4); c.fill(); c.globalAlpha = 1; } }
  foams(c, part) { for (const f of this.foam) if (f.part === part) { const [x, y] = this.loc(f), r = f.r * f.g * (1 + sin(this.t * 3 + f.s) * .04); c.fillStyle = '#dff3fb'; E(c, x, y, r + 1.5); c.fill(); c.fillStyle = '#ffffff'; E(c, x - r * .12, y - r * .14, r * .88); c.fill(); c.strokeStyle = 'rgba(140,190,230,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * .8, .4, 1.9); c.stroke(); c.fillStyle = 'rgba(255,190,225,.5)'; E(c, x + r * .3, y + r * .28, r * .2); c.fill(); } }
  burrD(c, part) { for (const b of this.burrs) if (b.part === part && b.a > .02) T(c, () => { const [x, y] = this.loc(b); c.translate(x + sin(this.t * 40) * b.sh * 3, y); c.rotate(b.k * 1.3); c.scale(b.a, b.a); if (b.k % 2) { c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, -15, 19, 0); c.quadraticCurveTo(0, 14, -17, 0); fs(c, '#8fbf4d', '#56803a', 3); c.beginPath(); c.moveTo(-20, 0); c.lineTo(12, 0); c.stroke(); } else { c.strokeStyle = dk(this.c.dark, .35); c.lineWidth = 3.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(sin(i * 2) * 5, cos(i * 3) * 5, 8 + i % 3 * 3, i, i + 4.4); c.stroke(); } } }); }
}
export const ringE = (x, y, a, b, n = 26) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * a, y + sin(i / n * TAU) * b]);
const heartS = (c, x, y, s) => { c.fillStyle = '#ff5f7e'; c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); c.fill(); };
