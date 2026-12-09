// usage: node diff.mjs a.png b.png out.png [amp]   -> pixel-difference image (amplified) and statistics.
// "speckle" = pixels that differ strongly while their neighbours do not: the signature of aliasing flicker rather than parallax at edges.
import { decode, encode } from './png.mjs';
const [a, b, out, amp = '8'] = process.argv.slice(2), A = decode(a), B = decode(b), w = A.w, h = A.h, n = w * h, d = new Uint8Array(n);
let sum = 0, big = 0, speck = 0, farSum = 0, farN = 0, farBig = 0, farSpeck = 0;
for (let i = 0; i < n; i++) { d[i] = Math.max(Math.abs(A.px[i * A.bpp] - B.px[i * B.bpp]), Math.abs(A.px[i * A.bpp + 1] - B.px[i * B.bpp + 1]), Math.abs(A.px[i * A.bpp + 2] - B.px[i * B.bpp + 2])); sum += d[i]; }
const x0 = Math.floor(w * 0.35), x1 = Math.floor(w * 0.65), y0 = Math.floor(h * 0.3), y1 = Math.floor(h * 0.7);       // centre of the frame = far field
for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
  const i = y * w + x, v = d[i], nb = (d[i - 1] > 5) + (d[i + 1] > 5) + (d[i - w] > 5) + (d[i + w] > 5), s = v > 14 && nb <= 1, inFar = x >= x0 && x < x1 && y >= y0 && y < y1;
  if (v > 14) big++; if (s) speck++; if (inFar) { farSum += v; farN++; if (v > 14) farBig++; if (s) farSpeck++; }
}
console.log(`${out}\n   whole frame: mean ${(sum / n).toFixed(3)}  >14: ${(100 * big / n).toFixed(3)}%  speckle ${(10000 * speck / n).toFixed(2)} per 10k px\n   centre (far field): mean ${(farSum / farN).toFixed(3)}  >14: ${(100 * farBig / farN).toFixed(3)}%  speckle ${(10000 * farSpeck / farN).toFixed(2)} per 10k px`);
const rgb = Buffer.alloc(n * 3), k = +amp;
for (let i = 0; i < n; i++) { const v = Math.min(255, d[i] * k); rgb[i * 3] = v; rgb[i * 3 + 1] = Math.min(255, d[i] * k * 0.6); rgb[i * 3 + 2] = Math.min(255, d[i] * k * 0.3); }
encode(out, w, h, rgb);
