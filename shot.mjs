// Headless Chrome driver (no dependencies): node shot.mjs steps.json [width height] > run.log 2>&1
// steps: [{ "eval": "js", "wait": ms, "shot": "file.png", "save": "file.png" }]
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url)), port = 9333, profile = root + 'chrome-profile', out = root + 'shots';
mkdirSync(out, { recursive: true });
const steps = JSON.parse(readFileSync(process.argv[2], 'utf8')), W = +(process.argv[3] || 1280), H = +(process.argv[4] || 720);
const T0 = Date.now(), stamp = () => ((Date.now() - T0) / 1000).toFixed(1) + 's';
setTimeout(() => { console.log('WATCHDOG: giving up at', stamp()); process.exit(2); }, 330000).unref();
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${W},${H}`, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const killChrome = () => { try { spawnSync('taskkill', ['/F', '/T', '/PID', String(chrome.pid)], { stdio: 'ignore' }); } catch {} };
let ws, id = 0; const pending = new Map(), logs = [];
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id, to = setTimeout(() => { pending.delete(i); rej(new Error('timeout waiting for ' + method)); }, 100000);
  pending.set(i, { res: v => { clearTimeout(to); res(v); }, rej: e => { clearTimeout(to); rej(e); } });
  ws.send(JSON.stringify({ id: i, method, params }));
});
const evalJS = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
let code = 0;
try {
  let target; for (let i = 0; i < 60 && !target; i++) { await sleep(300); try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = l.find(t => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ' ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    else if (m.method === 'Log.entryAdded') logs.push(m.params.entry.level + ' ' + m.params.entry.text);
    else if (m.method === 'Inspector.targetCrashed') logs.push('TARGET CRASHED');
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Inspector.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(root + (process.env.SHOT_HTML || 'cathedral.html')).href });
  while (!(await evalJS('!!window.__cathedral').catch(() => false))) { if (Date.now() - T0 > 150000) throw new Error('timeout waiting for scene'); await sleep(500); }
  console.log('scene ready at', stamp());
  for (const s of steps) {
    if (s.eval) {
      const v = await evalJS(s.eval);
      if (s.save) { writeFileSync(out + '/' + s.save, Buffer.from(String(v).split(',').pop(), 'base64')); console.log('saved', s.save, stamp()); }
      else if (v !== undefined && v !== null) console.log('=>', typeof v === 'string' ? v : JSON.stringify(v), stamp());
    }
    if (s.key) { const vk = { Space: 32, KeyR: 82 }[s.key], key = s.key === 'Space' ? ' ' : 'r'; await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: s.key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: s.key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); console.log('key', s.key, stamp()); }
    if (s.drag) { const [x0, y0, x1, y1] = s.drag; await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0 });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', buttons: 1, clickCount: 1 });
      for (let i = 1; i <= 8; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + (x1 - x0) * i / 8, y: y0 + (y1 - y0) * i / 8, button: 'left', buttons: 1 }); await sleep(40); }
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y: y1, button: 'left', buttons: 0, clickCount: 1 }); console.log('drag', stamp()); }
    if (s.wheel) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 360, deltaX: 0, deltaY: s.wheel }); console.log('wheel', s.wheel, stamp()); }
    if (s.wait) await sleep(s.wait);
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(out + '/' + s.shot, Buffer.from(r.data, 'base64')); console.log('shot', s.shot, stamp()); }
  }
} catch (e) { console.log('DRIVER ERROR', e.message, stamp()); code = 1; }
console.log([...new Set(logs)].slice(0, 40).join('\n'));
killChrome(); process.exit(code);
