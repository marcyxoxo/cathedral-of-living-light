# Pass 4 Stage 3: painted piers (band system instead of barber-pole stripes), carved capitals with gilded highlights, calmer ordered brickwork
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

# ---------------- calmer, ordered polychrome brickwork
p = 'src/p12_tex.js'
s = open(p, encoding='utf-8').read()
i0 = s.index("const PAL = [[190, 152, 96]"); i1 = s.index("function polychrome(size, seed) {")
s = s[:i0] + r'''const PAL = [[222, 208, 178], [198, 162, 102], [178, 114, 88], [98, 114, 138], [234, 224, 200]];   // cream, ochre, terracotta, muted blue, pale cream
// ordered coursed bands: cream fields with framed ochre panels, a diamond lattice, chequer and wave bands
function brickBand(col, row) {
  const b = row % 42, c = ((col % 18) + 18) % 18;
  if (b < 14) { if (c % 6 >= 1 && c % 6 < 5 && b >= 3 && b < 11) return ((c % 6) === 3 && (b === 6 || b === 7)) ? 2 : 1; return 0; }
  if (b < 16) return c % 3 === 1 ? 4 : 2;
  if (b < 18) return 3;
  if (b < 30) return ((c + b) % 6 === 0 || ((c - b) % 6 + 6) % 6 === 0) ? 1 : 0;
  if (b < 32) return (c + b) & 1 ? 2 : 4;
  if (b < 36) return [3, 0, 3, 4][(((c + b) % 4) + 4) % 4];
  if (b < 38) return 1;
  return c % 5 === 2 ? 2 : 0;
}
''' + s[i1:]
open(p, 'w', encoding='utf-8', newline='').write(s)
sub(p, "for (let i = 0; i < 18 * 42 * 2; i++) tone.push(0.9 + r() * 0.2);", "for (let i = 0; i < 18 * 42 * 2; i++) tone.push(0.95 + r() * 0.1);")
sub(p, "const r = rng(seed), bw = size / 18, ch = size / 42, jw = size / 6 * 0.004, hs = size >> 1;", "const r = rng(seed), bw = size / 18, ch = size / 42, jw = size / 6 * 0.003, hs = size >> 1;")
sub(p, "j = 1 - smooth(jw, jw + 1.6, dist), e = Math.exp(-Math.max(0, dist - jw) / (jw * 3));\n      const p = PAL[brickBand(col, row)], tn = tone[(row * 37 + col) % tone.length], m = (0.86 + 0.28 * a1) * (0.95 + 0.1 * a2 + gr) * tn * (1 - 0.12 * e);",
       "j = 1 - smooth(jw, jw + 2.0, dist), e = Math.exp(-Math.max(0, dist - jw) / (jw * 3));\n      const p = PAL[brickBand(col, row)], tn = tone[(row * 37 + col) % tone.length], m = (0.93 + 0.14 * a1) * (0.97 + 0.06 * a2 + gr * 0.6) * tn * (1 - 0.06 * e);")
sub(p, "A[i * 4] = lerp(p[0], 232, j) * m; A[i * 4 + 1] = lerp(p[1], 220, j) * m; A[i * 4 + 2] = lerp(p[2], 196, j) * m; A[i * 4 + 3] = 255;", "A[i * 4] = lerp(p[0], 228, j) * m; A[i * 4 + 1] = lerp(p[1], 217, j) * m; A[i * 4 + 2] = lerp(p[2], 195, j) * m; A[i * 4 + 3] = 255;")
sub(p, "  normalFromHeight(H, N, size, 5);\n  return { A: dataTex(A, size, size, true, 8), N: dataTex(N, size, size, false, 8) };", "  normalFromHeight(H, N, size, 3);\n  return { A: dataTex(A, size, size, true, 8), N: dataTex(N, size, size, false, 8) };")
# gallery walls: darker wainscot on the lower third, stencil friezes above it and under the ceiling
sub(p, """        vec3 painted = mix( calm, sA.rgb, uPaint.x * ( 1.0 - uPaint.y * smoothstep( uPaint.z, uPaint.z + 10.0, vWPos.y ) ) );""",
"""        vec3 painted = mix( calm, sA.rgb, uPaint.x * ( 1.0 - uPaint.y * smoothstep( uPaint.z, uPaint.z + 10.0, vWPos.y ) ) );
        float wy = vWPos.y - TR0;
        if ( uPaint.w > 0.5 && wy > -0.1 && wy < 5.75 && ( abs( vWPos.x ) > WX1 - 0.12 || vWPos.z > Z0 - 0.3 ) ) {
          float hz = abs( vWPos.x ) > WX1 - 0.12 ? vWPos.z : vWPos.x, wains = 1.0 - smoothstep( 1.52, 1.56, wy );
          painted *= mix( 1.0, 0.6, wains ); painted = mix( painted, painted * vec3( 0.8, 0.88, 0.84 ), wains * 0.5 );
          float f1 = step( 1.56, wy ) * step( wy, 1.9 ), f2 = step( 5.3, wy ) * step( wy, 5.62 ), fz = max( f1, f2 ), fy = f1 > 0.5 ? ( wy - 1.73 ) / 0.17 : ( wy - 5.46 ) / 0.16;
          float dm = 1.0 - smoothstep( 0.3, 0.36, abs( fract( hz * 1.6 ) - 0.5 ) + abs( fy ) * 0.5 );
          painted = mix( painted, mix( vec3( 0.5, 0.36, 0.14 ), vec3( 0.09, 0.08, 0.07 ), dm ), fz * 0.9 );
          painted *= 1.0 - 0.4 * max( step( 1.5, wy ) * step( wy, 1.56 ), step( 1.9, wy ) * step( wy, 1.95 ) );
        }""")

# ---------------- piers
p = 'src/p20_parts.js'
sub(p, "function shaft(G, x, z, y0, y1, r, base = true) {", """// painted pier shaft: warm stone with a deep colour field (terracotta, ultramarine or forest) and gold/ochre stencil bands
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
function shaft(G, x, z, y0, y1, r, base = true) {""")
sub(p, "  latheAt(GEO.gilt, CAP_PROF, 16, x, y1, z, 0.95, r);          // capitals are gilded", "  latheAt(G, CAP_PROF, 16, x, y1, z, 0.95, r);                   // carved stone capital with a gilded astragal\n  latheAt(GEO.gilt, [[1.0, -0.1], [1.1, -0.06], [1.1, 0.06], [1.0, 0.1]], 16, x, y1 - 0.02 * r, z, 1, r);")
s = open(p, encoding='utf-8').read()
i0 = s.index("function pier(G, x, z, s = 1, top = ARC_Y, paint = false) {"); i1 = s.index("// =================================================================== rib vault")
s = s[:i0] + r'''function pier(G, x, z, s = 1, top = ARC_Y, k = 0) {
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

''' + s[i1:]
open(p, 'w', encoding='utf-8', newline='').write(s)

# ---------------- buckets and calls
sub('src/p30_nave.js', "statueGold: new Geo(), lit: new Geo(),", "statueGold: new Geo(), pierPaint: [new Geo(), new Geo(), new Geo()], lit: new Geo(),")
sub('src/p30_nave.js', "      pier(GEO.dress, sg * NX, z, 1, ARC_Y, i % 2 === 0);", "      pier(GEO.dress, sg * NX, z, 1, ARC_Y, (i + (sg > 0 ? 1 : 0)) % 3);")

# ---------------- main: painted shaft materials
p = 'src/p90_main.js'
sub(p, "    water: new THREE.MeshStandardMaterial(", "    pierPaint: ['#8e3f2c', '#27407a', '#2f5a3a'].map((col, i) => new THREE.MeshStandardMaterial({ map: pierPaintTexture(col, 50 + i), roughness: 0.55 })),\n    water: new THREE.MeshStandardMaterial(")
sub(p, "  add(GEO.gilt, M.gilt); add(GEO.spiral, M.spiral);", "  add(GEO.gilt, M.gilt); GEO.pierPaint.forEach((g, i) => add(g, M.pierPaint[i]));")
sub(p, "gilt: new THREE.MeshStandardMaterial({ color: 0xc49a48, metalness: 0.85, roughness: 0.44,", "gilt: new THREE.MeshStandardMaterial({ color: 0xc2a25a, metalness: 0.9, roughness: 0.4,")
print('patched stage 3')
