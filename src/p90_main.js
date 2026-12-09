// =================================================================== assembly, sequence, camera
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
renderer.setClearColor(0x000000, 1);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.25, 260);
const SEQ = { k: 0, active: false, dur: 22 };
const CAM = { pos: V3(0.4, 1.7, Z0 - 1.4), yaw: 0, pitch: 0.2, tyaw: 0, tpitch: 0.2, tz: Z0 - 1.4, auto: true, t: 0 };
const SUN_I = 42, GLOW_I = 5, SKY_I = 4, CANDLE_I = 4, VOL_K = 0.010;
const hashStr = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
let post, chand, flower, flames, dust, floorMat;
const FX = {}, _gc = new THREE.Color(), DAY = {}, NIGHT = { k: 0, target: 0 };
const CLOCK = { frozen: false };          // test hook: freeze time so two screenshots differ only by the camera

function build() {
  makeLights(scene);
  const apse = buildApse(); buildNave(); buildWest(); buildCandles();
  chand = buildChandelier(scene);
  flower = buildFlower(scene, apse.flower, glowTexture());
  const ash = masonry(1024, 11, { courses: 12, wmin: 0.18, wmax: 0.36, joint: 1.4, vjoint: true, base: [180, 162, 136], mortar: [146, 132, 112], bump: 4, toneVar: 0.14 });
  const poly = polychrome(2048, 7), star = starVault(1024, 3);
  const dres = masonry(1024, 23, { courses: 4, wmin: 0.5, wmax: 0.5, joint: 1.0, vjoint: false, base: [192, 174, 148], mortar: [150, 136, 116], bump: 3, toneVar: 0.06 });
  const angelTex = buildAngels(), friezeTex = friezeTexture(), spiralTex = spiralTexture(), FRN = buildFurnish(), GD = buildGalleryDress(), ST = buildStatues(), GALR = buildGallery(), DET = buildDetails(), DT = doorTextures(), TT = tympanumTextures();
  for (const [x, y, z] of GD.lights) { const l = new THREE.PointLight(0xffc98a, 0, 10, 2); l.position.set(x, y, z); scene.add(l); L.glow.push({ l, group: 'candle', k: 1.5 }); }      // a few real accent lights in the galleries
  const M = {
    wall: stoneMaterial(poly, { scale: 1 / 6, grime: 0.18, paint: 0.96, fade: 0.72, y0: TR1 + 0.5, cavity: 0.45 }), dress: stoneMaterial(dres, { scale: 1 / 2.4, grime: 0.18, color: 0xf4efe6 }),
    web: stoneMaterial(star, { scale: 0.25, nrm: 0.7, cavity: 0.3 }), dark: stoneMaterial(poly, { scale: 1 / 6, color: 0x4a4038, paint: 0.5, fade: 0.5, y0: 13 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.92 }), brass: new THREE.MeshStandardMaterial({ color: 0xd9ae5c, metalness: 1, roughness: 0.32, envMap: chand.crt.texture }),
    wax: new THREE.MeshStandardMaterial({ color: 0xefe3c4, roughness: 0.6, emissive: 0x3a2a12, emissiveIntensity: 0.6 }), wood: new THREE.MeshStandardMaterial({ color: 0x2c1b10, roughness: 0.75 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.55, metalness: 0.8 }),
    gilt: new THREE.MeshStandardMaterial({ color: 0xc2a25a, metalness: 0.9, roughness: 0.4, envMap: chand.crt.texture, vertexColors: true }),
    spiral: new THREE.MeshStandardMaterial({ map: spiralTex, roughness: 0.8, vertexColors: true }),
    frieze: new THREE.MeshStandardMaterial({ map: friezeTex, roughness: 0.75, metalness: 0.15 }),
    angel: angelTex.map(t => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.nrm, roughness: 0.85 })),
    pew: new THREE.MeshStandardMaterial({ map: FRN.woodTex, roughness: 0.42 }),
    banner: new THREE.MeshStandardMaterial({ map: FRN.bannerTex, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: FRN.bannerTex, emissiveIntensity: 0.07 }),
    door: new THREE.MeshStandardMaterial({ map: DT.map, normalMap: DT.nrm, roughness: 0.6 }), tymp: new THREE.MeshStandardMaterial({ map: TT.map, normalMap: TT.nrm, roughness: 0.88 }), pewX: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
    pierPaint: ['#8e3f2c', '#27407a', '#2f5a3a'].map((col, i) => new THREE.MeshStandardMaterial({ map: pierPaintTexture(col, 50 + i), roughness: 0.55 })),
    plinth: stoneMaterial(dres, { scale: 1 / 2.4, color: 0x3b3733, cavity: 0.6 }),
    sculpt: stoneMaterial(dres, { scale: 1 / 1.2, color: 0xbdb6a8, cavity: 0.55, nrm: 1.2 }), bronze: new THREE.MeshStandardMaterial({ color: 0x6a5034, metalness: 0.85, roughness: 0.42, envMap: chand.crt.texture }), rope: new THREE.MeshStandardMaterial({ color: 0x5c1019, roughness: 0.9 }),
    art: GD.art.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, side: THREE.DoubleSide })), tap: GD.tap.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide })),
    basin: new THREE.MeshStandardMaterial({ color: 0x1c1216, roughness: 0.05, metalness: 0.2, envMap: chand.crt.texture, envMapIntensity: 1.6, emissive: 0x2a0e16, emissiveIntensity: 0.6 }),
    water: new THREE.MeshStandardMaterial({ color: 0x0a1418, roughness: 0.04, envMap: chand.crt.texture }),
    statue: velvetMaterial(), statueDark: new THREE.MeshBasicMaterial({ color: 0x000000 }), statueSkin: new THREE.MeshStandardMaterial({ color: 0xcdb9a2, roughness: 0.65, emissive: 0x2a1c12, emissiveIntensity: 0.5 }),
  };
  FX.velvet = M.statue;
  for (const m of [...M.angel, M.frieze, M.dark]) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }      // painted panels, friezes and dark recesses sit just off the wall
  buildFriezes();
  const add = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo.build(), mat); m.castShadow = cast; m.receiveShadow = recv; scene.add(m); return m; };
  add(GEO.wall, M.wall); add(GEO.dress, M.dress); add(GEO.web, M.web); add(GEO.rib, M.dress); add(GEO.dark, M.dark, false, true);
  add(GEO.cloth, M.cloth); add(GEO.basin, M.basin, false, true); add(GEO.brass, M.brass); add(GEO.wax, M.wax, false, false); add(GEO.wood, M.wood); add(GEO.iron, M.iron);
  add(GEO.gilt, M.gilt); GEO.pierPaint.forEach((g, i) => add(g, M.pierPaint[i])); add(GEO.frieze, M.frieze, false, true);
  GEO.angel.forEach((g, d) => add(g, M.angel[d], false, true));
  add(GEO.pew, M.pew); add(GEO.banner, M.banner); add(GEO.water, M.water, false, true);
  add(GEO.statue, M.statue); add(GEO.statueDark, M.statueDark, false, false); add(GEO.statueSkin, M.statueSkin, false, true); add(GEO.statueGold, M.gilt); add(GEO.door, M.door, false, true); add(GEO.sculpt, M.sculpt); add(GEO.bronze, M.bronze); add(GEO.rope, M.rope, false, true); GEO.art.forEach((g, i) => add(g, M.art[i], false, true)); GEO.tap.forEach((g, i) => add(g, M.tap[i], false, true)); add(GEO.plinth, M.plinth); add(GEO.tymp, M.tymp, false, true); add(GEO.chair, M.pewX); add(GEO.lit, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.7) }), false, false);
  // pipe organ: instanced brass and tin pipes
  const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.24, envMap: chand.crt.texture }), GALR.pipes.length);
  GALR.pipes.forEach((p, i) => { pm.setMatrixAt(i, TRS(p.x, p.y + p.h / 2, p.z, 0, 0, 0, p.r, p.h, p.r)); pm.setColorAt(i, p.brass ? new THREE.Color(0.95, 0.68, 0.3) : new THREE.Color(0.82, 0.84, 0.86)); });
  pm.castShadow = true; scene.add(pm);
  M.statue.userData.u.uStat.value = ST.sites.map(([x, z]) => V3(x, 0, z));
  const inlay = new THREE.Mesh(ST.inlay, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.8, 0.3), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); scene.add(inlay); FX.ring = inlay.material;
  // lanterns: instanced frames, glowing glass, halos, and warm light pools on the floor
  const LT = buildLanterns(), glow = glowTexture(), lant = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, s, ry], i) => m.setMatrixAt(i, TRS(x, y, z, 0, ry, 0, s, s, s))); m.frustumCulled = false; scene.add(m); return m; };
  for (const l of ST.lanterns) { LT.hang.push(l); LT.glass.push(l); LT.halos.push([l[0], l[1] - 0.7 * l[3], l[2]]); LT.pools.push([l[0], l[2], 3.4, 0.7]); }
  lant(LT.hangGeo, M.brass, LT.hang); lant(LT.galGeo, M.iron, LT.gal);
  for (const l of GD.lanterns) { LT.gal2.push(l); LT.glass.push(l); LT.halos.push([l[0], l[1] - 0.7 * l[3], l[2]]); }
  lant(LT.gal2Geo, M.iron, LT.gal2);
  // gallery: runner carpet, soft accent cones over every sculpture, warm glows
  const rugTex = FRN.carpetTex.clone(); rugTex.repeat.set(1, (2 * Z0 - 1.8) / 2.2); rugTex.needsUpdate = true;
  const rug = new THREE.Mesh(GD.rug, new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.receiveShadow = true; scene.add(rug);
  const cones = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.95, 4.3, 20, 1, true).translate(0, 2.15, 0), new THREE.MeshBasicMaterial({ map: rayTexture(), transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(1.0, 0.8, 0.55) }), GD.cones.length);
  GD.cones.forEach(([x, , z], i) => cones.setMatrixAt(i, TRS(x, TR1 - 0.3, z, 0, 0, 0))); cones.frustumCulled = false; cones.renderOrder = 2; scene.add(cones); FX.galCone = cones.material;
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(GD.glows.flat(), 3));
  const gp = new THREE.Points(gg, new THREE.PointsMaterial({ map: glow, size: 1.7, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.11, 0.07, 0.028) })); gp.frustumCulled = false; scene.add(gp); FX.galGlow = gp.material; lant(LT.arcadeGeo, M.iron, LT.arcade); lant(LT.aisleGeo, M.iron, LT.aisle); lant(LT.sconceGeo, M.brass, LT.sconce);
  const glass = lant(LT.glassGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), LT.glass);
  LT.glass.forEach((g, i) => glass.setColorAt(i, new THREE.Color(0.95, 0.5, 0.15)));
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), LT.pools.length);
  LT.pools.forEach(([x, z, rr, k], i) => { pools.setMatrixAt(i, TRS(x, 0.03, z, 0, 0, 0, rr * 2, 1, rr * 2)); pools.setColorAt(i, new THREE.Color(1.0, 0.55, 0.22).multiplyScalar(k)); });
  pools.frustumCulled = false; scene.add(pools);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(LT.halos.flat(), 3));
  const halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: glow, size: 2.6, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.3, 0.17, 0.06) })); halos.frustumCulled = false; scene.add(halos);
  // low mist along the floor and thin smoke from the tall candles
  const mistTex = mistTexture(); mistTex.repeat.set(3, 12);
  const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.02, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.0, 0.62, 0.32) });
  // (the low mist that used to lie over the floor is gone: it read as fog on the marble)
  const smokeTex = smokeTexture(); let smokeMat; const smoke = new THREE.Mesh(buildSmoke(FLAMES.filter((f, i) => f[3] >= 1.25 && i % 3 === 0)), smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.8, 0.75, 0.7) }));
  smoke.frustumCulled = false; scene.add(smoke);
  const csmoke = new THREE.Mesh(buildSmoke(DET.censers.map(c => [c[0], c[1] - 1.45, c[2]]), 5.5, 0.2), smokeMat); csmoke.frustumCulled = false; scene.add(csmoke);       // incense smoke
  // hanging censers, candles floating above the aisles, and a flock of doves
  FX.censers = DET.censers.map(c => { const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); g.add(new THREE.Mesh(censerGeo(), M.brass)); const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.3) })); e.position.y = -1.72; g.add(e); scene.add(g); return g; });
  const fw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.032, 0.24, 7), M.wax, DET.floaters.length), fp = new Float32Array(DET.floaters.length * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fpt = new THREE.Points(fg, new THREE.PointsMaterial({ map: glow, size: 0.55, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.7, 0.95, 0.36) })); fpt.frustumCulled = false; scene.add(fw, fpt); FX.floaters = { fw, fp, fg, list: DET.floaters };
  const doveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0x4a4a4a, side: THREE.DoubleSide }), dBody = new THREE.SphereGeometry(1, 8, 6).scale(0.07, 0.06, 0.17), dWing = new THREE.BufferGeometry();
  dWing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.08, 0, 0, 0.09, 0.42, 0, 0.02, 0, 0, -0.08, 0.42, 0, 0.02, 0.3, 0, -0.1], 3)); dWing.computeVertexNormals();
  FX.doves = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), b = new THREE.Mesh(dBody, doveMat), wl = new THREE.Mesh(dWing, doveMat), wr = new THREE.Mesh(dWing, doveMat); wr.scale.x = -1; g.add(b, wl, wr); g.visible = false; scene.add(g); return { g, wl, wr, i }; });
  FX.glass = glass; FX.mist = mistTex; FX.smoke = smokeTex; FX.halos = halos.material; FX.spills = [];
  const pewMesh = new THREE.InstancedMesh(pewGeometry(FRN.L), M.pew, FRN.pews.length);
  FRN.pews.forEach(([x, z], i) => pewMesh.setMatrixAt(i, TRS(x, 0, z)));
  pewMesh.castShadow = pewMesh.receiveShadow = true; scene.add(pewMesh);
  const pewX = new THREE.InstancedMesh(pewExtras(FRN.L), M.pewX, FRN.pews.length); FRN.pews.forEach(([x, z], i) => pewX.setMatrixAt(i, TRS(x, 0, z))); pewX.receiveShadow = true; scene.add(pewX);
  const tracery = add(GEO.trac, M.dress);
  // stained glass: one emissive panel per opening, sharing its CanvasTexture with the sun's projection atlas
  const fin = sunTravel(45 * Math.PI / 180, 26 * Math.PI / 180), cache = new Map();
  for (const w of WINDOWS) {
    const key = w.kind + ':' + w.sg + ':' + w.i;          // every window has its own design
    if (!cache.has(key)) cache.set(key, paintWindow(w, hashStr(key)));
    w.tex = cache.get(key); w.lit = w.sun && fin.dot(w.n) > 0.08;
    const { a, H } = w.L, y0 = w.L.type === 'rose' ? -a : 0, G = new Geo(), d = w.glassD, q = (u, v, s, t) => G.vert(...w.W(u, v, d).toArray(), ...w.n.toArray(), s, t);
    G.quad(q(-a, y0, 0, 0), q(a, y0, 1, 0), q(a, y0 + H, 1, 1), q(-a, y0 + H, 0, 1));
    w.mat = new THREE.MeshBasicMaterial({ map: w.tex, color: new THREE.Color(0.2, 0.25, 0.35) });
    w.mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
 vec4 sampledDiffuseColor = texture2D( map, vMapUv, clamp( ( 1.0 / gl_FragCoord.w - 22.0 ) / 40.0, 0.0, 1.0 ) );
 diffuseColor *= sampledDiffuseColor;
#endif`); };      // far glass is sampled a mip softer: no sparkling lead lines
    w.mesh = new THREE.Mesh(G.build(), w.mat); scene.add(w.mesh);
    if (w.lit) L.atlasScene.add(new THREE.Mesh(w.mesh.geometry, new THREE.MeshBasicMaterial({ map: w.tex, side: THREE.DoubleSide })));
  }
  L.atlasScene.add(new THREE.Mesh(tracery.geometry, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })));
  // night mode: neon accent lines (vault ribs, arches, window tracery) and coloured spills on the floors
  const NT = buildNight(), neon = new THREE.Mesh(NT.neon, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  neon.frustumCulled = false; neon.renderOrder = 3; scene.add(neon); FX.neon = neon.material;
  for (const s of NT.spills) { const sm = new THREE.MeshBasicMaterial({ map: s.tex, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    sm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
 vec4 sampledDiffuseColor = texture2D( map, vMapUv, 4.5 );
 diffuseColor *= sampledDiffuseColor;
#endif`); };      // a soft pool of colour, not a sharp picture
    const m = new THREE.Mesh(s.geo, sm); m.renderOrder = 2; scene.add(m); FX.spills.push(m.material); }
  // floor
 
  const fl = marbleFloor(2048, 41), lay = floorLayout(), F = buildFloor();
  floorMat = floorMaterial(fl, lay, true);
  const floor = new THREE.Mesh(F.floor, floorMat), sanct = new THREE.Mesh(F.sanct, floorMaterial(fl, lay, false));
  const galFloor = new THREE.Mesh(GEO.galFloor.build(), floorMaterial(fl, lay, false, { gal: true, box: [WX1, AX, ZE, Z0] })); galFloor.receiveShadow = true; scene.add(galFloor); FX.galFloor = galFloor;
  floor.receiveShadow = sanct.receiveShadow = true; scene.add(floor, sanct);
  // contact shadows
  const spots = [[0, -Z0 + 1.3, 2 * WX0, 1.1, 0]];
  for (const sg of [-1, 1]) {
    for (let i = 0; i <= TB; i++) spots.push([sg * NX, ZE + i * BAY, 5.4, 5.4, 0]);
    for (let i = 0; i < TB; i++) spots.push([sg * (AX - 0.1), ZE + (i + 0.5) * BAY, 1.6, 7.6, 0]);
    for (const i of [1, 3, 5, 7, 9, 11]) spots.push([sg * (NX + 1.75), ZE + i * BAY, 1.4, 1.4, 0]);
    for (const x of [2.4, 2.9, 3.4]) spots.push([sg * x, -Z0 - 1.4, 0.8, 0.8, CHANCEL_Y]);
    spots.push([sg * 1.2, SANCT_Z, 4.6, 4.6, CHANCEL_Y]);
  for (const [x, z] of ST.sites) spots.push([x, z, 3.0, 3.0, CHANCEL_Y]);
  }
  for (const [x, z] of FRN.pews) spots.push([x, z + 0.12, FRN.L + 0.5, 1.5, 0]);
  const decals = makeDecals(scene, spots);
  // carpet runner down the central aisle
  const cl = Z0 - 2.5 + Z0 - 1.2, carpetTex = FRN.carpetTex; carpetTex.repeat.set(1, cl / 2.2);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.2, cl).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  carpet.position.set(0, 0.03, (Z0 - 2.5 - Z0 + 1.2) / 2); carpet.receiveShadow = true; scene.add(carpet);
  flames = makeFlames(scene); dust = makeDust(scene);
  post = makePost(renderer, scene, camera);
  { const an = Math.min(16, renderer.capabilities.getMaxAnisotropy()); scene.traverse(o => { const m = o.material; if (m && !Array.isArray(m)) for (const k of ['map', 'normalMap', 'emissiveMap']) if (m[k] && m[k].anisotropy < an) m[k].anisotropy = an; }); }
  floorMat.userData.u.tRefl.value = post.rtRefl.texture;
  post.hide.push(floor, sanct, dust, decals, carpet);
}

function applySequence(k) {
  const e = k * k * (3 - 2 * k), pw = Math.pow(k, 1.3);
  placeSun(lerp(40, 45, e) * Math.PI / 180, lerp(18, 26, e) * Math.PI / 180);
  renderer.shadowMap.needsUpdate = true; renderAtlas(renderer);
  DAY.e = e; DAY.pw = pw; DAY.col = [1.0, lerp(0.55, 0.83, e), lerp(0.28, 0.6, e)]; DAY.sunI = SUN_I * pw; DAY.hemi = lerp(0.035, 0.05, e);
  for (const g of L.glow) { if (!g.col) g.col = g.l.color.clone(); g.day = g.group === 'sun' ? g.k * GLOW_I * pw : g.group === 'sky' ? g.k * SKY_I * (0.6 + 0.4 * e) : g.k * CANDLE_I; }
  applyNight(NIGHT.k);
}
// day (sunrise) blended towards night by n: the sun becomes a cold moon, the glass glows from inside, candles and flower gain, neon lines appear
function applyNight(n) {
  const d = DAY, mx = (a, b) => lerp(a, b, n), vu = FX.velvet.userData.u;
  L.sun.color.setRGB(mx(d.col[0], 0.4), mx(d.col[1], 0.58), mx(d.col[2], 1.0)); L.sun.intensity = mx(d.sunI, 14);
  L.hemi.intensity = mx(d.hemi, 0.2); L.hemi.color.setRGB(mx(0.27, 0.02), mx(0.37, 0.045), mx(0.57, 0.2)); L.hemi.groundColor.setRGB(mx(0.042, 0.004), mx(0.023, 0.006), mx(0.012, 0.02));
  for (const g of L.glow) {                        // sun and sky bounce lights fade to a cold blue; candles and lanterns gain
    const cold = g.group !== 'candle', k = cold ? 1 - 0.82 * n : 1 + 0.8 * n;
    g.l.intensity = g.day * k; if (cold) g.l.color.setRGB(mx(g.col.r, 0.2), mx(g.col.g, 0.36), mx(g.col.b, 1.0));
  }
  for (const w of WINDOWS) {
    const b = w.lit ? lerp(0.2, 4.4, d.pw) : lerp(0.2, 0.55, d.e), c = w.lit ? d.col : [0.8, 0.9, 1.05];
    w.mat.color.setRGB(mx(b * c[0], 2.4), mx(b * c[1], 2.4), mx(b * c[2], 2.5));
  }
  post.exposure = mx(lerp(1.6, 1.05, d.e), 1.0); post.volK = mx(VOL_K * (0.8 + 0.7 * d.e), VOL_K * 1.5); post.bloom = mx(0.42, 0.7);
  vu.uTop.value = lerp(0.05, 0.16, d.e) * (1 + 0.5 * n); vu.uWarm.value = lerp(0.14, 0.28, d.e) * (1 + 1.3 * n); vu.uRimK.value = lerp(0.05, 0.1, d.e) * (1 + n);      // the cloth is lit by the flower, the sun and the candles; it does not glow
  FX.ring.color.setRGB(lerp(0.5, 2.6, d.e) * (1 + 0.5 * n), lerp(0.33, 1.75, d.e) * (1 + 0.5 * n), lerp(0.12, 0.65, d.e) * (1 + 0.5 * n));
  chand.light.intensity = lerp(14, 40, d.e) * (1 + 0.4 * n);
  chand.cu.uCandle.value.setRGB(1.0, 0.6, 0.28).multiplyScalar(lerp(0.25, 0.7, d.e) * (1 + 0.8 * n)); chand.cu.uSpark.value = 1 + 1.4 * d.e;
  flower.F.night = n; FX.neon.opacity = n; FX.neon.color.setScalar(1.15); for (const m of FX.spills) m.opacity = 0.16 * n; FX.galCone.opacity = 0.045 * (1 + 1.8 * n); FX.galGlow.color.setRGB(0.11, 0.07, 0.028).multiplyScalar(1 + 2.2 * n);      // gallery accents and window spills gain a little at night
  FX.halos.color.setRGB(0.3, 0.17, 0.06).multiplyScalar(1 + 1.5 * n);
}

// ------------------------------------------------------------------- camera: slow drift until the user takes over
function drift(dt) {
  CAM.t += dt; const t = CAM.t;
  CAM.pos.set(Math.sin(t * 0.043) * 1.8, 1.7 + Math.sin(t * 0.061) * 0.1, lerp(Z0 - 1.4, -Z0 * 0.25, smooth(0, 220, t)));
  CAM.tyaw = Math.sin(t * 0.037 + 0.6) * 0.22; CAM.tpitch = 0.2 + Math.sin(t * 0.049) * 0.12;
}
// G: glide up to the gallery and back down
const GL = { on: false, up: false, t: 0, a: null, b: null };
function glide(up) {
  takeOver(); GL.on = true; GL.up = up; GL.t = 0;
  GL.a = { x: CAM.pos.x, y: CAM.pos.y, z: CAM.pos.z, yaw: CAM.tyaw, pitch: CAM.tpitch };
  GL.b = up ? { x: 8.1, y: TR0 + 1.65, z: 0, yaw: Math.PI / 2, pitch: -0.14 } : { x: 0.4, y: 1.7, z: CAM.pos.z, yaw: 0, pitch: 0.2 };
}
function takeOver() { GL.on = false; if (CAM.auto) { CAM.auto = false; CAM.tyaw = CAM.yaw; CAM.tpitch = CAM.pitch; CAM.tz = CAM.pos.z; } }
const el = renderer.domElement, pointers = new Map(); let pinch = 0, titleT = 0;
// the title shows for a few seconds, then gets out of the way; R brings it back
function showTitle() { const t = document.getElementById('title'); t.style.opacity = 0.72; clearTimeout(titleT); titleT = setTimeout(() => { t.style.opacity = 0; }, 6000); }
el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); takeOver(); el.style.cursor = 'grabbing'; });
el.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  if (pointers.size === 1) { CAM.tyaw += (e.clientX - p[0]) * 0.0024; CAM.tpitch = clamp(CAM.tpitch - (e.clientY - p[1]) * 0.0024, -1.1, 1.25); }
  else if (pointers.size === 2) { const d = [...pointers.values()], dd = Math.hypot(d[0][0] - d[1][0], d[0][1] - d[1][1]); if (pinch) CAM.tz = clamp(CAM.tz - (dd - pinch) * 0.03, -Z0 + 5, Z0 - 1.2); pinch = dd; }
  p[0] = e.clientX; p[1] = e.clientY;
});
const up = e => { pointers.delete(e.pointerId); pinch = 0; el.style.cursor = 'grab'; };
el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
el.addEventListener('wheel', e => { e.preventDefault(); takeOver(); CAM.tz = clamp(CAM.tz + e.deltaY * 0.01, -Z0 + 5, Z0 - 1.2); }, { passive: false });
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); if (SEQ.k >= 1) SEQ.k = 0; SEQ.active = true; flower.rebloom(); }
  else if (e.code === 'KeyR') { SEQ.active = false; SEQ.k = 0; NIGHT.target = 0; applySequence(0); showTitle(); }
  else if (e.code === 'KeyG') glide(!GL.up);
  else if (e.code === 'KeyN') NIGHT.target = NIGHT.target > 0.5 ? 0 : 1;
});
function resize() {
  const w = innerWidth, h = innerHeight, a = w / h;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(QUALITY.px / (w * h))));
  renderer.setSize(w, h); camera.aspect = a;
  camera.fov = a >= 1.5 ? 56 : clamp(2 * Math.atan(Math.tan(35 * Math.PI / 180) / a) * 180 / Math.PI, 56, 84);   // keep the nave's width in view on tall screens
  camera.updateProjectionMatrix(); post.resize(); renderer.getDrawingBufferSize(post.size);
  floorMat.userData.u.uRes.value.copy(post.size);
}
addEventListener('resize', resize);

let last = performance.now(), time = 0, cubeT = 0, ft = 0.016, fc = 0;
const QUALITY = { px: 2.4e6 };                 // internal resolution budget (pixels); trimmed automatically if frames run long
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!CLOCK.frozen) time += dt;
  ft += (dt - ft) * 0.05;
  if (++fc >= 90) { fc = 0; if (ft > 0.0215 && QUALITY.px > 0.9e6) { QUALITY.px *= 0.8; resize(); } }
  if (Math.abs(NIGHT.target - NIGHT.k) > 0.001) { NIGHT.k += (NIGHT.target - NIGHT.k) * Math.min(1, dt * 1.6); if (Math.abs(NIGHT.target - NIGHT.k) <= 0.001) NIGHT.k = NIGHT.target; applyNight(NIGHT.k); }
  if (SEQ.active) {
    SEQ.k = Math.min(1, SEQ.k + dt / SEQ.dur); applySequence(SEQ.k);
    cubeT -= dt; if (cubeT <= 0 || SEQ.k >= 1) { chand.capture(renderer); cubeT = 0.8; }
    if (SEQ.k >= 1) SEQ.active = false;
  }
  if (GL.on) {
    GL.t = Math.min(1, GL.t + dt / 3.4); const e = GL.t * GL.t * (3 - 2 * GL.t);
    const u = 1 - e, cx = GL.b.up ? 4.0 : GL.a.x, cy = 18.5;      // quadratic Bezier through a control point high in the nave
    CAM.pos.set(u * u * GL.a.x + 2 * u * e * cx + e * e * GL.b.x, u * u * GL.a.y + 2 * u * e * cy + e * e * GL.b.y, lerp(GL.a.z, GL.b.z, smooth(0, 0.62, e))); CAM.tz = CAM.pos.z;
    CAM.tyaw = lerp(GL.a.yaw, GL.b.yaw, e); CAM.tpitch = lerp(GL.a.pitch, GL.b.pitch, e);
    if (GL.t >= 1) GL.on = false;
  }
  if (CAM.auto) drift(dt); else CAM.pos.z += (CAM.tz - CAM.pos.z) * Math.min(1, dt * 3);
  CAM.yaw += (CAM.tyaw - CAM.yaw) * Math.min(1, dt * 5); CAM.pitch += (CAM.tpitch - CAM.pitch) * Math.min(1, dt * 5);
  camera.position.copy(CAM.pos); camera.rotation.set(CAM.pitch, CAM.yaw, 0, 'YXZ');
  const sm = L.sun.shadow.map ? L.sun.shadow.map.texture : null;
  dust.material.uniforms.uTime.value = time; dust.material.uniforms.tShadow.value = sm;
  dust.material.uniforms.uSun.value.copy(L.sun.color).multiplyScalar(L.sun.intensity * 0.05);
  dust.material.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  chand.cu.tShadow.value = sm; chand.cu.uSunDir.value.copy(L.dir); chand.cu.uSunCol.value.copy(L.sun.color).multiplyScalar(L.sun.intensity * 0.06);
  flameU.value = time; flower.update(time, renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360))); FX.mist.offset.set(time * 0.004, time * 0.0016); FX.smoke.offset.y = -time * 0.07;
  FX.censers.forEach((g, i) => { g.rotation.z = Math.sin(time * 0.9 + i * 1.7) * 0.13; g.rotation.x = Math.sin(time * 0.65 + i * 2.3) * 0.08; });
  { const F = FX.floaters; F.list.forEach(([x, y, z, ph], i) => { const yy = y + Math.sin(time * 0.55 + ph) * 0.28; F.fw.setMatrixAt(i, TRS(x, yy, z)); F.fp[i * 3] = x; F.fp[i * 3 + 1] = yy + 0.2; F.fp[i * 3 + 2] = z; }); F.fw.instanceMatrix.needsUpdate = true; F.fg.attributes.position.needsUpdate = true; }
  { const cyc = (time % 44) / 44; for (const d of FX.doves) {
    d.g.visible = cyc < 0.4; if (!d.g.visible) continue;
    const a = time * 0.5 + d.i * 0.95, R = 2.6 + (d.i % 3) * 0.7, f = Math.sin(time * 9 + d.i * 1.3) * 0.7;
    d.g.position.set(Math.cos(a) * R, VA - 5.2 + Math.sin(time * 0.8 + d.i) * 0.5 + (d.i % 2) * 0.6, lerp(-26, 22, cyc / 0.4) + Math.sin(a) * R * 1.5); d.g.rotation.y = Math.atan2(-Math.sin(a), 1.5 * Math.cos(a));
    d.wl.rotation.z = f; d.wr.rotation.z = -f;
  } }
  for (let i = 0; i < FX.glass.count; i++) { const k = 0.9 + 0.1 * Math.sin(time * 5.0 + i * 2.4) * Math.sin(time * 2.3 + i * 1.7); FX.glass.setColorAt(i, _gc.setRGB(0.95 * k, 0.5 * k, 0.15 * k)); }
  FX.glass.instanceColor.needsUpdate = true;
  post.render(time);
  requestAnimationFrame(frame);
}

try {
  build(); resize(); applySequence(0); chand.capture(renderer); showTitle();
  window.__cathedral = { SEQ, CAM, NIGHT, CLOCK, FX, applyNight, renderer, scene, camera, L, post, chand, flower, WINDOWS, applySequence, start: () => { SEQ.active = true; }, info: () => renderer.info.render };
  requestAnimationFrame(t => { last = t; frame(t); const v = document.getElementById('veil'); v.style.opacity = 0; setTimeout(() => v.remove(), 2400); });
} catch (err) { console.error('STARTUP STACK ' + (err.stack || err)); const v = document.getElementById('veil'); v.style.opacity = 1; v.textContent = 'Could not start: ' + err.message; throw err; }
