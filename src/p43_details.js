// =================================================================== door, pew furnishings, chairs, side chapels, censers, floating candles
function doorTextures() {
  const S = 1024, cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = cv.height = hv.width = hv.height = S;
  const c = cv.getContext('2d'), h = hv.getContext('2d'), r = rng(77), sx = S / 3.8, sy = S / 8.4, X = x => S / 2 + x * sx, Y = y => S - y * sy;
  c.fillStyle = '#2b1a10'; c.fillRect(0, 0, S, S); h.fillStyle = '#7a7a7a'; h.fillRect(0, 0, S, S);
  for (let i = 0; i < 700; i++) { const x = r() * S; c.strokeStyle = `rgba(${100 + r() * 50},${60 + r() * 30},${30 + r() * 20},${0.05 + r() * 0.1})`; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 8, S * 0.3, x - 8, S * 0.6, x + 4, S); c.stroke(); }      // oak grain
  const box = (x0, y0, x1, y1, fill, hf, lw = 6) => { for (const [ctx, f, l] of [[c, fill, '#120b06'], [h, hf, '#303030']]) { ctx.fillStyle = f; ctx.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); if (lw) { ctx.strokeStyle = l; ctx.lineWidth = lw; ctx.strokeRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); } } };
  const disc = (x, y, rad, fill, hf, lw = 5) => { for (const [ctx, f, l] of [[c, fill, '#120b06'], [h, hf, '#303030']]) { ctx.beginPath(); ctx.ellipse(X(x), Y(y), rad * sx, rad * sy, 0, 0, TAU); ctx.fillStyle = f; ctx.fill(); if (lw) { ctx.strokeStyle = l; ctx.lineWidth = lw; ctx.stroke(); } } };
  for (const m of [-1, 1]) {                      // each leaf: linenfold, quatrefoil and tracery panels, hinges, studs, a ring handle
    const xa = m < 0 ? -1.78 : 0.12, xb = m < 0 ? -0.12 : 1.78, mx = (xa + xb) / 2;
    box(xa, 0.35, xb, 2.7, '#35200f', '#5a5a5a'); box(xa, 2.9, xb, 5.0, '#35200f', '#5a5a5a'); box(xa, 5.2, xb, 7.6, '#35200f', '#5a5a5a');
    for (let k = 0; k < 7; k++) { const w = (xb - xa - 0.24) / 7, x0 = xa + 0.12 + k * w; box(x0, 0.5, x0 + w, 2.55, k & 1 ? '#3d2513' : '#2e1b0d', k & 1 ? '#9a9a9a' : '#4a4a4a', 3); }      // linenfold
    disc(mx, 3.95, 0.5, '#40260f', '#a0a0a0'); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; disc(mx + Math.cos(a) * 0.26, 3.95 + Math.sin(a) * 0.26, 0.21, '#2a180c', '#404040', 4); } disc(mx, 3.95, 0.12, '#4a2c14', '#c0c0c0', 3);
    for (const dx of [-0.62, 0.62]) for (let k = 0; k < 11; k++) disc(mx + dx, 5.42 + k * 0.2, 0.045, '#1a1512', '#e0e0e0', 0);                                                             // iron studs
    for (const y of [5.36, 6.36, 7.36]) box(xa + 0.12, y - 0.03, xb - 0.12, y + 0.03, '#1a1512', '#d0d0d0', 0);                                                                                   // tracery bars
    box(mx - 0.03, 5.36, mx + 0.03, 7.36, '#1a1512', '#d0d0d0', 0);
    for (const y of [0.8, 2.8, 5.1]) {             // long ornate iron hinges with scrolled ends
      const x0 = m < 0 ? xa - 0.1 : xb + 0.1, x1 = m < 0 ? xa + 1.2 : xb - 1.2;
      box(Math.min(x0, x1), y - 0.055, Math.max(x0, x1), y + 0.055, '#17130f', '#e8e8e8', 2);
      for (const [ctx, col] of [[c, '#17130f'], [h, '#e8e8e8']]) { ctx.strokeStyle = col; ctx.lineWidth = 0.05 * sy; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40 * 3.2 * Math.PI, rr = 0.2 * (1 - k / 40) + 0.02, px = X(x1 + m * (0.12 - rr * Math.cos(t))), py = Y(y + rr * Math.sin(t)); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    }
    disc(m * 0.3, 1.55, 0.13, '#17130f', '#f0f0f0', 3); disc(m * 0.3, 1.55, 0.085, '#2b1a10', '#505050', 3);                                                                                           // ring handle
  }
  box(-0.035, 0, 0.035, 8.4, '#120b06', '#202020', 0);      // the gap between the leaves
  const hd = h.getImageData(0, 0, S, S).data, N = new Uint8ClampedArray(S * S * 4), Hh = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { Hh[i] = hd[i * 4] / 255; N[i * 4 + 2] = 255; N[i * 4 + 3] = 255; }
  normalFromHeight(Hh, N, S, 3);
  return { map: canvasTex(cv, true, 4), nrm: dataTex(N, S, S, false, 4, false) };
}
// carved stone tympanum: an angel in relief with stars
function tympanumTextures() {
  const W = 512, H = 342, cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = hv.width = W; cv.height = hv.height = H;
  const c = cv.getContext('2d'), h = hv.getContext('2d'), cx = W / 2;
  for (const [ctx, base, line, hi] of [[c, '#b9a98c', '#6e6250', '#d6c8ac'], [h, '#787878', '#3a3a3a', '#c8c8c8']]) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = line; ctx.lineWidth = 5; ctx.strokeRect(8, 8, W - 16, H - 16); ctx.fillStyle = hi; ctx.lineWidth = 3;
    const P = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (0.25 + i * 0.3), l = 122 - i * 10; P([[cx + s * 22, 122], [cx + s * 22 + Math.sin(a) * l - s * 14, 122 - Math.cos(a) * l * 0.9], [cx + s * 22 + Math.sin(a) * l + s * 14, 122 - Math.cos(a) * l * 0.9 + 8]]); }   // wings
    P([[cx - 44, 322], [cx + 44, 322], [cx + 22, 130], [cx - 22, 130]]);
    for (const [x, y, rr] of [[cx, 94, 34], [cx, 100, 19]]) { ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const x = 44 + i * 60.5, y = 46 + (i % 2) * 150, st = []; if (Math.abs(x - cx) < 90) continue; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * TAU / 10, q = k & 1 ? 7 : 17; st.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } P(st); }   // stars
  }
  const hd = h.getImageData(0, 0, W, H).data, N = new Uint8ClampedArray(W * H * 4), hgt = (x, y) => hd[(clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)) * 4] / 255;      // relief normals for a non-square canvas
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; N[i] = 127.5 + clamp((hgt(x - 1, y) - hgt(x + 1, y)) * 3, -1, 1) * 127.5; N[i + 1] = 127.5 + clamp((hgt(x, y + 1) - hgt(x, y - 1)) * 3, -1, 1) * 127.5; N[i + 2] = 255; N[i + 3] = 255; }
  return { map: canvasTex(cv, true, 4), nrm: dataTex(N, W, H, false, 4, false) };
}
// cushions, kneelers, brass plates and hymn books that go with each pew (vertex-coloured)
function pewExtras(L) {
  const G = new Geo(), h = L / 2, RED = [0.16, 0.012, 0.022], GOLD = [0.62, 0.43, 0.13], BOOKS = [[0.3, 0.04, 0.05], [0.05, 0.2, 0.1], [0.05, 0.08, 0.25], [0.25, 0.14, 0.06]];
  const q = (x0, y0, z0, x1, y1, z1, col, ao = 1) => { const b = G.count; box(G, x0, y0, z0, x1, y1, z1, ao); for (let i = b; i < G.count; i++) { G.c[i * 3] = col[0] * ao; G.c[i * 3 + 1] = col[1] * ao; G.c[i * 3 + 2] = col[2] * ao; } };
  q(-h + 0.1, 0.47, -0.2, h - 0.1, 0.535, 0.19, RED); q(-h + 0.1, 0.535, -0.2, h - 0.1, 0.55, -0.17, GOLD); q(-h + 0.1, 0.535, 0.16, h - 0.1, 0.55, 0.19, GOLD);        // velvet cushion with gold edging
  q(-h + 0.25, 0.15, 0.44, h - 0.25, 0.205, 0.58, RED); q(-h + 0.25, 0.205, 0.44, h - 0.25, 0.215, 0.455, GOLD);                                                 // kneeler
  for (const s of [-1, 1]) q(s * h - 0.008, 0.86, -0.02, s * h + 0.008, 0.93, 0.08, GOLD, 0.9);                                                                  // brass number plate
  for (let x = -h + 0.55, k = 0; x < h - 0.7; x += 0.74, k++) if ((k * 7 + Math.round(h * 10)) % 3) { q(x, 0.87, 0.352, x + 0.17, 0.905, 0.392, BOOKS[k % 4]); q(x + 0.012, 0.875, 0.392, x + 0.158, 0.9, 0.396, [0.85, 0.82, 0.74]); }   // hymn books
  return G.build();
}
function chairGeo() {                              // a chair with a woven back, facing -z
  const G = new Geo(), WOOD = [0.2, 0.12, 0.07], TAN = [0.62, 0.5, 0.3];
  const q = (x0, y0, z0, x1, y1, z1, col, ao = 1) => { const b = G.count; box(G, x0, y0, z0, x1, y1, z1, ao); for (let i = b; i < G.count; i++) { G.c[i * 3] = col[0] * ao; G.c[i * 3 + 1] = col[1] * ao; G.c[i * 3 + 2] = col[2] * ao; } };
  for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) q(x - 0.02, 0, z - 0.02, x + 0.02, z > 0 ? 0.95 : 0.45, z + 0.02, WOOD);
  q(-0.22, 0.43, -0.22, 0.22, 0.46, 0.22, WOOD); q(-0.19, 0.46, -0.19, 0.19, 0.475, 0.19, TAN, 0.9);
  q(-0.2, 0.9, 0.19, 0.2, 0.95, 0.22, WOOD); q(-0.18, 0.6, 0.195, 0.18, 0.9, 0.21, TAN, 0.85); q(-0.2, 0.55, 0.19, 0.2, 0.6, 0.22, WOOD);
  return G;
}
function censerGeo() {
  const G = new Geo();
  G.add(latheGeo([[0, -1.95], [0.1, -1.93], [0.17, -1.8], [0.18, -1.7], [0.13, -1.62], [0.06, -1.58], [0, -1.58]], 14)); G.add(latheGeo([[0.12, -1.62], [0.1, -1.5], [0.03, -1.38], [0, -1.36]], 12));
  G.add(new THREE.SphereGeometry(0.03, 8, 6), TRS(0, -1.34, 0)); G.add(new THREE.TorusGeometry(0.13, 0.012, 5, 14), TRS(0, -1.62, 0, Math.PI / 2));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; G.add(new THREE.CylinderGeometry(0.006, 0.006, 1.62, 4), TRS(Math.cos(a) * 0.1, -0.81, Math.sin(a) * 0.1)); }
  G.add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 10), TRS(0, -0.02, 0));
  return G.build();
}
function buildDetails() {
  const D = GEO.dress, censers = [], floaters = [];
  // west door: carved oak leaves, stone tympanum, steps, leaf crockets and angels on the arch orders, column statues
  const uvFix = (g, v0, vh) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 1.9) / 3.8, (uv.getY(i) - v0) / vh); return g; };
  GEO.door.add(uvFix(new THREE.ShapeGeometry(shapeOf(openingPts(1.9, 0, 4.8, 8.4, 12))), 0, 8.4), TRS(0, 0.36, Z0 + 0.49, 0, Math.PI, 0));
  GEO.tymp.add(uvFix(new THREE.ShapeGeometry(shapeOf(openingPts(1.9, 0, 4.8, 8.4, 12).filter(p => p[1] >= 6.0))), 6.0, 2.4), TRS(0, 0, Z0 + 0.44, 0, Math.PI, 0));
  box(D, -1.82, 5.84, Z0 + 0.36, 1.82, 6.04, Z0 + 0.56, 0.95);
  box(D, -2.7, 0, Z0 - 1.6, 2.7, 0.12, Z0 + 0.55, 0.9, 'b'); box(D, -2.4, 0.12, Z0 - 1.1, 2.4, 0.24, Z0 + 0.55, 0.92, 'b'); box(D, -2.1, 0.24, Z0 - 0.6, 2.1, 0.36, Z0 + 0.55, 0.95, 'b');
  const cr = archPts(2.62, 5.1, 26); for (let k = 1; k < cr.length - 1; k++) for (const [du, dv, sc] of [[0, 0, 1], [0.1, 0.12, 0.7], [-0.1, 0.12, 0.7]]) D.add(new THREE.SphereGeometry(0.085, 6, 5), TRS(cr[k][0] + du, 4.8 + cr[k][1] + dv, Z0 - 0.12, 0, 0, 0, sc, sc * 1.4, sc * 0.8), 0.9);      // leaf crockets
  for (const s of [-1, 1]) {
    corbel(D, s * 2.5, 5.1, Z0 - 0.3, 0, -1, 0.75);
    const m = new THREE.Matrix4().makeRotationY(Math.PI).setPosition(s * 1.42, 2.55, Z0 - 0.5); m.scale(V3(0.3, 0.3, 0.3)); const p = statueParts(s > 0 ? 'clasp' : 'bow', 90 + s);
    for (const [src, dst] of [[p.C, GEO.statue], [p.K, GEO.statueDark], [p.Gd, GEO.statueGold], [p.Sk, GEO.statueSkin]]) dst.add(src.build(), m);
    corbel(D, s * 1.42, 2.55, Z0 - 0.14, 0, -1, 0.45);
  }
  // chairs with woven backs near the aisles
  for (const sg of [-1, 1]) for (let i = 4; i <= 10; i++) for (const dz of [-1.4, 1.4]) GEO.chair.add(chairGeo().build(), TRS(sg * 6.9, 0, ZE + (i + 0.5) * BAY + dz, 0, sg * 0.25, 0));
  // side chapels: a small altar with a cloth, two candles and a painted panel, in four bays of each aisle
  for (const sg of [-1, 1]) for (const i of [1, 4, 7, 10]) {
    const zc = ZE + (i + 0.5) * BAY, x = sg * (AX - 0.5), xa = Math.min(x, x + sg * 0.85), xb = Math.max(x, x + sg * 0.85), xf = x - sg * 0.02;
    box(D, xa, 0, zc - 0.95, xb, 1.02, zc + 0.95, 0.9, 'b'); box(GEO.cloth, Math.min(xf, xb), 1.02, zc - 1.0, Math.max(xf, xb), 1.05, zc + 1.0, 1); box(GEO.cloth, Math.min(xf, xf + sg * 0.02), 0.55, zc - 0.42, Math.max(xf, xf + sg * 0.02), 1.02, zc + 0.42, 1);
    box(GEO.wood, Math.min(x + sg * 0.5, x + sg * 0.62), 1.05, zc - 0.8, Math.max(x + sg * 0.5, x + sg * 0.62), 2.95, zc + 0.8, 0.85);
    const G = GEO.angel[(i + (sg > 0 ? 1 : 3)) % 4], q = (a, b, s, t) => G.vert(x + sg * 0.455, b, zc + sg * a, -sg, 0, 0, s, t); G.quad(q(-0.68, 1.5, 0.2, 0), q(0.68, 1.5, 0.8, 0), q(0.68, 2.85, 0.8, 1), q(-0.68, 2.85, 0.2, 1));
    for (const dz of [-0.62, 0.62]) { const cx = x + sg * 0.25; latheAt(GEO.brass, [[0.09, 0], [0.09, 0.02], [0.03, 0.06], [0.03, 0.4], [0.07, 0.46], [0.04, 0.5]], 10, cx, 1.05, zc + dz); GEO.wax.add(new THREE.CylinderGeometry(0.03, 0.032, 0.3, 7), TRS(cx, 1.7, zc + dz)); FLAMES.push([cx, 1.85, zc + dz, 1]); }
  }
  // hanging censers (swinging) and candles floating above the side aisles (bobbing)
  for (const sg of [-1, 1]) for (const i of [2, 8]) censers.push([sg * (WX0 - 0.7), TR0 + GAL.H - 0.1, ZE + (i + 0.5) * BAY]);
  for (const sg of [-1, 1]) for (let i = 0; i < TB; i++) for (const k of [-1, 1]) { const hsh = Math.abs(Math.sin(i * 12.9898 + k * 78.233 + sg) * 43758.5453) % 1; floaters.push([sg * (NX + 0.8 + AISLE_HW + k * 0.9), 4.4 + hsh * 1.8, ZE + (i + 0.5) * BAY + k * 1.7, hsh * TAU]); }
  return { censers, floaters };
}
