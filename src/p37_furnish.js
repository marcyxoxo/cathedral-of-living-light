// =================================================================== furnishings: pews, carpet, choir stalls, pulpit, lectern, font, altar rail, banners, tomb, votive racks
function woodTexture() {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = rng(11);
  c.fillStyle = '#4c2f1c'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const y = r() * S, x = r() * S, l = 40 + r() * 260;
    c.strokeStyle = r() < 0.5 ? `rgba(20,10,5,${0.10 + r() * 0.25})` : `rgba(120,78,44,${0.06 + r() * 0.16})`; c.lineWidth = 0.6 + r() * 1.6;
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 6, x + l * 0.6, y + (r() - 0.5) * 6, x + l, y + (r() - 0.5) * 4); c.stroke();
  }
  return canvasTex(cv, true, 4);
}
// one pew, centred on x, facing -z (towards the altar): seat, back, top rail, book ledge, kneeler, pointed-arch ends
function pewGeometry(L) {
  const G = new Geo(), h = L / 2, end = shapeOf([[-0.27, 0], [0.31, 0], [0.31, 0.62], ...archPts(0.29, 0.52, 6).reverse().slice(1, -1).map(([u, v]) => [u + 0.02, 0.62 + v]), [-0.27, 0.62]]);
  const eg = new THREE.ExtrudeGeometry(end, { depth: 0.06, bevelEnabled: false });
  box(G, -h, 0.42, -0.22, h, 0.47, 0.22); box(G, -h, 0.47, 0.2, h, 0.98, 0.25); box(G, -h, 0.98, 0.17, h, 1.05, 0.28);
  box(G, -h + 0.06, 0.8, 0.25, h - 0.06, 0.83, 0.37); box(G, -h + 0.06, 0.83, 0.35, h - 0.06, 0.87, 0.37);
  box(G, -h + 0.25, 0.1, 0.44, h - 0.25, 0.15, 0.58); box(G, -0.03, 0, -0.18, 0.03, 0.42, 0.2);
  for (const s of [-1, 1]) {
    box(G, s * (h - 0.5) - 0.03, 0, 0.46, s * (h - 0.5) + 0.03, 0.1, 0.56); box(G, s * (h - 0.08) - 0.03, 0, -0.18, s * (h - 0.08) + 0.03, 0.42, 0.2);
    G.add(eg, new THREE.Matrix4().makeBasis(V3(0, 0, 1), V3(0, 1, 0), V3(1, 0, 0)).setPosition(s * (h - 0.03) - 0.03, 0, 0));
    G.add(latheGeo([[0.03, 0], [0.05, 0.04], [0.1, 0.1], [0.11, 0.17], [0.06, 0.25], [0.025, 0.31], [0, 0.34]], 10), TRS(s * (h - 0.03), 1.13, 0.02));       // poppyhead finial
    for (let k = 0; k < 4; k++) G.add(new THREE.TorusGeometry(0.065, 0.016, 5, 12), TRS(s * (h + 0.005), 0.78 + (k & 1 ? 0 : k ? -0.07 : 0.07), 0.02 + (k & 1 ? (k > 1 ? -0.07 : 0.07) : 0), 0, Math.PI / 2, 0));   // pierced quatrefoil on the end
  }
  for (let x = -h + 0.3; x < h - 0.2; x += 0.3) G.add(new THREE.SphereGeometry(0.036, 6, 4), TRS(x, 1.05, 0.25, 0, 0, 0, 1, 0.55, 0.5));      // carved rail: a row of quatrefoil bosses
  return G.build();
}
function carpetTexture() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const c = cv.getContext('2d'), r = rng(12);
  c.fillStyle = '#5c1019'; c.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '30,4,8' : '120,30,40'},${0.04 + r() * 0.04})`; c.fillRect(r() * 256, r() * 512, 1 + r() * 2, 1 + r() * 2); }      // fine weave, barely visible
  c.fillStyle = '#b48d3e'; c.fillRect(0, 0, 5, 512); c.fillRect(251, 0, 5, 512); c.fillRect(14, 0, 2, 512); c.fillRect(240, 0, 2, 512);          // thin gold border
  c.fillStyle = '#a37d36';
  for (let j = 0; j < 4; j++) { const y = 64 + j * 128; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 - Math.PI / 2, rr = k & 1 ? 5 : 15; k ? c.lineTo(128 + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(128 + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.beginPath(); c.arc(128, y, 2.5, 0, TAU); c.fill(); }
  return canvasTex(cv, true, 8);
}
function bannerTexture() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const c = cv.getContext('2d'), cols = ['#7a1420', '#1c2f6e', '#1f5a3a', '#4a2468'];
  for (let d = 0; d < 4; d++) {
    const x0 = d * 256; c.fillStyle = cols[d]; c.fillRect(x0, 0, 256, 768);
    c.strokeStyle = '#d2a84a'; c.lineWidth = 10; c.strokeRect(x0 + 14, 14, 228, 740); c.lineWidth = 3; c.strokeRect(x0 + 28, 28, 200, 712);
    c.fillStyle = '#d2a84a'; c.save(); c.translate(x0 + 128, 330);
    if (d === 0) { c.fillRect(-14, -110, 28, 220); c.fillRect(-80, -40, 160, 28); }
    else if (d === 1) { for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-10, -40); c.lineTo(0, -110); c.lineTo(10, -40); c.fill(); } c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill(); }
    else if (d === 2) { c.beginPath(); c.moveTo(0, -110); c.lineTo(70, 0); c.lineTo(0, 110); c.lineTo(-70, 0); c.fill(); c.fillStyle = cols[d]; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); }
    else { c.beginPath(); c.arc(0, -40, 60, 0, TAU); c.fill(); c.fillRect(-12, 0, 24, 110); c.beginPath(); c.moveTo(-70, 110); c.lineTo(70, 110); c.lineTo(0, 40); c.fill(); }
    c.restore(); c.fillStyle = '#d2a84a'; for (let k = 0; k < 9; k++) c.fillRect(x0 + 10 + k * 27, 700, 14, 60);
  }
  const t = canvasTex(cv, true, 4); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function buildFurnish() {
  const G = GEO, W = G.pew, L = NX - 1.55 - 1.35, pews = [];
  for (const sg of [-1, 1]) for (let b = 0; b < 3; b++) for (let r = 0; r < 14; r++) pews.push([sg * (1.35 + L / 2), Z0 - 6.5 - b * (14 * 1.05 + 2.7) - r * 1.05]);   // three blocks of 14 rows per side
  // choir stalls facing each other across the chancel
  const bx = (xa, xb, ya, yb, za, zb) => box(W, Math.min(xa, xb), ya, Math.min(za, zb), Math.max(xa, xb), yb, Math.max(za, zb)), cy = CHANCEL_Y, z0 = -Z0 - 1.5, z1 = -Z0 - 5.0, xw = WX0 - 0.3;
  for (const sg of [-1, 1]) {
    bx(sg * (xw - 0.45), sg * xw, cy + 0.42, cy + 0.47, z1, z0); bx(sg * (xw - 0.04), sg * (xw + 0.04), cy + 0.47, cy + 2.6, z1, z0); bx(sg * (xw - 0.65), sg * (xw + 0.05), cy + 2.6, cy + 2.72, z1 - 0.05, z0 + 0.05);
    for (let k = 0; k <= 6; k++) { const z = z0 + (z1 - z0) * k / 6; bx(sg * (xw - 0.45), sg * xw, cy + 0.47, cy + 0.95, z - 0.025, z + 0.025); W.add(new THREE.ConeGeometry(0.05, 0.22, 6), TRS(sg * (xw - 0.6), cy + 2.83, z)); }
  }
  // carved stone pulpit
  const px = -(WX0 - 2.0), pz = -Z0 + 3.6;
  latheAt(G.dress, [[0.55, 0], [0.55, 0.12], [0.4, 0.2], [0.3, 0.5], [0.3, 0.9], [0.5, 1.05], [0.62, 1.1]], 8, px, 0, pz, 0.9);
  latheAt(G.dress, [[0.95, 1.1], [0.95, 1.2], [0.9, 1.22], [0.9, 2.0], [0.98, 2.05], [1.0, 2.15], [0.9, 2.15], [0.86, 2.1], [0, 2.1]], 8, px, 0, pz, 0.95);
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; shaft(G.dress, px + Math.sin(a) * 0.93, pz + Math.cos(a) * 0.93, 1.22, 2.0 - CAP_H * 0.05, 0.05, false); }
  box(G.dress, px - 0.32, 2.15, pz + 0.5, px + 0.32, 2.32, pz + 0.62);
  // brass eagle lectern
  const lx = WX0 - 2.0, lz = -Z0 + 3.6, wing = new THREE.ExtrudeGeometry(shapeOf([[0, 0], [0.22, 0.34], [0.7, 0.52], [0.95, 0.34], [0.82, 0.14], [0.5, 0.03], [0.2, -0.08]]), { depth: 0.025, bevelEnabled: false });
  latheAt(G.brass, [[0.34, 0], [0.34, 0.04], [0.12, 0.1], [0.05, 0.22], [0.09, 0.4], [0.05, 0.55], [0.045, 0.95], [0.1, 1.02]], 16, lx, 0, lz);
  G.brass.add(new THREE.SphereGeometry(0.15, 14, 10), TRS(lx, 1.14, lz));
  G.brass.add(new THREE.SphereGeometry(1, 12, 10), TRS(lx, 1.42, lz, -0.5, 0, 0, 0.13, 0.26, 0.12));
  G.brass.add(new THREE.SphereGeometry(0.075, 10, 8), TRS(lx, 1.66, lz + 0.14)); G.brass.add(new THREE.ConeGeometry(0.03, 0.1, 8), TRS(lx, 1.64, lz + 0.23, 1.9, 0, 0));
  for (const s of [-1, 1]) G.brass.add(wing, new THREE.Matrix4().makeBasis(V3(s, 0, 0), V3(0, 0.82, -0.57), V3(0, -0.57 * s, 0.82 * s)).setPosition(lx, 1.5, lz - 0.02));
  box(G.brass, lx - 0.28, 1.74, lz - 0.22, lx + 0.28, 1.77, lz + 0.05);
  // stone font with still water, near the entrance
  const fx = -3.4, fz = Z0 - 4.2;
  latheAt(G.dress, [[0.78, 0], [0.78, 0.1], [0.6, 0.18], [0.42, 0.3], [0.36, 0.5], [0.42, 0.62], [0.55, 0.68]], 8, fx, 0, fz, 0.9);
  latheAt(G.dress, [[0.5, 0.68], [0.72, 0.85], [0.86, 1.1], [0.9, 1.22], [0.94, 1.24], [0.94, 1.32], [0.84, 1.32], [0.8, 1.26], [0, 1.26]], 8, fx, 0, fz, 0.95);
  G.water.add(new THREE.CircleGeometry(0.8, 24).rotateX(-Math.PI / 2), TRS(fx, 1.275, fz));
  // altar rail
  for (const s of [-1, 1]) {
    for (let x = 1.35; x < WX0 - 0.7; x += 0.48) latheAt(G.dress, [[0.09, 0], [0.09, 0.05], [0.05, 0.1], [0.075, 0.3], [0.045, 0.5], [0.06, 0.66], [0.09, 0.7], [0.09, 0.75]], 10, s * x, 0, -Z0 + 1.9, 0.9);
    box(G.brass, Math.min(s * 1.25, s * (WX0 - 0.6)), 0.75, -Z0 + 1.85, Math.max(s * 1.25, s * (WX0 - 0.6)), 0.81, -Z0 + 1.95);
  }
  // banners hanging over the triforium, one per bay
  for (const sg of [-1, 1]) for (let i = 0; i < TB; i++) {
    const zc = ZE + (i + 0.5) * BAY, x = sg * (WX0 - 0.52), y0 = TR0 - 0.35, y1 = TR0 - 4.3, B = G.banner, d = (i + (sg > 0 ? 0 : 2)) % 4, u0 = d / 4 + 0.004, u1 = (d + 1) / 4 - 0.004;
    const q = (u, y, s, t) => B.vert(x, y, zc + sg * u, -sg, 0, 0, u0 + (u1 - u0) * s, t);
    const TL = q(-0.62, y0, 0, 1), TR = q(0.62, y0, 1, 1), BR = q(0.62, y1, 1, 0.1), C = q(0, y1 + 0.4, 0.5, 0), BL = q(-0.62, y1, 0, 0.1);   // swallow-tailed
    B.idx.push(TL, C, TR, TR, C, BR, TL, BL, C);
  }
  // wall tomb with a recumbent stone effigy, left aisle
  const tz = ZE + 5.5 * BAY, tx0 = -AX + 0.3, tx1 = -AX + 1.3, ty = 0.5, ex = -AX + 0.9, f3 = FRAME_PROF.map(p => [p[0] * 0.35, p[1] * 0.35]);
  box(G.dress, tx0, ty, tz - 1.3, tx1, ty + 0.95, tz + 1.3, 0.9, 'b'); box(G.dress, tx0 - 0.04, ty + 0.95, tz - 1.36, tx1 + 0.06, ty + 1.07, tz + 1.36);
  for (let k = -2; k <= 2; k++) sweep(G.dress, subdivide(openingPts(0.2, ty + 0.14, ty + 0.55, ty + 0.78, 4).slice(2).reverse().map(([u, v]) => V3(tx1, v, tz + k * 0.5 + u)), 0.2), V3(1, 0, 0), f3, 1, 30);
  G.dress.add(latheGeo([[0, 0], [0.13, 0.02], [0.15, 0.1], [0.12, 0.2], [0.2, 0.3], [0.27, 0.42], [0.25, 0.8], [0.22, 1.5], [0.2, 2.0], [0.14, 2.25], [0, 2.3]], 14), TRS(ex, ty + 1.24, tz + 1.05, -Math.PI / 2, 0, 0), 0.95);
  box(G.dress, ex - 0.25, ty + 1.07, tz + 0.85, ex + 0.25, ty + 1.17, tz + 1.3); box(G.dress, ex - 0.06, ty + 1.4, tz + 0.35, ex + 0.06, ty + 1.52, tz + 0.5);
  // votive candle racks behind two piers on each side
  for (const sg of [-1, 1]) for (const i of [2, 8]) {
    const x = sg * (NX + 2.0), z = ZE + i * BAY;
    for (const s of [-1, 1]) box(G.iron, x + s * 0.62 - 0.015, 0, z - 0.015, x + s * 0.62 + 0.015, 1.12, z + 0.015);
    for (const y of [0.68, 0.98]) { box(G.iron, x - 0.62, y, z - 0.11, x + 0.62, y + 0.02, z + 0.11); for (let k = 0; k < 12; k++) { const cx = x - 0.55 + k * 0.1; G.wax.add(new THREE.CylinderGeometry(0.016, 0.018, 0.07, 6), TRS(cx, y + 0.055, z)); FLAMES.push([cx, y + 0.09, z, 0.55]); } }
  }
  return { pews, L, woodTex: woodTexture(), carpetTex: carpetTexture(), bannerTex: bannerTexture() };
}
