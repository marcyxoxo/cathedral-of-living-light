// usage: node mksteps.mjs name view1 view2 ...  -> writes steps.json.  view: label=x,y,z,yaw,pitch | stat=K[,off,dist] (statue K seen from the front, flower hidden)
import { writeFileSync } from 'node:fs';
const [name, ...views] = process.argv.slice(2), steps = [{ wait: 500 }];
for (const v of views) {
  const [n, rest] = v.split('='); let ev;
  if (rest.startsWith('stat')) {
    const [k, off = 40, dist = 5.2, cy = 3.3, cp = 0.1] = rest.slice(4).split(',').filter(s => s !== '').map(Number), a = Math.PI / 4 + k * Math.PI / 2, d = a + Math.PI + off * Math.PI / 180;
    const sx = Math.cos(a) * 4.4, sz = -42 + Math.sin(a) * 4.4, cx = sx + Math.cos(d) * dist, cz = sz + Math.sin(d) * dist;
    ev = `(()=>{const c=window.__cathedral; c.SEQ.k=1; c.applySequence(1); c.flower.B.t=1; c.flower.B.last=-1; c.chand.capture(c.renderer); c.CAM.auto=false; c.flower.objs.forEach(o=>o.visible=false); c.flower.light.intensity=0; c.CAM.pos.set(${cx.toFixed(2)},${cy},${cz.toFixed(2)}); c.CAM.tz=${cz.toFixed(2)}; c.CAM.tyaw=${(Math.atan2(-(sx - cx), -(sz - cz))).toFixed(3)}; c.CAM.tpitch=${cp}; c.CAM.pitch=${cp}; return 1;})()`;
  } else { const [x, y, z, yaw = 0, pitch = 0] = rest.split(',').map(Number); ev = `(()=>{const c=window.__cathedral; c.SEQ.k=1; c.applySequence(1); c.chand.capture(c.renderer); c.CAM.auto=false; c.CAM.pos.set(${x},${y},${z}); c.CAM.tz=${z}; c.CAM.tyaw=${yaw}; c.CAM.tpitch=${pitch}; c.CAM.pitch=${pitch}; return 1;})()`; }
  steps.push({ eval: ev }, { wait: 1500 }, { shot: `${name}_${n}.png` });
}
writeFileSync('steps.json', JSON.stringify(steps));
