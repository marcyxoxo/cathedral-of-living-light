// =================================================================== gallery dressing: sculptures, paintings, tapestries, niches, furniture, light, rug, focal pieces
function buildGalleryDress() {
  const S = GEO.sculpt, B = GEO.bronze, Dk = GEO.dark, Fr = GEO.gilt, Br = GEO.brass, Wd = GEO.wood, D = GEO.dress, art = galleryPaintings(), tap = galleryTapestries();
  GEO.art = art.map(() => new Geo()); GEO.tap = tap.map(() => new Geo());
  const types = [scSaint, scAngel, scKneel, scVeiled, scBust, scLion, scUrn, scCasket], cones = [], glows = [], lanterns = [], lights = [], rug = new Geo();
  const quad = (G, fn, hw, y0, y1) => G.quad(fn(-hw, y0, 0, 0), fn(hw, y0, 1, 0), fn(hw, y1, 1, 1), fn(-hw, y1, 0, 1));
  const stand = (x, z) => {                 // brass candle stand with a lit candle
    latheAt(Br, [[0.16, 0], [0.16, 0.03], [0.05, 0.08], [0.03, 0.5], [0.06, 0.56], [0.025, 0.62], [0.025, 1.25], [0.07, 1.3], [0.07, 1.34], [0.035, 1.36]], 12, x, TR0, z);
    GEO.wax.add(new THREE.CylinderGeometry(0.026, 0.028, 0.26, 7), TRS(x, TR0 + 1.49, z)); FLAMES.push([x, TR0 + 1.62, z, 1]);
  };
  for (const sg of [-1, 1]) {
    const face = new THREE.Matrix4().makeRotationY(-sg * Math.PI / 2), at = (x, y, z) => new THREE.Matrix4().copy(face).setPosition(x, y, z);      // local +z looks towards the nave
    for (let i = 1; i < TB; i++) {
      const z = ZE + i * BAY, x = sg * (AX - 0.95), sc = types[(i + (sg > 0 ? 3 : 0)) % 8](), pl = sc.P || [0.8, 0.95, 0.8], k = sc.S || 1;
      S.add(plinthGeo(pl[0], pl[1], pl[2]).build(), at(x, TR0, z));
      const m = at(x, TR0 + pl[1], z).scale(V3(k, k, k));
      if (sc.C) S.add(sc.C, m); if (sc.K) Dk.add(sc.K, m); if (sc.B) B.add(sc.B, m);
      cones.push([x, TR0 + pl[1] + 0.9, z]); glows.push([x - sg * 0.55, TR0 + pl[1] * 0.75, z]);
      if (i === 3 || i === 8) lights.push([x - sg * 0.9, TR0 + 3.9, z]);
      if (i === 3 || i === 6 || i === 9) stand(x - sg * 0.15, z + 1.15);
      if (i === 2 || i === 5 || i === 8) {            // velvet rope on brass stanchions in front of the piece
        const px = x - sg * 0.8;
        for (const dz of [-0.75, 0.75]) latheAt(Br, [[0.14, 0], [0.14, 0.03], [0.03, 0.06], [0.025, 0.9], [0.05, 0.93], [0.05, 0.96], [0, 1.0]], 12, px, TR0, z + dz);
        tube(GEO.rope, [V3(px, TR0 + 0.9, z - 0.75), V3(px, TR0 + 0.76, z - 0.38), V3(px, TR0 + 0.72, z), V3(px, TR0 + 0.76, z + 0.38), V3(px, TR0 + 0.9, z + 0.75)], 0.02, 6);
      }
      if (i % 3 === 2) { const G = GEO.tap[((i - 2) / 3 + (sg > 0 ? 1 : 0)) % 3]; quad(G, (u, v, s, t) => G.vert(sg * (AX - 0.06), v, z + sg * u, -sg, 0, 0, sg > 0 ? s : 1 - s, t), 1.0, TR0 + 1.25, TR0 + 4.55); }      // tapestry on the outer wall, behind the sculpture
      // nave-side wall pier: a framed painting with a brass label (even bays) or a display niche with a small object (odd bays)
      const xw = sg * (WX1 + 0.06), xa = Math.min(sg * (WX1 + 0.02), sg * (WX1 + 0.12)), xb = Math.max(sg * (WX1 + 0.02), sg * (WX1 + 0.12));
      if (i % 2 === 0) {
        const G = GEO.art[(i / 2 + (sg > 0 ? 4 : 0)) % 8]; quad(G, (u, v, s, t) => G.vert(xw, v, z - sg * u, sg, 0, 0, s, t), 0.5, TR0 + 1.45, TR0 + 2.95);
        for (const [y0, y1] of [[TR0 + 1.37, TR0 + 1.45], [TR0 + 2.95, TR0 + 3.03]]) box(Fr, xa, y0, z - 0.58, xb, y1, z + 0.58);
        for (const dz of [-0.58, 0.5]) box(Fr, xa, TR0 + 1.45, z + dz, xb, TR0 + 2.95, z + dz + 0.08);
        box(Br, Math.min(sg * (WX1 + 0.02), sg * (WX1 + 0.05)), TR0 + 1.22, z - 0.16, Math.max(sg * (WX1 + 0.02), sg * (WX1 + 0.05)), TR0 + 1.3, z + 0.16);
      } else {
        Dk.add(new THREE.ShapeGeometry(shapeOf(openingPts(0.42, 0, 1.15, 1.6, 8))), new THREE.Matrix4().makeBasis(V3(0, 0, -sg), V3(0, 1, 0), V3(sg, 0, 0)).setPosition(sg * (WX1 + 0.05), TR0 + 1.0, z), 0.5);
        sweep(D, openingPts(0.45, TR0 + 1.0, TR0 + 2.15, TR0 + 2.62, 8).slice(2).map(([u, v]) => V3(sg * (WX1 + 0.02), v, z - sg * u)), V3(sg, 0, 0), FRAME_PROF.map(p => [p[0] * 0.5, p[1] * 0.5]), 1, 30, vous);
        box(D, Math.min(sg * (WX1 + 0.02), sg * (WX1 + 0.3)), TR0 + 0.96, z - 0.5, Math.max(sg * (WX1 + 0.02), sg * (WX1 + 0.3)), TR0 + 1.04, z + 0.5, 0.95);
        const kind = ((i - 1) / 2 + (sg > 0 ? 2 : 0)) % 4, ox = sg * (WX1 + 0.16), oy = TR0 + 1.04;
        if (kind === 0) { box(Wd, ox - 0.1, oy, z - 0.16, ox + 0.1, oy + 0.04, z + 0.16); GEO.wax.add(new THREE.BoxGeometry(0.26, 0.05, 0.34), TRS(ox, oy + 0.14, z, 0, 0, sg * 0.5)); }      // a book on a stand
        else if (kind === 1) { for (const [dz, hh] of [[-0.16, 0.3], [0, 0.42], [0.16, 0.24]]) { GEO.wax.add(new THREE.CylinderGeometry(0.028, 0.03, hh, 7), TRS(ox, oy + hh / 2, z + dz)); FLAMES.push([ox, oy + hh, z + dz, 0.8]); } }      // a candle cluster
        else if (kind === 2) S.add(latheGeo([[0.11, 0], [0.09, 0.2], [0.06, 0.42], [0.08, 0.5], [0.05, 0.56], [0.06, 0.64], [0, 0.7]], 12), TRS(ox, oy, z));      // a small statuette
        else { latheAt(B, [[0.07, 0], [0.1, 0.1], [0.06, 0.22], [0.08, 0.3], [0.05, 0.32]], 12, ox, oy, z); for (let q = 0; q < 5; q++) { const a = q * 1.26; Wd.add(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 4), TRS(ox + Math.cos(a) * 0.04, oy + 0.46, z + Math.sin(a) * 0.04, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3)); Br.add(new THREE.SphereGeometry(0.035, 6, 5), TRS(ox + Math.cos(a) * 0.1, oy + 0.63, z + Math.sin(a) * 0.1)); } }      // a vase with flowers
        glows.push([sg * (WX1 + 0.3), TR0 + 1.5, z]);
      }
    }
    for (let i = 0; i < TB; i++) {
      const zc = ZE + (i + 0.5) * BAY;
      lanterns.push([sg * 10.15, TR1 - 1.9, zc, 0.9, 0]);                    // iron lantern hung from the ceiling
      if (i % 2 === 0) for (const dz of [-1.5, 1.5]) {                       // benches facing the art
        const x = sg * 9.2, z = zc + dz, xa = Math.min(x - sg * 0.22, x - sg * 0.26), xb = Math.max(x - sg * 0.22, x - sg * 0.26);
        box(Wd, x - 0.22, TR0 + 0.42, z - 0.8, x + 0.22, TR0 + 0.47, z + 0.8); for (const e of [-0.7, 0.7]) box(Wd, x - 0.2, TR0, z + e - 0.03, x + 0.2, TR0 + 0.42, z + e + 0.03);
        box(Wd, xa, TR0 + 0.47, z - 0.8, xb, TR0 + 0.86, z + 0.8);
      }
    }
    for (const i of [1, 4, 7, 10]) {                                        // floor vases with dried flowers
      const x = sg * 12.5, z = ZE + i * BAY - 1.9;
      latheAt(D, [[0.16, 0], [0.22, 0.06], [0.12, 0.2], [0.24, 0.5], [0.2, 0.8], [0.11, 0.92], [0.15, 1.0], [0.12, 1.0]], 16, x, TR0, z);
      for (let q = 0; q < 9; q++) { const a = q * 0.7, t = 0.25 + (q % 3) * 0.12; Wd.add(new THREE.CylinderGeometry(0.007, 0.007, 0.9, 4), TRS(x + Math.cos(a) * 0.05, TR0 + 1.4, z + Math.sin(a) * 0.05, Math.sin(a) * t, 0, -Math.cos(a) * t)); Br.add(new THREE.SphereGeometry(0.045, 6, 5), TRS(x + Math.cos(a) * (0.05 + t * 0.42), TR0 + 1.84, z + Math.sin(a) * (0.05 + t * 0.42))); }
    }
    { const x = sg * 10.15, y = TR0 + 0.014, q = (xx, zz, s, t) => rug.vert(xx, y, zz, 0, 1, 0, s, t); rug.quad(q(x - 0.85, ZE + 0.9, 0, 0), q(x - 0.85, Z0 - 0.9, 0, 1), q(x + 0.85, Z0 - 0.9, 1, 1), q(x + 0.85, ZE + 0.9, 1, 0)); }      // runner carpet
    // east end: a statue group on a dais before a great tapestry
    { const x = sg * 10.15, G = GEO.tap[sg > 0 ? 0 : 1], st = scSaint(), an = scAngel(), m0 = new THREE.Matrix4().setPosition(x, TR0 + 0.22, ZE + 0.75).scale(V3(0.5, 0.5, 0.5));
      box(D, x - 1.9, TR0, ZE + 0.04, x + 1.9, TR0 + 0.22, ZE + 1.5, 0.92);
      S.add(st.C, m0); Dk.add(st.K, m0);
      for (const s of [-1, 1]) S.add(an.C, new THREE.Matrix4().makeRotationY(-s * 0.5).setPosition(x + s * 1.15, TR0 + 0.22, ZE + 0.85).scale(V3(0.85, 0.85, 0.85)));
      quad(G, (u, v, s, t) => G.vert(x + u, v, ZE + 0.07, 0, 0, 1, s, t), 1.7, TR0 + 1.2, TR0 + 4.9);
      for (const s of [-1, 1]) stand(x + s * 1.7, ZE + 1.25);
      cones.push([x, TR0 + 2.2, ZE + 0.8]); glows.push([x, TR0 + 0.5, ZE + 1.7]);
    }
    // west end: a great diptych above a dais, with two bronze urns
    { const x = sg * 10.15;
      box(D, x - 1.9, TR0, Z0 - 1.5, x + 1.9, TR0 + 0.22, Z0 - 0.04, 0.92);
      for (const s of [-1, 1]) {
        const G = GEO.art[(sg > 0 ? 6 : 1) + (s > 0 ? 1 : 0)]; quad(G, (u, v, s2, t) => G.vert(x + s * 0.66 - u, v, Z0 - 0.07, 0, 0, -1, s2, t), 0.6, TR0 + 1.5, TR0 + 3.9);
        for (const [y0, y1] of [[TR0 + 1.4, TR0 + 1.5], [TR0 + 3.9, TR0 + 4.0]]) box(Fr, x + s * 0.66 - 0.68, y0, Z0 - 0.13, x + s * 0.66 + 0.68, y1, Z0 - 0.02);
        for (const dx of [-0.68, 0.6]) box(Fr, x + s * 0.66 + dx, TR0 + 1.5, Z0 - 0.13, x + s * 0.66 + dx + 0.08, TR0 + 3.9, Z0 - 0.02);
        B.add(scUrn().B, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(x + s * 1.25, TR0 + 0.22, Z0 - 0.8)); stand(x + s * 1.75, Z0 - 1.2);
      }
      box(Br, x - 0.2, TR0 + 1.2, Z0 - 0.05, x + 0.2, TR0 + 1.3, Z0 - 0.02);
      cones.push([x, TR0 + 2.6, Z0 - 0.8]); glows.push([x, TR0 + 0.5, Z0 - 1.7]);
    }
  }
  return { art, tap, cones, glows, lanterns, lights, rug: rug.build() };
}
