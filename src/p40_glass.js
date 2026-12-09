// =================================================================== stained glass painter
const GC = { cobalt: '#0c2c9e', sapphire: '#1748c4', deep: '#081a5e', sky: '#3f8fdc', turq: '#18a39c', emerald: '#0e8748', green: '#33ad5c', ruby: '#b3122c', burg: '#6c0c24', red: '#cf2330', amber: '#e6951e', gold: '#f1c132', yellow: '#f5dc62', violet: '#6b2ca6', pink: '#e59bbf', white: '#f1ecdc' };

class Glass {
  constructor(w, h, seed) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.c = this.cv.getContext('2d'); this.r = rng(seed); this.lw = Math.max(1.5, w / 170); }
  tint(col, v = 0.15) { const k = 1 + (this.r() * 2 - 1) * v, n = parseInt(col.slice(1), 16); return `rgb(${Math.min(255, ((n >> 16) & 255) * k) | 0},${Math.min(255, ((n >> 8) & 255) * k) | 0},${Math.min(255, (n & 255) * k) | 0})`; }
  pick(cols) { return cols[Math.floor(this.r() * cols.length)]; }
  piece(p, col, lead = this.lw, v) { const c = this.c; if (col) { c.fillStyle = this.tint(col, v); c.fill(p); } if (lead) { c.strokeStyle = '#0a0806'; c.lineWidth = lead; c.lineJoin = 'round'; c.stroke(p); } }
  poly(pts, col, lead) { const p = new Path2D(); for (let i = 0; i < pts.length; i++) i ? p.lineTo(pts[i][0], pts[i][1]) : p.moveTo(pts[i][0], pts[i][1]); p.closePath(); this.piece(p, col, lead); }
  circ(cx, cy, r, col, lead) { const p = new Path2D(); p.arc(cx, cy, Math.max(0.5, r), 0, TAU); this.piece(p, col, lead); }
  shape(fn, col, lead) { const p = new Path2D(); fn(p); this.piece(p, col, lead); }
  line(pts, wd) { const c = this.c, p = new Path2D(); for (let i = 0; i < pts.length; i++) i ? p.lineTo(pts[i][0], pts[i][1]) : p.moveTo(pts[i][0], pts[i][1]); c.strokeStyle = '#0a0806'; c.lineWidth = wd; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); }
  // alternating colour blocks along a path (border band)
  band(path, wd, c1, c2) { const c = this.c; c.save(); c.lineWidth = wd; c.setLineDash([wd * 1.5, wd * 1.5]); c.strokeStyle = this.tint(c1); c.stroke(path); c.strokeStyle = this.tint(c2); c.lineDashOffset = wd * 1.5; c.stroke(path); c.restore(); }
  // diamond lattice ground
  diaper(x0, y0, x1, y1, cell, cols) {
    const c = this.c; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    for (let j = 0; j * cell * 0.5 < y1 - y0 + cell; j++) for (let i = -1; i * cell < x1 - x0 + cell; i++) {
      const cx = x0 + i * cell + (j & 1) * cell * 0.5, cy = y0 + j * cell * 0.5;
      this.poly([[cx, cy - cell * 0.5], [cx + cell * 0.5, cy], [cx, cy + cell * 0.5], [cx - cell * 0.5, cy]], this.pick(cols), this.lw * 0.45);
    }
    c.restore();
  }
  // irregular quarries
  crazy(x0, y0, x1, y1, cell, cols) {
    const c = this.c, nx = Math.ceil((x1 - x0) / cell), ny = Math.ceil((y1 - y0) / cell);
    const J = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
    const P = (i, j) => [x0 + (i + (J(i, j) - 0.5) * 0.7) * cell, y0 + (j + (J(j + 7, i + 3) - 0.5) * 0.7) * cell];
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = P(i, j), b = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1);
      if (J(i + 31, j + 17) < 0.5) { this.poly([a, b, e], this.pick(cols)); this.poly([a, e, d], this.pick(cols)); } else this.poly([a, b, e, d], this.pick(cols));
    }
    c.restore();
  }
  rosette(cx, cy, R, ground, petal, n = 8) {
    this.circ(cx, cy, R, ground);
    for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.2; this.poly([[cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2], [cx + Math.cos(a - 0.3) * R * 0.6, cy + Math.sin(a - 0.3) * R * 0.6], [cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8], [cx + Math.cos(a + 0.3) * R * 0.6, cy + Math.sin(a + 0.3) * R * 0.6]], petal, this.lw * 0.7); }
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; this.circ(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9, R * 0.055, GC.white, 0); }
    this.circ(cx, cy, R * 0.2, GC.white, this.lw * 0.7);
  }
  quat(cx, cy, R, ground, inner, dot) {
    this.circ(cx, cy, R, GC.gold);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; this.circ(cx + Math.cos(a) * R * 0.46, cy + Math.sin(a) * R * 0.46, R * 0.5, ground, this.lw * 0.7); }
    this.circ(cx, cy, R * 0.3, inner, this.lw * 0.7); this.circ(cx, cy, R * 0.1, dot, 0);
  }
  lozenge(cx, cy, R, ground, star, dot) {
    this.poly([[cx, cy - R], [cx + R * 0.8, cy], [cx, cy + R], [cx - R * 0.8, cy]], ground);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8, rr = i & 1 ? R * 0.24 : R * 0.58; this.poly([[cx, cy], [cx + Math.cos(a - 0.3) * rr * 0.5, cy + Math.sin(a - 0.3) * rr * 0.5], [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], [cx + Math.cos(a + 0.3) * rr * 0.5, cy + Math.sin(a + 0.3) * rr * 0.5]], star, this.lw * 0.6); }
    this.circ(cx, cy, R * 0.12, dot, 0);
  }
  // one lancet light k: border blocks, diapered ground, a column of medallions
  lancet(k) {
    const { a, Hs, rl, lw } = this.L, c = this.c, X = this.X, Y = this.Y, u0 = -a + 2 * lw * k, u1 = u0 + 2 * lw, bw = lw * 0.17;
    const outline = (ins) => { const p = new Path2D(), ar = archPts(lw - ins, rl - ins * 1.2, 8); p.moveTo(X(u0 + ins), Y(0)); for (const q of ar) p.lineTo(X(u0 + lw + q[0]), Y(Hs + q[1])); p.lineTo(X(u1 - ins), Y(0)); return p; };
    this.piece(outline(0), GC.deep, 0);
    this.band(outline(bw * 0.5), bw * this.sx, GC.ruby, GC.sapphire);
    this.piece(outline(0), null, this.lw); this.piece(outline(bw), null, this.lw * 0.8);
    c.save(); c.clip(outline(bw));
    this.diaper(X(u0), Y(Hs + rl), X(u1), Y(0), 0.15 * this.sx, [GC.cobalt, GC.sapphire, GC.deep, GC.cobalt]);
    const cx = X(u0 + lw), top = Hs + rl - bw * 1.3, step = lw * 2.5, n = Math.floor((top - 0.35) / step), off = 0.45 + (top - 0.45 - n * step) * 0.5;
    for (let i = 0; i <= n; i++) {
      const cy = Y(off + i * step), R = lw * 0.66 * this.sx, kind = (i + k) % 3;
      if (kind === 0) this.rosette(cx, cy, R, GC.ruby, GC.gold, 8); else if (kind === 1) this.quat(cx, cy, R, GC.emerald, GC.ruby, GC.white); else this.lozenge(cx, cy, R * 1.1, GC.amber, GC.cobalt, GC.white);
      if (i < n) { const py = cy - step * this.sy * 0.5; this.circ(cx, py, lw * 0.09 * this.sx, GC.white); this.circ(cx - lw * 0.3 * this.sx, py, lw * 0.075 * this.sx, GC.green); this.circ(cx + lw * 0.3 * this.sx, py, lw * 0.075 * this.sx, GC.green); }
    }
    c.restore();
  }
  // tracery head: foiled circle (or a rose for the central apse light)
  head(rose) {
    const { Hs, vc, rho, nl } = this.L, cx = this.X(0), cy = this.Y(Hs + vc), R = rho * this.sx, foils = nl === 3 ? 6 : 4;
    if (rose) { this.rose(cx, cy, R * 0.99); return; }
    this.circ(cx, cy, R, GC.ruby);
    for (let i = 0; i < foils; i++) {
      const th = i * TAU / foils + (foils === 4 ? Math.PI / 4 : Math.PI / 6), fx = cx + Math.cos(th) * R * 0.52, fy = cy + Math.sin(th) * R * 0.52;
      this.circ(fx, fy, R * 0.5, [GC.cobalt, GC.emerald, GC.amber, GC.violet][i % 4], this.lw * 0.8);
      this.rosette(fx, fy, R * 0.36, [GC.sky, GC.gold, GC.ruby, GC.turq][i % 4], GC.white, 6);
    }
    this.rosette(cx, cy, R * 0.27, GC.sapphire, GC.gold, 8);
  }
  // rose: blue outer petals, ruby inner petals, emerald leaves, sapphire heart (after the reference rose)
  rose(cx, cy, R) {
    const n = 12, pet = (a, r0, r1, w, col) => this.shape(p => { p.moveTo(cx + Math.cos(a) * R * r0, cy + Math.sin(a) * R * r0); p.quadraticCurveTo(cx + Math.cos(a - w) * R * (r0 + r1) * 0.56, cy + Math.sin(a - w) * R * (r0 + r1) * 0.56, cx + Math.cos(a) * R * r1, cy + Math.sin(a) * R * r1); p.quadraticCurveTo(cx + Math.cos(a + w) * R * (r0 + r1) * 0.56, cy + Math.sin(a + w) * R * (r0 + r1) * 0.56, cx + Math.cos(a) * R * r0, cy + Math.sin(a) * R * r0); }, col);
    this.circ(cx, cy, R, GC.burg);
    for (let i = 0; i < n; i++) { const a = i * TAU / n, a2 = a + TAU / n; pet(a, 0.5, 0.955, 0.44, i & 1 ? GC.cobalt : GC.sapphire); pet(a, 0.57, 0.86, 0.2, GC.sky); this.circ(cx + Math.cos(a2) * R * 0.9, cy + Math.sin(a2) * R * 0.9, R * 0.045, GC.gold, this.lw * 0.6); }
    for (let i = 0; i < n; i++) { const a = i * TAU / n + TAU / 24, a2 = a + TAU / 12; pet(a2, 0.25, 0.55, 0.36, i & 1 ? GC.ruby : GC.red); pet(a, 0.26, 0.5, 0.2, GC.emerald); }
    this.rosette(cx, cy, R * 0.23, GC.sapphire, GC.gold, 8);
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40; this.circ(cx + Math.cos(a) * R * 0.975, cy + Math.sin(a) * R * 0.975, R * 0.018, GC.white, 0); }
  }
  // symmetrical butterfly, wings built from individual cells between the veins
  butterfly(cx, cy, S) {
    const r = this.r, cells = [], veins = [], spots = [], tails = [], bands = [0, 0.26, 0.5, 0.74, 0.9, 1.0];
    const curve = (pts) => ph => { for (let i = 1; i < pts.length; i++) if (ph <= pts[i][0]) { const t = (ph - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], t * t * (3 - 2 * t)) * S; } return pts[pts.length - 1][1] * S; };
    const wing = (B, pts, n, bend, cols) => {
      const a0 = pts[0][0] * Math.PI / 180, a1 = pts[pts.length - 1][0] * Math.PI / 180, Rs = curve(pts), jit = [];
      for (let i = 0; i <= n; i++) jit.push(bands.map(() => (r() - 0.5) * 0.07));
      const P = (i, j) => { const ph = a0 + (a1 - a0) * i / n, f = clamp(bands[j] + (j > 0 && j < 5 ? jit[i][j] : 0), 0, 1), rr = Rs(ph) * f, t = Math.pow(rr / S, 1.5) * bend; return [B[0] + rr * Math.cos(ph + t), B[1] - rr * Math.sin(ph + t)]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
        const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; cells.push({ q, col: this.pick(cols[j]) });
        if (j === 3 && r() < 0.7) spots.push({ p: [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4], r: S * 0.045 });
      }
      for (let i = 0; i <= n; i++) veins.push([0, 1, 2, 3, 4, 5].map(j => P(i, j)));
    };
    wing([0.04 * S, -0.05 * S], [[-8, 0.58], [8, 0.74], [24, 0.92], [40, 1.0], [54, 0.9], [64, 0.66]], 7, -0.38,
      [[GC.deep, GC.cobalt], [GC.cobalt, GC.sapphire], [GC.sapphire, GC.sky, GC.turq], [GC.amber, GC.gold, GC.yellow], [GC.burg, GC.ruby]]);
    wing([0.03 * S, 0.03 * S], [[-78, 0.40], [-64, 0.68], [-46, 0.80], [-30, 0.77], [-12, 0.62]], 6, 0.25,
      [[GC.cobalt, GC.turq], [GC.turq, GC.emerald, GC.green], [GC.amber, GC.gold, GC.green], [GC.gold, GC.yellow, GC.amber], [GC.burg, GC.ruby]]);
    tails.push([[0.30 * S, 0.50 * S], [0.40 * S, 0.46 * S], [0.46 * S, 0.74 * S]]);
    for (const m of [1, -1]) {
      const c = this.c; c.save(); c.translate(cx, cy); c.scale(m, 1);
      for (const t of tails) this.poly(t, GC.burg);
      for (const cl of cells) this.poly(cl.q, cl.col, this.lw * 0.8);
      for (const s of spots) { this.circ(s.p[0], s.p[1], s.r, GC.deep, this.lw * 0.6); this.circ(s.p[0], s.p[1], s.r * 0.4, GC.white, 0); }
      for (const v of veins) this.line(v, S * 0.02);
      c.restore();
    }
    const by = k => cy + S * k;
    for (let i = 0; i < 7; i++) this.shape(p => { p.ellipse(cx, by(0.07 + i * 0.075), S * (0.05 - i * 0.003), S * 0.046, 0, 0, TAU); }, i & 1 ? GC.amber : GC.burg, this.lw * 0.8);
    this.shape(p => { p.ellipse(cx, by(-0.07), S * 0.078, S * 0.15, 0, 0, TAU); }, GC.amber);
    this.shape(p => { p.ellipse(cx, by(-0.08), S * 0.036, S * 0.085, 0, 0, TAU); }, GC.green, this.lw * 0.6);
    this.circ(cx, by(-0.25), S * 0.052, GC.burg);
    for (const m of [1, -1]) { this.line([[cx + m * S * 0.02, by(-0.29)], [cx + m * S * 0.09, by(-0.44)], [cx + m * S * 0.18, by(-0.52)]], S * 0.012); this.circ(cx + m * S * 0.18, by(-0.52), S * 0.02, GC.burg, 0); }
  }
  // uneven antique glass: multiply by smooth mottling (no pixel read-back)
  finish() {
    const c = this.c, w = this.cv.width, h = this.cv.height;
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(glassNoise(), 'repeat'); c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.5; c.scale(0.37, 0.37); c.fillRect(0, 0, w / 0.37, h / 0.37); c.restore();
    const t = canvasTex(this.cv, true, 4); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  }
}
let _glassNoise = null;
function glassNoise() {
  if (_glassNoise) return _glassNoise;
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'), n = fbm(512, 5, 6, 4), n2 = fbm(512, 9, 48, 2), img = c.createImageData(512, 512), d = img.data;
  for (let i = 0; i < 512 * 512; i++) { const v = Math.max(0, Math.min(255, 255 * (0.72 + 0.56 * n[i] + 0.2 * (n2[i] - 0.5)))); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  c.putImageData(img, 0, 0); return _glassNoise = cv;
}

// ------------------------------------------------------------------ figurative designs: each motif is drawn in a unit box (x, y in -1..1, y up)
// out of lead-lined pieces of coloured glass, like the brick angels on the walls
const leaf = (g, x0, y0, x1, y1, w, col) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; g.poly([[x0, y0], [(x0 + x1) / 2 + nx, (y0 + y1) / 2 + ny], [x1, y1], [(x0 + x1) / 2 - nx, (y0 + y1) / 2 - ny]], col, g.lw * 0.7); };
const star = (g, x, y, r, col = GC.gold) => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * TAU / 10, rr = i & 1 ? r * 0.42 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } g.poly(p, col, g.lw * 0.6); };
const wing = (g, x, y, a0, a1, len, cols, n = 7) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), a = lerp(a0, a1, t), l = len * (0.62 + 0.38 * Math.sin(Math.PI * (0.2 + 0.8 * t))); leaf(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, len * 0.12, cols[i % cols.length]); } };
const head = (g, P, x, y, r) => { g.circ(x, y + r * 0.25, r * 1.55, GC.gold); g.circ(x, y, r, P.skin); };
const MOTIFS = [
  { name: 'standing angel', fn: (g, P) => { wing(g, -0.1, 0.3, 2.0, 3.05, 0.86, P.wing); wing(g, 0.1, 0.3, 1.14, 0.09, 0.86, P.wing); g.poly([[-0.34, -0.95], [0.34, -0.95], [0.2, 0.32], [-0.2, 0.32]], P.robe); g.poly([[-0.34, -0.95], [0, -0.95], [0, 0.32], [-0.2, 0.32]], P.robe2); g.poly([[-0.2, 0.32], [0.2, 0.32], [0.12, 0.44], [-0.12, 0.44]], P.accent); g.poly([[-0.2, 0.2], [-0.02, 0.02], [-0.02, 0.13], [-0.16, 0.3]], P.robe2); g.poly([[0.2, 0.2], [0.02, 0.02], [0.02, 0.13], [0.16, 0.3]], P.robe2); head(g, P, 0, 0.6, 0.125); } },
  { name: 'kneeling angel', fn: (g, P) => { wing(g, -0.15, 0.12, 2.45, 3.6, 0.82, P.wing, 6); g.poly([[-0.45, -0.9], [0.28, -0.9], [0.32, -0.55], [0.06, -0.3], [0.1, 0.22], [-0.2, 0.22], [-0.3, -0.3], [-0.56, -0.55]], P.robe); g.poly([[-0.45, -0.9], [-0.05, -0.9], [-0.1, -0.3], [-0.3, -0.3], [-0.56, -0.55]], P.robe2); g.poly([[0.08, 0.22], [0.4, 0.04], [0.38, -0.06], [0.04, 0.08]], P.robe2); head(g, P, 0.14, 0.42, 0.12); } },
  { name: 'angel with trumpet', fn: (g, P) => { wing(g, -0.12, 0.27, 2.2, 3.3, 0.8, P.wing); wing(g, 0.12, 0.27, 0.9, 0.2, 0.7, P.wing); g.poly([[-0.3, -0.95], [0.3, -0.95], [0.17, 0.3], [-0.17, 0.3]], P.robe); g.poly([[0, -0.95], [0.3, -0.95], [0.17, 0.3], [0, 0.3]], P.robe2); g.poly([[0.1, 0.2], [0.42, 0.4], [0.45, 0.31], [0.16, 0.08]], P.robe2); g.poly([[0.42, 0.42], [0.95, 0.76], [0.99, 0.58], [0.45, 0.35]], GC.gold); head(g, P, 0, 0.58, 0.12); } },
  { name: 'dove in rays', fn: (g, P) => { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.27; g.poly([[0, 0.95], [Math.cos(a - 0.07) * 1.9, 0.95 + Math.sin(a - 0.07) * 1.9], [Math.cos(a + 0.07) * 1.9, 0.95 + Math.sin(a + 0.07) * 1.9]], i & 1 ? GC.gold : GC.yellow, g.lw * 0.6); } wing(g, -0.05, 0.0, 2.6, 3.5, 0.76, [GC.white, P.wing[0]], 5); wing(g, 0.05, 0.0, 0.54, -0.36, 0.76, [GC.white, P.wing[0]], 5); g.poly([[-0.12, 0.02], [0.12, 0.02], [0.2, -0.3], [0, -0.52], [-0.2, -0.3]], GC.white); g.circ(0, 0.14, 0.11, GC.white); g.poly([[0.08, 0.19], [0.25, 0.12], [0.08, 0.08]], GC.amber); } },
  { name: 'lily', fn: (g, P) => { g.poly([[-0.035, -0.95], [0.035, -0.95], [0.035, 0.12], [-0.035, 0.12]], GC.green); leaf(g, 0, -0.6, -0.58, -0.22, 0.1, GC.green); leaf(g, 0, -0.45, 0.58, -0.08, 0.1, GC.green); for (const [a, l] of [[2.2, 0.76], [0.94, 0.76], [1.57, 0.86], [2.78, 0.6], [0.36, 0.6]]) leaf(g, 0, 0.1, Math.cos(a) * l, 0.1 + Math.sin(a) * l, 0.16, GC.white); for (const a of [1.2, 1.57, 1.94]) { g.line([[0, 0.12], [Math.cos(a) * 0.4, 0.12 + Math.sin(a) * 0.4]], g.lw * 0.6); g.circ(Math.cos(a) * 0.43, 0.12 + Math.sin(a) * 0.43, 0.05, GC.gold, 0); } } },
  { name: 'chalice', fn: (g, P) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.39; g.poly([[Math.cos(a - 0.12) * 0.3, 0.5 + Math.sin(a - 0.12) * 0.3], [Math.cos(a) * 0.64, 0.5 + Math.sin(a) * 0.64], [Math.cos(a + 0.12) * 0.3, 0.5 + Math.sin(a + 0.12) * 0.3]], i & 1 ? GC.gold : GC.yellow, g.lw * 0.6); } g.circ(0, 0.5, 0.26, GC.white); g.line([[-0.13, 0.5], [0.13, 0.5]], g.lw * 0.8); g.line([[0, 0.37], [0, 0.63]], g.lw * 0.8); g.shape(p => { p.moveTo(-0.42, 0.2); p.quadraticCurveTo(-0.4, -0.2, -0.06, -0.3); p.lineTo(-0.06, -0.62); p.lineTo(-0.36, -0.82); p.lineTo(-0.36, -0.92); p.lineTo(0.36, -0.92); p.lineTo(0.36, -0.82); p.lineTo(0.06, -0.62); p.lineTo(0.06, -0.3); p.quadraticCurveTo(0.4, -0.2, 0.42, 0.2); p.closePath(); }, GC.gold); g.poly([[-0.42, 0.2], [0.42, 0.2], [0.4, 0.1], [-0.4, 0.1]], GC.amber); g.circ(0, -0.46, 0.11, P.accent); } },
  { name: 'tree of life', fn: (g, P) => { g.poly([[-0.07, -0.95], [0.07, -0.95], [0.05, 0.12], [-0.05, 0.12]], '#7a3b12'); leaf(g, 0, -0.75, -0.42, -0.95, 0.06, '#7a3b12'); leaf(g, 0, -0.75, 0.42, -0.95, 0.06, '#7a3b12'); for (let i = 0; i < 26; i++) { const a = i * 2.39996, rr = 0.62 * Math.sqrt((i + 0.5) / 26), x = Math.cos(a) * rr, y = 0.3 + Math.sin(a) * rr * 0.9; leaf(g, x, y, x + Math.cos(a) * 0.27, y + Math.sin(a) * 0.27, 0.1, [GC.green, GC.emerald, '#0a5a30', GC.turq][i % 4]); } for (let i = 0; i < 6; i++) g.circ(Math.cos(i * TAU / 6 + 0.5) * 0.4, 0.3 + Math.sin(i * TAU / 6 + 0.5) * 0.36, 0.05, GC.red, 0); } },
  { name: 'sun', fn: (g, P) => { for (let i = 0; i < 16; i++) { const a = i * TAU / 16, l = i & 1 ? 0.95 : 0.8; g.poly([[Math.cos(a - 0.11) * 0.42, Math.sin(a - 0.11) * 0.42], [Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.11) * 0.42, Math.sin(a + 0.11) * 0.42]], i & 1 ? GC.gold : GC.amber, g.lw * 0.7); } g.circ(0, 0, 0.44, GC.gold); g.circ(0, 0, 0.3, GC.yellow); g.circ(0, 0, 0.12, GC.white, 0); } },
  { name: 'moon and stars', fn: (g, P) => { for (let i = 0; i < 10; i++) { const a = i * 2.39996 + 0.4, rr = 0.3 + 0.58 * ((i * 0.618) % 1), x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (Math.hypot(x + 0.12, y) > 0.52) star(g, x, y, 0.11); } g.shape(p => { p.arc(0, 0, 0.62, 0.9, 5.383); p.arc(0.26, 0, 0.46, 4.6, 1.68, true); p.closePath(); }, GC.white); } },
  { name: 'crown', fn: (g, P) => { g.poly([[-0.7, -0.35], [0.7, -0.35], [0.78, 0.1], [-0.78, 0.1]], GC.gold); for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3, h = i % 2 ? 0.3 : 0.42; g.poly([[x - 0.13, 0.1], [x, 0.1 + h], [x + 0.13, 0.1]], i & 1 ? GC.amber : GC.gold); g.circ(x, 0.12 + h, 0.045, GC.white, 0); } g.shape(p => { p.moveTo(-0.6, 0.1); p.quadraticCurveTo(-0.45, 0.72, 0, 0.62); p.quadraticCurveTo(0.45, 0.72, 0.6, 0.1); p.closePath(); }, P.robe); g.line([[0, 0.62], [0, 0.95]], g.lw); g.line([[-0.09, 0.82], [0.09, 0.82]], g.lw); for (let i = 0; i < 4; i++) g.circ(-0.45 + i * 0.3, -0.12, 0.07, [P.accent, GC.white][i & 1], g.lw * 0.6); } },
  { name: 'ship', fn: (g, P) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.38 + (j & 1) * 0.19, y = -0.95 + j * 0.16; g.shape(p => { p.moveTo(x, y + 0.16); p.quadraticCurveTo(x + 0.19, y - 0.1, x + 0.38, y + 0.16); p.closePath(); }, [GC.cobalt, GC.sky, GC.sapphire][j]); } g.poly([[-0.72, -0.2], [0.72, -0.2], [0.5, -0.55], [-0.5, -0.55]], '#7a3b12'); g.poly([[-0.72, -0.2], [0.72, -0.2], [0.66, -0.3], [-0.66, -0.3]], P.accent); g.line([[0, -0.2], [0, 0.75]], g.lw * 1.4); g.poly([[0.02, 0.7], [0.02, -0.1], [0.58, -0.05], [0.5, 0.3], [0.58, 0.62]], GC.white); g.poly([[-0.02, 0.62], [-0.02, -0.05], [-0.42, 0.0], [-0.36, 0.3], [-0.42, 0.55]], P.wing[0]); g.poly([[0, 0.75], [0.3, 0.86], [0, 0.95]], P.robe); star(g, -0.6, 0.72, 0.15); } },
  { name: 'sunburst of twelve rays', fn: (g, P) => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, b = a + TAU / 24; g.poly([[Math.cos(a - 0.14) * 0.36, Math.sin(a - 0.14) * 0.36], [Math.cos(a) * 0.98, Math.sin(a) * 0.98], [Math.cos(a + 0.14) * 0.36, Math.sin(a + 0.14) * 0.36]], i & 1 ? GC.gold : GC.amber, g.lw * 0.7); g.poly([[Math.cos(b - 0.09) * 0.4, Math.sin(b - 0.09) * 0.4], [Math.cos(b) * 0.64, Math.sin(b) * 0.64], [Math.cos(b + 0.09) * 0.4, Math.sin(b + 0.09) * 0.4]], GC.red, g.lw * 0.6); } g.circ(0, 0, 0.38, GC.gold); g.circ(0, 0, 0.24, GC.white); g.circ(0, 0, 0.1, P.accent, 0); } },
  { name: 'pelican', fn: (g, P) => { g.poly([[-0.7, -0.95], [0.7, -0.95], [0.6, -0.68], [-0.6, -0.68]], '#7a3b12'); for (const x of [-0.4, 0, 0.4]) { g.circ(x, -0.6, 0.09, GC.white); g.poly([[x - 0.02, -0.56], [x + 0.1, -0.7], [x + 0.03, -0.54]], GC.amber, 0); } g.shape(p => { p.ellipse(-0.1, 0.05, 0.42, 0.3, 0.3, 0, TAU); }, GC.white); leaf(g, -0.4, 0.05, -0.76, -0.3, 0.14, P.wing[0]); g.poly([[0.1, 0.2], [0.22, 0.2], [0.3, 0.72], [0.18, 0.72]], GC.white); g.circ(0.24, 0.78, 0.12, GC.white); g.poly([[0.3, 0.86], [0.43, 0.78], [0.26, 0.0], [0.18, 0.02]], GC.amber); g.circ(0.2, -0.2, 0.05, GC.red, 0); } },
  { name: 'book with a star', fn: (g, P) => { star(g, 0, 0.56, 0.3); g.poly([[-0.8, -0.6], [0, -0.5], [0.8, -0.6], [0.8, 0.18], [0, 0.3], [-0.8, 0.18]], P.robe); g.poly([[-0.72, -0.5], [-0.03, -0.4], [-0.03, 0.22], [-0.72, 0.1]], GC.white); g.poly([[0.72, -0.5], [0.03, -0.4], [0.03, 0.22], [0.72, 0.1]], '#e6dfc8'); for (const y of [-0.28, -0.14, 0.0]) { g.line([[-0.62, y], [-0.12, y + 0.08]], g.lw * 0.6); g.line([[0.62, y], [0.12, y + 0.08]], g.lw * 0.6); } g.poly([[-0.05, -0.74], [0.05, -0.74], [0.05, -0.3], [0, -0.38], [-0.05, -0.3]], P.accent); } }];
const SCHEMES = [
  { g: [GC.cobalt, GC.sapphire, GC.deep], b: [GC.ruby, GC.gold], robe: GC.ruby, robe2: GC.red, wing: [GC.gold, GC.white, GC.sky], skin: '#f0c9a0', accent: GC.emerald },
  { g: [GC.burg, '#8a1420', GC.ruby], b: [GC.gold, GC.amber], robe: GC.cobalt, robe2: GC.sapphire, wing: [GC.amber, GC.gold, GC.white], skin: '#f3d6b0', accent: GC.gold },
  { g: [GC.emerald, '#0a5a30', GC.turq], b: [GC.gold, GC.white], robe: GC.ruby, robe2: GC.pink, wing: [GC.white, GC.turq, GC.gold], skin: '#f0c9a0', accent: GC.amber },
  { g: [GC.violet, '#3a1466', '#8a3aa8'], b: [GC.gold, GC.pink], robe: GC.white, robe2: GC.sky, wing: [GC.pink, GC.gold, GC.white], skin: '#f3d6b0', accent: GC.ruby }];
Glass.prototype.fig = function (cx, cy, s, fn, sy = 1, rot = 0) { const c = this.c, lw = this.lw; c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(s, -s * sy); this.lw = lw / s; fn(this); c.restore(); this.lw = lw; };
// one lancet light: border blocks, diapered ground, a column of medallions each holding a different motif
Glass.prototype.lancet2 = function (k, P, list, scale) {
  const { a, Hs, rl, lw } = this.L, c = this.c, X = this.X, Y = this.Y, u0 = -a + 2 * lw * k, u1 = u0 + 2 * lw, bw = lw * 0.17, cx = X(u0 + lw);
  const outline = ins => { const p = new Path2D(), ar = archPts(lw - ins, rl - ins * 1.2, 8); p.moveTo(X(u0 + ins), Y(0)); for (const q of ar) p.lineTo(X(u0 + lw + q[0]), Y(Hs + q[1])); p.lineTo(X(u1 - ins), Y(0)); return p; };
  this.piece(outline(0), P.g[2], 0);
  this.band(outline(bw * 0.5), bw * this.sx, P.b[0], P.b[1]);
  this.piece(outline(0), null, this.lw); this.piece(outline(bw), null, this.lw * 0.8);
  c.save(); c.clip(outline(bw));
  this.diaper(X(u0), Y(Hs + rl), X(u1), Y(0), 0.15 * this.sx, P.g);
  const top = Hs + rl - bw * 1.3, step = lw * 2.5 * scale, n = Math.max(1, Math.floor((top - 0.35) / step)), off = 0.45 + (top - 0.45 - n * step) * 0.5;
  for (let i = 0; i <= n; i++) {
    const cy = Y(off + i * step), R = lw * 0.66 * this.sx * scale;
    this.circ(cx, cy, R, P.b[0]); this.circ(cx, cy, R * 0.87, P.g[2]); this.fig(cx, cy, R * 0.66, g => list[(i + k * 2) % list.length].fn(g, P));
    if (i < n) { const py = cy - step * this.sy * 0.5; this.circ(cx, py, lw * 0.09 * this.sx, P.b[1]); this.circ(cx - lw * 0.3 * this.sx, py, lw * 0.075 * this.sx, GC.white); this.circ(cx + lw * 0.3 * this.sx, py, lw * 0.075 * this.sx, GC.white); }
  }
  c.restore();
};
// tracery head: foiled circle holding small motifs (or a radiant sun for the central apse light)
Glass.prototype.head2 = function (P, no, rose) {
  const { Hs, vc, rho, nl } = this.L, cx = this.X(0), cy = this.Y(Hs + vc), R = rho * this.sx, foils = nl === 3 ? 6 : 4;
  if (rose) { this.rose2(cx, cy, R * 0.99); return; }
  this.circ(cx, cy, R, P.b[0]);
  for (let i = 0; i < foils; i++) {
    const th = i * TAU / foils + (foils === 4 ? Math.PI / 4 : Math.PI / 6), fx = cx + Math.cos(th) * R * 0.52, fy = cy + Math.sin(th) * R * 0.52;
    this.circ(fx, fy, R * 0.5, P.g[i % 3], this.lw * 0.8); this.fig(fx, fy, R * 0.36, g => MOTIFS[(no * 5 + i * 3) % MOTIFS.length].fn(g, P));
  }
  this.rosette(cx, cy, R * 0.27, P.b[1], GC.white, 8);
};
// rose window: a central radiant sun, two rings of petals, and winged angels round the rim
Glass.prototype.rose2 = function (cx, cy, R) {
  const pet = (a, r0, r1, w, col) => this.shape(p => { p.moveTo(cx + Math.cos(a) * R * r0, cy + Math.sin(a) * R * r0); p.quadraticCurveTo(cx + Math.cos(a - w) * R * (r0 + r1) * 0.56, cy + Math.sin(a - w) * R * (r0 + r1) * 0.56, cx + Math.cos(a) * R * r1, cy + Math.sin(a) * R * r1); p.quadraticCurveTo(cx + Math.cos(a + w) * R * (r0 + r1) * 0.56, cy + Math.sin(a + w) * R * (r0 + r1) * 0.56, cx + Math.cos(a) * R * r0, cy + Math.sin(a) * R * r0); }, col);
  this.circ(cx, cy, R, GC.deep);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; pet(a, 0.62, 0.955, 0.2, i & 1 ? GC.cobalt : GC.sapphire); pet(a, 0.66, 0.9, 0.09, GC.sky); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + TAU / 24; pet(a, 0.3, 0.6, 0.2, i & 1 ? GC.ruby : GC.red); pet(a, 0.34, 0.55, 0.08, GC.amber); }
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + TAU / 24, x = cx + Math.cos(a) * R * 0.8, y = cy + Math.sin(a) * R * 0.8;
    this.circ(x, y, R * 0.118, GC.burg); this.fig(x, y, R * 0.098, g => MOTIFS[0].fn(g, SCHEMES[0]), 1, a + Math.PI / 2);
  }
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16, l = i & 1 ? 0.29 : 0.24; this.poly([[cx + Math.cos(a - 0.1) * R * 0.14, cy + Math.sin(a - 0.1) * R * 0.14], [cx + Math.cos(a) * R * l, cy + Math.sin(a) * R * l], [cx + Math.cos(a + 0.1) * R * 0.14, cy + Math.sin(a + 0.1) * R * 0.14]], i & 1 ? GC.gold : GC.yellow, this.lw * 0.7); }
  this.circ(cx, cy, R * 0.15, GC.gold); this.circ(cx, cy, R * 0.09, GC.white); this.circ(cx, cy, R * 0.04, GC.amber, 0);
  for (let i = 0; i < 48; i++) { const a = i * TAU / 48; this.circ(cx + Math.cos(a) * R * 0.975, cy + Math.sin(a) * R * 0.975, R * 0.016, GC.white, 0); }
};

function paintWindow(win, seed) {
  const L = win.L, ppm = L.type === 'rose' ? 154 : win.kind === 'apse' ? 150 : win.kind === 'cler' ? 112 : 124, W = Math.round(L.a * 2 * ppm), Hh = Math.round(L.H * ppm * 1.06), g = new Glass(W, Hh, seed);
  if (L.type === 'rose') { g.rose2(W / 2, Hh / 2, W / 2 * 0.985); return g.finish(seed); }
  const no = win.i + (win.sg > 0 ? 7 : 0) + ({ apse: 3, cler: 5, aisle: 9, east: 11 }[win.kind] || 0), P = SCHEMES[no % 4], list = [0, 5, 10, 3].map(d => MOTIFS[(no * 5 + d) % MOTIFS.length]);
  g.L = L; g.sx = W / (2 * L.a); g.sy = Hh / L.H; g.X = u => (u + L.a) * g.sx; g.Y = v => (L.H - v) * g.sy;
  const rect = () => g.shapePath([[0, 0], [W, 0], [W, Hh], [0, Hh]]);
  if (L.type === 'butterfly') {
    g.crazy(0, 0, W, Hh, W / 9, [P.g[0], P.g[1], P.g[2], P.b[0], P.g[0], P.g[1], GC.sky, GC.turq, P.g[2]]);
    const vc = L.H * 0.4; g.butterfly(g.X(0), g.Y(vc), L.a * g.sx * 0.95);
    const yb = g.Y(vc - L.a * 1.05), ya = g.Y(vc + L.a * 1.0), bw = L.a * 0.16 * g.sx;      // predella below and a fillet above the butterfly
    g.piece(g.shapePath([[0, yb], [W, yb], [W, yb + bw * 1.6], [0, yb + bw * 1.6]]), P.g[2], 0);
    g.band(g.shapePath([[0, yb + bw * 0.8], [W, yb + bw * 0.8]]), bw, P.b[0], P.b[1]);
    g.piece(g.shapePath([[0, ya - bw * 1.6], [W, ya - bw * 1.6], [W, ya], [0, ya]]), P.g[2], 0);
    g.band(g.shapePath([[0, ya - bw * 0.8], [W, ya - bw * 0.8]]), bw, P.b[1], P.b[0]);
  } else if (win.kind === 'apse') {
    g.piece(rect(), P.g[2], 0); g.diaper(0, 0, W, Hh, 0.2 * g.sx, P.g);
    const out = ins => g.shapePath(openingPts(L.a - ins, 0, L.Hs, L.H - ins * 1.3, 10).map(([u, v]) => [g.X(u), g.Y(v)]));
    g.band(out(L.a * 0.06), L.a * 0.1 * g.sx, P.b[0], P.b[1]); g.piece(out(L.a * 0.11), null, g.lw * 0.8);
    // one large figure in a tall mandorla
    const y0 = g.Y(L.H * 0.2), y1 = g.Y(L.Hs * 0.98), ym = (y0 + y1) / 2, hw = L.a * 0.8 * g.sx, big = [0, 2, 11, 1, 2][win.i % 5], X0 = g.X(0);
    const mand = k => { const p = new Path2D(), hh = (ym - y0) * k; p.moveTo(X0, ym - hh); p.quadraticCurveTo(X0 + hw * 2 * k, ym, X0, ym + hh); p.quadraticCurveTo(X0 - hw * 2 * k, ym, X0, ym - hh); p.closePath(); return p; };
    g.piece(mand(1), P.b[0]); g.piece(mand(0.93), P.g[2]); g.piece(mand(0.9), P.b[1], g.lw * 0.6);
    g.c.save(); g.c.clip(mand(0.9)); g.diaper(0, y1, W, y0, 0.24 * g.sx, [P.g[1], P.g[0]]);
    for (let i = 0; i < 9; i++) star(g, X0 + ((i % 3) - 1) * hw * 0.55, lerp(y0 + 30, y1 - 30, (i + 0.5) / 9), 15, GC.gold);
    g.c.restore();
    g.fig(X0, ym, L.a * 0.74 * g.sx, gg => MOTIFS[big].fn(gg, P), 1.9);
  } else {
    g.piece(rect(), P.g[2], 0); g.diaper(0, 0, W, Hh, 0.16 * g.sx, P.g);
    for (let k = 0; k < L.nl; k++) g.lancet2(k, P, list, win.kind === 'cler' ? 1.5 : 1);
    const out = ins => g.shapePath(openingPts(L.a - ins, 0, L.Hs, L.H - ins * 1.3, 10).map(([u, v]) => [g.X(u), g.Y(v)]));
    g.band(out(L.a * 0.06), L.a * 0.1 * g.sx, P.b[0], P.b[1]); g.piece(out(L.a * 0.11), null, g.lw * 0.8);
  }
  g.head2(P, no, win.kind === 'apse' && win.i === 2);
  return g.finish(seed);
}
Glass.prototype.shapePath = function (pts) { const p = new Path2D(); for (let i = 0; i < pts.length; i++) i ? p.lineTo(pts[i][0], pts[i][1]) : p.moveTo(pts[i][0], pts[i][1]); return p; };
