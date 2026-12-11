import { chromium } from 'playwright';
const [, , url, out] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1800, height: 1800 } });
p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('ERR', m.text()));
await p.goto(url); await p.waitForFunction('window.DONE===true', null, { timeout: 60000 });
await (await p.$('canvas')).screenshot({ path: out }); await b.close();
