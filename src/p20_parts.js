// =================================================================== moulding profiles
const latheGeo = (pts, seg) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
const latheAt = (G, pts, seg, x, y, z, ao = 1, s = 1) => G.add(latheGeo(pts, seg), TRS(x, y, z, 0, 0, 0, s, s, s), ao);
// roll moulding hanging from a web (py > 0 = towards the concave side)
const GOLD = [1.5, 1.05, 0.38], goldEdge = (i, j) => (j === 4 || j === 5) ? GOLD : null;      // the two lowest facets of a rib roll are gilded
const VOUS = [[0.95, 0.30, 0.24], [1.0, 0.92, 0.76], [0.30, 0.34, 0.66], [1.25, 0.92, 0.36]], vous = (i) => VOUS[i % 4];   // red, cream, indigo, gold voussoirs
function rollProf(w, d, n = 7) {
  const r = w * 0.5, pts = [[-r, 0], [-r, d * 0.26]];
  for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; pts.push([Math.cos(a) * r * 0.6, d * 0.46 - Math.sin(a) * d * 0.54]); }
  pts.push([r, d * 0.26], [r, 0]);
  return pts;
}
// chamfered bar for window tracery (px = depth through the wall, py = width in the window plane)
const BAR = (bw, bd) => [[-bd / 2, -bw / 4], [-bd / 2, bw / 4], [-bd / 4, bw / 2], [bd / 4, bw / 2], [bd / 2, bw / 4], [bd / 2, -bw / 4], [bd / 4, -bw / 2], [-bd / 4, -bw / 2], [-bd / 2, -bw / 4]];
// two-order arcade arch (px across the wall thickness, py towards the opening)
const ARCADE_PROF = [[-0.70, -0.06], [-0.70, 0.14], [-0.50, 0.30], ...arcPts(-0.37, 0.38, 0.10, Math.PI, 0, 6), ...arcPts(0.37, 0.38, 0.10, Math.PI, 0, 6), [0.50, 0.30], [0.70, 0.14], [0.70, -0.06]];
// moulded frame around a window opening (px = into the nave, py = towards the opening)
const FRAME_PROF = [[-0.12, 0.12], [0.0, 0.12], [0.06, 0.10], [0.14, 0.02], [0.14, -0.08], [0.10, -0.14], [-0.12, -0.14]];
// hood mould: a roll that stands proud of the wall on the outside of an arch (px = out of the wall, py = away from the opening)
const HOOD_PROF = [[0, 0.16], [0.10, 0.13], [0.14, 0.07], [0.10, 0.02], [0, 0]];
// closed outline of a lancet opening: sill left->right, right jamb up, arch right->left, left jamb down
function openingPts(a, y0, Hs, H, n = 10) {
  const pts = [[-a, y0], [a, y0], [a, Hs]], ar = archPts(a, H - Hs, n);
  for (let i = ar.length - 2; i >= 1; i--) pts.push([ar[i][0], Hs + ar[i][1]]);
  pts.push([-a, Hs]);
  return pts;
}
const shapeOf = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
const pathOf = pts => new THREE.Path(pts.map(p => new THREE.Vector2(p[0], p[1])));

// =================================================================== piers, shafts, capitals
// bell capital in units of the shaft radius: abacus top at 1.72 r
const CAP_PROF = [[1, 0], [1.12, 0.10], [1.12, 0.26], [1, 0.36], [1.05, 0.73], [1.3, 1.19], [1.55, 1.39], [1.62, 1.52], [1.62, 1.72], [1.5, 1.72], [0, 1.72]];
const BASE_PROF = [[1.55, 0], [1.55, 0.28], [1.45, 0.34], [1.25, 0.38], [1.3, 0.46], [1.05, 0.54], [1, 0.6]];
const CAP_H = 1.72;
// round shaft with moulded base and bell capital; the abacus top sits at y1 + CAP_H * r
// painted pier shaft: warm stone with a deep colour field (terracotta, ultramarine or forest) and gold/ochre stencil bands
function pierPaintTexture(field, seed) {
  const W = 1024, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), r = rng(seed), Y = y => H - (y - 1.08) / 6.3 * H;
  const GOLD = '#c9a24a', OCHRE = '#b5873a', DARK = '#2a2622', PALE = '#e3d6b4';
  c.fillStyle = '#cdbf9f'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '120,100,70'},${0.03 + r() * 0.04})`; c.beginPath(); c.ellipse(r() * W, r() * H, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, TAU); c.fill(); }      // stone mottling
  const band = (y0, y1, col) => { c.fillStyle = col; c.fillRect(0, Y(y1), W, Y(y0) - Y(y1)); };
  const dia = (x, y, a, b) => { c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + a, y); c.lineTo(x, y + b); c.lineTo(x - a, y); c.closePath(); };
  const star = (x, y, R, q) => { c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16 - Math.PI / 2, rr = k & 1 ? q : R; k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); };
  band(2.5, 3.9, field); band(4.2, 5.9, field);
  band(2.3, 2.5, OCHRE); for (let k = 0; k < 32; k++) { const x = (k + 0.5) * W / 32, y = Y(2.4); c.fillStyle = DARK; dia(x, y, 12, 12); c.fill(); c.fillStyle = GOLD; dia(x, y, 8, 8); c.fill(); }                                    // diamond border
  c.strokeStyle = GOLD; c.lineWidth = 2; for (let j = 0; j < 4; j++) for (let k = 0; k < 16; k++) { const x = (k + (j & 1) * 0.5) * W / 16, y = Y(2.68 + j * 0.34); dia(x, y, 17, 21); c.stroke(); c.fillStyle = GOLD; dia(x, y, 5, 6); c.fill(); }      // lattice of small diamonds
  band(3.9, 4.2, PALE); c.strokeStyle = '#3d5a34'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 4) { const y = Y(4.05) + Math.sin(x / W * TAU * 8) * 14; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();                    // vine scroll
  for (let k = 0; k < 16; k++) { const x = (k + 0.25) * W / 16, s = Math.sin((k + 0.25) / 16 * TAU * 8) > 0 ? 1 : -1; c.fillStyle = '#4c6b3c'; c.beginPath(); c.ellipse(x + 12, Y(4.05) + s * 18, 12, 5, s * 0.6, 0, TAU); c.fill(); }
  c.strokeStyle = GOLD; c.lineWidth = 3; for (let k = 0; k < 8; k++) { const x = (k + 0.5) * W / 8, y = Y(5.05); c.beginPath(); c.arc(x, y, 46, 0, TAU); c.stroke(); c.fillStyle = GOLD; star(x, y, 36, 14); c.fill(); c.fillStyle = field; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); }   // roundels with eight-point stars
  band(5.9, 6.2, PALE); for (let j = 0; j < 3; j++) for (let k = 0; k < 48; k++) if ((j + k) & 1) { c.fillStyle = DARK; c.fillRect(k * W / 48, Y(6.2) + j * (Y(5.9) - Y(6.2)) / 3, W / 48 + 0.5, (Y(5.9) - Y(6.2)) / 3); }                         // chequer band
  c.fillStyle = DARK; for (const y of [2.3, 2.5, 3.9, 4.2, 5.9, 6.2]) c.fillRect(0, Y(y) - 1.5, W, 3);
  return canvasTex(cv, true, 16);
}
function shaft(G, x, z, y0, y1, r, base = true) {
  G.add(new THREE.CylinderGeometry(r, r, y1 - y0, 12, 1, true), TRS(x, (y0 + y1) / 2, z));
  if (base) latheAt(G, BASE_PROF.map(p => [p[0] * r, p[1] * r * 1.6]), 16, x, y0, z, 0.85);
  latheAt(G, CAP_PROF, 16, x, y1, z, 0.95, r);                   // carved stone capital with a gilded astragal
  latheAt(GEO.gilt, [[1.0, -0.1], [1.1, -0.06], [1.1, 0.06], [1.0, 0.1]], 16, x, y1 - 0.02 * r, z, 1, r);
}
// stiff-leaf capital foliage: a ring of ridged leaves that follow the bell and hook outward under the abacus
let _stiff = null;
function stiffLeafGeo() {
  if (_stiff) return _stiff;
  const prof = [[0.12, 1.07], [0.2, 1.075], [0.3, 1.10], [0.4, 1.14], [0.5, 1.20], [0.58, 1.28], [0.63, 1.36]];
  const Rb = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const t = (y - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]); return lerp(prof[i - 1][1], prof[i][1], t); } return prof[prof.length - 1][1]; };
  const ns = 8, nt = 4, pos = [], idx = [];
  for (let i = 0; i <= ns; i++) {
    const s = i / ns, y = 0.14 + s * 0.47, w = 0.105 * (1 - 0.8 * Math.pow(s, 3)), rel = 0.03 + 0.045 * Math.pow(s, 2.5) + 0.05 * smooth(0.82, 1, s);
    for (let j = 0; j <= nt; j++) { const t = -1 + 2 * j / nt; pos.push(t * w, y, Rb(y) + rel - 0.022 * t * t); }
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return _stiff = g;
}
// compound pier: octagonal plinth, moulded base, core + 4 major + 4 minor shafts, shaft rings, foliate capital
function pier(G, x, z, s = 1, top = ARC_Y, k = 0) {
  const L = new Geo(), L2 = new Geo(), PP = new Geo(), c0 = top - 0.92;
  L.add(latheGeo([[1.52, 0], [1.52, 0.46], [1.46, 0.54]], 8), TRS(0, 0, 0, 0, Math.PI / 8, 0), 0.72);
  L.add(latheGeo([[1.40, 0.54], [1.40, 0.60], [1.34, 0.70], [1.22, 0.74], [1.18, 0.80], [1.26, 0.88], [1.26, 0.94], [1.16, 1.02], [1.10, 1.06], [1.06, 1.10]], 32), null, 0.85);      // carved base moulding
  const cyl = (T, r, px, pz, seg, ao = 1) => T.add(new THREE.CylinderGeometry(r, r, c0 - 1.08, seg, 1, true), TRS(px, (c0 + 1.08) / 2, pz), ao);
  cyl(PP, 0.80, 0, 0, 32);                                             // the core and the four major shafts carry the painted bands
  for (let q = 0; q < 4; q++) {
    const a = q * Math.PI / 2, px = Math.cos(a) * 0.80, pz = Math.sin(a) * 0.80;
    cyl(PP, 0.30, px, pz, 20); latheAt(L, [[0.30, -0.08], [0.35, -0.05], [0.35, 0.05], [0.30, 0.08]], 14, px, 4.4, pz, 0.95);
    latheAt(L, [[0.30, -0.07], [0.345, -0.045], [0.345, 0.045], [0.30, 0.07]], 14, px, 6.7, pz, 0.9);
    const b = a + Math.PI / 4; cyl(L, 0.17, Math.cos(b) * 0.80, Math.sin(b) * 0.80, 10);
  }
  latheAt(L, [[0.80, -0.07], [0.85, -0.045], [0.85, 0.045], [0.80, 0.07]], 24, 0, 4.4, 0, 0.95);
  latheAt(L, [[0.80, -0.06], [0.86, -0.04], [0.86, 0.04], [0.80, 0.06]], 24, 0, 6.7, 0, 0.9);                       // shaft bands
  // carved stone capital: moulded bell, a gilded astragal under it, two tiers of stiff leaves with gilded tips
  L.add(latheGeo([[1.06, 0], [1.10, 0.015], [1.13, 0.045], [1.13, 0.075], [1.10, 0.105], [1.07, 0.12], [1.075, 0.2], [1.10, 0.3], [1.14, 0.4], [1.20, 0.5], [1.28, 0.58], [1.36, 0.63], [1.40, 0.645], [1.455, 0.66], [1.49, 0.69], [1.50, 0.73], [1.50, 0.77], [1.47, 0.79], [1.47, 0.81], [1.50, 0.83], [1.50, 0.89], [1.46, 0.92], [0, 0.92]], 48), TRS(0, c0, 0), 1);
  latheAt(L2, [[0.99, -0.075], [1.06, -0.05], [1.06, 0.05], [0.99, 0.075]], 28, 0, c0 - 0.02, 0, 1);
  for (let q = 0; q < 16; q++) L2.add(stiffLeafGeo(), TRS(0, c0, 0, 0, q * TAU / 16, 0), 0.95);
  const tone = 0.88 + 0.2 * ((Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % 1);          // every pier a slightly different stone
  const M = TRS(x, 0, z, 0, 0, 0, s, s, s);
  G.add(L.build(), M, tone); GEO.gilt.add(L2.build(), M, tone); GEO.pierPaint[k].add(PP.build(), M);
}

// =================================================================== rib vault
// normalised pointed profile: t in [-1,1] -> height (0 at the springing, h at the apex)
function profile(a, h, n) { const pts = archPts(a, h, n); return { h, pts: pts.map(p => [p[0] / a, p[1]]), y: t => archY(a, h, a * Math.abs(t)) }; }
function boss(G, x, y, z, s = 1) {
  latheAt(G, [[0, -0.36], [0.16, -0.34], [0.26, -0.26], [0.36, -0.2], [0.46, -0.24], [0.54, -0.2], [0.58, -0.1], [0.56, 0], [0, 0]], 20, x, y, z, 0.95, s);
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; G.add(new THREE.SphereGeometry(1, 7, 5), TRS(x + Math.cos(a) * 0.36 * s, y - 0.25 * s, z + Math.sin(a) * 0.36 * s, 0, 0, 0, 0.11 * s, 0.07 * s, 0.11 * s), 1); }
}
// carved angel boss: wings and a haloed head added under the boss of a rib crossing
function angelBoss(G, x, y, z, s = 1) {
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = k * (0.2 + i * 0.32); G.add(new THREE.SphereGeometry(1, 7, 5), TRS(x + Math.sin(a) * 0.78 * s, y - 0.34 * s, z + (i - 1.5) * 0.16 * s, 0, -a * 0.5, a * 0.5, 0.46 * s, 0.07 * s, 0.15 * s), 0.9); }
  G.add(new THREE.SphereGeometry(0.2 * s, 10, 8), TRS(x, y - 0.46 * s, z), 1); G.add(new THREE.TorusGeometry(0.25 * s, 0.03 * s, 5, 16), TRS(x, y - 0.44 * s, z, Math.PI / 2), 1);
}
// carved corbel under a vault rib: a bracket with an angel head and small wings. (nx, nz): direction it faces
function corbel(G, x, y, z, nx, nz, s = 1) {
  const L = new Geo();
  L.add(latheGeo([[0.04, -0.95], [0.2, -0.8], [0.3, -0.5], [0.34, -0.2], [0.46, 0], [0.5, 0.12], [0, 0.12]], 10), null, 0.8);
  L.add(new THREE.SphereGeometry(0.16, 10, 8), TRS(0, -0.36, 0.3, 0, 0, 0, 1, 1.15, 1));
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L.add(new THREE.SphereGeometry(1, 6, 5), TRS(k * (0.2 + i * 0.1), -0.42 - i * 0.1, 0.2, 0, 0, k * 0.5, 0.08, 0.22, 0.05));
  G.add(L.build(), new THREE.Matrix4().makeBasis(V3(nz, 0, -nx), V3(0, 1, 0), V3(nx, 0, nz)).setPosition(x, y, z).scale(V3(s, s, s)));
}
// quadripartite rib vault over a rectangle centred (xc,zc), half-width a (x), half-length b (z)
function vaultBay(GW, GR, xc, zc, a, b, spring, P, o = {}) {
  const m = o.rows ?? 8, pt = P.pts, np = pt.length;
  const P3 = (G, i) => V3(G.p[i * 3], G.p[i * 3 + 1], G.p[i * 3 + 2]), N3 = (G, i) => V3(G.n[i * 3], G.n[i * 3 + 1], G.n[i * 3 + 2]);
  for (let d = 0; d < 4; d++) {                       // 0,1: transverse severies (-z,+z)  2,3: wall severies (-x,+x)
    const b0 = GW.count;
    for (let j = 0; j <= m; j++) {
      const s = 1 - j / m;
      for (let i = 0; i < np; i++) {
        const t = pt[i][0], st = s * t, e = 0.02, k = d < 2 ? a : b;
        const sl = (P.y(st + e) - P.y(st - e)) / (2 * e * k), n = Math.hypot(sl, 1), ao = 1 - 0.3 * smooth(0.7, 1.0, Math.max(Math.abs(t), s));
        if (d < 2) GW.vert(xc + a * st, spring + P.y(st), zc + (d ? 1 : -1) * b * s, sl / n, -1 / n, 0, i / np, j / m, ao);
        else GW.vert(xc + (d === 2 ? -1 : 1) * a * s, spring + P.y(st), zc + b * st, 0, -1 / n, sl / n, i / np, j / m, ao);
      }
    }
    const q = b0 + (m >> 1) * np, flip = P3(GW, q + np).sub(P3(GW, q)).cross(P3(GW, q + 1).sub(P3(GW, q))).dot(N3(GW, q)) < 0;
    for (let j = 0; j < m; j++) for (let i = 0; i < np - 1; i++) { const A = b0 + j * np + i, B = A + np; if (flip) GW.quad(A, A + 1, B + 1, B); else GW.quad(A, B, B + 1, A + 1); }
  }
  const tr = o.tr ?? [0.44, 0.5], wr = o.wr ?? [0.24, 0.26], dr = o.dr ?? [0.28, 0.32];
  for (const s of [-1, 1]) {
    sweep(GR, pt.map(([t, y]) => V3(xc + a * t, spring + y, zc + s * b)), V3(0, 0, 1), rollProf(tr[0], tr[1]), 1, 40, goldEdge);                    // transverse arch
    sweep(GR, pt.map(([t, y]) => V3(xc + s * a, spring + y, zc + b * t)), V3(1, 0, 0), rollProf(wr[0], wr[1]), 1, 40, goldEdge);                    // wall rib
    sweep(GR, pt.map(([t, y]) => V3(xc + a * t, spring + y, zc + s * b * t)), V3(s * b, 0, -a).normalize(), rollProf(dr[0], dr[1]), 1, 40, goldEdge); // diagonal rib
  }
  if (o.ridge !== false) {
    const y = spring + P.h - 0.02;
    sweep(GR, [V3(xc, y, zc - b), V3(xc, y, zc + b)], V3(1, 0, 0), rollProf(0.16, 0.16));
    sweep(GR, [V3(xc - a, y, zc), V3(xc + a, y, zc)], V3(0, 0, -1), rollProf(0.16, 0.16));
  }
  boss(GR, xc, spring + P.h, zc, o.boss ?? 1);
}

// =================================================================== window tracery
// geometry shared by the stone tracery and the glass painter
function windowLayout(a, Hs, H, type) {
  const h = H - Hs, c = (h * h - a * a) / (2 * a), R = a + c, nl = type === 'lancets3' ? 3 : 2, rho = a * (nl === 3 ? 0.52 : 0.5);
  const vc = Math.sqrt(Math.max(0.01, (R - rho) * (R - rho) - c * c)), rl = vc - rho - 0.1;
  return { a, Hs, H, h, rho, vc, rl, nl, type, lw: a / nl };
}
// W(u,v,d): local window frame (u across, v up, d into the nave) -> world.  n: unit normal into the nave
function tracery(G, W, n, L) {
  const { a, Hs, rho, vc, rl, nl, lw, type } = L, bar = (pts, bw = 0.11, bd = 0.2) => sweep(G, pts.map(([u, v]) => W(u, v, 0)), n, BAR(bw, bd), 1, 30);
  for (let k = 0; k < nl; k++) bar(archPts(lw, rl, 8).map(([u, v]) => [u - a + lw + k * 2 * lw, Hs + v]));
  if (type !== 'butterfly') for (let k = 1; k < nl; k++) bar([[-a + k * 2 * lw, 0], [-a + k * 2 * lw, Hs + rl]], 0.13, 0.24);
  bar(arcPts(0, Hs + vc, rho, 0, TAU, 32), 0.12, 0.22);
  const foils = nl === 3 ? 6 : 4;
  for (let k = 0; k < foils; k++) {
    const th = k * TAU / foils + (foils === 4 ? Math.PI / 4 : Math.PI / 6);
    bar(arcPts(Math.cos(th) * rho * 0.52, Hs + vc + Math.sin(th) * rho * 0.52, rho * 0.5, th - Math.PI / 2, th + Math.PI / 2, 8), 0.07, 0.14);
  }
}
function windowFrame(G, W, n, L, sc = 1) {
  const pts = openingPts(L.a, 0, L.Hs, L.H, 12); pts.push(pts[0]);              // closed: sill, right jamb, arch, left jamb
  sweep(G, subdivide(pts, 0.42).map(([u, v]) => W(u, v, 0)), n, FRAME_PROF.map(p => [p[0] * sc, p[1] * sc]), 1, 30, vous);
}
