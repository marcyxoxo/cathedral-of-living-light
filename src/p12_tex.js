// =================================================================== procedural textures
function canvasTex(cv, srgb = false, aniso = 4) {
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; return t;
}
function dataTex(D, w, h, srgb, aniso = 4, repeat = true) {
  const t = new THREE.DataTexture(D, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
// write tangent-space normals from a tileable height field into N (RG), leaving B (roughness) and A (cavity) alone
function normalFromHeight(H, N, size, strength) {
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size, yp = ((y + 1) % size) * size, yo = y * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size, xp = (x + 1) % size, i = (yo + x) * 4;
      N[i] = 127.5 + clamp((H[yo + xm] - H[yo + xp]) * strength, -1, 1) * 127.5;
      N[i + 1] = 127.5 + clamp((H[ym + x] - H[yp + x]) * strength, -1, 1) * 127.5;
    }
  }
}
// coursed masonry. o: courses, wmin/wmax (block width, fraction of tile), joint (px), vjoint, base/mortar colours, bump, toneVar
function masonry(size, seed, o) {
  const r = rng(seed), ch = size / o.courses, jw = o.joint, tv = o.toneVar ?? 0.24;
  const n1 = fbm(size, seed + 1, 4, 5), n2 = fbm(size, seed + 2, 48, 2), n3 = fbm(size, seed + 3, 12, 3);
  const A = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4), H = new Float32Array(size * size);
  for (let c = 0; c < o.courses; c++) {
    const cuts = []; let x = Math.floor(r() * size * 0.5); const st = x;
    while (x < st + size - size * o.wmin * 0.6) { cuts.push(x % size); x += Math.floor(size * (o.wmin + r() * (o.wmax - o.wmin))); }
    cuts.sort((a, b) => a - b);
    const tone = cuts.map(() => 1 - tv / 2 + r() * tv), hue = cuts.map(() => r() * 2 - 1), hs = cuts.map(() => r() * 0.2);
    const y0 = Math.round(c * ch), y1 = Math.round((c + 1) * ch);
    for (let y = y0; y < y1; y++) {
      const dy = Math.min(y + 0.5 - y0, y1 - y - 0.5);
      for (let xx = 0; xx < size; xx++) {
        let bi = cuts.length - 1, dx = 1e9;
        for (let k = 0; k < cuts.length; k++) { const dd = Math.abs(xx + 0.5 - cuts[k]); if (dd < dx) dx = dd; if (xx + 0.5 >= cuts[k]) bi = k; }
        if (!o.vjoint) dx = 1e9;
        const i = y * size + xx, dist = Math.min(dx, dy) + (n2[i] - 0.5) * 1.6;
        const j = 1 - smooth(jw, jw + 1.6, dist), e = Math.exp(-Math.max(0, dist - jw) / (jw * 2.5));
        const m = (0.84 + 0.32 * n1[i]) * (0.94 + 0.12 * n2[i]) * tone[bi] * (1 - 0.10 * e) * (1 - 0.12 * smooth(0.56, 0.8, n3[i]));
        const hh = hue[bi] * 9 * (tv / 0.24);
        A[i * 4] = lerp(o.base[0] + hh, o.mortar[0], j) * m; A[i * 4 + 1] = lerp(o.base[1] + hh * 0.4, o.mortar[1], j) * m; A[i * 4 + 2] = lerp(o.base[2] - hh, o.mortar[2], j) * m; A[i * 4 + 3] = 255;
        H[i] = lerp(0.5 + 0.22 * n2[i] + 0.14 * n1[i] + hs[bi] * (tv / 0.24), 0.05, j);
        N[i * 4 + 2] = 255 * lerp(0.82 + 0.14 * n2[i], 0.97, j); N[i * 4 + 3] = 255 * lerp(1 - 0.3 * e, 0.55, j);
      }
    }
  }
  normalFromHeight(H, N, size, o.bump);
  return { A: dataTex(A, size, size, true), N: dataTex(N, size, size, false) };
}
// polished marble floor: a 6 m tile of four by four 1.5 m tiles, warm ivory and soft taupe in a checker, thin crisp dark joints,
// a small slate diamond at every other tile corner, and a separate soft vein texture that the shader fades with distance
function marbleFloor(size, seed) {
  const n = 4, ts = size / n, jw = size / 341 * 0.006, n1 = fbm(size, seed + 1, 5, 4), n2 = fbm(size, seed + 2, 40, 2);
  const A = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4), H = new Float32Array(size * size);
  const IV = [232, 223, 207], TP = [185, 173, 153], SL = [47, 58, 56], JT = [92, 86, 78];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const tx = Math.floor(x / ts), ty = Math.floor(y / ts), lx = x + 0.5 - tx * ts, ly = y + 0.5 - ty * ts, dist = Math.min(lx, ts - lx, ly, ts - ly), i = y * size + x;
    const dia = ts * 0.075 - Math.min(lx, ts - lx) - Math.min(ly, ts - ly), inl = dia > 0 && ((tx + ty) & 1) === 0;      // small diamond at the corner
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
// hand-painted polychrome brickwork: 6 m tile, 18 bricks x 42 courses, laid in deliberate bands and framed panels
const PAL = [[212, 192, 152], [188, 144, 78], [168, 98, 72], [82, 100, 130], [226, 212, 180]];   // cream, ochre, terracotta, muted blue, pale cream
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
function polychrome(size, seed) {
  const r = rng(seed), bw = size / 18, ch = size / 42, jw = size / 6 * 0.003, hs = size >> 1;
  const n1 = fbm(hs, seed + 1, 6, 4), n2 = fbm(hs, seed + 2, 48, 2), tone = [];
  for (let i = 0; i < 18 * 42 * 2; i++) tone.push(0.95 + r() * 0.1);
  const A = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4), H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / ch), dy = Math.min(y + 0.5 - row * ch, (row + 1) * ch - y - 0.5), off = (row & 1) * bw * 0.5;
    for (let x = 0; x < size; x++) {
      const xo = x + off, cr = Math.floor(xo / bw), col = cr % 18, dx = Math.min(xo + 0.5 - cr * bw, (cr + 1) * bw - xo - 0.5);
      const i = y * size + x, k = (y >> 1) * hs + (x >> 1), a1 = n1[k], a2 = n2[k], gr = (r() - 0.5) * 0.05;
      const dist = Math.min(dx, dy) + (a2 - 0.5) * 1.2 + gr * 4, j = 1 - smooth(jw, jw + 2.0, dist), e = Math.exp(-Math.max(0, dist - jw) / (jw * 3));
      const p = PAL[brickBand(col, row)], tn = tone[(row * 37 + col) % tone.length], m = (0.88 + 0.22 * a1) * (0.96 + 0.08 * a2 + gr * 0.6) * tn * (1 - 0.07 * e);
      A[i * 4] = lerp(p[0], 228, j) * m; A[i * 4 + 1] = lerp(p[1], 217, j) * m; A[i * 4 + 2] = lerp(p[2], 195, j) * m; A[i * 4 + 3] = 255;
      H[i] = lerp(0.55 + 0.2 * a2 + 0.1 * a1 + (tn - 1) * 0.6, 0.15, j);
      N[i * 4 + 2] = 255 * lerp(0.72 + 0.14 * a2, 0.95, j); N[i * 4 + 3] = 255 * lerp(1 - 0.25 * e, 0.7, j);
    }
  }
  normalFromHeight(H, N, size, 3);
  return { A: dataTex(A, size, size, true, 8), N: dataTex(N, size, size, false, 8) };
}
// vault webs: deep ultramarine plaster stencilled with gold stars (4 m tile)
function starVault(size, seed) {
  const r = rng(seed), hs = size >> 1, n1 = fbm(hs, seed + 1, 5, 4), stars = [];
  const A = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4), H = new Float32Array(size * size);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) stars.push([(i + 0.5 + (j & 1) * 0.5) * size / 4, (j + 0.5) * size / 4, size / 4 * (0.2 + r() * 0.05), r() * TAU]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, a1 = n1[(y >> 1) * hs + (x >> 1)], m = (0.8 + 0.4 * a1) * (0.95 + (r() - 0.5) * 0.08); let gold = 0;
    for (const [sx, sy, sr, rot] of stars) {
      const dx = Math.min(Math.abs(x - sx), size - Math.abs(x - sx)), dy = Math.min(Math.abs(y - sy), size - Math.abs(y - sy)), d = Math.hypot(dx, dy);
      if (d < sr) { const rr = sr * (0.28 + 0.72 * Math.pow(Math.abs(Math.cos((Math.atan2(dy, dx) + rot) * 4)), 3)); if (d < rr) gold = Math.max(gold, 1 - d / rr * 0.3); }
    }
    A[i * 4] = lerp(30, 214, gold) * m; A[i * 4 + 1] = lerp(40, 170, gold) * m; A[i * 4 + 2] = lerp(124, 72, gold) * m; A[i * 4 + 3] = 255;
    H[i] = 0.4 + 0.2 * a1 + gold * 0.25 + (r() - 0.5) * 0.04; N[i * 4 + 2] = 255 * lerp(0.8, 0.45, gold); N[i * 4 + 3] = 255;
  }
  normalFromHeight(H, N, size, 3);
  return { A: dataTex(A, size, size, true, 8), N: dataTex(N, size, size, false, 8) };
}

// =================================================================== materials
// world-space triplanar stone: albedo (sRGB) + packed normal/roughness/cavity map
function stoneMaterial(T, o = {}) {
  const an = Math.min(16, renderer.capabilities.getMaxAnisotropy()); T.A.anisotropy = an; T.N.anisotropy = an;        // full anisotropic filtering: grazing views stay sharp
  const mat = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: o.rough ?? 1, metalness: 0, vertexColors: true });
  const U = { uStoneA: { value: T.A }, uStoneN: { value: T.N }, uTri: { value: o.scale ?? 0.25 }, uNrm: { value: o.nrm ?? 1 }, uGrime: { value: o.grime ?? 0 }, uCav: { value: o.cavity ?? 0.6 }, uPaint: { value: new THREE.Vector4(o.paint ?? 0, o.fade ?? 0, o.y0 ?? 14, o.paint ? 1 : 0) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp4 = vec4( transformed, 1.0 ); vec3 wn3 = objectNormal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn3 = mat3( instanceMatrix ) * wn3;
        #endif
          vWPos = ( modelMatrix * wp4 ).xyz; vWNrm = normalize( mat3( modelMatrix ) * wn3 ); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm; uniform sampler2D uStoneA, uStoneN; uniform float uTri, uNrm, uGrime, uCav; uniform vec4 uPaint;`)
      .replace('#include <map_fragment>', `
        vec3 tpN = normalize( vWNrm + vec3( 0.0, 1e-4, 0.0 ) ); vec3 tpW = pow( abs( tpN ), vec3( 5.0 ) ); tpW /= ( tpW.x + tpW.y + tpW.z );
        vec3 tpP = vWPos * uTri;
        vec4 nX = texture2D( uStoneN, tpP.zy, 0.4 ), nY = texture2D( uStoneN, tpP.xz, 0.4 ), nZ = texture2D( uStoneN, tpP.xy, 0.4 );
        vec4 sA = texture2D( uStoneA, tpP.zy, 0.4 ) * tpW.x + texture2D( uStoneA, tpP.xz, 0.4 ) * tpW.y + texture2D( uStoneA, tpP.xy, 0.4 ) * tpW.z;
        vec4 sB = nX * tpW.x + nY * tpW.y + nZ * tpW.z;
        // far away the masonry calms towards its average colour (a high mip level): no noisy mortar lines, no sparkle
        float farK = smoothstep( 12.0, 50.0, length( vViewPosition ) );
        if ( farK > 0.0 ) {
          vec4 fA = textureLod( uStoneA, tpP.zy, 4.5 ) * tpW.x + textureLod( uStoneA, tpP.xz, 4.5 ) * tpW.y + textureLod( uStoneA, tpP.xy, 4.5 ) * tpW.z;
          vec4 fB = textureLod( uStoneN, tpP.zy, 4.5 ) * tpW.x + textureLod( uStoneN, tpP.xz, 4.5 ) * tpW.y + textureLod( uStoneN, tpP.xy, 4.5 ) * tpW.z;
          sA = mix( sA, fA, farK * 0.8 ); sB = mix( sB, fB, farK );
        }
        // paint is richest low on the walls and calms towards the vault
        vec3 calm = mix( vec3( dot( sA.rgb, vec3( 0.3, 0.5, 0.2 ) ) ), sA.rgb, 0.2 ) * vec3( 1.0, 0.95, 0.87 );
        vec3 painted = mix( calm, sA.rgb, uPaint.x * ( 1.0 - uPaint.y * smoothstep( uPaint.z, uPaint.z + 10.0, vWPos.y ) ) );
        float wy = vWPos.y - ${TR0.toFixed(2)};
        if ( uPaint.w > 0.5 && wy > -0.1 && wy < 5.75 && ( abs( vWPos.x ) > ${WX1.toFixed(2)} - 0.12 || vWPos.z > ${Z0.toFixed(2)} - 0.3 ) ) {
          float hz = abs( vWPos.x ) > ${WX1.toFixed(2)} - 0.12 ? vWPos.z : vWPos.x, wains = 1.0 - smoothstep( 1.52, 1.56, wy );
          painted *= mix( 1.0, 0.6, wains ); painted = mix( painted, painted * vec3( 0.8, 0.88, 0.84 ), wains * 0.5 );
          float f1 = step( 1.56, wy ) * step( wy, 1.9 ), f2 = step( 5.3, wy ) * step( wy, 5.62 ), fz = max( f1, f2 ), fy = f1 > 0.5 ? ( wy - 1.73 ) / 0.17 : ( wy - 5.46 ) / 0.16;
          float dm = 1.0 - smoothstep( 0.3, 0.36, abs( fract( hz * 1.6 ) - 0.5 ) + abs( fy ) * 0.5 );
          painted = mix( painted, mix( vec3( 0.5, 0.36, 0.14 ), vec3( 0.09, 0.08, 0.07 ), dm ), fz * 0.9 );
          painted *= 1.0 - 0.4 * max( step( 1.5, wy ) * step( wy, 1.56 ), step( 1.9, wy ) * step( wy, 1.95 ) );
        }
        diffuseColor.rgb *= mix( sA.rgb, painted, uPaint.w ) * mix( 1.0, sB.a, uCav ) * ( 1.0 - uGrime * ( 1.0 - smoothstep( 0.0, 2.4, vWPos.y ) ) );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( roughness * sB.b, max( roughness * sB.b, 0.92 ), farK );')
      .replace('#include <normal_fragment_maps>', `
        { float nk = uNrm * ( 1.0 - farK ); vec2 qx = ( nX.xy * 2.0 - 1.0 ) * nk, qy = ( nY.xy * 2.0 - 1.0 ) * nk, qz = ( nZ.xy * 2.0 - 1.0 ) * nk;
          vec3 wN = vec3( tpN.x, qx.y + tpN.y, qx.x + tpN.z ) * tpW.x + vec3( qy.x + tpN.x, tpN.y, qy.y + tpN.z ) * tpW.y + vec3( qz.x + tpN.x, qz.y + tpN.y, tpN.z ) * tpW.z;
          normal = normalize( mat3( viewMatrix ) * normalize( wN ) ); }`);
  };
  mat.userData.u = U;
  return mat;
}

// ------------------------------------------------------------------- floor
const FL = { x0: -AX - AWT, x1: AX + AWT, z0: -Z0 - 6.4, z1: Z0 + 1.6 };
// building-wide layout drawn over the slab tile: dark bands under the piers, a central walk, a roundel before the sanctuary
function floorLayout() {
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
// polished marble; with refl = true the planar reflection is mixed in: clear and sharp near the camera, stronger at grazing angles, fading far away.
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
          outgoingLight += rc * min( fres, 0.62 ) * uRefl * ( 1.0 - 0.75 * smoothstep( 22.0, 70.0, fdist ) ) * mix( 1.0, 0.25, smoothstep( 0.3, 0.8, roughnessFactor ) );
        }
        #include <opaque_fragment>`);
  };
  return mat;
}
