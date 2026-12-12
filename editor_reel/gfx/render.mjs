// Esegue il motore in Chromium headless e salva un PNG trasparente per fotogramma.
// Uso: node render.mjs <cartella_uscita> all|<t1> <t2> …   (variabili: PLAN, SCENES, FORMAT, PORT, FPS)
// Scrive anche k.json (quanto è aperto lo split), layout.json, sfx.json, scenes_timing.json e, nei layout a inquadrature
// (YouTube), cam.json: per fotogramma la scheda del volto {x,y,w,h,r,a,c,z} che comp.py usa per portarci il video.
import { chromium } from 'playwright';
import fs from 'fs';
import os from 'os';
const [, , outDir, ...ts] = process.argv;
const FPS = +(process.env.FPS || 30), PORT = process.env.PORT || 8765;
fs.mkdirSync(outDir, { recursive: true });
const qs = new URLSearchParams({ plan: process.env.PLAN || 'plan.json', scenes: process.env.SCENES || 'scenes.json', ...(process.env.FORMAT ? { format: process.env.FORMAT } : {}) });
const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1920 } });
let errors = 0;
p.on('console', m => { if (m.type() === 'error') { errors++; console.log('ERR', m.text()); } });
p.on('pageerror', e => { errors++; console.log('PAGEERR', e.message); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?${qs}`);
await p.waitForFunction('window.READY===true || window.READY_ERROR', null, { timeout: 120000 });
if (await p.evaluate('window.READY_ERROR')) { console.log('motore fermo'); await b.close(); process.exit(1); }
const info = await p.evaluate(() => ({ dur: window.DUR, layout: window.LAYOUT, sfx: window.SFX, splits: window.SPLITS, scenes: window.SCENES, shots: window.SHOTS }));
fs.writeFileSync(`${outDir}/layout.json`, JSON.stringify(info.layout));
fs.writeFileSync(`${outDir}/sfx.json`, JSON.stringify(info.sfx, null, 0));
fs.writeFileSync(`${outDir}/scenes_timing.json`, JSON.stringify({ dur: info.dur, splits: info.splits, scenes: info.scenes, ...(info.shots ? { shots: info.shots } : {}) }, null, 1));
if (ts[0] === 'info') { console.log(JSON.stringify({ splits: info.splits, scenes: info.scenes }, null, 1)); await b.close(); process.exit(0); }
let frames;
if (ts[0] === 'all') { const n = Math.round(info.dur * FPS); frames = [...Array(n).keys()]; }
else if (ts[0] === 'scenes') { // 3 fotogrammi per scena: appena entrata, a metà, prima dell'uscita
  const set = new Set(); for (const s of info.scenes) for (const t of [s.t0 + 0.5, (s.t0 + s.tOut) / 2, s.tOut - 0.05]) if (t > 0 && t < info.dur) set.add(Math.round(t * FPS));
  frames = [...set].sort((a, b) => a - b); }
else frames = ts.map(s => Math.round(parseFloat(s) * FPS));
const ks = {}, cams = {}; const t0 = Date.now(); let empty = 0;
// Fotogrammi divisi in blocchi contigui tra più pagine (WORKERS, default = core disponibili, max 6):
// il motore è una funzione pura del tempo, quindi ogni pagina può partire da metà video.
const NW = Math.max(1, Math.min(+(process.env.WORKERS || os.cpus().length), 6, Math.ceil(frames.length / 30)));
const shot = async (pg, f) => {
  // un fotogramma vuoto (window.FRAME_EMPTY) non si codifica in PNG: comp.py lo tratta come senza grafica
  const r = await pg.evaluate(t => { const k = window.renderFrame(t); return [k, window.FRAME_EMPTY ? null : document.getElementById('out').toDataURL('image/png'), window.CAM || null]; }, f / FPS);
  ks[f] = r[0]; if (r[2]) cams[f] = r[2];
  if (r[1]) fs.writeFileSync(`${outDir}/${String(f).padStart(5, '0')}.png`, Buffer.from(r[1].split(',')[1], 'base64')); else empty++;
};
const openPage = async () => {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1920 } }); const pg = await ctx.newPage();
  pg.on('console', m => { if (m.type() === 'error') { errors++; console.log('ERR', m.text()); } });
  pg.on('pageerror', e => { errors++; console.log('PAGEERR', e.message); });
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?${qs}`);
  await pg.waitForFunction('window.READY===true || window.READY_ERROR', null, { timeout: 120000 });
  return pg;
};
const per = Math.ceil(frames.length / NW); let done = 0;
await Promise.all([...Array(NW).keys()].map(async w => {
  const part = frames.slice(w * per, (w + 1) * per); if (!part.length) return;
  const pg = w === 0 ? p : await openPage();
  for (const f of part) { await shot(pg, f); if (++done % 150 === 0) console.log(`frame ${done}/${frames.length}`); }
}));
fs.writeFileSync(`${outDir}/k.json`, JSON.stringify(ks));
if (Object.keys(cams).length) fs.writeFileSync(`${outDir}/cam.json`, JSON.stringify(cams));
console.log('frames', frames.length, 'vuoti', empty, 'sec', (Date.now() - t0) / 1000, 'errori', errors);
await b.close();
