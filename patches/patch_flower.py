# Stage 2 patch: rebuild the flower (p80_flower.js) and its pedestal (p32_apse.js); adjust the unfold timing in p90_main.js
import io

p80 = 'src/p80_flower.js'
s = open(p80, encoding='utf-8').read()

# ---- header + petal geometry
i0 = s.index("const FS = 2.3;")
i1 = s.index("// petal maps:")
geo = r'''const FS = 0.62;                                  // overall scale: the open bloom is about 3 m across
// petal: parametric surface with real thickness (inner + outer skin and a rim), cupped across, arched along its length,
// with a midrib channel and tips that curl back outwards
function petalGeo(Lp, Wp, o) {
  const nu = 28, nv = 14, w = nv + 1, P = [], N = [], UV = [], uv = [], idx = [], pos = [];
  const cen = u => [u * Lp, (-o.belly * Math.sin(Math.PI * Math.pow(u, 0.9)) - o.curl * u * u * u) * Lp];
  const half = u => Wp * (0.28 * (1 - u) + Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 7))) / 1.05;   // broad, rounded tip
  const at = (u, v) => { const [y, z] = cen(u), h = half(u); return V3(v * h, y, z - o.cup * v * v * h + 0.06 * h * Math.exp(-v * v / 0.015)); };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = -1 + 2 * j / nv;
    const n = at(u, Math.min(1, v + 0.02)).sub(at(u, Math.max(-1, v - 0.02))).cross(at(Math.min(1, u + 0.01), v).sub(at(Math.max(0, u - 0.01), v))).normalize();
    if (n.z > 0) n.negate();                                   // towards the flower's axis
    P.push(at(u, v)); N.push(n); UV.push([(v + 1) / 2, u]);
  }
  const th = u => o.th * (1.35 - u), push = (q, s) => { pos.push(P[q].x + N[q].x * s, P[q].y + N[q].y * s, P[q].z + N[q].z * s); uv.push(UV[q][0], UV[q][1]); };   // every vertex gets a texture coordinate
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
  for (let k = 0; k < loop.length - 1; k++) { const i0 = rb + k * 2; idx.push(i0, i0 + 2, i0 + 3, i0, i0 + 3, i0 + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
'''
s = s[:i0] + geo + s[i1:]

# ---- textures
i0 = s.index("// petal maps:")
i1 = s.index("function shaftTexture()")
tex = r'''// petal maps: soft pink-white at the base, deep rose to warm magenta at the tip, fine veins and a midrib; the emissive map
// brightens the thin edges and the tip and darkens the base where petals overlap
function petalTextures(seed) {
  const W = 512, H = 1024, r = rng(seed), veins = [];
  for (let k = -5; k <= 5; k++) {
    const x1 = W / 2 + k * W * 0.094, y1 = H * (0.06 + (5 - Math.abs(k)) * 0.045 + r() * 0.05), cx = W / 2 + k * W * 0.05, cy = H * 0.6, sg = k >= 0 ? 1 : -1;
    veins.push([W / 2, H, cx, cy, x1, y1, 5.5 - Math.abs(k) * 0.5]);
    for (let b = 0; b < 3; b++) {
      const t = 0.45 + b * 0.16 + r() * 0.05, bx = (1 - t) * (1 - t) * W / 2 + 2 * (1 - t) * t * cx + t * t * x1, by = (1 - t) * (1 - t) * H + 2 * (1 - t) * t * cy + t * t * y1;
      veins.push([bx, by, bx + (x1 - bx) * 0.5 + sg * 26, by - 40, bx + (x1 - bx) * 0.9 + sg * 50, by - 90 - r() * 40, 2.2]);
    }
  }
  const draw = (ctx, col, wd) => { ctx.lineCap = 'round'; for (const v of veins) { ctx.strokeStyle = col; ctx.lineWidth = v[6] * wd; ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.quadraticCurveTo(v[2], v[3], v[4], v[5]); ctx.stroke(); } };
  const mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; };
  const cv = mk(), c = cv.getContext('2d'), rib = (ctx, col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2, H); ctx.lineTo(W / 2, H * 0.28); ctx.stroke(); };
  let g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#fff1f5'); g.addColorStop(0.22, '#ffc6d9'); g.addColorStop(0.5, '#f2648f'); g.addColorStop(0.8, '#cf1f64'); g.addColorStop(1, '#a80f4c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,236,242,0.8)'); g.addColorStop(0.17, 'rgba(255,236,242,0)'); g.addColorStop(0.83, 'rgba(255,236,242,0)'); g.addColorStop(1, 'rgba(255,236,242,0.8)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  draw(c, 'rgba(150,10,70,0.34)', 1.9); draw(c, 'rgba(255,226,236,0.5)', 0.8); rib(c, 'rgba(150,10,70,0.45)', 9); rib(c, 'rgba(255,232,240,0.5)', 2.5);
  const ev = mk(), e = ev.getContext('2d'); e.drawImage(cv, 0, 0);
  const mv = mk(), m = mv.getContext('2d');
  g = m.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, '#7a7a7a'); g.addColorStop(0.5, '#3c3c3c'); g.addColorStop(0.84, '#7a7a7a'); g.addColorStop(1, '#ffffff'); m.fillStyle = g; m.fillRect(0, 0, W, H);
  g = m.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); m.fillStyle = g; m.fillRect(0, 0, W, H);
  e.globalCompositeOperation = 'multiply'; e.drawImage(mv, 0, 0);
  const hv = document.createElement('canvas'); hv.width = hv.height = 512; const h = hv.getContext('2d'); h.fillStyle = '#606060'; h.fillRect(0, 0, 512, 512); h.save(); h.scale(1, 0.5); draw(h, '#ffffff', 1.1); rib(h, '#1c1c1c', 12); h.restore();
  const hd = h.getImageData(0, 0, 512, 512).data, N = new Uint8ClampedArray(512 * 512 * 4), Hh = new Float32Array(512 * 512);
  for (let i = 0; i < 512 * 512; i++) { Hh[i] = hd[i * 4] / 255; N[i * 4 + 2] = 255; N[i * 4 + 3] = 255; }
  normalFromHeight(Hh, N, 512, 2.5);
  const cl = t => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  return { map: cl(canvasTex(cv, true)), emi: cl(canvasTex(ev, true)), nrm: dataTex(N, 512, 512, false, 4, false) };
}
'''
s = s[:i0] + tex + s[i1:]

# ---- build: materials + rings
i0 = s.index("function buildFlower(scene, pos, glow) {")
i1 = s.index("  // heart: fluted pistil")
bld = r'''function buildFlower(scene, pos, glow) {
  const T = petalTextures(5), r = rng(31), U = { uTime: { value: 0 }, uRimGlow: { value: 0.5 } };
  // petals: physical material with sheen; the shader adds sway and flutter at the tips, a fresnel rim glow and a shimmer on the tips
  const mkMat = () => {
    const m = new THREE.MeshPhysicalMaterial({ map: T.map, normalMap: T.nrm, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.46, metalness: 0, emissive: 0xffffff, emissiveMap: T.emi, emissiveIntensity: 0.1, color: 0xb4b4b4, sheen: 0.7, sheenRoughness: 0.4, sheenColor: new THREE.Color(1.0, 0.5, 0.66), clearcoat: 0.12, clearcoatRoughness: 0.5 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { float tk = uv.y * uv.y, ph = dot( modelMatrix[3].xz, vec2( 12.9898, 78.233 ) );
            transformed.z += tk * ( sin( uTime * 1.3 + ph ) * 0.035 + sin( uTime * 3.9 + ph * 1.7 + uv.x * 7.0 ) * 0.012 );
            transformed.x += tk * sin( uTime * 1.1 + ph * 2.3 ) * 0.022; transformed.y += tk * sin( uTime * 2.3 + ph + uv.x * 9.0 ) * 0.01; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime, uRimGlow;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float fr = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 ), tip = pow( vMapUv.y, 5.0 );
            totalEmissiveRadiance += vec3( 1.0, 0.42, 0.62 ) * fr * uRimGlow * ( 0.25 + 0.75 * vMapUv.y ) + vec3( 1.0, 0.82, 0.86 ) * tip * ( 0.5 + 0.5 * sin( uTime * 4.0 + vMapUv.x * 37.0 + vMapUv.y * 11.0 ) ) * 0.22 * uRimGlow; }`);
    };
    return m;
  };
  const mat = mkMat();
  const gold = new THREE.MeshStandardMaterial({ color: 0xc8962e, roughness: 0.34, metalness: 0.85, emissive: 0xb07018, emissiveIntensity: 0.6 });
  const fil = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.45, metalness: 0.5, emissive: 0x8a5a10, emissiveIntensity: 0.5 });
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.8, 0.5) });
  const root = new THREE.Group(); root.position.copy(pos); root.rotation.x = 0.55; scene.add(root);      // tilted towards the nave so its face shows from the west door
  const petals = [], GA = 2.39996, rings = [
    { n: 12, L: 2.35, W: 1.05, r0: 0.34, y0: 0.0, open: 1.05, closed: 0.16, belly: 0.1, curl: 0.11, cup: 0.16, th: 0.05 },
    { n: 12, L: 2.1, W: 0.95, r0: 0.3, y0: 0.05, open: 0.88, closed: 0.12, belly: 0.11, curl: 0.09, cup: 0.18, th: 0.045 },
    { n: 10, L: 1.8, W: 0.84, r0: 0.26, y0: 0.1, open: 0.68, closed: 0.08, belly: 0.12, curl: 0.07, cup: 0.2, th: 0.042 },
    { n: 10, L: 1.45, W: 0.7, r0: 0.22, y0: 0.15, open: 0.47, closed: 0.05, belly: 0.13, curl: 0.045, cup: 0.22, th: 0.04 },
    { n: 8, L: 1.05, W: 0.52, r0: 0.17, y0: 0.2, open: 0.25, closed: 0.02, belly: 0.14, curl: 0.02, cup: 0.25, th: 0.036 }];
  rings.forEach((ly, ri) => {                         // each ring is turned by the golden angle from the one outside it; the inner rings open first
    const geo = petalGeo(ly.L * FS, ly.W * FS, { belly: ly.belly, curl: ly.curl, cup: ly.cup, th: ly.th * FS });
    for (let k = 0; k < ly.n; k++) {
      const ph = ri * GA + k * TAU / ly.n + (r() - 0.5) * 0.1, piv = new THREE.Group(), hinge = new THREE.Group(), m = new THREE.Mesh(geo, mat);
      piv.position.set(Math.cos(ph) * ly.r0 * FS, ly.y0 * FS, Math.sin(ph) * ly.r0 * FS); piv.rotation.y = Math.PI / 2 - ph; hinge.rotation.y = (r() - 0.5) * 0.16;
      m.scale.setScalar(0.95 + r() * 0.1); m.castShadow = true; m.receiveShadow = true;
      hinge.add(m); piv.add(hinge); root.add(piv);
      petals.push({ hinge, open: ly.open + (r() - 0.5) * 0.1, closed: ly.closed + (r() - 0.5) * 0.03, delay: (4 - ri) * 0.13 + r() * 0.06, ph: r() * TAU, cur: 0 });
    }
  });
'''
s = s[:i0] + bld + s[i1:]

# ---- light, halo, shafts, pollen, drift, setOpen, update
i0 = s.index("  // the bloom is a light source:")
fx = r'''  // the bloom is a light source: point light, halo, a shaft from the vault, rising pollen and light motes, drifting petals
  const light = new THREE.PointLight(new THREE.Color(1.0, 0.6, 0.5), 0, 60, 1); light.position.set(pos.x, pos.y + 0.45, pos.z + 0.12);   // gentle falloff, so the petals do not burn out scene.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(1.0, 0.45, 0.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); halo.position.copy(light.position); halo.scale.setScalar(7); scene.add(halo);
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(1.0, 0.88, 0.74) }), sh = VA - 0.6 - pos.y - 0.4;
  const shafts = [];
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, sh), shaftMat); m.position.set(pos.x, pos.y + 0.4 + sh / 2, pos.z); m.rotation.y = k * Math.PI / 3; scene.add(m); shafts.push(m); }
  const NP = 240, pp = new Float32Array(NP * 3), ps = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.0 * FS; pp[i * 3] = pos.x + Math.cos(a) * d; pp[i * 3 + 1] = pos.y + (0.25 + r() * 0.5) * FS; pp[i * 3 + 2] = pos.z + Math.sin(a) * d; ps[i] = r(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1));
  const pollenU = { uTime: { value: 0 }, uK: { value: 0 }, uScale: { value: 1000 } };
  const pollen = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: pollenU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uTime, uK, uScale; varying float vA; varying float vS;
      void main() { float t = fract( uTime * 0.045 * ( 0.5 + aSeed ) + aSeed * 7.0 ); vec3 p = position; p.y += t * 8.0;
        p.x += sin( t * 9.0 + aSeed * 30.0 ) * 0.8 * t; p.z += cos( t * 7.0 + aSeed * 20.0 ) * 0.8 * t; vA = ( 1.0 - t ) * smoothstep( 0.0, 0.1, t ) * uK; vS = aSeed;
        vec4 mv = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv; gl_PointSize = max( 1.0, uScale * ( 0.02 + 0.03 * aSeed ) / -mv.z ); }`,
    fragmentShader: `varying float vA; varying float vS; void main() { float a = smoothstep( 0.5, 0.05, length( gl_PointCoord - 0.5 ) ); gl_FragColor = vec4( mix( vec3( 2.6, 1.8, 0.7 ), vec3( 2.2, 1.2, 1.5 ), step( 0.55, vS ) ) * a * vA, 1.0 ); }` }));
  pollen.frustumCulled = false; scene.add(pollen);
  const dmat = mkMat(); dmat.emissiveIntensity = 1.5; dmat.side = THREE.DoubleSide;
  const dgeo = petalGeo(0.42, 0.2, { belly: 0.2, curl: 0.2, cup: 0.3, th: 0.01 }), drift = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(dgeo, dmat); m.visible = false; scene.add(m); drift.push(m); }
  const S = { light: 0, em: 0.1 }, setOpen = (t) => {
    for (const p of petals) p.cur = smooth(0, 1, clamp((t - p.delay) / 0.45, 0, 1));
    fm.scale.y = am.scale.y = 0.45 + 0.55 * t; mat.emissiveIntensity = S.em = lerp(0.1, 0.95, t); U.uRimGlow.value = lerp(0.15, 0.6, t); gold.emissiveIntensity = lerp(0.3, 0.7, t); fil.emissiveIntensity = lerp(0.2, 1.1, t);
    core.color.setRGB(lerp(1.2, 3.4, t), lerp(0.8, 2.5, t), lerp(0.5, 1.3, t)); light.intensity = S.light = lerp(1.2, 13, t); halo.material.opacity = lerp(0.03, 0.2, t); shaftMat.opacity = lerp(0, 0.14, t); pollenU.uK.value = t;
    for (const m of drift) m.visible = t > 0.3;
  };
  const update = (time, scale) => {                 // always alive: breathing, sway in the shader, drifting petals
    const br = 0.5 + 0.5 * Math.sin(time * 0.9);
    for (const p of petals) p.hinge.rotation.x = lerp(p.closed, p.open, p.cur) + Math.sin(time * 0.7 + p.ph) * 0.03 * (0.3 + p.cur);
    U.uTime.value = time; light.intensity = S.light * (0.9 + 0.1 * br); mat.emissiveIntensity = S.em * (0.92 + 0.08 * br); halo.scale.setScalar(7 * (0.96 + 0.07 * br));
    pollenU.uTime.value = time; pollenU.uScale.value = scale;
    drift.forEach((m, i) => { const t = (time * 0.028 + i * 0.111) % 1; m.position.set(pos.x + Math.sin(i * 2.1) * 2.0 + Math.sin(time * 0.5 + i) * 0.6, pos.y + 8 - t * 7.4, pos.z + Math.cos(i * 1.7) * 2.0 + Math.cos(time * 0.4 + i) * 0.6); m.rotation.set(time * 0.3 + i, time * 0.2 + i * 2, i); });
  };
  setOpen(0);
  return { root, setOpen, update, light, halo, mat, objs: [root, halo, pollen, ...shafts, ...drift] };
}
'''
s = s[:i0] + fx
open(p80, 'w', encoding='utf-8', newline='').write(s)

# ---- pedestal
p = 'src/p32_apse.js'
t = open(p, encoding='utf-8').read()
a = "  latheAt(GEO.dress, [[1.5, 0], [1.5, 0.25], [1.25, 0.35], [1.0, 0.45], [0.85, 0.6], [0.8, 2.0], [0.95, 2.15], [1.2, 2.25], [1.25, 2.4], [1.1, 2.4], [0, 2.4]], 16, 0, py, pz, 0.95);\n  latheAt(GEO.brass, [[1.15, 2.4], [1.25, 2.5], [1.1, 2.65], [0.7, 2.78], [0.3, 2.82], [0, 2.82]], 24, 0, py, pz);\n  return { flower: V3(0, py + 2.8, pz) };"
assert a in t
b = """  latheAt(GEO.dress, [[1.3, 0], [1.3, 0.18], [1.12, 0.26], [1.08, 0.42], [0.86, 0.5], [0.8, 0.62], [0.8, 1.5], [0.9, 1.58], [1.02, 1.66], [1.06, 1.78], [0.98, 1.84], [0.9, 1.8], [0.6, 1.74], [0, 1.74]], 16, 0, py, pz, 0.95);
  latheAt(GEO.gilt, [[0.97, 1.83], [1.07, 1.85], [1.07, 1.9], [0.97, 1.9]], 32, 0, py, pz, 1);
  for (let f = 0; f < 8; f++) {                       // a blind arch carved on each face of the drum
    const an = (f + 0.5) * TAU / 8, nn = V3(Math.sin(an), 0, Math.cos(an)), ud = V3(0, 1, 0).cross(nn), d = 0.8 * Math.cos(TAU / 16) + 0.004;
    sweep(GEO.dress, openingPts(0.22, py + 0.7, py + 1.3, py + 1.45, 4).slice(2).reverse().map(([u, v]) => V3(nn.x * d + ud.x * u, v, pz + nn.z * d + ud.z * u)), nn, FRAME_PROF.map(p => [p[0] * 0.3, p[1] * 0.3]), 1, 30);
  }
  return { flower: V3(0, py + 1.86, pz) };"""
open(p, 'w', encoding='utf-8', newline='').write(t.replace(a, b, 1))

# ---- unfold timing
p = 'src/p90_main.js'
t = open(p, encoding='utf-8').read()
a = "flower.setOpen(smooth(0.35, 1.0, k));"
assert a in t
open(p, 'w', encoding='utf-8', newline='').write(t.replace(a, "flower.setOpen(clamp((k * SEQ.dur - 7) / 12, 0, 1));     // bud to full bloom over about 12 s, inner rings first", 1))
print('patched')
