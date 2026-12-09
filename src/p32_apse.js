// =================================================================== apse, sanctuary, west wall, floor
function buildApse() {
  const R = WX0, cen = V3(0, 0, ZE), verts = [], TOP = VA + 0.6, h = VA - VS, PN = profile(WX0, h, 12);
  for (let k = 0; k <= 5; k++) { const ph = (-90 + 36 * k) * Math.PI / 180; verts.push(V3(R * Math.sin(ph), 0, ZE - R * Math.cos(ph))); }
  const sl = verts[0].distanceTo(verts[1]), Pw = profile(sl / 2, h, 10);
  const shape = shapeOf([[-sl / 2 - 0.12, 0], [sl / 2 + 0.12, 0], [sl / 2 + 0.12, TOP], [-sl / 2 - 0.12, TOP]]);
  shape.holes.push(pathOf(openingPts(APSE.a, 5.2, 5.2 + APSE.Hs, 5.2 + APSE.H, 12)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: WT, bevelEnabled: false });
  // reredos: slab with three blind arches per side, dark backing
  const rs = shapeOf([[-sl / 2, CHANCEL_Y], [sl / 2, CHANCEL_Y], [sl / 2, 4.95], [-sl / 2, 4.95]]);
  for (let k = -1; k <= 1; k++) rs.holes.push(pathOf(openingPts(0.36, CHANCEL_Y + 0.7, 3.3, 4.0, 6).map(([u, v]) => [u + k * 1.02, v])));
  const rgeo = new THREE.ExtrudeGeometry(rs, { depth: 0.5, bevelEnabled: false });
  const back = new THREE.PlaneGeometry(sl, 3.5);
  for (let k = 0; k < 5; k++) {
    const A = verts[k], B = verts[k + 1], mid = A.clone().add(B).multiplyScalar(0.5), nout = mid.clone().sub(cen).setY(0).normalize(), n = nout.clone().negate(), ud = V3(0, 1, 0).cross(n).normalize();
    GEO.wall.add(geo, new THREE.Matrix4().makeBasis(ud, V3(0, 1, 0), nout).setPosition(mid.x, 0, mid.z));
    GEO.wall.add(rgeo, new THREE.Matrix4().makeBasis(ud, V3(0, 1, 0), n).setPosition(mid.x, 0, mid.z));
    GEO.dark.add(back, new THREE.Matrix4().makeBasis(ud, V3(0, 1, 0), n).setPosition(mid.x + n.x * 0.05, 2.35, mid.z + n.z * 0.05), 0.5);
    GEO.dress.add(new THREE.BoxGeometry(sl + 0.3, 0.26, 0.74), new THREE.Matrix4().makeBasis(ud, V3(0, 1, 0), n).setPosition(mid.x + n.x * 0.37, 5.08, mid.z + n.z * 0.37));
    for (let q = 0; q < 4; q++) { const u = -sl / 2 + q * sl / 3; GEO.dress.add(new THREE.ConeGeometry(0.11, 0.72, 4), TRS(mid.x + ud.x * u + n.x * 0.36, 5.56, mid.z + ud.z * u + n.z * 0.36, 0, Math.atan2(ud.x, ud.z), 0), 0.95); }
    // apse light
    const W = (u, v, d) => V3(mid.x + ud.x * u + n.x * d, 5.2 + v, mid.z + ud.z * u + n.z * d), L = windowLayout(APSE.a, APSE.Hs, APSE.H, 'lancets3');
    windowFrame(GEO.dress, W, n, L); tracery(GEO.trac, (u, v) => W(u, v, -1.05), n, L);
    WINDOWS.push({ W, n, L, kind: 'apse', sg: 0, i: k, glassD: -1.05, sun: true });
    // formeret over the side
    sweep(GEO.rib, Pw.pts.map(([t, y]) => V3(mid.x + ud.x * t * sl / 2, VS + y, mid.z + ud.z * t * sl / 2)), n, rollProf(0.24, 0.26), 1, 40, goldEdge);
    // severy: rows are scaled copies of the wall arch whose springing rises along the ribs
    const rows = 10, cols = 21, pos = [], col = [], idx = [];
    for (let j = 0; j <= rows; j++) {
      const s = j / rows, yEnd = VS + PN.y(1 - s);
      for (let i = 0; i < cols; i++) {
        const t = -1 + 2 * i / (cols - 1), k2 = 1 - s;
        pos.push((mid.x + ud.x * t * sl / 2) * k2, yEnd + (VA - yEnd) * Pw.y(t) / h, ZE + (mid.z - ZE + ud.z * t * sl / 2) * k2);
        const ao = 1 - 0.3 * smooth(0.7, 1, Math.max(Math.abs(t), 1) * k2); col.push(ao, ao, ao);
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, b = a + cols; idx.push(a, b, b + 1, a, b + 1, a + 1); }
    const sv = new THREE.BufferGeometry();
    sv.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sv.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sv.setIndex(idx); sv.computeVertexNormals();
    let ny = 0; const nn = sv.attributes.normal; for (let i = 0; i < nn.count; i++) ny += nn.getY(i);
    if (ny > 0) { const ix = sv.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } sv.computeVertexNormals(); }
    GEO.web.add(sv);
  }
  // radial ribs and the shafts that carry them
  for (let k = 1; k <= 4; k++) {
    const dv = cen.clone().sub(verts[k]).setY(0), len = dv.length(); dv.normalize();
    sweep(GEO.rib, PN.pts.slice(0, PN.pts.length / 2 + 1).map(([t, y]) => V3(verts[k].x + dv.x * len * (t + 1), VS + y, verts[k].z + dv.z * len * (t + 1))), V3(0, 1, 0).cross(dv), rollProf(0.26, 0.3), 1, 40, goldEdge);
    shaft(GEO.dress, verts[k].x * 0.975, ZE + (verts[k].z - ZE) * 0.975, CHANCEL_Y, VS - CAP_H * 0.28, 0.28, true);
  }
  boss(GEO.rib, 0, VA, ZE, 1.3);

  // sanctuary platform, steps, altar
  box(GEO.dress, -WX0, 0, ZE - 6.4, WX0, CHANCEL_Y, -Z0 + 0.4, 0.9, 'b');
  box(GEO.dress, -WX0, 0, -Z0 + 0.4, WX0, 0.4, -Z0 + 0.8, 0.9, 'b');
  box(GEO.dress, -WX0, 0, -Z0 + 0.8, WX0, 0.2, -Z0 + 1.2, 0.9, 'b');
  const az = -Z0 - 1.6, ay = CHANCEL_Y, f4 = FRAME_PROF.map(p => [p[0] * 0.4, p[1] * 0.4]);
  box(GEO.dress, -1.8, ay, az - 0.62, 1.8, ay + 0.14, az + 0.62, 0.85, 'b');
  box(GEO.dress, -1.6, ay + 0.14, az - 0.5, 1.6, ay + 0.9, az + 0.5, 0.95, 'b');
  box(GEO.dress, -1.78, ay + 0.9, az - 0.6, 1.78, ay + 1.04, az + 0.6, 1);
  for (let k = -2; k <= 2; k++) sweep(GEO.dress, openingPts(0.22, ay + 0.26, ay + 0.6, ay + 0.8, 5).map(([u, v]) => V3(k * 0.6 + u, v, az + 0.5)), V3(0, 0, 1), f4, 1, 30);
  box(GEO.cloth, -1.82, ay + 1.04, az - 0.64, 1.82, ay + 1.065, az + 0.64);
  box(GEO.cloth, -1.82, ay + 0.62, az + 0.64, 1.82, ay + 1.065, az + 0.655);
  box(GEO.cloth, -1.82, ay + 0.62, az - 0.655, 1.82, ay + 1.065, az - 0.64);
  box(GEO.brass, -1.82, ay + 0.58, az + 0.64, 1.82, ay + 0.62, az + 0.66);
  // tall floor candlesticks flanking the altar
  for (const [x, h] of [[-3.4, 1.5], [-2.9, 1.75], [-2.4, 2.0], [2.4, 2.0], [2.9, 1.75], [3.4, 1.5]]) {
    latheAt(GEO.brass, [[0.16, 0], [0.16, 0.03], [0.06, 0.08], [0.035, 0.2], [0.07, 0.34], [0.035, 0.5], [0.03, h - 0.12], [0.08, h - 0.04], [0.08, h], [0.04, h]], 12, x, ay, az + 0.2);
    GEO.wax.add(new THREE.CylinderGeometry(0.03, 0.032, 0.42, 8), TRS(x, ay + h + 0.21, az + 0.2));
    FLAMES.push([x, ay + h + 0.42, az + 0.2, 1.3]);
  }
  // the bloom hovers above a low circular basin at the centre of the sanctuary; its still surface catches the light
  const py = CHANCEL_Y, pz = SANCT_Z;
  latheAt(GEO.dress, [[3.25, 0], [3.25, 0.14], [3.1, 0.2], [3.06, 0.34], [3.14, 0.4], [3.14, 0.48], [3.02, 0.5], [2.94, 0.46], [2.9, 0.3], [0, 0.3]], 64, 0, py, pz, 0.92);
  latheAt(GEO.gilt, [[3.13, 0.47], [3.2, 0.485], [3.2, 0.52], [3.13, 0.52]], 64, 0, py, pz, 1);
  for (let k = 0; k < 32; k++) { const a = k * TAU / 32; latheAt(GEO.dress, [[0.07, 0], [0.07, 0.05], [0.04, 0.09], [0.075, 0.2], [0.04, 0.3], [0.06, 0.34], [0, 0.36]], 8, Math.cos(a) * 3.2, py + 0.13, pz + Math.sin(a) * 3.2, 0.95); }      // a ring of small balusters on the step
  { const y = py + 0.44, q = (r, a) => GEO.basin.vert(Math.cos(a) * r, y, pz + Math.sin(a) * r, 0, 1, 0, 0.5 + 0.5 * Math.cos(a) * r / 2.9, 0.5 + 0.5 * Math.sin(a) * r / 2.9), c = GEO.basin.vert(0, y, pz, 0, 1, 0, 0.5, 0.5); for (let k = 0; k < 48; k++) GEO.basin.idx.push(c, q(2.92, (k + 1) * TAU / 48), q(2.92, k * TAU / 48)); }
  return { flower: V3(0, py + 8.6, pz) };
}

function buildWest() {
  const W = AX + AWT, TOP = VA + 0.6, shape = shapeOf([[-W, 0], [W, 0], [W, TOP], [-W, TOP]]);
  shape.holes.push(pathOf(openingPts(1.9, 0, 4.8, 8.4, 10)));
  shape.holes.push(pathOf(arcPts(0, ROSE_Y, 3.2, TAU, 0, 48)));
  GEO.wall.add(new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false }), TRS(0, 0, Z0));
  // portal: three receding orders with jamb shafts, oak doors with iron straps
  const n = V3(0, 0, -1), pp = [[-0.1, 0.7], [0.1, 0.7], [0.1, 0.45], [0.35, 0.45], [0.35, 0.2], [0.6, 0.2], [0.6, 0], [0, 0]];
  const po = openingPts(1.9, 0, 4.8, 8.4, 12).slice(2).reverse(); po.unshift([-1.9, 0]); po.push([1.9, 0]);     // up the left jamb, over the arch, down the right jamb
  sweep(GEO.dress, subdivide(po, 0.5).map(([u, v]) => V3(u, v, Z0)), n, pp, 1, 30, vous);
  for (const u of [1.81, 1.61, 1.36]) for (const s of [-1, 1]) shaft(GEO.dress, s * u, Z0 - (u > 1.7 ? 0.69 : u > 1.5 ? 0.44 : 0.19), 0, 4.8 - CAP_H * 0.09, 0.09, true);
  box(GEO.wood, -1.9, 0, Z0 + 0.55, 1.9, 8.4, Z0 + 0.7, 0.8, 'b');
  for (const y of [1.0, 2.6, 4.2]) for (const s of [-1, 1]) box(GEO.iron, s * 0.04, y, Z0 + 0.53, s * 1.7, y + 0.09, Z0 + 0.55);
  box(GEO.iron, -0.03, 0, Z0 + 0.53, 0.03, 8.4, Z0 + 0.55);
  // rose window
  const Rw = 3.2, Wf = (u, v, d) => V3(-u, ROSE_Y + v, Z0 - d), wd = -0.9;      // seen from inside, the viewer's right is -x
  const ring = (r, bw, bd, n2 = 40) => sweep(GEO.trac, arcPts(0, 0, r, 0, TAU, n2).map(([u, v]) => Wf(u, v, wd)), n, BAR(bw, bd), 1, 30);
  ring(Rw - 0.07, 0.16, 0.3); ring(1.2, 0.12, 0.22);
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8, c = Math.cos(a), s = Math.sin(a), a2 = a + TAU / 16;
    sweep(GEO.trac, [Wf(c * 1.2, s * 1.2, wd), Wf(c * (Rw - 0.08), s * (Rw - 0.08), wd)], n, BAR(0.11, 0.2), 1, 30);
    sweep(GEO.trac, arcPts(Math.cos(a2) * 2.35, Math.sin(a2) * 2.35, 0.7, a2 - 1.25, a2 + 1.25, 8).map(([u, v]) => Wf(u, v, wd)), n, BAR(0.07, 0.14), 1, 30);
  }
  for (let k = 0; k < 4; k++) { const th = k * TAU / 2 + Math.PI / 4; sweep(GEO.trac, arcPts(Math.cos(th) * 0.6, Math.sin(th) * 0.6, 0.57, th - Math.PI / 2, th + Math.PI / 2, 8).map(([u, v]) => Wf(u, v, wd)), n, BAR(0.07, 0.14), 1, 30); }
  sweep(GEO.dress, arcPts(0, 0, Rw, TAU, 0, 48).map(([u, v]) => Wf(u, v, 0)), n, FRAME_PROF.map(p => [p[0] * 1.3, p[1] * 1.3]), 1, 30, vous);
  WINDOWS.push({ W: Wf, n, L: { a: Rw, H: 2 * Rw, type: 'rose' }, kind: 'rose', sg: 0, i: 0, glassD: wd, sun: false });
  // east walls of the aisles, each with a small lancet pair
  for (const sg of [-1, 1]) {
    const sh = shapeOf([[WX1, 0], [AX + AWT, 0], [AX + AWT, TR1 + 0.4], [WX1, TR1 + 0.4]]);
    sh.holes.push(pathOf(openingPts(0.6, 3.6, 6.6, 8.1, 8).map(([u, v]) => [(WX1 + AX) / 2 + u, v])));
    GEO.wall.add(new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }), new THREE.Matrix4().makeBasis(V3(sg, 0, 0), V3(0, 1, 0), V3(0, 0, -1)).setPosition(0, 0, ZE));
    const Wl = (u, v, d) => V3(sg * (WX1 + AX) / 2 + u, 3.6 + v, ZE + d), nl = V3(0, 0, 1), L = windowLayout(0.6, 3.0, 4.5, 'lancets2');
    windowFrame(GEO.dress, Wl, nl, L); tracery(GEO.trac, (u, v) => Wl(u, v, -0.85), nl, L);
    WINDOWS.push({ W: Wl, n: nl, L, kind: 'east', sg, i: 0, glassD: -0.85, sun: true });
  }
}

function buildFloor() {
  const quad = (G, x0, x1, z0, z1, y) => {
    const a = G.vert(x0, y, z1, 0, 1, 0, x0 / 6, z1 / 6), b = G.vert(x1, y, z1, 0, 1, 0, x1 / 6, z1 / 6), c = G.vert(x1, y, z0, 0, 1, 0, x1 / 6, z0 / 6), d = G.vert(x0, y, z0, 0, 1, 0, x0 / 6, z0 / 6);
    G.quad(a, b, c, d);
  };
  const G = new Geo(), S = new Geo();
  quad(G, -AX - AWT, AX + AWT, ZE - 6.4, Z0 + 1.6, 0);
  quad(S, -WX0, WX0, ZE - 6.4, -Z0 + 0.4, CHANCEL_Y + 0.03);
  return { floor: G.build(), sanct: S.build() };
}
