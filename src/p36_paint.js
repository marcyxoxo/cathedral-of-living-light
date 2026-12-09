// =================================================================== painted details: brick angels, stencil friezes, spiral shafts
// Each angel is a 24 x 40 mosaic of coloured bricks. Cells: 0 ochre ground, 1 cream, 2 red, 3 indigo, 4 green, 5 gold, 6 skin, 7 dark, 8 ivory, 9 blue, 10 border
const ANGEL_COL = { 0: [190, 152, 96], 1: [226, 210, 178], 2: [158, 66, 60], 3: [58, 64, 112], 4: [100, 124, 98], 5: [214, 170, 78], 6: [224, 184, 150], 7: [70, 44, 36], 8: [232, 222, 196], 9: [66, 104, 176], 10: [170, 104, 78] };
function angelGrid(pose) {
  const g = Array.from({ length: 40 }, () => new Array(24).fill(0));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < 24 && y >= 0 && y < 40) g[y][x] = c; };
  const ell = (cx, cy, rx, ry, c, fn) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1 && (!fn || fn(x, y))) set(x, y, c); };
  const line = (x0, y0, x1, y1, c, wd = 1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (let a = 0; a < wd; a++) set(x + a, y, c); } };
  const kneel = pose === 'kneel', dy = kneel ? 4 : 0, hem = kneel ? 34 : 36, sh = 13 + dy;
  for (const s of [-1, 1]) {                               // wings: blue feathers with ivory barbs and an indigo edge
    const cx = 11.5 + s * 6.3, cy = 20 + dy;
    ell(cx, cy, 4.8, 9.5, 9, (x, y) => { const e = (x - cx) ** 2 / 23 + (y - cy) ** 2 / 90; return e > 0.78 ? true : (x + y * 2 + 40) % 3 !== 0; });
    ell(cx, cy, 4.8, 9.5, 3, (x, y) => (x - cx) ** 2 / 23 + (y - cy) ** 2 / 90 > 0.8);
  }
  ell(11.5, 7 + dy, 4.7, 4.7, 5);                          // halo
  for (let y = sh; y <= hem; y++) { const hw = 3.4 + (y - sh) / (hem - sh) * (kneel ? 4.2 : 2.4); for (let x = Math.ceil(11.5 - hw); x <= 11.5 + hw; x++) set(x, y, Math.abs(x - 11.5) < 1 ? 1 : 2); }
  for (let x = 8; x <= 15; x++) set(x, 21 + dy, 5);         // belt
  ell(11.5, 7.7 + dy, 2.7, 3.1, 7); ell(11.5, 8.6 + dy, 2.1, 2.3, 6);   // hair and a blank, featureless face
  if (pose === 'trumpet') { line(8.5, sh + 1, 7.5, sh + 9, 1, 2); line(14.5, sh + 1, 18, 10 + dy, 1, 2); line(13, 9 + dy, 21, 4 + dy, 5, 1); ell(21.5, 3.4 + dy, 1.7, 2.3, 5); }
  else if (pose === 'raise') { line(8.5, sh + 1, 4.5, 6 + dy, 1, 2); line(14.5, sh + 1, 18.5, 6 + dy, 1, 2); ell(4.2, 5 + dy, 1.1, 1.1, 6); ell(19.2, 5 + dy, 1.1, 1.1, 6); }
  else { const ty = (kneel ? 22 : 19) + dy; line(8.5, sh + 1, 11, ty, 1, 2); line(14.5, sh + 1, 12, ty, 1, 2); ell(11.5, ty + 0.4, 1.2, 1.4, 6); }
  if (!kneel) { set(10, hem + 1, 7); set(13, hem + 1, 7); }
  for (let i = 0; i < 24; i++) { set(i, 0, i === 0 || i === 23 ? 5 : 10); set(i, 39, i === 0 || i === 23 ? 5 : 10); }
  for (let j = 1; j < 39; j++) { set(0, j, 10); set(23, j, 10); }
  return g;
}
function angelTexture(pose) {
  const c = 16, S = 640, px0 = 8 * c, cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = cv.height = hv.width = hv.height = S;
  const x = cv.getContext('2d'), h = hv.getContext('2d'), g = angelGrid(pose), r = rng(pose.length * 7 + 3);
  x.fillStyle = '#e8dcc4'; x.fillRect(0, 0, S, S); h.fillStyle = '#303030'; h.fillRect(0, 0, S, S);
  const brick = (bx, by, col) => {
    const v = 0.9 + r() * 0.2, p = ANGEL_COL[col], q = 200 + r() * 40 | 0;
    x.fillStyle = `rgb(${p[0] * v | 0},${p[1] * v | 0},${p[2] * v | 0})`; x.fillRect(bx + 1, by + 1, c - 2, c - 2); h.fillStyle = `rgb(${q},${q},${q})`; h.fillRect(bx + 1, by + 1, c - 2, c - 2);
  };
  for (let y = 0; y < 40; y++) { const sh = (y & 1) * c / 2; for (let k = -1; k < 24; k++) brick(px0 + k * c + sh, y * c, k < 0 ? 0 : g[y][k]); }   // staggered coursing
  for (let y = 0; y < 40; y++) for (let k = 0; k < 9; k++) { brick(k * c - c + (y & 1) * c / 2, y * c, 0); brick(px0 + 24 * c + k * c + (y & 1) * c / 2, y * c, 0); }
  x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = x.createPattern(glassNoise(), 'repeat'); x.fillRect(0, 0, S, S); x.restore();
  const hd = h.getImageData(0, 0, S, S).data, N = new Uint8ClampedArray(S * S * 4), H = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { H[i] = hd[i * 4] / 255; N[i * 4 + 2] = 235; N[i * 4 + 3] = 255; }
  normalFromHeight(H, N, S, 3);
  const t = canvasTex(cv, true, 4); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return { map: t, nrm: dataTex(N, S, S, false, 4, false) };
}
// wall panels: aisle walls (one per bay), the aisle east walls, the west wall beside the portal
function buildAngels() {
  const quad = (d, W, n, u, v, w, h) => {
    const G = GEO.angel[d], q = (a, b, s, t) => G.vert(...W(a, b, 0.05).toArray(), ...n.toArray(), s, t);
    G.quad(q(u - w / 2, v, 0.2, 0), q(u + w / 2, v, 0.8, 0), q(u + w / 2, v + h, 0.8, 1), q(u - w / 2, v + h, 0.2, 1));
  };
  for (const sg of [-1, 1]) {
    for (let i = 0; i < TB; i++) quad((i + (sg > 0 ? 0 : 2)) % 4, (a, b, d) => V3(sg * (AX - d), b, ZE + (i + 0.5) * BAY + sg * a), V3(-sg, 0, 0), (i & 1 ? 1 : -1) * 2.45, 3.9, 1.32, 2.2);
    quad(sg > 0 ? 1 : 3, (a, b, d) => V3(sg * 8.75 + a, b, ZE + d), V3(0, 0, 1), 0, 3.6, 2.4, 4.0);
    for (let i = 0; i < TB; i++) for (const u of [-2.45, 2.45]) quad((i + (sg > 0 ? 1 : 3)) % 4, (a, b, d) => V3(sg * (AX - d), b, ZE + (i + 0.5) * BAY + sg * a), V3(-sg, 0, 0), u, TR0 + 1.3, 1.32, 2.2);
    quad(sg > 0 ? 2 : 0, (a, b, d) => V3(sg * 3.9 - a, b, Z0 - d), V3(0, 0, -1), 0, 5.6, 2.64, 4.4);
  }
  return ['pray', 'kneel', 'trumpet', 'raise'].map(angelTexture);
}
// gold stencil friezes under the triforium and clerestory string courses
function friezeTexture() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = '#39406e'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#d2a84a'; c.fillRect(0, 0, 512, 5); c.fillRect(0, 59, 512, 5);
  for (let k = 0; k < 4; k++) {
    const cx = 64 + k * 128, cy = 32; c.fillStyle = '#d2a84a'; c.beginPath();
    if (k & 1) { c.moveTo(cx, cy - 20); c.lineTo(cx + 26, cy); c.lineTo(cx, cy + 20); c.lineTo(cx - 26, cy); }
    else for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + TAU / 8; c.moveTo(cx + Math.cos(a) * 9 + 9, cy + Math.sin(a) * 9); c.arc(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 9, 0, TAU); }
    c.fill(); c.fillStyle = k & 1 ? '#a8463c' : '#e8dcc0'; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill();
    c.fillStyle = '#d2a84a'; for (const dx of [-48, 48]) { c.beginPath(); c.arc(cx + dx, cy, 4, 0, TAU); c.fill(); }
  }
  return canvasTex(cv, true, 4);
}
function buildFriezes() {
  for (const sg of [-1, 1]) for (const [y0, y1] of [[TR0 - 0.8, TR0 - 0.38], [TR1 + 0.48, TR1 + 0.84]]) {
    const G = GEO.frieze, x = sg * (WX0 - 0.05), q = (zz, yy, s, t) => G.vert(x, yy, zz, -sg, 0, 0, s, t);
    for (let z = ZE; z < Z0 - 0.01; z += BAY) { const a = q(z, y0, 0, 0), b = q(z + BAY, y0, 3.5, 0), c = q(z + BAY, y1, 3.5, 1), d = q(z, y1, 0, 1); if (sg > 0) G.quad(a, b, c, d); else G.quad(b, a, d, c); }
  }
}
// painted spiral bands for the pier shafts
function spiralTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), img = c.createImageData(S, S), d = img.data, cols = [[150, 74, 66], [222, 206, 174], [70, 76, 118], [222, 206, 174]], r = rng(5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const s = ((x / S * 2 + y / S * 4) % 1) * 4, p = cols[Math.floor(s) % 4], e = Math.min(1, Math.min(s % 1, 1 - s % 1) * 14), v = (0.9 + r() * 0.1) * (0.78 + 0.22 * e), i = (y * S + x) * 4;
    d[i] = p[0] * v; d[i + 1] = p[1] * v; d[i + 2] = p[2] * v; d[i + 3] = 255;
  }
  c.putImageData(img, 0, 0); const t = canvasTex(cv, true, 4); t.repeat.set(1, 2); return t;
}
