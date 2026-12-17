// Drives headless Chrome over the DevTools protocol to take phone-sized screenshots.
//   node test/shoot.mjs <url> <outdir> <steps.json>
// Each step: {"eval": "js"} | {"shot": "name"} | {"wait": ms} | {"dark": true|false} | {"size": [w,h]}
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [url, outdir, stepsFile] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, '--user-data-dir=/tmp/work/chrome-prof-' + port, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const pending = new Map(); const logs = [];
try {
  let tabs;
  for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); } }
  const page = tabs.find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  });
  const send = (method, params = {}) => new Promise(r => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  let W = 390, H = 844;
  const metrics = () => send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await metrics();
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await send('Page.navigate', { url });
  await sleep(1500);
  for (const s of steps) {
    if (s.size) { [W, H] = s.size; await metrics(); await sleep(300); }
    if (s.offline !== undefined) { await send('Network.enable'); await send('Network.emulateNetworkConditions', { offline: !!s.offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await sleep(200); }
    if (s.reload) { await send('Page.reload', { ignoreCache: false }); await sleep(s.reload); }
    if (s.dark !== undefined) { await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: s.dark ? 'dark' : 'light' }] }); await sleep(300); }
    if (s.eval) { const r = await send('Runtime.evaluate', { expression: s.eval, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) logs.push('EVAL ERROR: ' + JSON.stringify(r.result.exceptionDetails.exception?.description)); else if (r.result?.result?.value !== undefined) logs.push('= ' + JSON.stringify(r.result.result.value)); await sleep(s.after ?? 400); }
    if (s.wait) await sleep(s.wait);
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!s.full }); fs.writeFileSync(path.join(outdir, s.shot + '.png'), Buffer.from(r.result.data, 'base64')); }
  }
} catch (e) { logs.push('DRIVER ERROR: ' + e.stack); }
finally { console.log(logs.join('\n')); try { ws.close(); } catch { } chrome.kill('SIGKILL'); }
