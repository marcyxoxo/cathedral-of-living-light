# remaining main-part changes of the details patch (the first script stopped at an anchor that had changed)
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

p = 'src/p90_main.js'
sub(p, "add(GEO.statueGold, M.gilt);", "add(GEO.statueGold, M.gilt); add(GEO.door, M.door, false, true); add(GEO.tymp, M.tymp, false, true); add(GEO.chair, M.pewX);")
sub(p, "const smokeTex = smokeTexture(), smoke = new THREE.Mesh(buildSmoke(FLAMES.filter((f, i) => f[3] >= 1.25 && i % 3 === 0)), new THREE.MeshBasicMaterial({", "const smokeTex = smokeTexture(); let smokeMat; const smoke = new THREE.Mesh(buildSmoke(FLAMES.filter((f, i) => f[3] >= 1.25 && i % 3 === 0)), smokeMat = new THREE.MeshBasicMaterial({")
sub(p, "  smoke.frustumCulled = false; scene.add(smoke);", """  smoke.frustumCulled = false; scene.add(smoke);
  const csmoke = new THREE.Mesh(buildSmoke(DET.censers.map(c => [c[0], c[1] - 1.45, c[2]]), 5.5, 0.2), smokeMat); csmoke.frustumCulled = false; scene.add(csmoke);       // incense smoke
  // hanging censers, candles floating above the aisles, and a flock of doves
  FX.censers = DET.censers.map(c => { const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); g.add(new THREE.Mesh(censerGeo(), M.brass)); const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.3) })); e.position.y = -1.72; g.add(e); scene.add(g); return g; });
  const fw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.032, 0.24, 7), M.wax, DET.floaters.length), fp = new Float32Array(DET.floaters.length * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fl = new THREE.Points(fg, new THREE.PointsMaterial({ map: glow, size: 0.55, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.7, 0.95, 0.36) })); fl.frustumCulled = false; scene.add(fw, fl); FX.floaters = { fw, fp, fg, list: DET.floaters };
  const doveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0x4a4a4a, side: THREE.DoubleSide }), dBody = new THREE.SphereGeometry(1, 8, 6).scale(0.07, 0.06, 0.17), dWing = new THREE.BufferGeometry();
  dWing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.08, 0, 0, 0.09, 0.42, 0, 0.02, 0, 0, -0.08, 0.42, 0, 0.02, 0.3, 0, -0.1], 3)); dWing.computeVertexNormals();
  FX.doves = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), b = new THREE.Mesh(dBody, doveMat), wl = new THREE.Mesh(dWing, doveMat), wr = new THREE.Mesh(dWing, doveMat); wr.scale.x = -1; g.add(b, wl, wr); g.visible = false; scene.add(g); return { g, wl, wr, i }; });""")
sub(p, "  pewMesh.castShadow = pewMesh.receiveShadow = true; scene.add(pewMesh);", "  pewMesh.castShadow = pewMesh.receiveShadow = true; scene.add(pewMesh);\n  const pewX = new THREE.InstancedMesh(pewExtras(FRN.L), M.pewX, FRN.pews.length); FRN.pews.forEach(([x, z], i) => pewX.setMatrixAt(i, TRS(x, 0, z))); pewX.receiveShadow = true; scene.add(pewX);")
sub(p, "  for (let i = 0; i < FX.glass.count; i++) {", """  FX.censers.forEach((g, i) => { g.rotation.z = Math.sin(time * 0.9 + i * 1.7) * 0.13; g.rotation.x = Math.sin(time * 0.65 + i * 2.3) * 0.08; });
  { const F = FX.floaters; F.list.forEach(([x, y, z, ph], i) => { const yy = y + Math.sin(time * 0.55 + ph) * 0.28; F.fw.setMatrixAt(i, TRS(x, yy, z)); F.fp[i * 3] = x; F.fp[i * 3 + 1] = yy + 0.2; F.fp[i * 3 + 2] = z; }); F.fw.instanceMatrix.needsUpdate = true; F.fg.attributes.position.needsUpdate = true; }
  { const cyc = (time % 44) / 44; for (const d of FX.doves) {
    d.g.visible = cyc < 0.4; if (!d.g.visible) continue;
    const a = time * 0.5 + d.i * 0.95, R = 2.6 + (d.i % 3) * 0.7, f = Math.sin(time * 9 + d.i * 1.3) * 0.7;
    d.g.position.set(Math.cos(a) * R, VA - 5.2 + Math.sin(time * 0.8 + d.i) * 0.5 + (d.i % 2) * 0.6, lerp(-26, 22, cyc / 0.4) + Math.sin(a) * R * 1.5); d.g.rotation.y = Math.atan2(-Math.sin(a), 1.5 * Math.cos(a));
    d.wl.rotation.z = f; d.wr.rotation.z = -f;
  } }
  for (let i = 0; i < FX.glass.count; i++) {""")
sub('build.mjs', "'p42_gallery.js', 'p44_night.js',", "'p42_gallery.js', 'p43_details.js', 'p44_night.js',")
print('patched details 2')
