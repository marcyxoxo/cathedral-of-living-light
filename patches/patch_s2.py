# Pass 4 Stage 2: floor - clean, sharp marble; clear reflections; clean carpet; tiled gallery floor
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

p = 'src/p12_tex.js'
s = open(p, encoding='utf-8').read()

# ---- marble tile texture replaces the slab texture
i0 = s.index("// polished slab floor: 6 m tile, 8 courses of slabs")
i1 = s.index("// hand-painted polychrome brickwork")
s = s[:i0] + r'''// polished marble floor: a 6 m tile of four by four 1.5 m tiles, warm ivory and soft taupe in a checker, thin crisp dark joints,
// a small slate diamond at every other tile corner, and a separate soft vein texture that the shader fades with distance
function marbleFloor(size, seed) {
  const n = 4, ts = size / n, jw = size / 341 * 0.006, n1 = fbm(size, seed + 1, 5, 4), n2 = fbm(size, seed + 2, 40, 2);
  const A = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4), H = new Float32Array(size * size);
  const IV = [232, 223, 207], TP = [185, 173, 153], SL = [47, 58, 56], JT = [92, 86, 78];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const tx = Math.floor(x / ts), ty = Math.floor(y / ts), lx = x + 0.5 - tx * ts, ly = y + 0.5 - ty * ts, dist = Math.min(lx, ts - lx, ly, ts - ly), i = y * size + x;
    const dia = Math.min(lx, ts - lx) + Math.min(ly, ts - ly) - ts * 0.075, inl = dia > 0 && ((tx + ty) & 1) === 0;
    const j = inl ? 1 - smooth(-1.5, 0.0, dia) : 1 - smooth(jw, jw + 1.3, dist), e = Math.exp(-Math.max(0, dist - jw) / (jw * 2.5));
    const c = inl ? SL : (tx + ty) & 1 ? TP : IV, tone = 0.975 + 0.05 * (((tx * 7 + ty * 13) % 5) / 4);
    const m = (0.955 + 0.09 * n1[i]) * (0.985 + 0.03 * n2[i]) * tone * (1 - 0.045 * e);
    A[i * 4] = lerp(c[0], JT[0], j) * m; A[i * 4 + 1] = lerp(c[1], JT[1], j) * m; A[i * 4 + 2] = lerp(c[2], JT[2], j) * m; A[i * 4 + 3] = 255;
    H[i] = lerp(0.5 + 0.03 * n2[i], 0.22, j);
    N[i * 4 + 2] = 255 * lerp(0.15 + 0.06 * n1[i] + 0.03 * n2[i], 0.7, j); N[i * 4 + 3] = 255;
  }
  normalFromHeight(H, N, size, 3);
  const vs = 512, vn = fbm(vs, seed + 7, 3, 5), V = new Uint8ClampedArray(vs * vs * 4);
  for (let i = 0; i < vs * vs; i++) { const v = 255 * Math.pow(1 - Math.abs(2 * vn[i] - 1), 7); V[i * 4] = V[i * 4 + 1] = V[i * 4 + 2] = v; V[i * 4 + 3] = 255; }
  return { A: dataTex(A, size, size, true, 16), N: dataTex(N, size, size, false, 16), V: dataTex(V, vs, vs, false, 8) };
}
''' + s[i1:]

# ---- layout: a tint and a separate slate-inlay mask (labyrinth medallion)
i0 = s.index("function floorLayout() {")
i1 = s.index("// polished stone slabs; with refl = true")
s = s[:i0] + r'''function floorLayout() {
  const W = 1024, Hh = 2048, mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; return cv; }, cv = mk(), iv = mk();
  const c = cv.getContext('2d'), d = iv.getContext('2d'), sx = W / (FL.x1 - FL.x0), sz = Hh / (FL.z1 - FL.z0), X = x => (x - FL.x0) * sx, Z = z => (FL.z1 - z) * sz;
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, Hh);
  c.fillStyle = '#ededed'; c.fillRect(0, 0, X(-NX), Hh); c.fillRect(X(NX), 0, W, Hh);                       // aisles a touch deeper in tone
  c.fillStyle = '#d4d4d4'; for (const s of [-1, 1]) c.fillRect(X(s * NX - 0.85), 0, X(s * NX + 0.85) - X(s * NX - 0.85), Hh);      // bands under the piers
  // slate inlay: a labyrinth medallion before the sanctuary steps, with a sixteen-point star at its heart
  d.fillStyle = '#000'; d.fillRect(0, 0, W, Hh); d.strokeStyle = '#fff'; d.fillStyle = '#fff';
  const cx = X(0), cz = Z(-Z0 + 5.6), ring = (r, w) => { d.lineWidth = w * sx; d.beginPath(); d.arc(cx, cz, r * sx, 0, TAU); d.stroke(); };
  ring(4.0, 0.16); ring(3.72, 0.06);
  for (let k = 0; k < 7; k++) { const r = 0.62 + k * 0.42, g0 = k * 2.2 + 0.6; d.lineWidth = 0.11 * sx; d.beginPath(); d.arc(cx, cz, r * sx, g0, g0 + TAU - 0.5); d.stroke(); }
  d.beginPath(); for (let k = 0; k < 32; k++) { const a = k * TAU / 32 - Math.PI / 2, rr = (k & 1 ? 0.22 : 0.5) * sx; k ? d.lineTo(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr) : d.moveTo(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); } d.closePath(); d.fill();
  const t = canvasTex(cv, true, 16), m = canvasTex(iv, false, 16); for (const x of [t, m]) x.wrapS = x.wrapT = THREE.ClampToEdgeWrapping; return { tint: t, inlay: m };
}
''' + s[i1:]

# ---- floor material
i0 = s.index("// polished stone slabs; with refl = true")
s = s[:i0] + r'''// polished marble; with refl = true the planar reflection is mixed in: clear and sharp near the camera, stronger at grazing angles, fading far away.
// o.gal: gallery floor (no building layout; a thin slate border line inset from the rectangle o.box = [x0, x1, z0, z1])
function floorMaterial(T, L, refl, o = {}) {
  const mat = new THREE.MeshStandardMaterial({ map: T.A, normalMap: T.N, roughness: 1, metalness: 0, color: 0xe9e3d8 });
  const U = mat.userData.u = { tRefl: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uLay: { value: L.tint }, uInlay: { value: L.inlay }, uVein: { value: T.V }, uLayR: { value: new THREE.Vector4(FL.x0, FL.z0, 1 / (FL.x1 - FL.x0), 1 / (FL.z1 - FL.z0)) }, uRefl: { value: refl ? 1 : 0 }, uGal: { value: o.gal ? 1 : 0 }, uBox: { value: new THREE.Vector4(...(o.box || [WX0 - 0.3, WX0 - 0.72, 0, 0])) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; uniform sampler2D tRefl, uLay, uInlay, uVein; uniform vec2 uRes; uniform vec4 uLayR, uBox; uniform float uRefl, uGal;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 layUv = ( vWPos.xz - uLayR.xy ) * uLayR.zw;
        float fdist = length( vViewPosition );
        diffuseColor.rgb *= 1.0 - 0.2 * texture2D( uVein, vMapUv * 0.83 ).r * ( 1.0 - smoothstep( 8.0, 34.0, fdist ) );       // soft veining that fades with distance
        diffuseColor.rgb *= mix( texture2D( uLay, layUv ).rgb, vec3( 1.0 ), uGal );
        // slate inlay: thin border lines (drawn here so they stay crisp at any distance) and the labyrinth medallion
        float px = uBox.x > 0.0 ? abs( vWPos.x ) : vWPos.x, fw = fwidth( px ) * 0.75 + 0.002;
        float inl = 0.0;
        if ( uGal > 0.5 ) { float ed = min( min( px - uBox.x, uBox.y - px ), min( vWPos.z - uBox.z, uBox.w - vWPos.z ) ); inl = 1.0 - smoothstep( 0.03, 0.03 + fw, abs( ed - 0.22 ) ); }
        else { inl = max( 1.0 - smoothstep( 0.03, 0.03 + fw, abs( px - uBox.x ) ), 1.0 - smoothstep( 0.03, 0.03 + fw, abs( px - uBox.y ) ) );
          inl = max( inl, 1.0 - smoothstep( 0.025, 0.025 + fw, abs( px - 1.5 ) ) ); inl = max( inl, texture2D( uInlay, layUv ).r ); }
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.028, 0.042, 0.039 ), inl * 0.94 );
        vec4 nmS = texture2D( normalMap, vNormalMapUv );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * nmS.b;')
      .replace('#include <normal_fragment_maps>', 'vec2 nq = nmS.xy * 2.0 - 1.0; normal = normalize( tbn * vec3( nq, sqrt( max( 0.0, 1.0 - dot( nq, nq ) ) ) ) );')
      .replace('#include <opaque_fragment>', `
        if ( uRefl > 0.0 ) {
          vec2 ruv = vec2( 1.0 - gl_FragCoord.x / uRes.x, gl_FragCoord.y / uRes.y ) + ( normal.xy - nonPerturbedNormal.xy ) * 0.03;
          float ndv = saturate( dot( normal, normalize( vViewPosition ) ) ), fres = 0.12 + 0.88 * pow( 1.0 - ndv, 4.0 );
          float rl = roughnessFactor * 2.2, sp = 0.002 + roughnessFactor * 0.02;
          vec3 rc = textureLod( tRefl, ruv, rl ).rgb * 0.5 + ( textureLod( tRefl, ruv + vec2( 0.0, sp ), rl ).rgb + textureLod( tRefl, ruv - vec2( 0.0, sp ), rl ).rgb ) * 0.25;
          rc = mix( vec3( dot( rc, vec3( 0.3, 0.5, 0.2 ) ) ), rc, 0.75 );                                   // a polished stone, not a mirror: colours are a little muted
          outgoingLight += rc * min( fres, 0.8 ) * uRefl * ( 1.0 - 0.75 * smoothstep( 22.0, 70.0, fdist ) ) * mix( 1.0, 0.25, smoothstep( 0.3, 0.8, roughnessFactor ) );
        }
        #include <opaque_fragment>`);
  };
  return mat;
}
'''
open(p, 'w', encoding='utf-8', newline='').write(s)

# ---- carpet: even deep burgundy, thin gold border, small repeating gold motif
p = 'src/p37_furnish.js'
s = open(p, encoding='utf-8').read()
i0 = s.index("function carpetTexture() {"); i1 = s.index("function bannerTexture()")
s = s[:i0] + r'''function carpetTexture() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const c = cv.getContext('2d'), r = rng(12);
  c.fillStyle = '#5c1019'; c.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '30,4,8' : '120,30,40'},${0.04 + r() * 0.04})`; c.fillRect(r() * 256, r() * 512, 1 + r() * 2, 1 + r() * 2); }      // fine weave, barely visible
  c.fillStyle = '#b48d3e'; c.fillRect(0, 0, 5, 512); c.fillRect(251, 0, 5, 512); c.fillRect(14, 0, 2, 512); c.fillRect(240, 0, 2, 512);          // thin gold border
  c.fillStyle = '#a37d36';
  for (let j = 0; j < 4; j++) { const y = 64 + j * 128; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 - Math.PI / 2, rr = k & 1 ? 5 : 15; k ? c.lineTo(128 + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(128 + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.beginPath(); c.arc(128, y, 2.5, 0, TAU); c.fill(); }
  return canvasTex(cv, true, 8);
}
''' + s[i1:]
open(p, 'w', encoding='utf-8', newline='').write(s)

# ---- gallery floors (same tile family, 0.75 m tiles) in their own bucket
sub('src/p30_nave.js', "statueGold: new Geo(), lit: new Geo(),", "statueGold: new Geo(), lit: new Geo(), galFloor: new Geo(),")
sub('src/p30_nave.js', "    box(GEO.dress, gx[0], TR1, ZE, gx[1], TR1 + 0.3, Z0, 0.8);                // gallery ceiling", """    box(GEO.dress, gx[0], TR1, ZE, gx[1], TR1 + 0.3, Z0, 0.8);                // gallery ceiling
    { const x0 = Math.min(sg * WX1, sg * AX), x1 = Math.max(sg * WX1, sg * AX), y = TR0 + 0.006, q = (x, z) => GEO.galFloor.vert(x, y, z, 0, 1, 0, x / 3, z / 3); GEO.galFloor.quad(q(x0, Z0), q(x1, Z0), q(x1, ZE), q(x0, ZE)); }      // marble floor""")
sub('src/p42_gallery.js', "  box(D, -WX0 - 0.03, TR0 - 0.35, zf, WX0 + 0.03, TR0, Z0, 0.85, 'b');", """  box(D, -WX0 - 0.03, TR0 - 0.35, zf, WX0 + 0.03, TR0, Z0, 0.85, 'b');
  { const y = TR0 + 0.006, q = (x, z) => GEO.galFloor.vert(x, y, z, 0, 1, 0, x / 3, z / 3); GEO.galFloor.quad(q(-WX0, Z0), q(WX0, Z0), q(WX0, zf), q(-WX0, zf)); }""")

# ---- main: new floor textures and materials, no floor mist
p = 'src/p90_main.js'
sub(p, "  const fl = slabFloor(2048, 41), lay = floorLayout(), F = buildFloor();\n  floorMat = floorMaterial(fl, lay, true);", "  const fl = marbleFloor(2048, 41), lay = floorLayout(), F = buildFloor();\n  floorMat = floorMaterial(fl, lay, true);")
sub(p, "sanct = new THREE.Mesh(F.sanct, floorMaterial(fl, lay, false));", "sanct = new THREE.Mesh(F.sanct, floorMaterial(fl, lay, false));\n  const galFloor = new THREE.Mesh(GEO.galFloor, floorMaterial(fl, lay, false, { gal: true, box: [WX1, AX, ZE, Z0] })); galFloor.receiveShadow = true; scene.add(galFloor);")
sub(p, "  for (const y of [0.22, 0.55]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * WX0, 2 * Z0 - 2).rotateX(-Math.PI / 2), mistMat); m.position.set(0, y, 0); m.renderOrder = 2; scene.add(m); }", "  // (the low mist that used to lie over the floor is gone: it read as fog on the marble)")
print('patched stage 2')
