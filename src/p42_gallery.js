// =================================================================== upper level: west gallery with the pipe organ, spiral stair towers
function buildGallery() {
  const D = GEO.dress, Wd = GEO.wood, zf = Z0 - 2.4, oz = Z0 - 0.75, pipes = [], Lg = GEO.lit;
  // west gallery: a stone screen of three arches carrying the floor, with a balustrade
  const scr = [[-WX0, 9.6]];
  for (const cx of [-3.7, 0, 3.7]) { scr.push([cx - 1.75, 9.6]); for (const q of archPts(1.75, 3.3, 10).slice(1)) scr.push([cx + q[0], 9.6 + q[1]]); scr.push([cx + 1.75, 9.6]); }
  scr.push([WX0, 9.6], [WX0, TR0 - 0.35], [-WX0, TR0 - 0.35]);
  D.add(new THREE.ExtrudeGeometry(shapeOf(scr), { depth: 0.6, bevelEnabled: false }), TRS(0, 0, zf));
  box(D, -WX0 - 0.03, TR0 - 0.35, zf, WX0 + 0.03, TR0, Z0, 0.85, 'b');
  { const y = TR0 + 0.006, q = (x, z) => GEO.galFloor.vert(x, y, z, 0, 1, 0, x / 3, z / 3); GEO.galFloor.quad(q(-WX0, Z0), q(WX0, Z0), q(WX0, zf), q(-WX0, zf)); }
  for (const x of [-5.45, -1.85, 1.85, 5.45]) shaft(D, x, zf + 0.3, 0, 9.6, 0.3, true);
  for (const cx of [-3.7, 0, 3.7]) sweep(D, subdivide(archPts(1.75, 3.3, 12).map(([u, v]) => V3(cx + u, 9.6 + v, zf)), 0.5), V3(0, 0, -1), HOOD_PROF, 1, 30, vous);
  for (let x = -WX0 + 0.3; x < WX0 - 0.2; x += 0.36) latheAt(D, [[0.07, 0], [0.07, 0.06], [0.04, 0.1], [0.075, 0.3], [0.04, 0.55], [0.06, 0.7], [0.08, 0.76]], 8, x, TR0, zf + 0.14, 0.95);
  box(D, -WX0, TR0 + 0.76, zf + 0.04, WX0, TR0 + 0.9, zf + 0.24);
  for (const x of [-5.2, -3.9, -2.6, -1.3, 1.3, 2.6, 3.9, 5.2]) { const cy = TR0 + 0.9; latheAt(GEO.brass, [[0.05, 0], [0.05, 0.012], [0.03, 0.03], [0.03, 0.05]], 8, x, cy, zf + 0.14); GEO.wax.add(new THREE.CylinderGeometry(0.026, 0.028, 0.22, 7), TRS(x, cy + 0.16, zf + 0.14)); FLAMES.push([x, cy + 0.27, zf + 0.14, 0.8]); }
  // pipe organ: carved oak cases, tall brass and tin pipes
  const tower = (cx, hw, h, n, top, mid, brass) => {
    box(Wd, cx - hw, TR0, oz - 0.5, cx + hw, TR0 + 0.95, oz + 0.5, 0.9); box(Wd, cx - hw - 0.06, TR0 + 0.95, oz - 0.56, cx + hw + 0.06, TR0 + 1.08, oz + 0.1, 1);
    box(Wd, cx - hw - 0.1, TR0 + h, oz - 0.56, cx + hw + 0.1, TR0 + h + 0.24, oz + 0.5, 1); box(Wd, cx - hw - 0.04, TR0 + h - 0.3, oz - 0.58, cx + hw + 0.04, TR0 + h - 0.06, oz - 0.5, 1);
    for (const s of [-1, 1]) { box(Wd, cx + s * hw - 0.08, TR0 + 1.08, oz - 0.52, cx + s * hw + 0.08, TR0 + h, oz + 0.4, 0.95); latheAt(Wd, [[0.1, 0], [0.15, 0.1], [0.05, 0.32], [0.1, 0.46], [0, 0.8]], 8, cx + s * hw, TR0 + h + 0.24, oz - 0.3); }
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5, d = Math.abs(t - 0.5) * 2; pipes.push({ x: cx - hw + 0.16 + t * (2 * hw - 0.32), y: TR0 + 1.08, z: oz - 0.22, r: mid * (1 - 0.45 * d), h: top * (1 - 0.3 * d) - 0.02, brass: brass ? (i & 1) === 0 : (i & 1) === 1 }); }
  };
  tower(0, 1.15, 5.5, 9, 4.3, 0.1, true); tower(-3.0, 0.85, 4.3, 7, 3.15, 0.085, false); tower(3.0, 0.85, 4.3, 7, 3.15, 0.085, false);
  tower(-1.82, 0.55, 3.1, 6, 1.95, 0.06, true); tower(1.82, 0.55, 3.1, 6, 1.95, 0.06, true);
  box(Wd, -3.9, TR0, oz - 0.4, 3.9, TR0 + 0.9, oz - 0.34, 0.85);                        // console front
  box(GEO.gilt, -0.9, TR0 + 0.35, oz - 0.52, 0.9, TR0 + 0.75, oz - 0.5, 1);
  // spiral stair towers in the two west corners of the aisles
  for (const sg of [-1, 1]) {
    const cx = sg * 10.2, cz = Z0 - 1.95, n = 66, turns = 3.25, rail = [];
    D.add(new THREE.CylinderGeometry(0.3, 0.3, TR0 + 1.1, 12), TRS(cx, (TR0 + 1.1) / 2, cz));
    latheAt(D, [[0.3, 0], [0.42, 0.1], [0.3, 0.25], [0.36, 0.5], [0.3, 0.8], [0.42, 1.0], [0, 1.2]], 12, cx, TR0 + 1.1, cz);
    for (let i = 0; i <= n; i++) {
      const a = i * turns * TAU / n, y = i * TR0 / n, c = Math.cos(a), s = Math.sin(a);
      if (i < n) D.add(new THREE.BoxGeometry(1.2, 0.12, 0.5), new THREE.Matrix4().makeRotationY(-a).setPosition(cx + c * 0.9, y, cz + s * 0.9), 0.85);
      rail.push(V3(cx + c * 1.5, y + 0.98, cz + s * 1.5));
      if (i % 2 === 0 && i < n) D.add(new THREE.CylinderGeometry(0.03, 0.03, 0.98, 5), TRS(cx + c * 1.46, y + 0.49, cz + s * 1.46));
    }
    tube(D, rail, 0.06, 6);
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.2; shaft(D, cx + Math.cos(a) * 1.74, cz + Math.sin(a) * 1.74, 0, TR0, 0.085, true); }
    const x = cx - sg * 1.62, q = (dz, dy) => Lg.vert(x, dy, cz + dz, -sg, 0, 0, 0, 0);
    for (const y of [2.4, 5.4, 8.4, 11.4]) { Lg.quad(q(-0.17, y), q(0.17, y), q(0.17, y + 0.55), q(-0.17, y + 0.55)); Lg.quad(q(-0.17, y + 0.55), q(0.17, y + 0.55), q(0, y + 0.8), q(0, y + 0.8)); }   // small lit windows
  }
  return { pipes };
}
