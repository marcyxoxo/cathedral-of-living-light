# Pass 4 Stage 6: the gallery becomes a gallery of art (wires p45/p46 into the build)
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

sub('src/p30_nave.js', "statueGold: new Geo(), plinth: new Geo(),", "statueGold: new Geo(), sculpt: new Geo(), bronze: new Geo(), rope: new Geo(), plinth: new Geo(),")
sub('src/p38_lights.js', "hang: [], gal: [],", "hang: [], gal: [], gal2: [],")
sub('src/p38_lights.js', "L.galGeo = lanternGeo(GAL.H - 3.5 - 0.35, false);", "L.galGeo = lanternGeo(GAL.H - 3.5 - 0.35, false); L.gal2Geo = lanternGeo(1.78, false);")
sub('build.mjs', "'p44_night.js',", "'p44_night.js', 'p45_gallery_art.js', 'p46_gallery_dress.js',")

p = 'src/p90_main.js'
sub(p, "FRN = buildFurnish(), ST = buildStatues(),", "FRN = buildFurnish(), GD = buildGalleryDress(), ST = buildStatues(),")
sub(p, "  const M = {\n", "  for (const [x, y, z] of GD.lights) { const l = new THREE.PointLight(0xffc98a, 0, 10, 2); l.position.set(x, y, z); scene.add(l); L.glow.push({ l, group: 'candle', k: 1.5 }); }      // a few real accent lights in the galleries\n  const M = {\n")
sub(p, "    basin: new THREE.MeshStandardMaterial(", "    sculpt: stoneMaterial(dres, { scale: 1 / 1.2, color: 0xf3eee2, cavity: 0.55, nrm: 1.2 }), bronze: new THREE.MeshStandardMaterial({ color: 0x6a5034, metalness: 0.85, roughness: 0.42, envMap: chand.crt.texture }), rope: new THREE.MeshStandardMaterial({ color: 0x5c1019, roughness: 0.9 }),\n    art: GD.art.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, side: THREE.DoubleSide })), tap: GD.tap.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide })),\n    basin: new THREE.MeshStandardMaterial(")
sub(p, "add(GEO.door, M.door, false, true);", "add(GEO.door, M.door, false, true); add(GEO.sculpt, M.sculpt); add(GEO.bronze, M.bronze); add(GEO.rope, M.rope, false, true); GEO.art.forEach((g, i) => add(g, M.art[i], false, true)); GEO.tap.forEach((g, i) => add(g, M.tap[i], false, true));")
sub(p, "  lant(LT.hangGeo, M.brass, LT.hang); lant(LT.galGeo, M.iron, LT.gal);", """  lant(LT.hangGeo, M.brass, LT.hang); lant(LT.galGeo, M.iron, LT.gal);
  for (const l of GD.lanterns) { LT.gal2.push(l); LT.glass.push(l); LT.halos.push([l[0], l[1] - 0.7 * l[3], l[2]]); }
  lant(LT.gal2Geo, M.iron, LT.gal2);
  // gallery: runner carpet, soft accent cones over every sculpture, warm glows
  const rugTex = FRN.carpetTex.clone(); rugTex.repeat.set(1, (2 * Z0 - 1.8) / 2.2); rugTex.needsUpdate = true;
  const rug = new THREE.Mesh(GD.rug, new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.receiveShadow = true; scene.add(rug);
  const cones = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.95, 4.3, 20, 1, true).translate(0, 2.15, 0), new THREE.MeshBasicMaterial({ map: rayTexture(), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(1.0, 0.8, 0.55) }), GD.cones.length);
  GD.cones.forEach(([x, y, z], i) => cones.setMatrixAt(i, TRS(x, TR1 - 0.3, y, 0, 0, 0))); cones.frustumCulled = false; cones.renderOrder = 2; scene.add(cones);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(GD.glows.flat(), 3));
  const gp = new THREE.Points(gg, new THREE.PointsMaterial({ map: glow, size: 2.4, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.3, 0.2, 0.08) })); gp.frustumCulled = false; scene.add(gp);""")
# G glide: rise in the nave first, then pass through the central gallery arch (never through the wall or the balustrade)
sub(p, "    CAM.pos.set(lerp(GL.a.x, GL.b.x, e), lerp(GL.a.y, GL.b.y, e), lerp(GL.a.z, GL.b.z, e)); CAM.tz = CAM.pos.z;", "    const u = 1 - e, cx = GL.b.up ? 4.0 : GL.a.x, cy = 18.5;      // quadratic Bezier through a control point high in the nave\n    CAM.pos.set(u * u * GL.a.x + 2 * u * e * cx + e * e * GL.b.x, u * u * GL.a.y + 2 * u * e * cy + e * e * GL.b.y, lerp(GL.a.z, GL.b.z, smooth(0, 0.62, e))); CAM.tz = CAM.pos.z;")
print('patched stage 6')
