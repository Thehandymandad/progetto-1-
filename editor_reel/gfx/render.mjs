import { chromium } from 'playwright';
import fs from 'fs';
const [,, outDir, ...ts] = process.argv;
fs.mkdirSync(outDir,{recursive:true});
const b = await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>{ if(m.type()==='error') console.log('ERR',m.text()); });
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://127.0.0.1:8765/index.html');
await p.waitForFunction('window.READY===true',null,{timeout:60000});
let frames;
if (ts[0]==='all'){ const dur=await p.evaluate('window.DUR'); const n=Math.round(dur*30); frames=[...Array(n).keys()]; }
else frames = ts.map(s=>Math.round(parseFloat(s)*30));
const ks={};
const t0=Date.now();
for (const f of frames){
  const r = await p.evaluate(t=>{const k=window.renderFrame(t);return [k,document.getElementById('out').toDataURL('image/png')];}, f/30);
  ks[f]=r[0];
  fs.writeFileSync(`${outDir}/${String(f).padStart(4,'0')}.png`, Buffer.from(r[1].split(',')[1],'base64'));
}
fs.writeFileSync(`${outDir}/k.json`, JSON.stringify(ks));
console.log('frames',frames.length,'sec',(Date.now()-t0)/1000);
await b.close();
