// =================================================================== the bloom: a great flower that opens above the sanctuary
const PETAL_SEG = [28, 18];
// petal: a smooth curved patch with real thickness. Local frame: +y along the petal, x across, +z towards the flower's axis.
// Wide rounded teardrop outline, soft cup, a slight outward curl at the tip, a gentle central crease and slightly wavy edges.
function petalGeo(Lp, Wp, o) {
  const nu = PETAL_SEG[0], nv = PETAL_SEG[1], w = nv + 1, P = [], N = [], UV = [], uv = [], idx = [], pos = [];
  const half = u => Wp * (0.12 * (1 - u) + 0.88 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.6));
  const at = (u, v) => {
    const h = half(u), z = (-o.belly * Math.sin(Math.PI * Math.pow(u, 0.9)) - o.curl * u * u * u * u) * Lp - o.cup * v * v * h + o.crease * h * Math.exp(-v * v / 0.05) + o.wave * h * v * v * Math.sin(u * 8.0 + o.ph) * smooth(0.25, 1.0, u);
    return V3(v * h, u * Lp, z);
  };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = -1 + 2 * j / nv;
    const n = at(u, Math.min(1, v + 0.03)).sub(at(u, Math.max(-1, v - 0.03))).cross(at(Math.min(1, u + 0.012), v).sub(at(Math.max(0, u - 0.012), v))).normalize();
    if (n.z > 0) n.negate();                                   // towards the flower's axis
    P.push(at(u, v)); N.push(n); UV.push([(v + 1) / 2, u]);
  }
  const th = u => o.th * (1.25 - 0.95 * u), push = (q, s) => { pos.push(P[q].x + N[q].x * s, P[q].y + N[q].y * s, P[q].z + N[q].z * s); uv.push(UV[q][0], UV[q][1]); };   // every vertex gets a texture coordinate
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) push(i * w + j, -th(i / nu) / 2);   // outer skin
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) push(i * w + j, th(i / nu) / 2);    // inner skin
  const b2 = (nu + 1) * w;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * w + j, b = a + w, c = b + 1, d = a + 1;
    idx.push(a, b, c, a, c, d, b2 + a, b2 + c, b2 + b, b2 + a, b2 + d, b2 + c);
  }
  const loop = [];                                             // rim
  for (let i = 0; i <= nu; i++) loop.push(i * w);
  for (let j = 1; j <= nv; j++) loop.push(nu * w + j);
  for (let i = nu - 1; i >= 0; i--) loop.push(i * w + nv);
  const rb = pos.length / 3;
  for (const q of loop) { const s = th(Math.floor(q / w) / nu) / 2; push(q, s); push(q, -s); }
  for (let k = 0; k < loop.length - 1; k++) { const i0 = rb + k * 2; idx.push(i0, i0 + 2, i0 + 3, i0, i0 + 3, i0 + 1, i0, i0 + 3, i0 + 2, i0, i0 + 1, i0 + 3); }      // rim, visible from both sides
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// petal maps: deep rose at the base with a warm gold glow from the heart, brightening to pale blush and near white at the tips;
// fine veins and a midrib; the emissive map lets light through the thin tips and edges and keeps the base dark
function petalTextures(seed) {
  const S = 1024, r = rng(seed), veins = [];
  for (let k = -7; k <= 7; k++) { const x1 = S / 2 + k * S * 0.066, y1 = S * (0.05 + (7 - Math.abs(k)) * 0.05 + r() * 0.05), cx = S / 2 + k * S * 0.035, cy = S * 0.62; veins.push([S / 2, S, cx, cy, x1, y1, 4.5 - Math.abs(k) * 0.3]); }
  const draw = (ctx, col, wd) => { ctx.lineCap = 'round'; for (const v of veins) { ctx.strokeStyle = col; ctx.lineWidth = v[6] * wd; ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.quadraticCurveTo(v[2], v[3], v[4], v[5]); ctx.stroke(); } };
  const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = S; return cv; };
  const cv = mk(), c = cv.getContext('2d'), rib = (ctx, col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(S / 2, S); ctx.lineTo(S / 2, S * 0.25); ctx.stroke(); };
  let g = c.createLinearGradient(0, S, 0, 0); g.addColorStop(0, '#8e0c38'); g.addColorStop(0.22, '#c8265e'); g.addColorStop(0.5, '#ee7ba3'); g.addColorStop(0.78, '#fbc9d8'); g.addColorStop(1, '#fff3f5'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  g = c.createRadialGradient(S / 2, S, 0, S / 2, S, S * 0.32); g.addColorStop(0, 'rgba(255,196,96,0.8)'); g.addColorStop(1, 'rgba(255,196,96,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);      // gold glow from the heart
  g = c.createLinearGradient(0, 0, S, 0); g.addColorStop(0, 'rgba(255,240,244,0.5)'); g.addColorStop(0.12, 'rgba(255,240,244,0)'); g.addColorStop(0.88, 'rgba(255,240,244,0)'); g.addColorStop(1, 'rgba(255,240,244,0.5)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  draw(c, 'rgba(120,10,60,0.22)', 1.8); draw(c, 'rgba(255,230,238,0.32)', 0.7); rib(c, 'rgba(120,10,60,0.3)', 8); rib(c, 'rgba(255,232,240,0.35)', 2.5);
  const ev = mk(), e = ev.getContext('2d'); e.drawImage(cv, 0, 0);
  const mv = mk(), m = mv.getContext('2d');
  g = m.createLinearGradient(0, 0, S, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.15, '#8a8a8a'); g.addColorStop(0.5, '#555555'); g.addColorStop(0.85, '#8a8a8a'); g.addColorStop(1, '#ffffff'); m.fillStyle = g; m.fillRect(0, 0, S, S);
  g = m.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); m.fillStyle = g; m.fillRect(0, 0, S, S);
  e.globalCompositeOperation = 'multiply'; e.drawImage(mv, 0, 0);
  const hv = document.createElement('canvas'); hv.width = hv.height = 512; const h = hv.getContext('2d'); h.fillStyle = '#606060'; h.fillRect(0, 0, 512, 512); h.save(); h.scale(0.5, 0.5); draw(h, '#ffffff', 1.1); rib(h, '#1c1c1c', 12); h.restore();
  const hd = h.getImageData(0, 0, 512, 512).data, N = new Uint8ClampedArray(512 * 512 * 4), Hh = new Float32Array(512 * 512);
  for (let i = 0; i < 512 * 512; i++) { Hh[i] = hd[i * 4] / 255; N[i * 4 + 2] = 255; N[i * 4 + 3] = 255; }
  normalFromHeight(Hh, N, 512, 2.5);
  const cl = t => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  return { map: cl(canvasTex(cv, true, 16)), emi: cl(canvasTex(ev, true, 16)), nrm: dataTex(N, 512, 512, false, 4, false) };
}
function rayTexture() {                 // one soft god-ray: bright at the flower, fading along its length, soft across
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 256; const c = cv.getContext('2d'), img = c.createImageData(32, 256), d = img.data;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4, t = y / 255, a = Math.exp(-(((x - 15.5) / (6 + 8 * t)) ** 2)) * smooth(0, 0.06, t) * Math.pow(1 - t, 1.6); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255; }
  c.putImageData(img, 0, 0); return canvasTex(cv, false, 2);
}
function buildFlower(scene, pos, glow) {
  const T = petalTextures(5), r = rng(31), U = { uTime: { value: 0 }, uRimGlow: { value: 0.3 } }, F = { night: 0, open: 0 };
  // petals: physical material with sheen; the shader adds sway and flutter, a fresnel rim glow and a shimmer on the thin tips
  const mkMat = () => {
    const m = new THREE.MeshPhysicalMaterial({ map: T.map, normalMap: T.nrm, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.5, metalness: 0, emissive: 0xffffff, emissiveMap: T.emi, emissiveIntensity: 0.1, color: 0x4c4c4c, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color(1.0, 0.6, 0.72), clearcoat: 0.1, clearcoatRoughness: 0.5 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { float tk = uv.y * uv.y, ph = dot( modelMatrix[3].xz, vec2( 12.9898, 78.233 ) );
            transformed.z += tk * sin( uTime * 1.1 + ph ) * 0.07 + uv.y * ( 1.0 - uv.y ) * abs( uv.x - 0.5 ) * 0.22 * sin( uTime * 3.3 + ph * 1.7 + uv.x * 7.0 );   // edge flutter fades out at the tip so the tip stays a point
            transformed.x += tk * sin( uTime * 0.9 + ph * 2.3 ) * 0.045; transformed.y += tk * sin( uTime * 1.9 + ph ) * 0.02; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime, uRimGlow;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float fr = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 ), tip = pow( vMapUv.y, 5.0 );
            totalEmissiveRadiance += vec3( 1.0, 0.45, 0.62 ) * fr * uRimGlow * ( 0.25 + 0.75 * vMapUv.y ) + vec3( 1.0, 0.85, 0.88 ) * tip * ( 0.5 + 0.5 * sin( uTime * 3.0 + vMapUv.x * 37.0 + vMapUv.y * 11.0 ) ) * 0.16 * uRimGlow; }`);
    };
    return m;
  };
  const mat = mkMat();
  const gold = new THREE.MeshStandardMaterial({ color: 0xc8962e, roughness: 0.34, metalness: 0.85, emissive: 0xb07018, emissiveIntensity: 0.6 });
  const fil = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.45, metalness: 0.5, emissive: 0x8a5a10, emissiveIntensity: 0.5 });
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.8, 0.4) });
  const root = new THREE.Group(); root.position.copy(pos); root.rotation.x = 0.42; scene.add(root);      // tilted towards the nave so its face shows from the west door
  const petals = [], GA = 2.39996, rings = [
    { n: 11, L: 5.0, W: 1.45, r0: 0.75, y0: 0.0, open: 1.08, closed: 0.1, belly: 0.1, curl: 0.1, cup: 0.2, th: 0.07 },
    { n: 11, L: 4.3, W: 1.3, r0: 0.62, y0: 0.12, open: 0.9, closed: 0.08, belly: 0.11, curl: 0.085, cup: 0.22, th: 0.065 },
    { n: 9, L: 3.5, W: 1.12, r0: 0.5, y0: 0.24, open: 0.7, closed: 0.06, belly: 0.12, curl: 0.07, cup: 0.24, th: 0.06 },
    { n: 9, L: 2.7, W: 0.92, r0: 0.38, y0: 0.36, open: 0.5, closed: 0.04, belly: 0.13, curl: 0.05, cup: 0.26, th: 0.055 },
    { n: 7, L: 1.9, W: 0.7, r0: 0.26, y0: 0.48, open: 0.32, closed: 0.02, belly: 0.14, curl: 0.03, cup: 0.28, th: 0.05 }];
  rings.forEach((ly, ri) => {                         // each ring is turned by the golden angle from the one outside it; the outer rings open first
    const geo = petalGeo(ly.L, ly.W, { belly: ly.belly, curl: ly.curl, cup: ly.cup, th: ly.th, crease: 0.05, wave: 0.05, ph: ri * 1.7 });
    for (let k = 0; k < ly.n; k++) {
      const ph = ri * GA + k * TAU / ly.n + (r() - 0.5) * 0.1, piv = new THREE.Group(), hinge = new THREE.Group(), m = new THREE.Mesh(geo, mat);
      piv.position.set(Math.cos(ph) * ly.r0, ly.y0, Math.sin(ph) * ly.r0); piv.rotation.y = Math.PI / 2 - ph; hinge.rotation.y = (r() - 0.5) * 0.14;
      m.scale.setScalar(0.95 + r() * 0.1); m.castShadow = true;
      hinge.add(m); piv.add(hinge); root.add(piv);
      petals.push({ hinge, open: ly.open + (r() - 0.5) * 0.08, closed: ly.closed + (r() - 0.5) * 0.02, delay: ri * 0.13 + r() * 0.05, ph: r() * TAU, cur: 0 });
    }
  });
  // heart: fluted receptacle, a glowing golden core, and fine stamens with anthers on a golden-angle spiral
  root.add(new THREE.Mesh(latheGeo([[1.35, 0], [1.3, 0.25], [1.05, 0.6], [0.6, 0.95], [0.2, 1.15], [0, 1.2]], 28), gold));
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), core); heart.position.y = 1.25; root.add(heart);
  const NS = 320, fm = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5).translate(0, 0.5, 0), fil, NS), am = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), gold, NS), q = new THREE.Quaternion(), Y = V3(0, 1, 0);
  for (let i = 0; i < NS; i++) {
    const t = (i + 0.5) / NS, a = i * 2.39996, rad = 0.35 + 1.0 * Math.sqrt(t), lean = 0.12 + 0.6 * t + (r() - 0.5) * 0.14, h = 1.5 + 1.5 * r() - 0.5 * t;
    const base = V3(Math.cos(a) * rad, 1.0 - 0.35 * t, Math.sin(a) * rad), dir = V3(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
    q.setFromUnitVectors(Y, dir);
    fm.setMatrixAt(i, new THREE.Matrix4().compose(base, q, V3(0.016, h, 0.016)));
    am.setMatrixAt(i, new THREE.Matrix4().compose(base.clone().addScaledVector(dir, h), q, V3(0.05, 0.11, 0.05)));
  }
  root.add(fm, am);
  // light: a rose-gold point light, a soft coloured halo, a gentle fan of god-rays into the nave, rising pollen, drifting petals
  const light = new THREE.PointLight(new THREE.Color(1.0, 0.62, 0.55), 0, 90, 1); light.position.set(pos.x, pos.y + 0.6, pos.z + 0.5); scene.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(1.0, 0.55, 0.45), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); halo.position.copy(light.position); halo.scale.setScalar(17); scene.add(halo);
  const rayMat = new THREE.MeshBasicMaterial({ map: rayTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(1.0, 0.6, 0.48) }), rays = [];
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.2, len = 15 + ((i * 7) % 5) * 1.6, wd = 1.3 + Math.abs(i - 4) * 0.55, g = new THREE.Group();
    for (const up of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), rayMat); m.scale.set(wd, len, 1); if (up) m.rotation.set(0, Math.PI / 2, 0); g.add(m); }
    g.rotation.order = 'YXZ'; g.rotation.set(-(Math.PI / 2 - 0.1 - (i % 3) * 0.08), a, 0); g.position.copy(light.position); g.visible = false; scene.add(g); rays.push(g);
  }
  const NP = 280, pp = new Float32Array(NP * 3), ps = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.6; pp[i * 3] = pos.x + Math.cos(a) * d; pp[i * 3 + 1] = pos.y + 0.8 + r() * 1.2; pp[i * 3 + 2] = pos.z + Math.sin(a) * d; ps[i] = r(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1));
  const pollenU = { uTime: { value: 0 }, uK: { value: 0 }, uScale: { value: 1000 } };
  const pollen = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: pollenU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uTime, uK, uScale; varying float vA; varying float vS;
      void main() { float t = fract( uTime * 0.04 * ( 0.5 + aSeed ) + aSeed * 7.0 ); vec3 p = position; p.y += t * 11.0;
        p.x += sin( t * 9.0 + aSeed * 30.0 ) * 1.6 * t; p.z += cos( t * 7.0 + aSeed * 20.0 ) * 1.6 * t; vA = ( 1.0 - t ) * smoothstep( 0.0, 0.1, t ) * uK; vS = aSeed;
        vec4 mv = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv; gl_PointSize = max( 1.0, uScale * ( 0.03 + 0.05 * aSeed ) / -mv.z ); }`,
    fragmentShader: `varying float vA; varying float vS; void main() { float a = smoothstep( 0.5, 0.05, length( gl_PointCoord - 0.5 ) ); gl_FragColor = vec4( mix( vec3( 2.2, 1.5, 0.55 ), vec3( 1.9, 1.0, 1.3 ), step( 0.6, vS ) ) * a * vA, 1.0 ); }` }));
  pollen.frustumCulled = false; scene.add(pollen);
  const dmat = mkMat(); dmat.emissiveIntensity = 1.0; dmat.side = THREE.DoubleSide;
  const dgeo = petalGeo(0.95, 0.34, { belly: 0.2, curl: 0.2, cup: 0.3, th: 0.02, crease: 0.05, wave: 0.05, ph: 1 }), drift = [];
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(dgeo, dmat); m.visible = false; scene.add(m); drift.push(m); }
  // bloom clock: 0 = bud, 1 = fully open. It plays on load and again whenever the sunrise is started.
  const B = { t: 0, closing: 0, last: -1 };
  const apply = (open) => {
    for (const p of petals) p.cur = smooth(0, 1, clamp((open - p.delay) / 0.46, 0, 1));
    fm.scale.y = am.scale.y = 0.4 + 0.6 * open;
    light.intensity = lerp(1.5, 16, open); halo.material.opacity = lerp(0.015, 0.085, open); pollenU.uK.value = open; for (const m of drift) m.visible = open > 0.35;
  };
  const rebloom = () => { B.closing = 1; };                       // fold back to the bud, then open again
  const update = (time, scale) => {
    const dt = B.last < 0 ? 0 : Math.min(0.1, time - B.last); B.last = time;
    if (B.closing > 0) { B.t = Math.max(0, B.t - dt / 1.1); if (B.t <= 0) B.closing = 0; } else B.t = Math.min(1, B.t + dt / 11);
    const open = smooth(0, 1, B.t), br = 0.5 + 0.5 * Math.sin(time * 0.55); F.open = open;
    for (const p of petals) p.hinge.rotation.x = lerp(p.closed, p.open, p.cur) * (1 - 0.045 * br * p.cur) + Math.sin(time * 0.6 + p.ph) * 0.012 * (0.3 + p.cur);      // slow breathing
    const pulse = 1 + 0.07 * Math.sin(time * 0.9), nk = 1 + 0.3 * F.night;
    mat.emissiveIntensity = lerp(0.08, 0.5, open) * pulse * nk; U.uRimGlow.value = lerp(0.08, 0.26, open); gold.emissiveIntensity = lerp(0.3, 0.8, open) * pulse; fil.emissiveIntensity = lerp(0.2, 1.0, open) * pulse;
    core.color.setRGB(lerp(1.0, 2.3, open) * pulse, lerp(0.7, 1.6, open) * pulse, lerp(0.3, 0.7, open));
    light.intensity *= pulse * (1 + 0.6 * F.night); halo.scale.setScalar(17 * (0.97 + 0.05 * br)); halo.material.opacity *= nk;
    rays.forEach((g, i) => { g.visible = open > 0.05; g.scale.setScalar(0.35 + 0.65 * open); });
    rayMat.opacity = 0.1 * open * (1 + 0.35 * Math.sin(time * 0.31)) * (1 + 0.5 * F.night);
    U.uTime.value = time; pollenU.uTime.value = time; pollenU.uScale.value = scale;
    drift.forEach((m, i) => { const t = (time * 0.022 + i * 0.0714) % 1, a = i * 2.4; m.position.set(pos.x + Math.cos(a) * (2.5 + 3.5 * t) + Math.sin(time * 0.5 + i) * 0.5, pos.y + 3 - t * (pos.y - 1.2), pos.z + Math.sin(a) * (2.5 + 3.5 * t) + Math.cos(time * 0.4 + i) * 0.5); m.rotation.set(time * 0.3 + i, time * 0.2 + i * 2, i); });
    apply(open);
  };
  apply(0);
  return { root, rebloom, update, light, halo, mat, F, B, objs: [root, halo, pollen, ...rays, ...drift] };
}
