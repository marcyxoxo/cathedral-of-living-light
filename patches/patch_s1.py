# Pass 4 Stage 1: stop the flicker (depth range, coplanar overlays, shadow bias, texture aliasing, AO stability)
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

# A. camera depth range (the mirrored reflection camera copies near/far from it; SSAO and volumetrics use the projection inverse)
sub('src/p90_main.js', "new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 400)", "new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.25, 260)")

# B. coplanar overlays: push them off the wall and give their materials a polygon offset
sub('src/p30_nave.js', "setPosition(sg * (AX - 0.004), 0, zc + sg * off), 0.55);", "setPosition(sg * (AX - 0.05), 0, zc + sg * off), 0.55);")
sub('src/p32_apse.js', "setPosition(mid.x + n.x * 0.02, 2.35, mid.z + n.z * 0.02), 0.5);", "setPosition(mid.x + n.x * 0.05, 2.35, mid.z + n.z * 0.05), 0.5);")
sub('src/p32_apse.js', "quad(S, -WX0, WX0, ZE - 6.4, -Z0 + 0.4, CHANCEL_Y + 0.004);", "quad(S, -WX0, WX0, ZE - 6.4, -Z0 + 0.4, CHANCEL_Y + 0.03);")
sub('src/p36_paint.js', "G.vert(...W(a, b, 0.015).toArray(), ...n.toArray(), s, t);", "G.vert(...W(a, b, 0.05).toArray(), ...n.toArray(), s, t);")
sub('src/p36_paint.js', "const G = GEO.frieze, x = sg * (WX0 - 0.012),", "const G = GEO.frieze, x = sg * (WX0 - 0.05),")
sub('src/p43_details.js', "q = (a, b, s, t) => G.vert(x + sg * 0.48, b, zc + sg * a, -sg, 0, 0, s, t);", "q = (a, b, s, t) => G.vert(x + sg * 0.455, b, zc + sg * a, -sg, 0, 0, s, t);")
sub('src/p43_details.js', "TRS(0, 0.36, Z0 + 0.52, 0, Math.PI, 0));", "TRS(0, 0.36, Z0 + 0.49, 0, Math.PI, 0));")
p = 'src/p90_main.js'
sub(p, "carpet.position.set(0, 0.02, (Z0 - 2.5 - Z0 + 1.2) / 2);", "carpet.position.set(0, 0.03, (Z0 - 2.5 - Z0 + 1.2) / 2);")
sub(p, "new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })", "new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })")
sub(p, "  FX.velvet = M.statue;", """  FX.velvet = M.statue;
  for (const m of [...M.angel, M.frieze, M.dark]) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }      // painted panels, friezes and dark recesses sit just off the wall""")

# C. sun shadow: more bias, frustum depth fitted to the building
p = 'src/p50_light.js'
sub(p, "sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.5;", "sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.1; sun.shadow.radius = 2.5;")
sub(p, "  const sun = L.sun;\n  sun.target.position.copy(right)", """  const sun = L.sun;
  { let n = 1e9, f = -1e9; for (const x of bb[0]) for (const y of bb[1]) for (const z of bb[2]) { const w = V3(x, y, z).dot(d); n = Math.min(n, w); f = Math.max(f, w); } sun.shadow.camera.near = SUN.dist + n - 4; sun.shadow.camera.far = SUN.dist + f + 4; }      // depth fitted to the building
  sun.target.position.copy(right)""")
sub('src/p70_chandelier.js', "light.shadow.bias = -0.004; light.shadow.radius = 5;", "light.shadow.bias = -0.006; light.shadow.normalBias = 0.03; light.shadow.radius = 5;")

# D. texture aliasing: full anisotropy, and the stone shader calms the brick detail with distance
p = 'src/p12_tex.js'
sub(p, "function stoneMaterial(T, o = {}) {\n", "function stoneMaterial(T, o = {}) {\n  const an = Math.min(16, renderer.capabilities.getMaxAnisotropy()); T.A.anisotropy = an; T.N.anisotropy = an;        // full anisotropic filtering: grazing views stay sharp\n")
sub(p, """        vec4 sB = nX * tpW.x + nY * tpW.y + nZ * tpW.z;
""", """        vec4 sB = nX * tpW.x + nY * tpW.y + nZ * tpW.z;
        // far away the masonry calms towards its average colour (a high mip level): no noisy mortar lines, no sparkle
        float farK = smoothstep( 12.0, 50.0, length( vViewPosition ) );
        if ( farK > 0.0 ) {
          vec4 fA = textureLod( uStoneA, tpP.zy, 4.5 ) * tpW.x + textureLod( uStoneA, tpP.xz, 4.5 ) * tpW.y + textureLod( uStoneA, tpP.xy, 4.5 ) * tpW.z;
          vec4 fB = textureLod( uStoneN, tpP.zy, 4.5 ) * tpW.x + textureLod( uStoneN, tpP.xz, 4.5 ) * tpW.y + textureLod( uStoneN, tpP.xy, 4.5 ) * tpW.z;
          sA = mix( sA, fA, farK * 0.8 ); sB = mix( sB, fB, farK );
        }
""")
sub(p, "      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * sB.b;')", "      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( roughness * sB.b, max( roughness * sB.b, 0.92 ), farK );')")
sub(p, "vec2 qx = ( nX.xy * 2.0 - 1.0 ) * uNrm, qy = ( nY.xy * 2.0 - 1.0 ) * uNrm, qz = ( nZ.xy * 2.0 - 1.0 ) * uNrm;", "float nk = uNrm * ( 1.0 - farK ); vec2 qx = ( nX.xy * 2.0 - 1.0 ) * nk, qy = ( nY.xy * 2.0 - 1.0 ) * nk, qz = ( nZ.xy * 2.0 - 1.0 ) * nk;")

# E. ambient occlusion fades on distant surfaces so its sampling pattern cannot shimmer there
sub('src/p60_post.js', "  gl_FragColor = vec4(vec3(clamp(1.0 - ao * uIntensity / 10.0, 0.0, 1.0)), -P.z);", "  gl_FragColor = vec4(vec3(mix(1.0, clamp(1.0 - ao * uIntensity / 10.0, 0.0, 1.0), clamp(1.0 - (-P.z - 18.0) / 40.0, 0.25, 1.0))), -P.z);")
print('patched stage 1')
