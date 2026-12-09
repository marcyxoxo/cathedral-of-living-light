// =================================================================== dimensions (metres)
const BAYS = 9, BAY = 7.0, CHANCEL = 3;    // nave bays, bay length, chancel bays east of the nave
const TB = BAYS + CHANCEL;                 // total bays of the arcade
const NX = 6.6, WT = 1.4;                  // pier centre line, nave wall thickness
const WX0 = NX - WT / 2, WX1 = NX + WT / 2; // nave wall faces (5.9 .. 7.3)
const AX = 13.0, AWT = 0.9;                // aisle wall inner face / thickness
const Z0 = BAYS * BAY / 2;                 // +31.5 : west end of the nave (the entrance)
const ZE = -Z0 - CHANCEL * BAY;            // -52.5 : east end of the arcade, where the apse begins
const SANCT_Z = ZE + CHANCEL * BAY / 2;    // centre of the sanctuary
const ARC_Y = 8.3;                         // arcade abacus height
const TR0 = 14.3, TR1 = 20.0;              // gallery (tribune) floor / ceiling
const CL0 = 20.8, CL1 = 32.0;              // clerestory sill / apex
const VS = 25.6, VA = 34.8;                // nave vault springing / apex
const GAL = { a: 0.75, Hs: 3.7, H: 5.3 };           // gallery arch (sill at TR0): half width, springing, apex
const GALW = { a: 1.15, Hs: 3.1, H: 4.5, sill: 1.2 };  // gallery window in the outer wall
const ROSE_Y = 24.6;                              // west rose centre
const AS = 9.6, AA = 13.6;                 // aisle vault springing / apex
const CHANCEL_Y = 0.6;                     // raised sanctuary floor (3 steps)
const AISLE_HW = (AX - NX - 0.8) / 2;      // aisle vault half width (pier shaft line .. aisle wall)

const TAU = Math.PI * 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TRS = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ------------------------------------------------------------------- tileable value noise
function makeNoise(size, seed, cells) {
  const r = rng(seed), g = new Float32Array(cells * cells);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = y / size * cells, y0 = Math.floor(fy), y1 = (y0 + 1) % cells; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < size; x++) {
      const fx = x / size * cells, x0 = Math.floor(fx), x1 = (x0 + 1) % cells; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
      const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
      out[y * size + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }
  return out;
}
function fbm(size, seed, base, oct) {
  const out = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const n = makeNoise(size, seed + o * 17, base << o); for (let i = 0; i < out.length; i++) out[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}

// ------------------------------------------------------------------- geometry accumulator
class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.idx = []; this.count = 0; }
  vert(x, y, z, nx, ny, nz, u = 0, v = 0, ao = 1, t = null) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v); this.c.push(ao * (t ? t[0] : 1), ao * (t ? t[1] : 1), ao * (t ? t[2] : 1)); return this.count++; }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
  // merge a THREE.BufferGeometry, transformed by matrix m; ao = vertex occlusion (dirt) multiplier
  add(g, m = null, ao = 1) {
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, ix = g.index, col = g.attributes.color;
    const nm = m ? new THREE.Matrix3().getNormalMatrix(m) : null, v = new THREE.Vector3(), base = this.count;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i); if (nm) v.applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      if (col) this.c.push(col.getX(i), col.getY(i), col.getZ(i)); else this.c.push(ao, ao, ao);
    }
    this.count += pos.count;
    const flip = m ? m.determinant() < 0 : false, n = ix ? ix.count : pos.count;
    for (let i = 0; i < n; i += 3) {
      const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2;
      if (flip) this.idx.push(base + a, base + c, base + b); else this.idx.push(base + a, base + b, base + c);
    }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}
// axis-aligned box; skip = string of faces to omit: f(+z) k(-z) r(+x) l(-x) t(+y) b(-y)
function box(G, x0, y0, z0, x1, y1, z1, ao = 1, skip = '') {
  const f = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz) => {
    const a = G.vert(ax, ay, az, nx, ny, nz, 0, 0, ao), b = G.vert(bx, by, bz, nx, ny, nz, 1, 0, ao), c = G.vert(cx, cy, cz, nx, ny, nz, 1, 1, ao), d = G.vert(dx, dy, dz, nx, ny, nz, 0, 1, ao);
    G.quad(a, b, c, d);
  };
  if (!skip.includes('f')) f(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1);
  if (!skip.includes('k')) f(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1);
  if (!skip.includes('r')) f(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, 1, 0, 0);
  if (!skip.includes('l')) f(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0);
  if (!skip.includes('t')) f(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, 0, 1, 0);
  if (!skip.includes('b')) f(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0, -1, 0);
}

// ------------------------------------------------------------------- pointed arches
// arch of half-span a and rise h: two circular arcs. returns height at offset u from the centre line
function archY(a, h, u) {
  const c = (h * h - a * a) / (2 * a), R = a + c, x = Math.min(Math.abs(u), a);
  return Math.sqrt(Math.max(0, R * R - (x + c) * (x + c)));
}
// 2D points [u,v] from the left springing, over the apex, to the right springing
function archPts(a, h, n) {
  const c = (h * h - a * a) / (2 * a), R = a + c, th0 = Math.asin(clamp(c / R, -1, 1)), out = [];
  for (let i = 0; i <= n; i++) { const th = Math.PI / 2 + (th0 - Math.PI / 2) * i / n; out.push([c - R * Math.sin(th), R * Math.cos(th)]); }
  for (let i = n - 1; i >= 0; i--) out.push([-out[i][0], out[i][1]]);
  return out;
}
// arc of a circle (centre cx,cy radius r) from angle a0 to a1, as 2D points
function arcPts(cx, cy, r, a0, a1, n) {
  const out = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return out;
}

// ------------------------------------------------------------------- profile sweep
// Sweeps a 2D profile [[px,py],...] along a planar path (array of Vector3).
// side = unit vector normal to the path's plane; +py points to the concave side of the path (down at an arch apex).
function sweep(G, path, side, prof, ao = 1, smoothDeg = 40, tint = null) {
  const n = path.length, m = prof.length - 1, cs = Math.cos(smoothDeg * Math.PI / 180), sn = [], vn = [];
  for (let j = 0; j < m; j++) { const dx = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1], l = Math.hypot(dx, dy) || 1; sn.push([-dy / l, dx / l]); }
  for (let j = 0; j < m; j++) {
    const a = sn[j], b = j > 0 ? sn[j - 1] : null, c = j < m - 1 ? sn[j + 1] : null; let s = a, e = a;
    if (b && b[0] * a[0] + b[1] * a[1] > cs) { const x = b[0] + a[0], y = b[1] + a[1], l = Math.hypot(x, y); s = [x / l, y / l]; }
    if (c && c[0] * a[0] + c[1] * a[1] > cs) { const x = c[0] + a[0], y = c[1] + a[1], l = Math.hypot(x, y); e = [x / l, y / l]; }
    vn.push([s, e]);
  }
  const base = G.count, w = m * 2, T = new THREE.Vector3(), M = new THREE.Vector3(), span = tint ? 2 : 1; let ulen = 0;
  // with a tint every path segment gets its own pair of rings, so colour changes between voussoirs are hard edges
  for (let r = 0; r < (tint ? (n - 1) * 2 : n); r++) {
    const q = tint ? (r >> 1) + (r & 1) : r, p = path[q];
    T.subVectors(path[Math.min(n - 1, q + 1)], path[Math.max(0, q - 1)]).normalize(); M.crossVectors(side, T).normalize();
    if (q > 0) ulen += p.distanceTo(path[q - 1]);
    for (let j = 0; j < m; j++) for (let k = 0; k < 2; k++) {
      const pr = prof[j + k], nn = vn[j][k];
      G.vert(p.x + side.x * pr[0] + M.x * pr[1], p.y + side.y * pr[0] + M.y * pr[1], p.z + side.z * pr[0] + M.z * pr[1],
        side.x * nn[0] + M.x * nn[1], side.y * nn[0] + M.y * nn[1], side.z * nn[0] + M.z * nn[1], ulen, k, ao, tint ? tint(r >> 1, j) : null);
    }
  }
  const P = i => V3(G.p[i * 3], G.p[i * 3 + 1], G.p[i * 3 + 2]), Nn = i => V3(G.n[i * 3], G.n[i * 3 + 1], G.n[i * 3 + 2]);
  const i0 = (n - 1) >> 1, a = base + i0 * span * w, b = a + w;
  const flip = P(b).sub(P(a)).cross(P(a + 1).sub(P(a))).dot(Nn(a)) < 0;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) {
    const q = base + i * span * w + j * 2, r = q + w;
    if (flip) G.quad(q, q + 1, r + 1, r); else G.quad(q, r, r + 1, q + 1);
  }
}

// insert points so that no segment is longer than maxLen (keeps voussoirs evenly sized); works for 2D and 3D points
function subdivide(pts, maxLen) {
  const vec = !!pts[0].isVector3, P = vec ? pts.map(p => [p.x, p.y, p.z]) : pts, out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(...b.map((v, k) => v - a[k])) / maxLen));
    for (let k = 1; k <= n; k++) out.push(b.map((v, q) => a[q] + (v - a[q]) * k / n));
  }
  return vec ? out.map(p => V3(p[0], p[1], p[2])) : out;
}
