# Stage 6 patch: night mode (N key): moonlight, glowing glass, coloured spills, neon accent lines
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

open('src/p44_night.js', 'w', encoding='utf-8', newline='').write(r'''// =================================================================== night mode: neon accent lines and coloured light spilling from the windows
function buildNight() {
  const N = new Geo(), spills = [], GOLD = [1.0, 0.7, 0.28], ROSE = [1.0, 0.34, 0.58], PN = profile(WX0, VA - VS, 14), aa = BAY / 2 - 1.05, archRise = 3.7;
  const line = (pts, col, r = 0.018) => { const b = N.count; tube(N, pts, r, 4, false, 1); for (let i = b; i < N.count; i++) { N.c[i * 3] = col[0]; N.c[i * 3 + 1] = col[1]; N.c[i * 3 + 2] = col[2]; } };
  // vault: transverse arches and the ridge
  for (let i = 0; i <= TB; i++) { const z = ZE + i * BAY, pts = []; for (let k = 0; k <= 28; k++) { const t = -1 + k / 14; pts.push(V3(t * WX0, VS + PN.y(1 - Math.abs(t)) - 0.34, z)); } line(pts, GOLD); }
  line([V3(0, VA - 0.3, ZE), V3(0, VA - 0.3, Z0)], GOLD);
  for (const sg of [-1, 1]) for (let i = 0; i < TB; i++) {
    const zc = ZE + (i + 0.5) * BAY;
    line(archPts(aa, archRise, 14).map(([u, v]) => V3(sg * (NX - 0.52), ARC_Y + v, zc + u)), GOLD, 0.022);                                       // arcade arch
    for (const off of [-2.1, 0, 2.1]) line(openingPts(GAL.a, TR0, TR0 + GAL.Hs, TR0 + GAL.H, 8).map(([u, v]) => V3(sg * (WX0 - 0.13), v, zc + sg * (u + off))), GOLD);   // gallery arch
  }
  // window outlines, and coloured light spilling on the floors from the aisle and gallery lights
  const sill = { cler: CL0, aisle: 3.0, gallery: TR0 + GALW.sill, apse: 5.2, east: 3.6 };
  for (const w of WINDOWS) {
    const L = w.L, sg = w.sg;
    if (L.type === 'rose') { line(arcPts(0, 0, L.a, 0, TAU, 64).map(([u, v]) => w.W(u, v, 0.32)), ROSE, 0.03); continue; }
    line(openingPts(L.a, sill[w.kind], sill[w.kind] + L.Hs, sill[w.kind] + L.H, 12).map(([u, v]) => w.W(u, v, 0.28)), ROSE, 0.016);
    if (w.kind !== 'aisle' && w.kind !== 'gallery') continue;
    const S = new Geo(), zc = ZE + (w.i + 0.5) * BAY, y = w.kind === 'aisle' ? 0.045 : TR0 + 0.02;
    const quad = (xa, xb, hw, k) => { const q = (x, z, s, t) => S.vert(sg * x, y, z, 0, 1, 0, s, t, k); S.quad(q(xa, zc - hw, 0, 0), q(xa, zc + hw, 1, 0), q(xb, zc + hw, 1, 1), q(xb, zc - hw, 0, 1)); };
    if (w.kind === 'aisle') { quad(AX - 0.4, AX - 4.8, 1.5, 1); quad(NX - 0.5, NX - 3.6, 1.3, 0.6); } else quad(AX - 0.4, AX - 5.2, 1.4, 1);
    spills.push({ geo: S.build(), tex: w.tex });
  }
  return { neon: N.build(), spills };
}
''')

# ---------------- flower: brighter at night
p = 'src/p80_flower.js'
sub(p, "  const S = { light: 0, em: 0.1 }, setOpen = (t) => {", "  const S = { light: 0, em: 0.1, halo: 0 }, F = { night: 0 }, setOpen = (t) => {")
sub(p, "halo.material.opacity = lerp(0.02, 0.09, t);", "halo.material.opacity = S.halo = lerp(0.02, 0.09, t);")
sub(p, "U.uTime.value = time; light.intensity = S.light * (0.9 + 0.1 * br); mat.emissiveIntensity = S.em * (0.92 + 0.08 * br); halo.scale.setScalar(7 * (0.96 + 0.07 * br));",
       "U.uTime.value = time; light.intensity = S.light * (0.9 + 0.1 * br) * (1 + 0.9 * F.night); mat.emissiveIntensity = S.em * (0.92 + 0.08 * br) * (1 + 0.5 * F.night); halo.scale.setScalar(7 * (0.96 + 0.07 * br)); halo.material.opacity = S.halo * (1 + 1.6 * F.night);")
sub(p, "return { root, setOpen, update, light, halo, mat, objs:", "return { root, setOpen, update, light, halo, mat, F, objs:")

# ---------------- main
p = 'src/p90_main.js'
sub(p, "const FX = {}, _gc = new THREE.Color();", "const FX = {}, _gc = new THREE.Color(), DAY = {}, NIGHT = { k: 0, target: 0 };")
sub(p, "  FX.glass = glass; FX.mist = mistTex; FX.smoke = smokeTex;", "  FX.glass = glass; FX.mist = mistTex; FX.smoke = smokeTex; FX.halos = halos.material; FX.spills = [];")
sub(p, "  L.atlasScene.add(new THREE.Mesh(tracery.geometry, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })));",
"""  L.atlasScene.add(new THREE.Mesh(tracery.geometry, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })));
  // night mode: neon accent lines (vault ribs, arches, window tracery) and coloured spills on the floors
  const NT = buildNight(), neon = new THREE.Mesh(NT.neon, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  neon.frustumCulled = false; neon.renderOrder = 3; scene.add(neon); FX.neon = neon.material;
  for (const s of NT.spills) { const m = new THREE.Mesh(s.geo, new THREE.MeshBasicMaterial({ map: s.tex, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.renderOrder = 2; scene.add(m); FX.spills.push(m.material); }""")
s = open(p, encoding='utf-8').read()
i0 = s.index("function applySequence(k) {"); i1 = s.index("// ------------------------------------------------------------------- camera: slow drift")
new = r'''function applySequence(k) {
  const e = k * k * (3 - 2 * k), pw = Math.pow(k, 1.3);
  placeSun(lerp(40, 45, e) * Math.PI / 180, lerp(18, 26, e) * Math.PI / 180);
  renderer.shadowMap.needsUpdate = true; renderAtlas(renderer);
  DAY.e = e; DAY.pw = pw; DAY.col = [1.0, lerp(0.55, 0.83, e), lerp(0.28, 0.6, e)]; DAY.sunI = SUN_I * pw; DAY.hemi = lerp(0.035, 0.05, e);
  for (const g of L.glow) g.day = g.group === 'sun' ? g.k * GLOW_I * pw : g.group === 'sky' ? g.k * SKY_I * (0.6 + 0.4 * e) : g.k * CANDLE_I;
  flower.setOpen(clamp((k * SEQ.dur - 7) / 12, 0, 1));     // bud to full bloom over about 12 s, inner rings first
  applyNight(NIGHT.k);
}
// day (sunrise) blended towards night by n: the sun becomes a cold moon, the glass glows from inside, candles and flower gain, neon lines appear
function applyNight(n) {
  const d = DAY, mx = (a, b) => lerp(a, b, n), vu = FX.velvet.userData.u;
  L.sun.color.setRGB(mx(d.col[0], 0.4), mx(d.col[1], 0.58), mx(d.col[2], 1.0)); L.sun.intensity = mx(d.sunI, 10);
  L.hemi.intensity = mx(d.hemi, 0.13); L.hemi.color.setRGB(mx(0.27, 0.03), mx(0.37, 0.06), mx(0.57, 0.22)); L.hemi.groundColor.setRGB(mx(0.042, 0.004), mx(0.023, 0.006), mx(0.012, 0.02));
  for (const g of L.glow) g.l.intensity = g.day * (1 + 1.4 * n);
  for (const w of WINDOWS) {
    const b = w.lit ? lerp(0.2, 4.4, d.pw) : lerp(0.2, 0.55, d.e), c = w.lit ? d.col : [0.8, 0.9, 1.05];
    w.mat.color.setRGB(mx(b * c[0], 2.4), mx(b * c[1], 2.4), mx(b * c[2], 2.5));
  }
  post.exposure = mx(lerp(1.6, 1.05, d.e), 1.32); post.volK = mx(VOL_K * (0.8 + 0.7 * d.e), VOL_K * 1.5); post.bloom = mx(0.55, 1.0);
  vu.uTop.value = lerp(0.5, 1.25, d.e) * (1 + 0.5 * n); vu.uWarm.value = lerp(0.45, 0.85, d.e) * (1 + 1.3 * n); vu.uRimK.value = lerp(0.16, 0.28, d.e) * (1 + n);
  FX.ring.color.setRGB(lerp(0.5, 2.6, d.e) * (1 + 0.5 * n), lerp(0.33, 1.75, d.e) * (1 + 0.5 * n), lerp(0.12, 0.65, d.e) * (1 + 0.5 * n));
  chand.light.intensity = lerp(14, 40, d.e) * (1 + 0.8 * n);
  chand.cu.uCandle.value.setRGB(1.0, 0.6, 0.28).multiplyScalar(lerp(0.25, 0.7, d.e) * (1 + 0.8 * n)); chand.cu.uSpark.value = 1 + 1.4 * d.e;
  flower.F.night = n; FX.neon.opacity = n; FX.neon.color.setScalar(2.4); for (const m of FX.spills) m.opacity = 0.5 * n;
  FX.halos.color.setRGB(0.3, 0.17, 0.06).multiplyScalar(1 + 1.5 * n);
}

'''
s = s[:i0] + new + s[i1:]
open(p, 'w', encoding='utf-8', newline='').write(s)
sub(p, "  else if (e.code === 'KeyG') glide(!GL.up);", "  else if (e.code === 'KeyG') glide(!GL.up);\n  else if (e.code === 'KeyN') NIGHT.target = NIGHT.target > 0.5 ? 0 : 1;")
sub(p, "  else if (e.code === 'KeyR') { SEQ.active = false; SEQ.k = 0; applySequence(0); showTitle(); }", "  else if (e.code === 'KeyR') { SEQ.active = false; SEQ.k = 0; NIGHT.target = 0; applySequence(0); showTitle(); }")
sub(p, "  if (SEQ.active) {", "  if (Math.abs(NIGHT.target - NIGHT.k) > 0.001) { NIGHT.k += (NIGHT.target - NIGHT.k) * Math.min(1, dt * 1.6); if (Math.abs(NIGHT.target - NIGHT.k) <= 0.001) NIGHT.k = NIGHT.target; applyNight(NIGHT.k); }\n  if (SEQ.active) {")
sub(p, "window.__cathedral = { SEQ, CAM,", "window.__cathedral = { SEQ, CAM, NIGHT, applyNight,")
sub('build.mjs', "'p42_gallery.js',", "'p42_gallery.js', 'p44_night.js',")
print('patched night')
