// =================================================================== four hooded statues in crimson cloaks, around the bloom
const STATUE_R = 4.4, STATUE_S = 0.95;
// smooth normals for a hand-built Geo (welds the seam where the first and last column meet)
function geoNormals(G) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setIndex(G.idx); g.computeVertexNormals();
  const n = g.attributes.normal.array, acc = new Map(), key = i => Math.round(G.p[i * 3] * 400) + ',' + Math.round(G.p[i * 3 + 1] * 400) + ',' + Math.round(G.p[i * 3 + 2] * 400);
  for (let i = 0; i < G.count; i++) { const k = key(i); let a = acc.get(k); if (!a) acc.set(k, a = [0, 0, 0]); a[0] += n[i * 3]; a[1] += n[i * 3 + 1]; a[2] += n[i * 3 + 2]; }
  for (let i = 0; i < G.count; i++) { const a = acc.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; G.n[i * 3] = a[0] / l; G.n[i * 3 + 1] = a[1] / l; G.n[i * 3 + 2] = a[2] / l; }
}
// tube along a polyline (open or closed): trims, staffs, rails
function tube(G, pts, r, seg = 6, closed = false, ao = 1) {
  const n = pts.length, m = seg + 1, base = G.count, T = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), ref = V3(0.3, 0.9, 0.2).normalize();
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]).normalize();
    u.crossVectors(T, ref).normalize(); w.crossVectors(T, u);
    for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, c = Math.cos(a), s = Math.sin(a); G.vert(pts[i].x + (u.x * c + w.x * s) * r, pts[i].y + (u.y * c + w.y * s) * r, pts[i].z + (u.z * c + w.z * s) * r, u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s, i / n, k / seg, ao); }
  }
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < seg; k++) { const a = base + i * m + k, b = base + ((i + 1) % n) * m + k; G.quad(a, a + 1, b + 1, b); }
}
// one statue, facing +z, feet at the origin. C: velvet cloak, hood, yoke and sleeves  K: black voids  Gd: gold trim  Sk: hands
function statueParts(pose, seed) {
  const r = rng(seed), C = new Geo(), K = new Geo(), Gd = new Geo(), Sk = new Geo();
  // cloak: a body whose radius changes with angle and height through three layers of folds; hem spilling on the plinth
  const prof = [[0, 1.04], [0.05, 1.0], [0.2, 0.84], [0.5, 0.72], [1.5, 0.63], [2.6, 0.58], [3.3, 0.62], [3.75, 0.66], [3.95, 0.6], [4.1, 0.42], [4.24, 0.23]];
  const P = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const t = (y - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]); return lerp(prof[i - 1][1], prof[i][1], t * t * (3 - 2 * t)); } return prof[prof.length - 1][1]; };
  const n1 = 9, n2 = 15, n3 = 29, p1 = r() * TAU, p2 = r() * TAU, p3 = r() * TAU, rows = 56, cols = 72;
  const fold = (a, y) => { const k = smooth(0.2, 3.6, y); const g = Math.abs(Math.sin(n1 * a * 0.5 + p1 + 0.25 * y));      // pipe folds: round ridges, sharp creases between them
    return (Math.pow(g, 0.75) - 0.62) * lerp(0.26, 0.05, k) + Math.sin(n2 * a + p2 - 1.3 * y) * lerp(0.05, 0.016, k) + Math.sin(n3 * a + p3 + 2.1 * y) * lerp(0.014, 0.004, k)
      + 0.035 * Math.sin(y * 5.4 + 2.2 * Math.sin(a * 3.0 + p1)) * smooth(0.25, 1.1, y) * (1 - smooth(2.9, 3.7, y)); };      // cross-folds where the cloth sags
  const surf = (a, y) => {
    const rad = P(y) * (1 + fold(a, y)), xs = 1 + 0.34 * smooth(2.7, 3.8, y) - 0.12 * smooth(3.95, 4.24, y), chest = 0.1 * Math.exp(-(((y - 3.25) / 0.4) ** 2)) * Math.max(0, Math.sin(a));
    return [Math.cos(a) * rad * xs, y, Math.sin(a) * rad * (1 - 0.08 * smooth(3.0, 3.9, y)) + chest, 0.1 + 0.9 * smooth(-0.16, 0.12, fold(a, y))];
  };
  const grid = (G, nr, nc, fn, flip = false) => { const b = G.count; for (let j = 0; j <= nr; j++) for (let i = 0; i <= nc; i++) { const q = fn(i / nc, j / nr); G.vert(q[0], q[1], q[2], 0, 0, 0, q[4], q[5], q[3]); } for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const a = b + j * (nc + 1) + i, c = a + nc + 1; flip ? G.quad(a, a + 1, c + 1, c) : G.quad(a, c, c + 1, a + 1); } return b; };
  grid(C, rows, cols, (u, v) => { const y = 4.24 * Math.pow(v, 0.9), s = surf(u * TAU, y); return [s[0], s[1], s[2], s[3], u * 6, y * 1.3]; });
  tube(Gd, Array.from({ length: cols }, (_, i) => { const s = surf(i / cols * TAU, 0.05); return V3(s[0], s[1], s[2]); }), 0.024, 5, true);      // gold hem
  // shoulder yoke: a short dagged mantle over the shoulders
  const yoke = (u, t) => { const a = u * TAU, rad = lerp(0.25, 0.84, Math.pow(t, 0.62)) * (1 + 0.06 * Math.sin(16 * a) * t), y = lerp(4.27, 3.48, Math.pow(t, 0.8)) - 0.045 * (0.5 - 0.5 * Math.cos(12 * a)) * t * t; return [Math.cos(a) * rad * lerp(1, 1.34, t), y, Math.sin(a) * rad * lerp(1, 0.97, t), 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(16 * a)), u * 6, t]; };
  grid(C, 10, 96, yoke);
  tube(Gd, Array.from({ length: 96 }, (_, i) => { const q = yoke(i / 96, 1); return V3(q[0], q[1], q[2]); }), 0.018, 5, true);
  // hood: shell built around its front opening, so the opening has a clean edge; inside is only black
  const hc = V3(0, 4.68, 0.02), bow = pose === 'bow' ? 0.42 : 0.06, th0 = psi => 0.68 + 0.16 * Math.max(0, -Math.sin(psi)) - 0.1 * Math.max(0, Math.sin(psi));
  const nod = p => { p.y -= 4.3; p.applyAxisAngle(V3(1, 0, 0), bow); p.y += 4.3; return p; };
  const hp = (psi, t, k = 1) => {      // t: 0 at the opening edge, 1 at the back of the head; the brim overhangs at the top
    const th = lerp(th0(psi), Math.PI, t), lip = 1 + 0.045 * Math.exp(-t * 9), s = Math.sin(th), c = Math.cos(th);
    return nod(V3(hc.x + 0.36 * s * Math.cos(psi) * lip * k, hc.y + 0.46 * s * Math.sin(psi) * lip * k, hc.z + (0.45 * c + 0.08 * Math.max(0, Math.sin(psi)) * Math.exp(-t * 6)) * lip * k));
  };
  grid(C, 22, 48, (u, v) => { const p = hp(u * TAU, v); return [p.x, p.y, p.z, 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(u * TAU * 9)), u * 3, v * 2]; });
  grid(C, 22, 48, (u, v) => { const p = hp(u * TAU, v, 0.94); return [p.x, p.y, p.z, 0.02 + 0.4 * Math.exp(-v * 6), u * 3, v * 2]; }, true);      // inside wall, fading to black
  K.add(new THREE.SphereGeometry(1, 14, 12), new THREE.Matrix4().compose(nod(V3(hc.x, hc.y - 0.03, hc.z - 0.07)), new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), bow), V3(0.165, 0.215, 0.18)));   // the head is only a shadow
  tube(Gd, Array.from({ length: 48 }, (_, i) => hp(i / 48 * TAU, 0)), 0.026, 6, true);                                                // gold hood edge
  grid(C, 7, 56, (u, v) => {                                                                                                         // cowl collar bunched on the shoulders
    const a = u * TAU, r = lerp(0.27, 0.5, Math.pow(v, 0.8)) * (1 + 0.06 * Math.sin(9 * a) * v), y = lerp(4.44, 4.18, v) - (pose === 'bow' ? 0.1 * v * Math.max(0, Math.sin(a)) : 0);
    return [Math.cos(a) * r * 1.12, y, Math.sin(a) * r * 0.96 - 0.03, 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(9 * a)), u * 3, v];
  });
  geoNormals(K);                                   // normals for the dark inner hood (the cuff discs below bring their own)
  // wide sleeves along shoulder -> elbow -> cuff, hanging in folds, with a gold cuff and a dark opening
  const sleeve = (s, E, Cc, r0, r1) => {
    const S = V3(s * 0.64, 3.74, 0.0), n = 14, m = 16, base = C.count, ring = [];
    let d = V3(0, 0, 1);
    for (let j = 0; j <= n; j++) {
      const t = j / n, c = S.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(E, 2 * (1 - t) * t).addScaledVector(Cc, t * t);
      d = E.clone().sub(S).multiplyScalar(2 * (1 - t)).addScaledVector(Cc.clone().sub(E), 2 * t).normalize();
      const u = V3(0, 1, 0).cross(d).normalize(), w = d.clone().cross(u);
      for (let i = 0; i <= m; i++) {
        const a = i / m * TAU, f = Math.sin(5 * a + 3 * t), rr = lerp(r0, r1, t) * (1 + 0.55 * t * Math.max(0, -Math.sin(a))) * (1 + t * (0.22 * f + 0.07 * Math.sin(11 * a - 2 * t))), q = c.clone().addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr);
        C.vert(q.x, q.y, q.z, 0, 0, 0, i / m * 2, t * 2, 0.12 + 0.88 * (0.5 + 0.5 * f)); if (j === n) ring.push(q);
      }
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = base + j * (m + 1) + i, b = a + m + 1; C.quad(a, a + 1, b + 1, b); }
    tube(Gd, ring.slice(0, m), 0.02, 5, true);
    const c0 = ring.reduce((a, q) => a.add(q), V3(0, 0, 0)).multiplyScalar(1 / m), k0 = K.count; K.vert(c0.x, c0.y, c0.z, d.x, d.y, d.z, 0, 0, 1);
    for (const q of ring) K.vert(c0.x + (q.x - c0.x) * 0.92, c0.y + (q.y - c0.y) * 0.92, c0.z + (q.z - c0.z) * 0.92, d.x, d.y, d.z, 0, 0, 1);      // the dark recess needs real normals when it is rendered as stone
    for (let i = 0; i < m; i++) K.idx.push(k0, k0 + 1 + i, k0 + 2 + i, k0, k0 + 2 + i, k0 + 1 + i);      // dark from either side
    return { c: c0, d };
  };
  const hand = (sl, k, sx, sy, sz) => { const p = sl.c.clone().addScaledVector(sl.d, k); Sk.add(new THREE.SphereGeometry(1, 10, 8), new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), sl.d), V3(sx, sy, sz))); return p; };
  let hold;
  if (pose === 'open') {
    const a = sleeve(-1, V3(-0.98, 3.08, 0.3), V3(-1.02, 3.22, 0.98), 0.2, 0.3), b = sleeve(1, V3(0.98, 3.08, 0.3), V3(1.02, 3.22, 0.98), 0.2, 0.3);
    hand(a, 0.2, 0.09, 0.04, 0.15); hold = hand(b, 0.2, 0.09, 0.045, 0.15);
  } else if (pose === 'raise') {
    const a = sleeve(1, V3(0.9, 3.62, 0.36), V3(0.64, 4.5, 0.78), 0.2, 0.27), b = sleeve(-1, V3(-0.8, 3.0, 0.1), V3(-0.72, 2.5, 0.38), 0.2, 0.3);
    hold = hand(a, 0.2, 0.085, 0.06, 0.13); hand(b, 0.18, 0.08, 0.045, 0.14);
  } else if (pose === 'bow') {
    sleeve(-1, V3(-0.72, 3.02, 0.26), V3(-0.1, 3.0, 0.62), 0.21, 0.33); sleeve(1, V3(0.72, 3.02, 0.26), V3(0.1, 3.02, 0.66), 0.21, 0.33); hold = V3(0, 3.0, 0.72);
  } else {
    sleeve(-1, V3(-0.74, 3.06, 0.22), V3(-0.14, 3.3, 0.62), 0.2, 0.28); sleeve(1, V3(0.74, 3.06, 0.22), V3(0.14, 3.3, 0.62), 0.2, 0.28);
    hand({ c: V3(-0.07, 3.33, 0.66), d: V3(0.75, 0.35, 0.45).normalize() }, 0, 0.06, 0.085, 0.12); hand({ c: V3(0.07, 3.31, 0.68), d: V3(-0.75, 0.35, 0.45).normalize() }, 0, 0.06, 0.085, 0.12); hold = V3(0, 3.3, 0.76);
  }
  geoNormals(C);
  return { C, K, Gd, Sk, hold, lantern: pose === 'clasp' };
}
function wrinkleTexture() {
  const S = 512, n1 = fbm(S, 61, 12, 3), n2 = fbm(S, 62, 40, 2), N = new Uint8ClampedArray(S * S * 4), H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; H[i] = 0.6 * n1[((y * 5) % S) * S + x] + 0.4 * n2[((y * 2) % S) * S + x]; N[i * 4 + 2] = 255; N[i * 4 + 3] = 255; }
  normalFromHeight(H, N, S, 3);
  return dataTex(N, S, S, false, 4, true);
}
// crimson satin/velvet: sheen and clearcoat, plus baked lights (spot from above, candle light on the hems, cold rim)
function velvetMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x6b0f1a, roughness: 0.86, metalness: 0, sheen: 0.65, sheenRoughness: 0.55, sheenColor: new THREE.Color(0.62, 0.16, 0.18), clearcoat: 0, vertexColors: true, normalMap: wrinkleTexture(), normalScale: new THREE.Vector2(0.45, 0.45) });
  const U = { uStat: { value: [V3(), V3(), V3(), V3()] }, uTop: { value: 1 }, uWarm: { value: 0.6 }, uRimK: { value: 0.3 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; uniform vec3 uStat[4]; uniform float uTop, uWarm, uRimK;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection( normal, viewMatrix );
          float dm = min( min( distance( vWPos.xz, uStat[0].xz ), distance( vWPos.xz, uStat[1].xz ) ), min( distance( vWPos.xz, uStat[2].xz ), distance( vWPos.xz, uStat[3].xz ) ) ), h = vWPos.y - 0.6;
          float spot = smoothstep( 2.4, 0.5, dm ) * ( 0.3 + 0.7 * saturate( wn.y ) ) * smoothstep( 0.0, 1.5, h );
          float warm = smoothstep( 2.4, 0.1, h ) * ( 0.45 + 0.55 * saturate( wn.y * 0.5 + 0.5 ) );
          float rim = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 );
          totalEmissiveRadiance += diffuseColor.rgb * ( spot * uTop * vec3( 1.0, 0.86, 0.72 ) + warm * uWarm * vec3( 1.0, 0.58, 0.28 ) ) + vec3( 0.3, 0.45, 0.85 ) * rim * uRimK * vColor.r; }`);
  };
  m.userData.u = U; return m;
}
function buildStatues() {
  const poses = ['clasp', 'open', 'raise', 'bow'], inlay = new Geo(), y = CHANCEL_Y + 0.012, R = STATUE_R, sites = [], lanterns = [], f3 = FRAME_PROF.map(p => [p[0] * 0.3, p[1] * 0.3]);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, x = Math.cos(a) * R, z = SANCT_Z + Math.sin(a) * R, m = new THREE.Matrix4().makeRotationY(Math.atan2(-Math.cos(a), -Math.sin(a))).setPosition(x, CHANCEL_Y + 0.52, z), parts = statueParts(poses[k], 40 + k);
    m.scale(V3(STATUE_S, STATUE_S, STATUE_S)); sites.push([x, z]);
    for (const [src, dst] of [[parts.C, GEO.statue], [parts.K, GEO.statueDark], [parts.Gd, GEO.statueGold], [parts.Sk, GEO.statueSkin]]) dst.add(src.build(), m);
    // carved octagonal plinth with a blind arch on each face
    latheAt(GEO.plinth, [[1.08, 0], [1.08, 0.14], [0.98, 0.2], [0.96, 0.42], [1.04, 0.48], [1.08, 0.54], [1.0, 0.54], [0, 0.54]], 8, x, CHANCEL_Y, z, 0.9);
    latheAt(GEO.gilt, [[1.06, 0.5], [1.125, 0.515], [1.125, 0.56], [1.06, 0.56]], 8, x, CHANCEL_Y, z, 1);            // gold edge
    for (let f = 0; f < 8; f++) {
      const an = (f + 0.5) * TAU / 8, nn = V3(Math.sin(an), 0, Math.cos(an)), ud = V3(0, 1, 0).cross(nn), d = 0.96 * Math.cos(TAU / 16) + 0.004;
      sweep(GEO.plinth, openingPts(0.22, CHANCEL_Y + 0.12, CHANCEL_Y + 0.3, CHANCEL_Y + 0.42, 4).slice(2).reverse().map(([u, v]) => V3(x + nn.x * d + ud.x * u, v, z + nn.z * d + ud.z * u)), nn, f3, 1, 30);
    }
    const hw = parts.hold.clone().applyMatrix4(m);
    if (parts.lantern) lanterns.push([hw.x, hw.y - 0.1, hw.z, 0.8, 0]);                 // a lantern hangs from the clasped hands
    else {                                                                              // a tall candle staff in the hand
      tube(GEO.brass, [V3(hw.x, hw.y - 1.0, hw.z), V3(hw.x, hw.y + 1.2, hw.z)], 0.02, 6);
      latheAt(GEO.brass, [[0.015, 0], [0.06, 0.012], [0.065, 0.03], [0.032, 0.04], [0.032, 0.07]], 10, hw.x, hw.y + 1.2, hw.z);
      GEO.wax.add(new THREE.CylinderGeometry(0.034, 0.038, 0.5, 8), TRS(hw.x, hw.y + 1.52, hw.z)); FLAMES.push([hw.x, hw.y + 1.77, hw.z, 1.5]);
    }
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz * 0.04, pz = dx * 0.04, q = (rr, s) => inlay.vert(dx * rr + px * s, y, SANCT_Z + dz * rr + pz * s, 0, 1, 0, 0, 0);
    inlay.quad(q(1.4, -1), q(R - 1.12, -1), q(R - 1.12, 1), q(1.4, 1));
  }
  for (let i = 0; i < 160; i++) {                      // the circle itself
    const a0 = i / 160 * TAU, a1 = (i + 1) / 160 * TAU, q = (a, rr) => inlay.vert(Math.cos(a) * rr, y, SANCT_Z + Math.sin(a) * rr, 0, 1, 0, 0, 0);
    inlay.quad(q(a0, R - 0.05), q(a1, R - 0.05), q(a1, R + 0.05), q(a0, R + 0.05));
  }
  for (let d = 0; d < 360; d += 7.5) {                 // ring of candles just outside the circle
    const x = Math.cos(d * Math.PI / 180) * (R + 0.6), z = SANCT_Z + Math.sin(d * Math.PI / 180) * (R + 0.6);
    if (Math.abs(x) > WX0 - 0.35 || sites.some(s => Math.hypot(x - s[0], z - s[1]) < 1.3)) continue;
    latheAt(GEO.brass, [[0.07, 0], [0.07, 0.012], [0.045, 0.03], [0.045, 0.05]], 10, x, CHANCEL_Y, z);
    GEO.wax.add(new THREE.CylinderGeometry(0.035, 0.037, 0.22, 8), TRS(x, CHANCEL_Y + 0.16, z)); FLAMES.push([x, CHANCEL_Y + 0.27, z, 0.8]);
  }
  return { inlay: inlay.build(), sites, lanterns };
}
