// usage: node crop.mjs in.png out.png x y w h scale  (crops and upscales a PNG using png.mjs)
import { decode, encode } from './png.mjs';
const [inp, out, X, Y, W, H, S] = process.argv.slice(2), x0 = +X, y0 = +Y, w = +W, h = +H, s = +S, A = decode(inp), ow = w * s, oh = h * s, o = Buffer.alloc(ow * oh * 3);
for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const si = ((y0 + Math.floor(y / s)) * A.w + x0 + Math.floor(x / s)) * A.bpp, di = (y * ow + x) * 3; o[di] = A.px[si]; o[di + 1] = A.px[si + 1]; o[di + 2] = A.px[si + 2]; }
encode(out, ow, oh, o);
