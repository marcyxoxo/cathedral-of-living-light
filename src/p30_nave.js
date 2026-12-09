// =================================================================== geometry accumulators
const GEO = { wall: new Geo(), dress: new Geo(), web: new Geo(), rib: new Geo(), trac: new Geo(), dark: new Geo(), cloth: new Geo(), brass: new Geo(), wax: new Geo(), wood: new Geo(), iron: new Geo(), gilt: new Geo(), spiral: new Geo(), frieze: new Geo(), pew: new Geo(), banner: new Geo(), water: new Geo(), statue: new Geo(), statueDark: new Geo(), statueSkin: new Geo(), statueGold: new Geo(), sculpt: new Geo(), bronze: new Geo(), rope: new Geo(), plinth: new Geo(), basin: new Geo(), pierPaint: [new Geo(), new Geo(), new Geo()], lit: new Geo(), galFloor: new Geo(), door: new Geo(), tymp: new Geo(), chair: new Geo(), angel: [new Geo(), new Geo(), new Geo(), new Geo()] };
const WINDOWS = [];                       // every glazed opening: { W, n, L, kind, sg, i, glassD, sun }
const FLAMES = [];                        // candle flames: [x, y, z, scale]
const SUN_SIDE = 1;                       // +1 : the sun stands to the right (+x)
const CLER = { a: 1.35, Hs: CL1 - 3.9 - CL0, H: CL1 - CL0 };   // clerestory light (sill at CL0)
const AISLE = { a: 1.4, Hs: 5.0, H: 7.6 };                    // aisle light (sill at 3.0)
const APSE = { a: 1.1, Hs: 22.0, H: 26.4 };                    // apse light (sill at 5.2)
const clampX = (a, b) => [Math.min(a, b), Math.max(a, b)];

function buildNave() {
  const PN = profile(WX0, VA - VS, 14), PA = profile(AISLE_HW, AA - AS, 10);
  const aa = BAY / 2 - 1.05, TOP = VA + 0.6, archRise = 3.7;
  // one bay of the nave wall (local z', y), with triforium openings and the clerestory light
  const ws = [[-3.5, ARC_Y], [-3.5, TOP], [3.5, TOP], [3.5, ARC_Y], [aa, ARC_Y]], ar = archPts(aa, archRise, 14);
  for (let i = ar.length - 2; i >= 1; i--) ws.push([ar[i][0], ARC_Y + ar[i][1]]);
  ws.push([-aa, ARC_Y]);
  const wallShape = shapeOf(ws);
  for (const off of [-2.1, 0, 2.1]) wallShape.holes.push(pathOf(openingPts(GAL.a, TR0, TR0 + GAL.Hs, TR0 + GAL.H, 8).map(([u, v]) => [u + off, v])));     // gallery arches
  wallShape.holes.push(pathOf(openingPts(CLER.a, 0, CLER.Hs, CLER.H, 12).map(([u, v]) => [u, CL0 + v])));
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: WT, bevelEnabled: false });
  const aisleShape = shapeOf([[-3.5, 0], [3.5, 0], [3.5, TR1 + 0.4], [-3.5, TR1 + 0.4]]);
  aisleShape.holes.push(pathOf(openingPts(AISLE.a, 3.0, 3.0 + AISLE.Hs, 3.0 + AISLE.H, 10)));
  aisleShape.holes.push(pathOf(openingPts(GALW.a, TR0 + GALW.sill, TR0 + GALW.sill + GALW.Hs, TR0 + GALW.sill + GALW.H, 10)));
  const aisleGeo = new THREE.ExtrudeGeometry(aisleShape, { depth: AWT, bevelEnabled: false });
  const fr = FRAME_PROF.map(p => [p[0] * 0.6, p[1] * 0.6]);

  for (const sg of [-1, 1]) {
    const M = new THREE.Matrix4().makeBasis(V3(0, 0, sg), V3(0, 1, 0), V3(sg, 0, 0)), n = V3(-sg, 0, 0);
    for (let i = 0; i < TB; i++) {
      const zc = ZE + (i + 0.5) * BAY;
      GEO.wall.add(wallGeo, M.clone().setPosition(sg * WX0, 0, zc));
      GEO.wall.add(aisleGeo, M.clone().setPosition(sg * AX, 0, zc));
      // arcade arch
      sweep(GEO.dress, subdivide(archPts(aa, archRise, 14).map(([u, v]) => V3(sg * NX, ARC_Y + v, zc + u)), 0.5), V3(1, 0, 0), ARCADE_PROF, 1, 35, vous);
      // triforium: moulded openings, colonnettes
      const Wt = (u, v, d) => V3(sg * (WX0 - d), v, zc + sg * u);
      for (const off of [-2.1, 0, 2.1]) {
        sweep(GEO.dress, subdivide(openingPts(GAL.a, TR0, TR0 + GAL.Hs, TR0 + GAL.H, 8).map(([u, v]) => Wt(u + off, v, 0)), 0.4), n, FRAME_PROF.map(p => [p[0] * 0.9, p[1] * 0.9]), 1, 30, vous);
        // carved stone balustrade across the foot of the arch, with candles on its rail
        const bx = sg * (WX0 + 0.22), b0 = Math.min(zc + sg * (off - GAL.a), zc + sg * (off + GAL.a)), b1 = Math.max(zc + sg * (off - GAL.a), zc + sg * (off + GAL.a));
        for (let j = 0; j < 5; j++) latheAt(GEO.dress, [[0.07, 0], [0.07, 0.06], [0.04, 0.1], [0.075, 0.3], [0.04, 0.55], [0.06, 0.7], [0.08, 0.76]], 8, bx, TR0, zc + sg * (off - 0.56 + j * 0.28), 0.95);
        box(GEO.dress, bx - 0.1, TR0 + 0.76, b0, bx + 0.1, TR0 + 0.9, b1, 0.95); box(GEO.dress, bx - 0.1, TR0, b0, bx + 0.1, TR0 + 0.08, b1, 0.9);
        if (off !== 0) for (const du of [-0.36, 0.36]) { const cz = zc + sg * (off + du), cy = TR0 + 0.9; latheAt(GEO.brass, [[0.05, 0], [0.05, 0.012], [0.03, 0.03], [0.03, 0.05]], 8, bx, cy, cz); GEO.wax.add(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 7), TRS(bx, cy + 0.15, cz)); FLAMES.push([bx, cy + 0.25, cz, 0.7]); }
      }
      for (const off of [-3.15, -1.05, 1.05, 3.15]) shaft(GEO.dress, sg * (WX0 - 0.16), zc + sg * off, TR0 - 0.1, TR0 + GAL.Hs - CAP_H * 0.09, 0.09);
      // blind arcade along the aisle wall, hood mould over the arcade arch
      const Wb = (u, v, d) => V3(sg * (AX - d), v, zc + sg * u), fr2 = FRAME_PROF.map(p => [p[0] * 0.7, p[1] * 0.7]);
      const niche = new THREE.ShapeGeometry(shapeOf(openingPts(0.86, 0.82, 1.45, 2.5, 6)));
      for (let k = 0; k < 4; k++) {
        const off = -2.7 + k * 1.8;
        sweep(GEO.dress, subdivide(openingPts(0.9, 0.78, 1.45, 2.55, 6).slice(2).map(([u, v]) => Wb(u + off, v, 0)), 0.3), n, fr2, 1, 30, vous);
        GEO.dark.add(niche, new THREE.Matrix4().makeBasis(V3(0, 0, -sg), V3(0, 1, 0), n).setPosition(sg * (AX - 0.05), 0, zc + sg * off), 0.55);
      }
      for (const off of [-1.8, 0, 1.8]) shaft(GEO.dress, sg * (AX - 0.11), zc + sg * off, 0.78, 1.45 - CAP_H * 0.055, 0.055);
      sweep(GEO.dress, subdivide(archPts(aa, archRise, 14).map(([u, v]) => V3(sg * WX0, ARC_Y + v, zc + u)), 0.5), n, HOOD_PROF, 1, 30, vous);
      // clerestory light
      const Wc = (u, v, d) => V3(sg * (WX0 - d), CL0 + v, zc + sg * u), Lc = windowLayout(CLER.a, CLER.Hs, CLER.H, (i % 3 === 1) ? 'butterfly' : 'lancets2');
      windowFrame(GEO.dress, Wc, n, Lc); tracery(GEO.trac, (u, v) => Wc(u, v, -1.05), n, Lc);
      WINDOWS.push({ W: Wc, n, L: Lc, kind: 'cler', sg, i, glassD: -1.05, sun: sg === SUN_SIDE });
      // aisle light
      const Wa = (u, v, d) => V3(sg * (AX - d), 3.0 + v, zc + sg * u), La = windowLayout(AISLE.a, AISLE.Hs, AISLE.H, i % 4 === 2 ? 'butterfly' : 'lancets2');
      windowFrame(GEO.dress, Wa, n, La); tracery(GEO.trac, (u, v) => Wa(u, v, -0.6), n, La);
      WINDOWS.push({ W: Wa, n, L: La, kind: 'aisle', sg, i, glassD: -0.6, sun: sg === SUN_SIDE });
      // gallery light in the outer wall, above the aisle
      const Wg = (u, v, d) => V3(sg * (AX - d), TR0 + GALW.sill + v, zc + sg * u), Lg = windowLayout(GALW.a, GALW.Hs, GALW.H, 'lancets2');
      windowFrame(GEO.dress, Wg, n, Lg); tracery(GEO.trac, (u, v) => Wg(u, v, -0.6), n, Lg);
      WINDOWS.push({ W: Wg, n, L: Lg, kind: 'gallery', sg, i, glassD: -0.6, sun: sg === SUN_SIDE });
      // vaults
      vaultBay(GEO.web, GEO.rib, 0, zc, WX0, BAY / 2, VS, PN, { rows: 10 }); angelBoss(GEO.rib, 0, VA - 0.1, zc, 1.15);
      vaultBay(GEO.web, GEO.rib, sg * (NX + 0.8 + AISLE_HW), zc, AISLE_HW, BAY / 2, AS, PA, { rows: 6, tr: [0.3, 0.34], wr: [0.18, 0.2], dr: [0.2, 0.24], boss: 0.7 });
    }
    // string courses, triforium back wall, aisle bench and sill course
    for (const y of [TR0 - 0.2, TR1 + 0.3]) sweep(GEO.dress, [V3(sg * WX0, y, ZE), V3(sg * WX0, y, Z0)], V3(0, -sg, 0), rollProf(0.3, 0.2));
    sweep(GEO.dress, [V3(sg * AX, 2.72, ZE), V3(sg * AX, 2.72, Z0)], V3(0, -sg, 0), rollProf(0.24, 0.16));
    const gx = clampX(sg * (WX0 + 0.03), sg * (AX + AWT));
    box(GEO.dress, gx[0], TR0 - 0.3, ZE, gx[1], TR0, Z0, 0.85, 'b');          // gallery floor over the aisle vault
    box(GEO.dress, gx[0], TR1, ZE, gx[1], TR1 + 0.3, Z0, 0.8);                // gallery ceiling
    { const x0 = Math.min(sg * WX1, sg * AX), x1 = Math.max(sg * WX1, sg * AX), y = TR0 + 0.006, q = (x, z) => GEO.galFloor.vert(x, y, z, 0, 1, 0, x / 3, z / 3); GEO.galFloor.quad(q(x0, Z0), q(x1, Z0), q(x1, ZE), q(x0, ZE)); }      // marble floor
    const wb = clampX(sg * (AX - 0.3), sg * AX);
    box(GEO.wall, wb[0], 0, ZE, wb[1], 0.5, Z0, 0.85, 'b');
    // piers, vaulting shafts, responds
    for (let i = 0; i <= TB; i++) {
      const z = ZE + i * BAY;
      pier(GEO.dress, sg * NX, z, 1, ARC_Y, (i + (sg > 0 ? 1 : 0)) % 3);
      corbel(GEO.dress, sg * (WX0 - 0.34), VS - 0.2, z, -sg, 0, 1.0);
      shaft(GEO.dress, sg * (WX0 - 0.10), z, ARC_Y, VS - CAP_H * 0.27, 0.27, false);
      for (const dz of [-0.36, 0.36]) GEO.dress.add(new THREE.CylinderGeometry(0.15, 0.15, VS - 0.46 - ARC_Y, 10, 1, true), TRS(sg * (WX0 - 0.06), (VS - 0.46 + ARC_Y) / 2, z + dz));
      latheAt(GEO.dress, [[0.27, -0.07], [0.33, -0.045], [0.33, 0.045], [0.27, 0.07]], 14, sg * (WX0 - 0.10), VS - 5.1, z, 0.95);
      shaft(GEO.dress, sg * (NX + 0.8), z, ARC_Y, AS - CAP_H * 0.27, 0.27, false);
      shaft(GEO.dress, sg * (AX - 0.05), z, 0, AS - CAP_H * 0.24, 0.24, true);
    }
  }
}
