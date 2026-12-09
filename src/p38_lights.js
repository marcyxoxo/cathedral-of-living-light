// =================================================================== lanterns, candelabra, candle rows, light pools, mist, smoke
function glowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, '#8a8a8a'); g.addColorStop(0.6, '#262626'); g.addColorStop(1, '#000000'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return canvasTex(cv, true, 2);
}
function mistTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), img = c.createImageData(S, S), d = img.data, n = fbm(S, 21, 4, 4), n2 = fbm(S, 22, 9, 3);
  for (let i = 0; i < S * S; i++) { const a = smooth(0.38, 0.78, n[i] * 0.7 + n2[i] * 0.3) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = a; }
  c.putImageData(img, 0, 0); return canvasTex(cv, false, 2);
}
function smokeTexture() {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 256; const c = cv.getContext('2d'), img = c.createImageData(32, 256), d = img.data;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4, w = Math.exp(-((x - 15.5 - Math.sin(y * 0.07) * 4) ** 2) / 22), a = w * Math.min(1, y / 40) * Math.min(1, (255 - y) / 150) * 255; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a; }
  c.putImageData(img, 0, 0); return canvasTex(cv, false, 2);
}
// hexagonal lantern hanging from the origin (top ring): roof with finial, six bars, two rings, chain of the given length
function lanternGeo(chain, bracket) {
  const F = new Geo(), r = 0.24, h = 0.62, ringAt = (y, rr, t) => F.add(new THREE.TorusGeometry(rr, t, 6, 6), TRS(0, y, 0, Math.PI / 2, 0, 0));
  ringAt(-0.34, r, 0.016); ringAt(-0.34 - h, r, 0.02); ringAt(-0.42 - h, r * 0.7, 0.014);
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6, x = Math.cos(a) * r, z = Math.sin(a) * r; F.add(new THREE.CylinderGeometry(0.012, 0.012, h, 5), TRS(x, -0.34 - h / 2, z)); F.add(new THREE.ConeGeometry(0.02, 0.09, 5), TRS(x * 1.05, -0.36, z * 1.05)); }
  F.add(new THREE.ConeGeometry(r * 1.12, 0.34, 6), TRS(0, -0.17, 0)); F.add(new THREE.SphereGeometry(0.035, 8, 6), TRS(0, 0.02, 0)); F.add(new THREE.ConeGeometry(0.018, 0.14, 6), TRS(0, 0.11, 0));
  if (chain > 0) { F.add(new THREE.CylinderGeometry(0.008, 0.008, chain, 5), TRS(0, chain / 2 + 0.12, 0)); F.add(new THREE.SphereGeometry(0.03, 6, 5), TRS(0, chain * 0.5, 0)); }
  if (bracket) { F.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.62, -0.2, 0), V3(0.4, -0.5, 0), V3(0.15, -0.4, 0), V3(0, -0.02, 0)]), 12, 0.016, 6)); F.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), TRS(0.63, -0.2, 0, 0, 0, Math.PI / 2)); }
  return F.build();
}
function buildLanterns() {
  const L = { arcade: [], aisle: [], sconce: [], hang: [], gal: [], gal2: [], glass: [], pools: [], halos: [] }, ax = NX + 0.8 + AISLE_HW;
  const put = (list, x, y, z, s, ry) => { list.push([x, y, z, s, ry]); L.glass.push([x, y, z, s, ry]); L.halos.push([x, y - 0.7 * s, z]); };
  for (const sg of [-1, 1]) {
    for (let i = 0; i < TB; i++) {
      const zc = ZE + (i + 0.5) * BAY;
      put(L.arcade, sg * NX, 8.0, zc, 1, 0); L.pools.push([sg * (NX - 0.4), zc, 3.4, 0.5]);
      put(L.aisle, sg * ax, 8.6, zc, 1, 0); L.pools.push([sg * ax, zc, 3.6, 0.55]);
      put(L.gal, sg * (WX0 + 0.5), TR0 + 3.5, zc, 0.9, 0);                    // wrought-iron lantern in the middle gallery arch
    }
    put(L.sconce, 2.35, 3.3, Z0 - 0.45, 0.7, -Math.PI / 2); put(L.sconce, -2.35, 3.3, Z0 - 0.45, 0.7, -Math.PI / 2);      // a pair of lanterns on the door jambs
    for (let i = 1; i < TB; i += 2) { put(L.sconce, sg * (NX - 1.62), 3.5, ZE + i * BAY, 0.7, sg > 0 ? 0 : Math.PI); L.pools.push([sg * (NX - 2.0), ZE + i * BAY, 2.2, 0.5]); }
  }
  L.arcadeGeo = lanternGeo(ARC_Y + archRiseOf() - 0.5 - 8.0, false); L.aisleGeo = lanternGeo(AA - 0.2 - 8.6, false); L.sconceGeo = lanternGeo(0, true); L.hangGeo = lanternGeo(0.3, false); L.galGeo = lanternGeo(GAL.H - 3.5 - 0.35, false); L.gal2Geo = lanternGeo(1.78, false);
  L.glassGeo = new THREE.CylinderGeometry(0.225, 0.225, 0.62, 6, 1, true).translate(0, -0.65, 0);
  return L;
}
const archRiseOf = () => 3.7;
// tall brass candelabra (nine candles) behind every other pier, pillar candles along the carpet and the altar steps
function buildCandles() {
  const B = GEO.brass, W = GEO.wax, r = rng(17);
  const cup = (cx, cy, cz, h) => {
    latheAt(B, [[0.02, 0], [0.07, 0.015], [0.075, 0.035], [0.04, 0.045], [0.035, 0.08]], 10, cx, cy, cz);
    W.add(new THREE.CylinderGeometry(0.022, 0.024, h, 7), TRS(cx, cy + 0.08 + h / 2, cz)); FLAMES.push([cx, cy + 0.08 + h, cz, 1]);
    W.add(new THREE.SphereGeometry(1, 6, 5), TRS(cx + 0.03, cy + 0.03, cz, 0, 0, 0, 0.012, 0.035, 0.012)); W.add(new THREE.SphereGeometry(1, 6, 5), TRS(cx - 0.035, cy + 0.02, cz + 0.01, 0, 0, 0, 0.01, 0.028, 0.01));   // wax drips
  };
  for (const sg of [-1, 1]) for (const i of [1, 3, 5, 7, 9, 11]) {
    const x = sg * (NX + 1.75), z = ZE + i * BAY;
    latheAt(B, [[0.34, 0], [0.34, 0.04], [0.14, 0.1], [0.05, 0.24], [0.09, 0.5], [0.04, 0.7], [0.035, 1.45], [0.07, 1.55], [0.07, 1.6]], 14, x, 0, z);
    cup(x, 1.6, z, 0.3);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, rr = k & 1 ? 0.3 : 0.44, y = k & 1 ? 1.62 : 1.38, c = Math.cos(a), s = Math.sin(a);
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(x + c * 0.035, y - 0.12, z + s * 0.035), V3(x + c * rr * 0.5, y - 0.2, z + s * rr * 0.5), V3(x + c * rr, y - 0.06, z + s * rr), V3(x + c * rr, y, z + s * rr)]), 10, 0.012, 6));
      cup(x + c * rr, y, z + s * rr, 0.22 + (k & 1) * 0.06);
    }
  }
  const pillar = (x, y, z, h) => { latheAt(B, [[0.07, 0], [0.07, 0.012], [0.045, 0.03], [0.045, 0.05]], 10, x, y, z); W.add(new THREE.CylinderGeometry(0.035, 0.037, h, 8), TRS(x, y + 0.05 + h / 2, z)); FLAMES.push([x, y + 0.05 + h, z, 0.8]); };
  for (const sg of [-1, 1]) for (let z = Z0 - 3; z > -Z0 + 0.9; z -= 1.6) pillar(sg * 1.24, 0, z, 0.16 + r() * 0.12);
  for (const [y, z] of [[0, -Z0 + 1.34], [0.2, -Z0 + 1.0], [0.4, -Z0 + 0.6]]) for (let x = -5.2; x <= 5.21; x += 0.74) if (Math.abs(x) > 1.35) pillar(x, y, z, 0.14 + r() * 0.1);
}
// thin smoke rising from the tall candles: two crossed quads per wisp
function buildSmoke(list, hgt = 1.1, w = 0.045) {
  const G = new Geo();
  for (const [x, y, z] of list) for (const a of [0, Math.PI / 2]) { const dx = Math.cos(a) * w, dz = Math.sin(a) * w; G.quad(G.vert(x - dx, y, z - dz, 0, 0, 1, 0, 0), G.vert(x + dx, y, z + dz, 0, 0, 1, 1, 0), G.vert(x + dx, y + hgt, z + dz, 0, 0, 1, 1, 1), G.vert(x - dx, y + hgt, z - dz, 0, 0, 1, 0, 1)); }
  return G.build();
}
