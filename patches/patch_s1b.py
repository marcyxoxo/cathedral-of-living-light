# Pass 4 Stage 1 (continued): FXAA after tone mapping, full anisotropy everywhere, mip bias on the stone detail
def sub(path, a, b, count=1):
    s = open(path, encoding='utf-8').read()
    assert a in s, (path, a[:80])
    open(path, 'w', encoding='utf-8', newline='').write(s.replace(a, b, count))

p = 'src/p60_post.js'
# composite no longer writes to the screen: it renders the graded image, then a final FXAA pass smooths the remaining edge crawl
sub(p, "  col = pow(max(col, 0.0), vec3(1.0 / 2.2));\n  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.014;\n  gl_FragColor = vec4(col, 1.0);\n}`;",
"""  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
// final pass: FXAA on the graded image (so high-contrast edges respond smoothly to sub-pixel camera motion), then film grain
const FXAA_FRAG = `uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uTime; varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 nw = texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb, ne = texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb, sw = texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb, se = texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb, m = texture2D(tSrc, vUv).rgb;
  const vec3 L = vec3(0.299, 0.587, 0.114);
  float lNW = dot(nw, L), lNE = dot(ne, L), lSW = dot(sw, L), lSE = dot(se, L), lM = dot(m, L), lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125), rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + red);
  dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * uTexel;
  vec3 a = 0.5 * (texture2D(tSrc, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tSrc, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tSrc, vUv - dir * 0.5).rgb + texture2D(tSrc, vUv + dir * 0.5).rgb);
  float lB = dot(b, L);
  vec3 col = (lB < lMin || lB > lMax) ? a : b;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
}`;""")
sub(p, "  const vcam = new THREE.PerspectiveCamera(), P = {", "  const rtLDR = new THREE.WebGLRenderTarget(sz.x, sz.y, { depthBuffer: false }), fxaaMat = mkPass(FXAA_FRAG, { tSrc: { value: rtLDR.texture }, uTexel: { value: new THREE.Vector2(1 / sz.x, 1 / sz.y) }, uTime: { value: 0 } });\n  const vcam = new THREE.PerspectiveCamera(), P = {")
sub(p, "    run(compMat, null);\n  };", "    run(compMat, rtLDR);\n    fxaaMat.uniforms.uTime.value = time; run(fxaaMat, null);\n  };")
sub(p, "    preMat.uniforms.uTexel.value.set(1 / w, 1 / h);", "    rtLDR.setSize(w, h); fxaaMat.uniforms.uTexel.value.set(1 / w, 1 / h); preMat.uniforms.uTexel.value.set(1 / w, 1 / h);")

# stone detail: a small mip bias keeps mid-distance brick edges from sparkling
p = 'src/p12_tex.js'
sub(p, "vec4 nX = texture2D( uStoneN, tpP.zy ), nY = texture2D( uStoneN, tpP.xz ), nZ = texture2D( uStoneN, tpP.xy );", "vec4 nX = texture2D( uStoneN, tpP.zy, 0.4 ), nY = texture2D( uStoneN, tpP.xz, 0.4 ), nZ = texture2D( uStoneN, tpP.xy, 0.4 );")
sub(p, "vec4 sA = texture2D( uStoneA, tpP.zy ) * tpW.x + texture2D( uStoneA, tpP.xz ) * tpW.y + texture2D( uStoneA, tpP.xy ) * tpW.z;", "vec4 sA = texture2D( uStoneA, tpP.zy, 0.4 ) * tpW.x + texture2D( uStoneA, tpP.xz, 0.4 ) * tpW.y + texture2D( uStoneA, tpP.xy, 0.4 ) * tpW.z;")

# every texture gets the renderer's full anisotropy
p = 'src/p90_main.js'
sub(p, "  post = makePost(renderer, scene, camera);", """  post = makePost(renderer, scene, camera);
  { const an = Math.min(16, renderer.capabilities.getMaxAnisotropy()); scene.traverse(o => { const m = o.material; if (m && !Array.isArray(m)) for (const k of ['map', 'normalMap', 'emissiveMap']) if (m[k] && m[k].anisotropy < an) m[k].anisotropy = an; }); }""")

# test tools: hide the title/hud/veil so screenshots differ only by the camera
for f in ['flick.mjs', 'diag.mjs']:
    s = open(f, encoding='utf-8').read()
    a = "c.SEQ.k=1; c.applySequence(1);"
    assert a in s, f
    s = s.replace(a, "for (const id of ['title','hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } const vl = document.getElementById('veil'); if (vl) vl.remove(); c.SEQ.k=1; c.applySequence(1);", 1)
    s = s.replace("const steps = [{ wait: 300 }];", "const steps = [{ wait: 2500 }];").replace("steps = [{ wait: 300 }]", "steps = [{ wait: 2500 }]")
    open(f, 'w', encoding='utf-8', newline='').write(s)
print('patched stage 1b')
