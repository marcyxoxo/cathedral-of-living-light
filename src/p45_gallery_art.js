// =================================================================== gallery art: painted canvases, tapestries and sculpture models
// eight small scenes painted from shapes (each a CanvasTexture)
function galleryPaintings() {
  const mk = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); return canvasTex(cv, true, 8); };
  const sky = (c, w, h, stops) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  return [
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#1d2a52'], [0.45, '#c9627a'], [0.62, '#f6c177'], [0.63, '#284a6e'], [1, '#0d1d33']]); c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(w / 2, h * 0.62, 26, Math.PI, 0); c.fill(); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(255,220,160,${0.5 - i * 0.03})`; c.fillRect(w / 2 - 30 - i * 6, h * 0.66 + i * 9, 60 + i * 12, 2.5); } }),      // sunrise over water
    mk(256, 384, (c, w, h) => { c.fillStyle = '#141018'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2230'; for (const x of [20, 70, 186, 236]) c.fillRect(x, 40, 16, h); c.fillStyle = '#3a2f3c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 60); c.quadraticCurveTo(w / 2, -10, 0, 60); c.fill(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,200,0.95)'); g.addColorStop(1, 'rgba(255,220,150,0.15)'); c.fillStyle = g; c.fillRect(w / 2 - 14, 20, 28, h - 20); c.fillStyle = '#e8c98a'; c.fillRect(w / 2 - 40, h - 40, 80, 12); }),      // a pillar of light in a nave
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#9fc4e6'], [1, '#e8f1f6']]); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w / 2, h * 0.5, 22, 34, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, h * 0.45); c.quadraticCurveTo(w / 2 + s * 70, h * 0.2, w / 2 + s * 108, h * 0.42); c.quadraticCurveTo(w / 2 + s * 60, h * 0.5, w / 2, h * 0.56); c.fill(); } c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(w / 2 + 4, h * 0.46); c.lineTo(w / 2 + 20, h * 0.49); c.lineTo(w / 2 + 4, h * 0.52); c.fill(); c.strokeStyle = '#6f8f6a'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, h * 0.7); c.quadraticCurveTo(w / 2 - 20, h * 0.8, w / 2 + 6, h); c.stroke(); }),      // a dove
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#f2d9b0'], [0.6, '#e9b98a'], [1, '#6d5a4a']]); c.fillStyle = '#5b6f8a'; c.beginPath(); c.moveTo(0, h * 0.7); c.lineTo(w * 0.45, h * 0.22); c.lineTo(w * 0.7, h * 0.52); c.lineTo(w * 0.85, h * 0.36); c.lineTo(w, h * 0.7); c.fill(); c.fillStyle = '#f7f3ea'; c.beginPath(); c.moveTo(w * 0.45, h * 0.22); c.lineTo(w * 0.56, h * 0.35); c.lineTo(w * 0.47, h * 0.33); c.lineTo(w * 0.4, h * 0.38); c.lineTo(w * 0.36, h * 0.32); c.fill(); c.fillStyle = '#3d4a3a'; c.fillRect(0, h * 0.7, w, h * 0.3); }),      // a mountain
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#b9d7e8'], [0.6, '#e8e2cf'], [0.61, '#2f5d7c'], [1, '#12304a']]); c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(w * 0.2, h * 0.56); c.lineTo(w * 0.8, h * 0.56); c.lineTo(w * 0.68, h * 0.66); c.lineTo(w * 0.32, h * 0.66); c.fill(); c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(w * 0.5, h * 0.2); c.lineTo(w * 0.74, h * 0.52); c.lineTo(w * 0.5, h * 0.52); c.fill(); c.fillStyle = '#d9c9a6'; c.beginPath(); c.moveTo(w * 0.48, h * 0.26); c.lineTo(w * 0.28, h * 0.52); c.lineTo(w * 0.48, h * 0.52); c.fill(); c.fillStyle = '#3a2a1c'; c.fillRect(w * 0.49, h * 0.16, 3, h * 0.4); }),      // a ship
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#cfe6c8'], [1, '#5d8a52']]); c.fillStyle = '#3f6b3a'; c.fillRect(0, h * 0.62, w, h * 0.38); for (let i = 0; i < 26; i++) { const x = 14 + (i * 53) % (w - 28), y = h * 0.34 + (i * 37) % (h * 0.34); c.fillStyle = ['#e85d75', '#f2c14e', '#ffffff', '#b565a7'][i % 4]; c.beginPath(); c.arc(x, y, 7 + (i % 3) * 2, 0, 7); c.fill(); } c.strokeStyle = '#2f5a2c'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20 + i * 26, h); c.lineTo(20 + i * 26, h * 0.66); c.stroke(); } }),      // a garden
    mk(256, 384, (c, w, h) => { c.fillStyle = '#101018'; c.fillRect(0, 0, w, h); const cols = ['#b3122c', '#1748c4', '#0e8748', '#e6951e', '#6b2ca6', '#18a39c']; for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) { const x = i * 32 + (j & 1) * 16, y = j * 32; c.fillStyle = cols[(i * 3 + j * 5) % 6]; c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x + 16, y); c.lineTo(x + 32, y + 16); c.lineTo(x + 16, y + 32); c.closePath(); c.fill(); c.strokeStyle = '#0a0806'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#f1c132'; c.beginPath(); c.arc(w / 2, h * 0.4, 40, 0, 7); c.fill(); }),      // abstract stained glass
    mk(256, 384, (c, w, h) => { sky(c, w, h, [[0, '#22304a'], [1, '#0c1220']]); c.fillStyle = '#f4efe2'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.3 + ((i * 7) % 10) / 14; c.fillRect((i * 67) % w, (i * 97) % (h * 0.6), 2, 2); } c.globalAlpha = 1; c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(w * 0.66, h * 0.2, 26, 0, 7); c.fill(); c.fillStyle = '#22304a'; c.beginPath(); c.arc(w * 0.72, h * 0.18, 24, 0, 7); c.fill(); c.fillStyle = '#1a2233'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.7); c.lineTo(w * 0.3, h * 0.56); c.lineTo(w * 0.62, h * 0.72); c.lineTo(w, h * 0.6); c.lineTo(w, h); c.fill(); })      // moonlit hills
  ];
}
// three large woven tapestries: deep red, gold and blue, with an ornate border and a central device
function galleryTapestries() {
  const mk = (field, device) => {
    const W = 384, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = field; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 14; c.strokeRect(16, 16, W - 32, H - 32); c.strokeStyle = '#1d2f5c'; c.lineWidth = 6; c.strokeRect(34, 34, W - 68, H - 68);
    c.fillStyle = '#c9a24a'; for (let k = 0; k < 12; k++) { for (const [x, y] of [[16 + k * 32, 16], [16 + k * 32, H - 16], [16, 16 + k * 53], [W - 16, 16 + k * 53]]) { c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 7, y); c.lineTo(x, y + 7); c.lineTo(x - 7, y); c.fill(); } }
    device(c, W, H);
    c.globalAlpha = 0.1; c.fillStyle = '#000'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1); c.globalAlpha = 1;                       // weave
    return canvasTex(cv, true, 8);
  };
  return [
    mk('#6e1420', (c, W, H) => { c.fillStyle = '#7a4a22'; c.fillRect(W / 2 - 12, H * 0.3, 24, H * 0.5); c.fillStyle = '#2f5a34'; for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 120 * Math.sqrt((i + 0.5) / 40); c.beginPath(); c.ellipse(W / 2 + Math.cos(a) * r, H * 0.4 + Math.sin(a) * r * 1.2, 22, 12, a, 0, 7); c.fill(); } c.fillStyle = '#c9a24a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(W / 2 + Math.cos(i * 0.785) * 90, H * 0.4 + Math.sin(i * 0.785) * 108, 7, 0, 7); c.fill(); } }),      // tree of life
    mk('#1d2f5c', (c, W, H) => { c.fillStyle = '#c9a24a'; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, l = i & 1 ? 150 : 110; c.beginPath(); c.moveTo(W / 2 + Math.cos(a - 0.1) * 50, H * 0.42 + Math.sin(a - 0.1) * 50); c.lineTo(W / 2 + Math.cos(a) * l, H * 0.42 + Math.sin(a) * l); c.lineTo(W / 2 + Math.cos(a + 0.1) * 50, H * 0.42 + Math.sin(a + 0.1) * 50); c.fill(); } c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(W / 2, H * 0.42, 56, 0, 7); c.fill(); c.fillStyle = '#6e1420'; c.beginPath(); c.arc(W / 2, H * 0.42, 30, 0, 7); c.fill(); c.fillStyle = '#c9a24a'; c.fillRect(W / 2 - 90, H * 0.72, 180, 10); c.fillRect(W / 2 - 60, H * 0.76, 120, 10); }),      // sun in splendour
    mk('#5a3a1c', (c, W, H) => { c.fillStyle = '#1d2f5c'; c.beginPath(); c.moveTo(W / 2 - 100, H * 0.24); c.lineTo(W / 2 + 100, H * 0.24); c.lineTo(W / 2 + 100, H * 0.56); c.quadraticCurveTo(W / 2, H * 0.78, W / 2 - 100, H * 0.56); c.fill(); c.strokeStyle = '#c9a24a'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#e8dcc0'; for (const [x, y] of [[0, -50], [-52, 10], [52, 10]]) { c.beginPath(); c.ellipse(W / 2 + x, H * 0.42 + y, 16, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W / 2 + x - 18, H * 0.42 + y + 14, 14, 24, -0.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(W / 2 + x + 18, H * 0.42 + y + 14, 14, 24, 0.6, 0, 7); c.fill(); } })      // shield with lilies
  ];
}
// plinth for a sculpture: base slab, die, cap, corner pilasters
function plinthGeo(w, h, d) {
  const G = new Geo();
  box(G, -w / 2 - 0.06, 0, -d / 2 - 0.06, w / 2 + 0.06, 0.12, d / 2 + 0.06, 0.9); box(G, -w / 2, 0.12, -d / 2, w / 2, h - 0.1, d / 2, 0.95);
  box(G, -w / 2 - 0.05, h - 0.1, -d / 2 - 0.05, w / 2 + 0.05, h, d / 2 + 0.05, 1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(G, sx * (w / 2 - 0.02) - 0.035, 0.12, sz * (d / 2 - 0.02) - 0.035, sx * (w / 2 - 0.02) + 0.035, h - 0.1, sz * (d / 2 - 0.02) + 0.035, 0.85);
  return G;
}
// sculpture models, each standing on y = 0 and facing +z. C: marble/limestone, B: bronze, K: dark recess. No faces anywhere.
function scSaint() { const p = statueParts('raise', 7); return { C: p.C.build(), K: p.K.build(), S: 0.42 }; }                    // hooded, faceless, robed
function scAngel() {
  const G = new Geo();
  G.add(latheGeo([[0.42, 0], [0.4, 0.1], [0.3, 0.7], [0.24, 1.15], [0.27, 1.4], [0.2, 1.55], [0.09, 1.62], [0.09, 1.7]], 20));
  G.add(new THREE.SphereGeometry(0.15, 14, 10), TRS(0, 1.84, 0.02, 0, 0, 0, 1, 1.15, 1)); G.add(new THREE.TorusGeometry(0.24, 0.018, 6, 24), TRS(0, 2.02, -0.06, 0.25, 0, 0));
  for (const s of [-1, 1]) {
    G.add(new THREE.SphereGeometry(1, 12, 10), TRS(s * 0.2, 1.25, 0.1, 0, 0, s * 0.5, 0.08, 0.3, 0.1));
    for (let i = 0; i < 4; i++) G.add(new THREE.SphereGeometry(1, 8, 8), TRS(s * (0.22 + i * 0.05), 1.3 - i * 0.3, -0.2 - i * 0.03, 0.15, 0, s * 0.25, 0.09, 0.42 - i * 0.05, 0.13));      // folded wings
  }
  return { C: G.build() };
}
function scKneel() {
  const G = new Geo();
  box(G, -0.4, 0, -0.5, 0.4, 0.22, 0.35, 0.9);
  G.add(latheGeo([[0.5, 0.22], [0.46, 0.4], [0.34, 0.8], [0.26, 1.1], [0.22, 1.3], [0.1, 1.38]], 18), TRS(0, 0, -0.05, -0.12, 0, 0));
  G.add(new THREE.SphereGeometry(0.14, 14, 10), TRS(0, 1.5, 0.1, 0.5, 0, 0, 1, 1.1, 1)); G.add(new THREE.SphereGeometry(1, 10, 8), TRS(0, 1.2, 0.3, -0.5, 0, 0, 0.07, 0.12, 0.2));
  return { C: G.build() };
}
function scVeiled() {
  const G = new Geo();
  G.add(latheGeo([[0.4, 0], [0.36, 0.2], [0.26, 0.9], [0.22, 1.3], [0.26, 1.45], [0.18, 1.56]], 20));
  G.add(latheGeo([[0.3, 1.42], [0.22, 1.62], [0.19, 1.8], [0.14, 1.95], [0.0, 2.0]], 20));
  G.add(new THREE.SphereGeometry(1, 12, 10), TRS(0, 1.72, 0.1, 0, 0, 0, 0.1, 0.14, 0.06), 0.6);
  return { C: G.build() };
}
function scBust() {
  const G = new Geo();
  G.add(latheGeo([[0.26, 0], [0.26, 0.08], [0.16, 0.14], [0.14, 1.1], [0.2, 1.18], [0.2, 1.26]], 18));
  G.add(new THREE.SphereGeometry(1, 14, 10), TRS(0, 1.42, 0, 0, 0, 0, 0.3, 0.16, 0.17)); G.add(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 12), TRS(0, 1.6, 0)); G.add(new THREE.SphereGeometry(1, 16, 12), TRS(0, 1.8, 0.01, 0, 0, 0, 0.13, 0.17, 0.15));
  return { B: G.build() };
}
function scLion() {
  const G = new Geo();
  G.add(new THREE.SphereGeometry(1, 16, 12), TRS(0, 0.42, -0.1, 0, 0, 0, 0.34, 0.3, 0.62)); G.add(new THREE.SphereGeometry(1, 14, 10), TRS(0, 0.62, 0.42, 0, 0, 0, 0.3, 0.34, 0.3)); G.add(new THREE.SphereGeometry(1, 14, 10), TRS(0, 0.86, 0.62, 0, 0, 0, 0.19, 0.19, 0.21));
  for (const s of [-1, 1]) { box(G, s * 0.2 - 0.07, 0, 0.3, s * 0.2 + 0.07, 0.3, 0.78, 0.9); box(G, s * 0.24 - 0.07, 0, -0.6, s * 0.24 + 0.07, 0.26, -0.2, 0.9); G.add(new THREE.SphereGeometry(0.06, 8, 6), TRS(s * 0.09, 1.02, 0.6)); }
  tube(G, [V3(0, 0.5, -0.7), V3(0.2, 0.3, -0.86), V3(0.34, 0.12, -0.7), V3(0.3, 0.1, -0.5)], 0.04, 6);
  return { C: G.build() };
}
function scUrn() {
  const G = new Geo();
  G.add(latheGeo([[0.2, 0], [0.26, 0.05], [0.14, 0.14], [0.3, 0.45], [0.46, 0.85], [0.44, 1.15], [0.26, 1.42], [0.17, 1.56], [0.24, 1.72], [0.27, 1.76], [0.2, 1.76]], 28));
  for (const s of [-1, 1]) G.add(new THREE.TorusGeometry(0.2, 0.035, 8, 16, Math.PI), TRS(s * 0.3, 1.42, 0, 0, 0, s * Math.PI / 2 - s * 0.5));
  return { B: G.build() };
}
function scCasket() {
  const G = new Geo(), w = 0.5, l = 1.05;
  box(G, -w - 0.06, 0, -l - 0.06, w + 0.06, 0.14, l + 0.06, 0.9); box(G, -w, 0.14, -l, w, 0.82, l, 0.95);
  G.add(new THREE.ConeGeometry(1, 0.3, 4).rotateY(Math.PI / 4).scale(0.707, 1, 1.485), TRS(0, 0.97, 0));
  for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) sweep(G, openingPts(0.14, 0.2, 0.44, 0.6, 4).slice(2).reverse().map(([u, v]) => V3(s * (w + 0.01), v, k * 0.38 + u)), V3(s, 0, 0), FRAME_PROF.map(p => [p[0] * 0.3, p[1] * 0.3]), 1, 30);
  return { C: G.build(), P: [1.1, 0.6, 2.3] };
}
