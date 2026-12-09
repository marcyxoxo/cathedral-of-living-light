// =================================================================== night mode: neon accent lines and coloured light spilling from the windows
function buildNight() {
  const N = new Geo(), spills = [], GOLD = [1.0, 0.6, 0.16], ROSE = [1.0, 0.22, 0.48], PN = profile(WX0, VA - VS, 14), aa = BAY / 2 - 1.05, archRise = 3.7;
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
