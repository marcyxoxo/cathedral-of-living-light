# Pass 4 Stage 4: the bloom - big, smooth, self-opening; basin under it; no white glare; gentler bloom in post
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

# ---- basin replaces the pedestal
p = 'src/p32_apse.js'
s = open(p, encoding='utf-8').read()
i0 = s.index("  // the bloom stands on a stone pedestal at the centre of the sanctuary")
i1 = s.index("  return { flower: V3(0, py + 1.86, pz) };") + len("  return { flower: V3(0, py + 1.86, pz) };")
s = s[:i0] + r'''  // the bloom hovers above a low circular basin at the centre of the sanctuary; its still surface catches the light
  const py = CHANCEL_Y, pz = SANCT_Z;
  latheAt(GEO.dress, [[3.25, 0], [3.25, 0.14], [3.1, 0.2], [3.06, 0.34], [3.14, 0.4], [3.14, 0.48], [3.02, 0.5], [2.94, 0.46], [2.9, 0.3], [0, 0.3]], 64, 0, py, pz, 0.92);
  latheAt(GEO.gilt, [[3.13, 0.47], [3.2, 0.485], [3.2, 0.52], [3.13, 0.52]], 64, 0, py, pz, 1);
  for (let k = 0; k < 32; k++) { const a = k * TAU / 32; latheAt(GEO.dress, [[0.07, 0], [0.07, 0.05], [0.04, 0.09], [0.075, 0.2], [0.04, 0.3], [0.06, 0.34], [0, 0.36]], 8, Math.cos(a) * 3.2, py + 0.13, pz + Math.sin(a) * 3.2, 0.95); }      // a ring of small balusters on the step
  { const y = py + 0.44, q = (r, a) => GEO.basin.vert(Math.cos(a) * r, y, pz + Math.sin(a) * r, 0, 1, 0, 0.5 + 0.5 * Math.cos(a) * r / 2.9, 0.5 + 0.5 * Math.sin(a) * r / 2.9), c = GEO.basin.vert(0, y, pz, 0, 1, 0, 0.5, 0.5); for (let k = 0; k < 48; k++) GEO.basin.idx.push(c, q(2.92, (k + 1) * TAU / 48), q(2.92, k * TAU / 48)); }
  return { flower: V3(0, py + 8.6, pz) };''' + s[i1:]
open(p, 'w', encoding='utf-8', newline='').write(s)
sub('src/p30_nave.js', "statueGold: new Geo(), pierPaint:", "statueGold: new Geo(), basin: new Geo(), pierPaint:")

# ---- main
p = 'src/p90_main.js'
sub(p, "    water: new THREE.MeshStandardMaterial(", "    basin: new THREE.MeshStandardMaterial({ color: 0x1c1216, roughness: 0.05, metalness: 0.2, envMap: chand.crt.texture, envMapIntensity: 1.6, emissive: 0x2a0e16, emissiveIntensity: 0.6 }),\n    water: new THREE.MeshStandardMaterial(")
sub(p, "  add(GEO.cloth, M.cloth);", "  add(GEO.cloth, M.cloth); add(GEO.basin, M.basin, false, true);")
sub(p, "  flower.setOpen(clamp((k * SEQ.dur - 7) / 12, 0, 1));     // bud to full bloom over about 12 s, inner rings first\n", "")
sub(p, "  if (e.code === 'Space') { e.preventDefault(); if (SEQ.k >= 1) SEQ.k = 0; SEQ.active = true; }", "  if (e.code === 'Space') { e.preventDefault(); if (SEQ.k >= 1) SEQ.k = 0; SEQ.active = true; flower.rebloom(); }")
sub(p, "post.bloom = mx(0.55, 0.85);", "post.bloom = mx(0.42, 0.7);")

# ---- post: only real light sources bloom; highlights keep their colour instead of clipping to white
p = 'src/p60_post.js'
sub(p, "uThr: { value: 1.4 } });", "uThr: { value: 2.2 } });")
sub(p, "  col = agx(col * uExposure);", "  col = col / (1.0 + max(col - 1.0, 0.0) * 0.4);          // soft shoulder: bright petals, glass and flames keep their hue\n  col = agx(col * uExposure);")
sub(p, "exposure: 1, bloom: 0.55, haze: 0.0032,", "exposure: 1, bloom: 0.42, haze: 0.0032,")

# ---- test tools: show the flower fully open in still screenshots
for f in ['mksteps.mjs', 'flick.mjs', 'diag.mjs']:
    s = open(f, encoding='utf-8').read()
    a = "c.SEQ.k=1; c.applySequence(1);"
    assert a in s, f
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(a, "c.SEQ.k=1; c.applySequence(1); c.flower.B.t=1; c.flower.B.last=-1;", 1))
print('patched stage 4')
