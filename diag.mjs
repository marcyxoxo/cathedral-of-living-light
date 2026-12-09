// usage: node diag.mjs <prefix>  -> steps.json: for the west view, A/B pairs (0.002 m sideways, time frozen) with one render feature switched off at a time
import { writeFileSync } from 'node:fs';
const [prefix, view = '0.4,1.7,30,0,0.16'] = process.argv.slice(2), v = view.split(',').map(Number);
const cfg = { base: '', ao0: 'c.post.ao=0;', vol0: 'c.post.volK=0;', bloom0: 'c.post.bloom=0;', refl0: 'c.post.reflK=0;', points0: 'c.scene.traverse(o=>{ if(o.isPoints) o.visible=false; });', haze0: 'c.post.haze=0;', msaa0: '' };
const cam = (dx, extra) => `(()=>{const c=window.__cathedral; for (const id of ['title','hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } const vl = document.getElementById('veil'); if (vl) vl.remove(); c.SEQ.k=1; c.applySequence(1); c.flower.B.t=1; c.flower.B.last=-1; c.chand.capture(c.renderer); c.CLOCK.frozen=true; c.CAM.auto=false; c.CAM.pos.set(${(v[0] + dx).toFixed(4)},${v[1]},${v[2]}); c.CAM.tz=${v[2]}; c.CAM.tyaw=${v[3]}; c.CAM.tpitch=${v[4]}; c.CAM.yaw=${v[3]}; c.CAM.pitch=${v[4]}; ${extra} return 1;})()`;
const steps = [{ wait: 2500 }];
for (const [k, x] of Object.entries(cfg)) steps.push({ eval: cam(0, x) }, { wait: 900 }, { shot: `${prefix}_${k}_a.png` }, { eval: cam(0.002, x) }, { wait: 900 }, { shot: `${prefix}_${k}_b.png` });
writeFileSync('steps.json', JSON.stringify(steps));
