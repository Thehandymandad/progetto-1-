// Fotografa gli styleframe con Playwright: node shoot.cjs [1 2 ...] [--sheet]
// Serve la radice del progetto via HTTP (i moduli ES non si caricano da file://).
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "../../../../..");
const OUT = path.resolve(__dirname, "..");
const NAMES = { 0: "00_extra_icona_whatsapp", 1: "01_apri_whatsapp", 2: "02_io_sono_luca", 3: "03_fatto_spunte_blu", 4: "04_apri_claude", 5: "05_vieni_qui_con_me",
  6: "06_ora_vedrai_whatsapp", 7: "07_climax_excel" };
const LABELS = { 0: "extra · 0,30 s · icona WhatsApp 300 px", 1: "1 · 1,45 s · Apri WhatsApp e scrivi:", 2: "2 · 3,15 s · Io sono Luca.", 3: "3 · 4,35 s · Poi, una volta fatto,",
  4: "4 · 5,65 s · apri Claude e scrivi:", 5: "5 · 8,12 s · Ciao, adesso vieni qui con me.", 6: "6 · 9,50 s · Ora vedrai che WhatsApp",
  7: "7 · 11,40 s · si collega direttamente ad Excel." };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".cjs": "text/javascript", ".woff2": "font/woff2",
  ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json" };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
});

(async () => {
  const args = process.argv.slice(2), sheet = args.includes("--sheet");
  let shots = args.filter((a) => /^\d+$/.test(a)).map(Number); if (!shots.length && !sheet) shots = [0, 1, 2, 3, 4, 5, 6, 7];
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const rel = path.relative(ROOT, __dirname).split(path.sep).join("/");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text()); });
  page.on("pageerror", (e) => console.log("pageerror:", e.message));
  for (const n of shots) {
    await page.goto(`${base}/${rel}/index.html?shot=${n}`);
    await page.waitForFunction(() => window.__READY, null, { timeout: 60000 });
    const ready = await page.evaluate(() => window.__READY);
    if (ready !== true) { console.log(`shot ${n}: ${ready}`); continue; }
    const file = path.join(OUT, NAMES[n] + ".png");
    await page.locator("#reel").screenshot({ path: file });
    console.log("ok", file);
  }
  if (sheet) {
    const cells = Object.keys(NAMES).map((n) => `<figure><img src="/${path.relative(ROOT, OUT).split(path.sep).join("/")}/${NAMES[n]}.png?${Date.now()}"><figcaption>${LABELS[n]}</figcaption></figure>`).join("");
    const html = `<html><head><meta charset="utf-8"><style>body{margin:0;background:#141010;font:600 20px "Inter",sans-serif;color:#eee}
      .g{display:flex;gap:18px;padding:24px}figure{margin:0;width:360px}img{width:360px;height:640px;display:block;border-radius:6px}
      figcaption{margin-top:10px;height:52px;line-height:1.3}h1{margin:24px 24px 0;font-size:26px}</style></head>
      <body><h1>IMG_0695 · styleframe (Reel 1080×1920, ridotti a 1/3)</h1><div class="g">${cells}</div></body></html>`;
    fs.writeFileSync(path.join(__dirname, "_sheet.html"), html);
    await page.setViewportSize({ width: 24 * 2 + Object.keys(NAMES).length * 378 - 18, height: 800 });
    await page.goto(`${base}/${rel}/_sheet.html`);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    await page.screenshot({ path: path.join(OUT, "foglio.png"), fullPage: true });
    fs.unlinkSync(path.join(__dirname, "_sheet.html"));
    console.log("ok foglio.png");
  }
  await browser.close(); server.close();
})();
