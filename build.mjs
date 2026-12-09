// concatenates the source parts into one self-contained HTML file
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const order = ['p00_head.html', 'p10_core.js', 'p12_tex.js', 'p20_parts.js', 'p30_nave.js', 'p32_apse.js', 'p36_paint.js', 'p37_furnish.js', 'p38_lights.js', 'p39_statues.js', 'p40_glass.js', 'p42_gallery.js', 'p43_details.js', 'p44_night.js', 'p45_gallery_art.js', 'p46_gallery_dress.js', 'p50_light.js', 'p60_post.js', 'p70_chandelier.js', 'p80_flower.js', 'p90_main.js', 'p99_tail.html'];
const html = order.map(f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8').replace(/\s+$/, '')).join('\n') + '\n';
writeFileSync(new URL('./cathedral.html', import.meta.url), html);
// the same page under the name static hosts look for
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('./dist/index.html', import.meta.url), html);
console.log('cathedral.html', html.length, 'chars', html.split('\n').length, 'lines');
