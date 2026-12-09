# Stage 5 patch: upper gallery (tribune), west organ gallery, stair towers, corbels, angel bosses, G key
import re

def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

# ---------------- constants: three tiers (arcade, gallery, clerestory), taller nave
sub('src/p10_core.js', "const TR0 = 13.0, TR1 = 16.2;              // triforium band", "const TR0 = 14.3, TR1 = 20.0;              // gallery (tribune) floor / ceiling")
sub('src/p10_core.js', "const CL0 = 17.2, CL1 = 28.0;              // clerestory sill / apex", "const CL0 = 20.8, CL1 = 32.0;              // clerestory sill / apex")
sub('src/p10_core.js', "const VS = 22.0, VA = 30.8;                // nave vault springing / apex", "const VS = 25.6, VA = 34.8;                // nave vault springing / apex\nconst GAL = { a: 0.75, Hs: 3.7, H: 5.3 };           // gallery arch (sill at TR0): half width, springing, apex\nconst GALW = { a: 1.15, Hs: 3.1, H: 4.5, sill: 1.2 };  // gallery window in the outer wall\nconst ROSE_Y = 24.6;                              // west rose centre")

# ---------------- parts: angel boss wings + head, corbel
s = open('src/p20_parts.js', encoding='utf-8').read()
a = "// quadripartite rib vault over a rectangle"
assert a in s
s = s.replace(a, """// carved angel boss: wings and a haloed head added under the boss of a rib crossing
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
""" + a, 1)
open('src/p20_parts.js', 'w', encoding='utf-8', newline='').write(s)

# ---------------- nave: gallery arches, balustrades, gallery windows, slabs, corbels, bosses
p = 'src/p30_nave.js'
sub(p, "statueGold: new Geo(),", "statueGold: new Geo(), lit: new Geo(),")
sub(p, "const APSE = { a: 1.1, Hs: 18.6, H: 22.6 };", "const APSE = { a: 1.1, Hs: 22.0, H: 26.4 };")
sub(p, "  for (let k = 0; k < 4; k++) wallShape.holes.push(pathOf(openingPts(0.52, TR0, TR0 + 1.55, TR0 + 2.3, 6).map(([u, v]) => [u - 2.1 + k * 1.4, v])));",
       "  for (const off of [-2.1, 0, 2.1]) wallShape.holes.push(pathOf(openingPts(GAL.a, TR0, GAL.Hs, GAL.H, 8).map(([u, v]) => [u + off, v])));     // gallery arches")
sub(p, "const aisleShape = shapeOf([[-3.5, 0], [3.5, 0], [3.5, AA + 0.6], [-3.5, AA + 0.6]]);", "const aisleShape = shapeOf([[-3.5, 0], [3.5, 0], [3.5, TR1 + 0.4], [-3.5, TR1 + 0.4]]);")
sub(p, "  aisleShape.holes.push(pathOf(openingPts(AISLE.a, 3.0, 3.0 + AISLE.Hs, 3.0 + AISLE.H, 10)));", "  aisleShape.holes.push(pathOf(openingPts(AISLE.a, 3.0, 3.0 + AISLE.Hs, 3.0 + AISLE.H, 10)));\n  aisleShape.holes.push(pathOf(openingPts(GALW.a, TR0 + GALW.sill, TR0 + GALW.sill + GALW.Hs, TR0 + GALW.sill + GALW.H, 10)));")
sub(p, """      for (let k = 0; k < 4; k++) sweep(GEO.dress, subdivide(openingPts(0.52, TR0, TR0 + 1.55, TR0 + 2.3, 6).map(([u, v]) => Wt(u - 2.1 + k * 1.4, v, 0)), 0.36), n, fr, 1, 30, vous);
      for (let k = 0; k < 5; k++) shaft(GEO.dress, sg * (WX0 - 0.14), zc - 2.8 + k * 1.4, TR0 - 0.1, TR0 + 1.55 - CAP_H * 0.075, 0.075);""",
"""      for (const off of [-2.1, 0, 2.1]) {
        sweep(GEO.dress, subdivide(openingPts(GAL.a, TR0, GAL.Hs, GAL.H, 8).map(([u, v]) => Wt(u + off, v, 0)), 0.4), n, FRAME_PROF.map(p => [p[0] * 0.9, p[1] * 0.9]), 1, 30, vous);
        // carved stone balustrade across the foot of the arch, with candles on its rail
        const bx = sg * (WX0 + 0.22), b0 = Math.min(zc + sg * (off - GAL.a), zc + sg * (off + GAL.a)), b1 = Math.max(zc + sg * (off - GAL.a), zc + sg * (off + GAL.a));
        for (let j = 0; j < 5; j++) latheAt(GEO.dress, [[0.07, 0], [0.07, 0.06], [0.04, 0.1], [0.075, 0.3], [0.04, 0.55], [0.06, 0.7], [0.08, 0.76]], 8, bx, TR0, zc + sg * (off - 0.56 + j * 0.28), 0.95);
        box(GEO.dress, bx - 0.1, TR0 + 0.76, b0, bx + 0.1, TR0 + 0.9, b1, 0.95); box(GEO.dress, bx - 0.1, TR0, b0, bx + 0.1, TR0 + 0.08, b1, 0.9);
        if (off !== 0) for (const du of [-0.36, 0.36]) { const cz = zc + sg * (off + du), cy = TR0 + 0.9; latheAt(GEO.brass, [[0.05, 0], [0.05, 0.012], [0.03, 0.03], [0.03, 0.05]], 8, bx, cy, cz); GEO.wax.add(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 7), TRS(bx, cy + 0.15, cz)); FLAMES.push([bx, cy + 0.25, cz, 0.7]); }
      }
      for (const off of [-3.15, -1.05, 1.05, 3.15]) shaft(GEO.dress, sg * (WX0 - 0.16), zc + sg * off, TR0 - 0.1, TR0 + GAL.Hs - CAP_H * 0.09, 0.09);""")
sub(p, "      WINDOWS.push({ W: Wa, n, L: La, kind: 'aisle', sg, i, glassD: -0.6, sun: sg === SUN_SIDE });",
"""      WINDOWS.push({ W: Wa, n, L: La, kind: 'aisle', sg, i, glassD: -0.6, sun: sg === SUN_SIDE });
      // gallery light in the outer wall, above the aisle
      const Wg = (u, v, d) => V3(sg * (AX - d), TR0 + GALW.sill + v, zc + sg * u), Lg = windowLayout(GALW.a, GALW.Hs, GALW.H, 'lancets2');
      windowFrame(GEO.dress, Wg, n, Lg); tracery(GEO.trac, (u, v) => Wg(u, v, -0.6), n, Lg);
      WINDOWS.push({ W: Wg, n, L: Lg, kind: 'gallery', sg, i, glassD: -0.6, sun: sg === SUN_SIDE });""")
sub(p, "      vaultBay(GEO.web, GEO.rib, 0, zc, WX0, BAY / 2, VS, PN, { rows: 10 });", "      vaultBay(GEO.web, GEO.rib, 0, zc, WX0, BAY / 2, VS, PN, { rows: 10 }); angelBoss(GEO.rib, 0, VA - 0.1, zc, 1.15);")
sub(p, """    const bx = clampX(sg * (WX1 + 0.02), sg * (WX1 + 0.3));
    box(GEO.dark, bx[0], TR0 - 0.3, ZE, bx[1], TR1 + 0.4, Z0, 0.5);""",
"""    const gx = clampX(sg * WX0, sg * (AX + AWT));
    box(GEO.dress, gx[0], TR0 - 0.3, ZE, gx[1], TR0, Z0, 0.85, 'b');          // gallery floor over the aisle vault
    box(GEO.dress, gx[0], TR1, ZE, gx[1], TR1 + 0.3, Z0, 0.8);                // gallery ceiling""")
sub(p, "      latheAt(GEO.dress, [[0.27, -0.07], [0.33, -0.045], [0.33, 0.045], [0.27, 0.07]], 14, sg * (WX0 - 0.10), 16.9, z, 0.95);", "      latheAt(GEO.dress, [[0.27, -0.07], [0.33, -0.045], [0.33, 0.045], [0.27, 0.07]], 14, sg * (WX0 - 0.10), VS - 5.1, z, 0.95);")
sub(p, "      pier(GEO.dress, sg * NX, z, 1, ARC_Y, i % 2 === 0);", "      pier(GEO.dress, sg * NX, z, 1, ARC_Y, i % 2 === 0);\n      corbel(GEO.dress, sg * (WX0 - 0.34), VS - 0.2, z, -sg, 0, 1.0);")

# ---------------- west wall: rose higher, aisle east walls up to the gallery
p = 'src/p32_apse.js'
sub(p, "shape.holes.push(pathOf(arcPts(0, 19.2, 3.2, TAU, 0, 48)));", "shape.holes.push(pathOf(arcPts(0, ROSE_Y, 3.2, TAU, 0, 48)));")
sub(p, "Wf = (u, v, d) => V3(-u, 19.2 + v, Z0 - d)", "Wf = (u, v, d) => V3(-u, ROSE_Y + v, Z0 - d)")
sub(p, "const sh = shapeOf([[WX1, 0], [AX + AWT, 0], [AX + AWT, AA + 0.6], [WX1, AA + 0.6]]);", "const sh = shapeOf([[WX1, 0], [AX + AWT, 0], [AX + AWT, TR1 + 0.4], [WX1, TR1 + 0.4]]);")

# ---------------- painted panels in the gallery
p = 'src/p36_paint.js'
sub(p, "    quad(sg > 0 ? 1 : 3, (a, b, d) => V3(sg * 8.75 + a, b, ZE + d), V3(0, 0, 1), 0, 3.6, 2.4, 4.0);",
       "    quad(sg > 0 ? 1 : 3, (a, b, d) => V3(sg * 8.75 + a, b, ZE + d), V3(0, 0, 1), 0, 3.6, 2.4, 4.0);\n    for (let i = 0; i < TB; i++) for (const u of [-2.45, 2.45]) quad((i + (sg > 0 ? 1 : 3)) % 4, (a, b, d) => V3(sg * (AX - d), b, ZE + (i + 0.5) * BAY + sg * a), V3(-sg, 0, 0), u, TR0 + 1.3, 1.32, 2.2);")

# ---------------- banners hang on the piers, below the gallery
p = 'src/p37_furnish.js'
sub(p, "    const zc = ZE + (i + 0.5) * BAY, x = sg * (WX0 - 0.36), y0 = TR1 + 0.25, y1 = TR0 + 0.35, B = G.banner,", "    const zc = ZE + (i + 0.5) * BAY, x = sg * (WX0 - 0.52), y0 = TR0 - 0.35, y1 = TR0 - 4.3, B = G.banner,")
sub(p, "const TL = q(-0.48, y0, 0, 1), TR = q(0.48, y0, 1, 1), BR = q(0.48, y1, 1, 0.1), C = q(0, y1 + 0.4, 0.5, 0), BL = q(-0.48, y1, 0, 0.1);", "const TL = q(-0.62, y0, 0, 1), TR = q(0.62, y0, 1, 1), BR = q(0.62, y1, 1, 0.1), C = q(0, y1 + 0.4, 0.5, 0), BL = q(-0.62, y1, 0, 0.1);")

# ---------------- lanterns in the gallery arches
p = 'src/p38_lights.js'
sub(p, "const L = { arcade: [], aisle: [], sconce: [], hang: [], glass: [], pools: [], halos: [] }", "const L = { arcade: [], aisle: [], sconce: [], hang: [], gal: [], glass: [], pools: [], halos: [] }")
sub(p, "      put(L.aisle, sg * ax, 8.6, zc, 1, 0); L.pools.push([sg * ax, zc, 3.6, 0.55]);", "      put(L.aisle, sg * ax, 8.6, zc, 1, 0); L.pools.push([sg * ax, zc, 3.6, 0.55]);\n      put(L.gal, sg * (WX0 + 0.5), TR0 + 3.5, zc, 0.9, 0);                    // wrought-iron lantern in the middle gallery arch")
sub(p, "L.hangGeo = lanternGeo(0.3, false);", "L.hangGeo = lanternGeo(0.3, false); L.galGeo = lanternGeo(GAL.H - 3.5 - 0.35, false);")

# ---------------- new part: west gallery, organ, stair towers
open('src/p42_gallery.js', 'w', encoding='utf-8', newline='').write(r'''// =================================================================== upper level: west gallery with the pipe organ, spiral stair towers
function buildGallery() {
  const D = GEO.dress, Wd = GEO.wood, zf = Z0 - 2.4, oz = Z0 - 0.75, pipes = [], Lg = GEO.lit;
  // west gallery: a stone screen of three arches carrying the floor, with a balustrade
  const scr = [[-WX0, 9.6]];
  for (const cx of [-3.7, 0, 3.7]) { scr.push([cx - 1.75, 9.6]); for (const q of archPts(1.75, 3.3, 10).slice(1)) scr.push([cx + q[0], 9.6 + q[1]]); scr.push([cx + 1.75, 9.6]); }
  scr.push([WX0, 9.6], [WX0, TR0 - 0.35], [-WX0, TR0 - 0.35]);
  D.add(new THREE.ExtrudeGeometry(shapeOf(scr), { depth: 0.6, bevelEnabled: false }), TRS(0, 0, zf));
  box(D, -WX0, TR0 - 0.35, zf, WX0, TR0, Z0, 0.85, 'b');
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
    for (const y of [2.4, 5.4, 8.4, 11.4]) Lg.quad(q(-0.17, y), q(0.17, y), q(0.17, y + 0.55), q(-0.17, y + 0.55)).quad(q(-0.17, y + 0.55), q(0.17, y + 0.55), q(0, y + 0.8), q(0, y + 0.8));   // small lit windows
  }
  return { pipes };
}
''')

# ---------------- main: materials, meshes, G key
p = 'src/p90_main.js'
sub(p, "wall: stoneMaterial(poly, { scale: 1 / 6, grime: 0.18, paint: 0.96, fade: 0.72, y0: 13, cavity: 0.45 })", "wall: stoneMaterial(poly, { scale: 1 / 6, grime: 0.18, paint: 0.96, fade: 0.72, y0: TR1 + 0.5, cavity: 0.45 })")
sub(p, "FRN = buildFurnish(), ST = buildStatues();", "FRN = buildFurnish(), ST = buildStatues(), GALR = buildGallery();")
sub(p, "add(GEO.statueGold, M.gilt);", """add(GEO.statueGold, M.gilt); add(GEO.lit, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.7) }), false, false);
  // pipe organ: instanced brass and tin pipes
  const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.24, envMap: chand.crt.texture }), GALR.pipes.length);
  GALR.pipes.forEach((p, i) => { pm.setMatrixAt(i, TRS(p.x, p.y + p.h / 2, p.z, 0, 0, 0, p.r, p.h, p.r)); pm.setColorAt(i, p.brass ? new THREE.Color(0.95, 0.68, 0.3) : new THREE.Color(0.82, 0.84, 0.86)); });
  pm.castShadow = true; scene.add(pm);""")
sub(p, "lant(LT.hangGeo, M.brass, LT.hang);", "lant(LT.hangGeo, M.brass, LT.hang); lant(LT.galGeo, M.iron, LT.gal);")
sub(p, "function takeOver() { if (CAM.auto) {", """// G: glide up to the gallery and back down
const GL = { on: false, up: false, t: 0, a: null, b: null };
function glide(up) {
  takeOver(); GL.on = true; GL.up = up; GL.t = 0;
  GL.a = { x: CAM.pos.x, y: CAM.pos.y, z: CAM.pos.z, yaw: CAM.tyaw, pitch: CAM.tpitch };
  GL.b = up ? { x: 8.1, y: TR0 + 1.65, z: 0, yaw: Math.PI / 2, pitch: -0.14 } : { x: 0.4, y: 1.7, z: CAM.pos.z, yaw: 0, pitch: 0.2 };
}
function takeOver() { GL.on = false; if (CAM.auto) {""")
sub(p, "  else if (e.code === 'KeyR') { SEQ.active = false; SEQ.k = 0; applySequence(0); showTitle(); }", "  else if (e.code === 'KeyR') { SEQ.active = false; SEQ.k = 0; applySequence(0); showTitle(); }\n  else if (e.code === 'KeyG') glide(!GL.up);")
sub(p, "  if (CAM.auto) drift(dt); else CAM.pos.z += (CAM.tz - CAM.pos.z) * Math.min(1, dt * 3);", """  if (GL.on) {
    GL.t = Math.min(1, GL.t + dt / 3.4); const e = GL.t * GL.t * (3 - 2 * GL.t);
    CAM.pos.set(lerp(GL.a.x, GL.b.x, e), lerp(GL.a.y, GL.b.y, e), lerp(GL.a.z, GL.b.z, e)); CAM.tz = CAM.pos.z;
    CAM.tyaw = lerp(GL.a.yaw, GL.b.yaw, e); CAM.tpitch = lerp(GL.a.pitch, GL.b.pitch, e);
    if (GL.t >= 1) GL.on = false;
  }
  if (CAM.auto) drift(dt); else CAM.pos.z += (CAM.tz - CAM.pos.z) * Math.min(1, dt * 3);""")
sub('src/p00_head.html', "<b>Space</b> sunrise &nbsp;&middot;&nbsp; <b>R</b> reset &nbsp;&middot;&nbsp; drag to look &nbsp;&middot;&nbsp; wheel to move", "<b>Space</b> sunrise &nbsp;&middot;&nbsp; <b>N</b> night &nbsp;&middot;&nbsp; <b>G</b> gallery &nbsp;&middot;&nbsp; <b>R</b> reset &nbsp;&middot;&nbsp; drag to look &nbsp;&middot;&nbsp; wheel to move")

# ---------------- build order
sub('build.mjs', "'p39_statues.js', 'p40_glass.js',", "'p39_statues.js', 'p40_glass.js', 'p42_gallery.js',")
print('patched gallery')
