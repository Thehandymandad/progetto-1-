// Disegno delle UI (WhatsApp, Claude, Excel) su canvas 2D, a doppia risoluzione.
// Ogni painter riceve un contesto già scalato (unità = px logici del riquadro grafico 1080×960)
// e uno "stato" che descrive cosa si vede in quell'istante (funzione pura del tempo: la calcola scene.js).
export const FONT = '"Inter Display", sans-serif';
export const FONT_UI = '"Inter UI", sans-serif';
export const SERIF = '"Source Serif 4", "Liberation Serif", serif';

export const C = {
  waHeader: "#008069", waBody: "#EFEAE2", waBubble: "#D9FDD3", waGreen: "#00A884", waInk: "#111B21",
  waGrey: "#667781", waIcon: "#8696A0", waBlue: "#53BDEB",
  clBg: "#FAF9F5", clInk: "#3D3929", clText: "#1F1E1D", clBorder: "#E5E2D9", clPh: "#8F8A7E", clUser: "#F0EEE6", clOrange: "#D97757",
  xlGreen: "#107C41", xlGrid: "#D9D9D9", xlHead: "#F5F5F5", xlHeadTxt: "#616161", xlInk: "#1F1F1F", xlFlash: "#DFF6DD",
  neon: "#FF9A4A",
};

// ---------------------------------------------------------------- utilità
export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r);
  g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r);
  g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
  g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath();
}
function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
// icone Material (viewBox 24×24): stesse sagome che usa WhatsApp su Android
const P = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  video: "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z",
  call: "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z",
  mic: "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
  send: "M3.4 20.4l17.45-7.48c.81-.35.81-1.49 0-1.84L3.4 3.6c-.66-.29-1.39.2-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z",
  emoji: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z",
  clip: "M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z",
  camera: "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z",
};
const PATHS = {};
function icon(g, name, cx, cy, size, color, rot = 0) {
  const p = PATHS[name] || (PATHS[name] = new Path2D(P[name]));
  g.save(); g.translate(cx, cy); if (rot) g.rotate(rot); const k = size / 24; g.scale(k, k); g.translate(-12, -12);
  g.fillStyle = color; g.fill(p); g.restore();
}
// doppia spunta di WhatsApp (due "V" sovrapposte, la seconda spostata a destra)
export function drawTicks(g, x, y, w, color, stroke = 3.5) {
  const k = w / 34;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.strokeStyle = color; g.lineWidth = stroke / k; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(1.5, 11); g.lineTo(7, 16.5); g.lineTo(19, 3.5); g.stroke();
  g.beginPath(); g.moveTo(13.5, 14.2); g.lineTo(15.8, 16.5); g.lineTo(27.8, 3.5); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- scintilla di Claude
// 12 raggi che alternano lunghi/corti (1,00 / 0,72, ±8%), larghi 0,30 r alla base e 0,20 r in punta (punta tonda),
// angoli ±4°; partono dal centro e si fondono in un nucleo pieno. Stesso disegno ovunque (icona, avatar,
// finestra di Claude, testa del filo). warm = centro caldo per quando brilla sul palco scuro.
const RAYS = Array.from({ length: 12 }, (_, i) => ({
  len: (i % 2 ? 0.72 : 1.0) * (1 + (hash(i + 21) - 0.5) * 0.16),
  ang: (i / 12) * Math.PI * 2 - Math.PI / 2 + (hash(i + 3) - 0.5) * 2 * (4 * Math.PI / 180),
}));
export function drawSpark(g, cx, cy, r, color = C.clOrange, rot = 0, warm = null) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  if (warm) { const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, warm); rg.addColorStop(0.14, warm); rg.addColorStop(0.5, color); rg.addColorStop(1, color); g.fillStyle = rg; }
  else g.fillStyle = color;
  g.beginPath();
  for (const { len, ang } of RAYS) {
    const w0 = r * 0.15, w1 = r * 0.1, tip = r * len - w1;
    const c = Math.cos(ang), s_ = Math.sin(ang), px = -s_, py = c;
    g.moveTo(px * w0, py * w0);
    g.lineTo(c * tip + px * w1, s_ * tip + py * w1);
    g.arc(c * tip, s_ * tip, w1, ang + Math.PI / 2, ang - Math.PI / 2, true);
    g.lineTo(-px * w0, -py * w0);
    g.closePath();
  }
  g.fill();
  g.restore();
}

// ---------------------------------------------------------------- WhatsApp
// carta da parati con i disegnini (seminata, tenue)
function doodles(g, x0, y0, w, h) {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.strokeStyle = "rgba(120,98,66,0.075)"; g.lineWidth = 1.8; g.lineCap = "round"; g.lineJoin = "round";
  const step = 58; let n = 0;
  for (let yy = y0 - 20; yy < y0 + h + 40; yy += step) for (let xx = x0 - 20; xx < x0 + w + 40; xx += step) {
    n++;
    const jx = (hash(n) - 0.5) * 34, jy = (hash(n + 50) - 0.5) * 34, kind = Math.floor(hash(n + 99) * 7), rot = (hash(n + 7) - 0.5) * 1.2;
    const cx = xx + jx + ((Math.floor((yy - y0) / step) % 2) * step) / 2, cy = yy + jy;
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath();
    if (kind === 0) { g.arc(0, 0, 9, 0, Math.PI * 2); }
    else if (kind === 1) { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr_ = i % 2 ? 4.5 : 11; g.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } g.closePath(); }
    else if (kind === 2) { g.arc(-7, 3, 7, Math.PI * 0.5, Math.PI * 1.5); g.arc(1, -3, 9, Math.PI, Math.PI * 1.95); g.arc(9, 3, 7, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); }
    else if (kind === 3) { g.moveTo(-3, 10); g.lineTo(-3, -10); g.lineTo(9, -13); g.lineTo(9, 7); g.moveTo(-3, 10); g.arc(-7, 10, 4, 0, Math.PI * 2); g.moveTo(9, 7); g.arc(5, 7, 4, 0, Math.PI * 2); }
    else if (kind === 4) { rr(g, -12, -9, 24, 16, 6); g.moveTo(-6, 7); g.lineTo(-9, 13); g.lineTo(0, 7); }
    else if (kind === 5) { rr(g, -11, -7, 22, 16, 4); g.moveTo(5, 1); g.arc(0, 1, 5, 0, Math.PI * 2); g.moveTo(-4, -7); g.lineTo(-2, -11); g.lineTo(3, -11); g.lineTo(5, -7); }
    else { g.arc(0, 0, 10, 0, Math.PI * 2); g.moveTo(-4, -3); g.arc(-4, -3, 0.8, 0, Math.PI * 2); g.moveTo(5, -3); g.arc(4, -3, 0.8, 0, Math.PI * 2); g.moveTo(5.5, 3); g.arc(0, 2, 5.5, 0.15, Math.PI - 0.15); }
    g.stroke(); g.restore();
  }
  g.restore();
}
const lerp = (a, b, k) => a + (b - a) * k;
const cl01 = (x) => Math.min(1, Math.max(0, x));
// G3-1: corpi dei testi che portano il senso, calcolati per ≥ 40 px a schermo (font × U × zoom) nei momenti di lettura:
// WhatsApp e Claude U 0,80 (zoom 1,00–1,18), Excel U 0,88 (zoom 1,03–1,045). Ora, spunte, lettere di colonna e numeri di riga
// restano decorativi.
export const FS = { waHead: 52, waField: 52, waBub: 50, clTitle: 52, clHello: 52, clField: 48, clPh: 52, clBub: 50, xl: 46 };
export const WA = { HEAD: 110, BUB_TOP: 478, BUB_H: 104, BUB_TOP_C: 126, BUB_H_C: 92 };
export function waBubbleRect(g, right, top, h) {
  g.font = `400 ${FS.waBub}px ${FONT_UI}`; const tw = g.measureText("Io sono Luca.").width;
  g.font = `400 34px ${FONT_UI}`; const mw = g.measureText("9:41").width;
  const w = 26 + tw + 22 + mw + 8 + 44 + 18;
  return { x: right - w, y: top, w, h };
}
// sagoma della bolla (angolo alto a destra vivo con la codina), allargata di `o` px, come polilinea che parte
// dal centro del lato basso e gira in senso orario sullo schermo: serve sia a disegnare che a far correre la scintilla
export function bubbleOutline(b, o = 0) {
  const { x, y, w, h } = b, r = 16 + o, X0 = x - o, Y0 = y - o, X1 = x + w + o, Y1 = y + h + o, pts = [];
  const line = (ax, ay, bx, by, n = 8) => { for (let i = 1; i <= n; i++) pts.push([lerp(ax, bx, i / n), lerp(ay, by, i / n)]); };
  const arc = (cx, cy, a0, a1, n = 10) => { for (let i = 1; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const quad = (ax, ay, qx, qy, bx, by, n = 8) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * ax + 2 * u * t * qx + t * t * bx, u * u * ay + 2 * u * t * qy + t * t * by]); } };
  const D = Math.PI / 180;
  pts.push([x + w / 2, Y1]);
  line(x + w / 2, Y1, X0 + r, Y1); arc(X0 + r, Y1 - r, 90 * D, 180 * D);
  line(X0, Y1 - r, X0, Y0 + r); arc(X0 + r, Y0 + r, 180 * D, 270 * D);
  const tx = x + w + 12 + o * 0.6, ex = x + w + 13 + o * 0.9, ey = y + 6 - o * 0.2;
  line(X0 + r, Y0, tx, Y0, 16);
  quad(tx, Y0, x + w + 17 + o * 1.2, Y0 + 1, ex, ey, 5);
  quad(ex, ey, x + w + 4 + o, y + 16 + o * 0.3, X1, y + 24 + o * 0.5, 6);
  line(X1, y + 24 + o * 0.5, X1, Y1 - r); arc(X1 - r, Y1 - r, 0, 90 * D);
  line(X1 - r, Y1, x + w / 2, Y1);
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1] };
}
export function outlineAt(O, p) { // punto della polilinea alla frazione p della lunghezza
  const d = cl01(p) * O.total; let i = 1; while (i < O.len.length - 1 && O.len[i] < d) i++;
  const k = (d - O.len[i - 1]) / Math.max(1e-6, O.len[i] - O.len[i - 1]);
  return [lerp(O.pts[i - 1][0], O.pts[i][0], k), lerp(O.pts[i - 1][1], O.pts[i][1], k)];
}
function polyTo(g, O, p) {
  const d = cl01(p) * O.total; g.beginPath(); g.moveTo(O.pts[0][0], O.pts[0][1]);
  for (let i = 1; i < O.pts.length; i++) { if (O.len[i] <= d) g.lineTo(O.pts[i][0], O.pts[i][1]); else { const q = outlineAt(O, p); g.lineTo(q[0], q[1]); break; } }
  if (p >= 1) g.closePath();
}
function bubbleFill(g, b) { const O = bubbleOutline(b, 0); polyTo(g, O, 1); }
// bolla di WhatsApp completa (usata nella chat e per la copia che scende nel climax)
export function drawWABubble(g, b, s = {}) {
  g.save();
  g.shadowColor = "rgba(11,20,26,0.16)"; g.shadowBlur = 3; g.shadowOffsetY = 2;
  g.fillStyle = C.waBubble; bubbleFill(g, b); g.fill();
  g.shadowColor = "transparent";
  g.fillStyle = C.waInk; g.font = `400 ${FS.waBub}px ${FONT_UI}`; g.textBaseline = "alphabetic";
  g.fillText("Io sono Luca.", b.x + 26, b.y + b.h / 2 + 18);
  g.font = `400 34px ${FONT_UI}`; g.fillStyle = C.waGrey;
  const mw = g.measureText("9:41").width, tx = b.x + b.w - 18 - 44;
  g.fillText("9:41", tx - 8 - mw, b.y + b.h - 15);
  // spunte: grigie all'invio, blu quando il messaggio è letto (pop ×1,4 → 1)
  const tk = s.ticks === "blue" ? C.waBlue : C.waIcon, pop = s.tickPop || 1;
  g.save(); g.translate(tx + 22, b.y + b.h - 27); g.scale(pop, pop); drawTicks(g, -22, -12, 44, tk); g.restore();
  g.restore();
}
// contorno al neon arancio che segue la bolla (codina compresa) a 8 px; p = quota disegnata, k = intensità del bagliore
export function neonBubble(g, b, p = 1, k = 1) {
  if (p <= 0.001) return;
  const O = bubbleOutline(b, 8);
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  polyTo(g, O, p);
  // k < 1: il bagliore cala e il tratto si assottiglia (resta secondario); k > 1 non si usa mai
  g.globalAlpha = k * k; g.strokeStyle = C.neon; g.shadowColor = C.neon; g.shadowBlur = 24 * k; g.lineWidth = 6 * k; g.stroke();
  g.shadowBlur = 8; g.stroke();
  g.globalAlpha = k; g.shadowBlur = 0; g.strokeStyle = k < 0.99 ? "#FFC79A" : "#FFE9D4"; g.lineWidth = 2.2; g.stroke();
  g.restore();
}
// stato WhatsApp:
// { phA, cursor, typed, btnSend, btnPress, bubble (bool), sendP (0..1+, la bolla sale dal campo), ticks, tickPop,
//   outline (0..1), outlineK, compact (0..1: la finestra si accorcia, sparisce la barra di scrittura) }
export function drawWA(g, W, H, s) {
  const HEAD = WA.HEAD, c = s.compact || 0;
  g.fillStyle = C.waBody; g.fillRect(0, 0, W, H);
  doodles(g, 0, HEAD, W, 760 - HEAD);
  // intestazione
  g.fillStyle = C.waHeader; g.fillRect(0, 0, W, HEAD);
  icon(g, "back", 72, HEAD / 2, 40, "#fff");
  const ax = 140, ay = HEAD / 2;
  g.beginPath(); g.arc(ax, ay, 32, 0, Math.PI * 2); g.fillStyle = C.clOrange; g.fill();
  drawSpark(g, ax, ay, 19, "#FFFFFF");
  g.fillStyle = "#fff"; g.font = `600 ${FS.waHead}px ${FONT_UI}`; g.textBaseline = "middle"; g.fillText("Claude", 190, ay + 2);
  icon(g, "video", W - 196, ay, 40, "#fff"); icon(g, "call", W - 120, ay, 36, "#fff");
  for (const d of [-11, 0, 11]) { g.beginPath(); g.arc(W - 50, ay + d, 3.6, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); }
  // barra di scrittura (sparisce quando la finestra si accorcia)
  const BY = H - 112, BH = 92, BW = W - 16 - 16 - 92 - 12, barA = cl01(1 - c * 2.2);
  const tx = 104, ty = BY + BH / 2;
  let b = null;
  if (s.bubble) {
    const top = lerp(WA.BUB_TOP, WA.BUB_TOP_C, c), h = lerp(WA.BUB_H, WA.BUB_H_C, c);
    b = waBubbleRect(g, W - 34, top, h);
    const sp = s.sendP ?? 1;
    if (sp < 1 || sp > 1) { // la bolla sale dal campo di scrittura (molla: può superare 1 e tornare)
      const fx = tx - 26, fy = BY + (BH - h) / 2;
      b = { ...b, x: lerp(fx, b.x, cl01(sp * 1.15)), y: lerp(fy, b.y, sp) };
    }
    g.save(); g.globalAlpha = cl01((s.sendP ?? 1) * 6); drawWABubble(g, b, s); g.restore();
    if (s.outline) neonBubble(g, b, s.outline, s.outlineK ?? 1);
  }
  if (barA > 0.01) {
    g.save(); g.globalAlpha = barA;
    g.save(); g.shadowColor = "rgba(11,20,26,0.14)"; g.shadowBlur = 4; g.shadowOffsetY = 2;
    g.fillStyle = "#fff"; rr(g, 16, BY, BW, BH, BH / 2); g.fill(); g.restore();
    icon(g, "emoji", 62, BY + BH / 2, 44, C.waIcon);
    g.textBaseline = "middle";
    if (s.typed) {
      g.fillStyle = C.waInk; g.font = `400 ${FS.waField}px ${FONT_UI}`; g.fillText(s.typed, tx, ty + 2);
      const tw = g.measureText(s.typed).width;
      if (s.cursor) { g.fillStyle = C.waGreen; g.fillRect(tx + tw + 3, ty - 30, 3.5, 60); }
    } else {
      g.save(); g.globalAlpha *= s.phA ?? 1; g.fillStyle = C.waGrey; g.font = `400 ${FS.waField}px ${FONT_UI}`; g.fillText("Messaggio", tx + (s.cursor != null ? 8 : 0), ty + 2); g.restore();
      if (s.cursor) { g.fillStyle = C.waGreen; g.fillRect(tx, ty - 30, 3.5, 60); }
    }
    icon(g, "clip", 16 + BW - (s.typed ? 50 : 112), ty, 44, C.waIcon, Math.PI / 4);
    if (!s.typed) icon(g, "camera", 16 + BW - 50, ty, 42, C.waIcon);
    const bx = W - 16 - 46, by = BY + BH / 2, press = s.btnPress || 1;
    g.save(); g.translate(bx, by); g.scale(press, press);
    g.shadowColor = "rgba(11,20,26,0.2)"; g.shadowBlur = 5; g.shadowOffsetY = 2;
    g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fillStyle = C.waGreen; g.fill(); g.shadowColor = "transparent";
    if (s.btnSend) icon(g, "send", 3, 0, 42, "#fff"); else icon(g, "mic", 0, 0, 44, "#fff");
    g.restore();
    g.restore();
  }
  return { bubble: b };
}

// ---------------------------------------------------------------- Claude (tema chiaro)
// stato: { phA, cursor, typed ("riga1\nriga2"), sendP (0..1 molla: il testo sale nella bolla), fadeP (0..1: saluto e
//          scintilla centrale svaniscono), boxP (0..1: il box si riduce), respA, respGlow, respHide }
export function drawClaude(g, W, H, s) {
  g.fillStyle = C.clBg; g.fillRect(0, 0, W, H);
  const TB = 78;
  g.strokeStyle = C.clInk; g.lineWidth = 3.2; g.lineCap = "round";
  g.beginPath(); g.moveTo(66, TB / 2 - 2); g.lineTo(96, TB / 2 - 2); g.moveTo(66, TB / 2 + 12); g.lineTo(86, TB / 2 + 12); g.stroke();
  g.fillStyle = C.clInk; g.font = `500 ${FS.clTitle}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("Claude", W / 2, TB / 2 + 8); g.textAlign = "left";
  g.save(); g.translate(W - 74, TB / 2 + 6); g.strokeStyle = C.clInk; g.lineWidth = 3; g.lineJoin = "round";
  rr(g, -15, -13, 26, 26, 6); g.stroke();
  g.beginPath(); g.moveTo(-3, 3); g.lineTo(14, -14); g.stroke(); g.restore();

  const fade = 1 - cl01(s.fadeP || 0);
  if (fade > 0.001) {
    g.save(); g.globalAlpha = fade;
    drawSpark(g, W / 2, 252, 40);
    g.fillStyle = C.clInk; g.font = `400 ${FS.clHello}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillText("Come posso aiutarti oggi?", W / 2, 376); g.textAlign = "left";
    g.restore();
  }
  // box di scrittura: grande (y 500, alto 220) → ridotto in basso (alto 116)
  const bp = cl01(s.boxP || 0), bxY = lerp(500, H - 40 - 116, bp), bxH = lerp(220, 116, bp);
  const sent = s.sendP != null && s.sendP > 0;
  composer(g, 40, bxY, W - 80, bxH, sent ? { typed: "", phA: cl01(bp * 2 - 1) } : s, bp > 0.5 ? "Rispondi a Claude…" : "Scrivi a Claude…", bp);
  if (sent) {
    // il messaggio sale dal box nella bolla beige in alto a destra
    // bolla larga quanto il testo (G3-1: corpo 50), allineata a destra
    g.font = `400 ${FS.clBub}px ${FONT_UI}`;
    const bw = Math.ceil(g.measureText("Ciao, adesso vieni qui").width) + 64, bh = 170;
    const sp = s.sendP, fx = 40, fy = 500 + 58 - 68 + 8;
    const bx = lerp(fx, W - 50 - bw, cl01(sp)), by = lerp(fy, 96, sp);
    g.save(); g.globalAlpha = cl01(sp * 5);
    g.fillStyle = C.clUser; rr(g, bx, by, bw, bh, 26); g.fill(); g.restore();
    g.fillStyle = C.clText; g.textBaseline = "alphabetic";
    g.fillText("Ciao, adesso vieni qui", bx + 32, by + 72); g.fillText("con me.", bx + 32, by + 138);
  }
  if ((s.respA || 0) > 0.001 && !s.respHide) {
    const sx = 72, sy = 300, glow = s.respGlow ?? 0.7;
    g.save(); g.globalAlpha = s.respA;
    const rg = g.createRadialGradient(sx, sy, 0, sx, sy, 72);
    rg.addColorStop(0, `rgba(255,154,74,${0.4 * glow})`); rg.addColorStop(1, "rgba(255,154,74,0)");
    g.fillStyle = rg; g.fillRect(sx - 80, sy - 80, 160, 160);
    drawSpark(g, sx, sy, 36 * (1 + 0.05 * glow), C.clOrange);
    g.restore();
  }
}
export const CL_RESP = { x: 72, y: 300 }; // dove sta la scintilla della risposta (px della faccia UI)
function composer(g, x, y, w, h, s, ph, bp) {
  g.save(); g.shadowColor = "rgba(61,57,41,0.10)"; g.shadowBlur = 18; g.shadowOffsetY = 4;
  g.fillStyle = "#fff"; rr(g, x, y, w, h, 28); g.fill(); g.restore();
  g.strokeStyle = C.clBorder; g.lineWidth = 2; rr(g, x, y, w, h, 28); g.stroke();
  const compact = bp > 0.5;
  const tx = x + 32, lineY = compact ? y + h / 2 : y + 58;
  g.textBaseline = "middle";
  if (s.typed) {
    g.fillStyle = C.clText; g.font = `400 ${FS.clField}px ${FONT_UI}`;
    const lines = s.typed.split("\n");
    lines.forEach((ln, i) => g.fillText(ln, tx, lineY + i * 60));
    const last = lines[lines.length - 1], lw = g.measureText(last).width;
    if (s.cursor) { g.fillStyle = C.clText; g.fillRect(tx + lw + 3, lineY + (lines.length - 1) * 60 - 27, 3, 54); }
  } else {
    if (s.cursor) { g.fillStyle = C.clText; g.fillRect(tx, lineY - 27, 3, 54); }
    g.save(); g.globalAlpha = s.phA ?? 1; g.fillStyle = C.clPh; g.font = `400 ${FS.clPh}px ${FONT_UI}`;
    g.fillText(ph, compact ? tx + 62 : tx + (s.cursor != null ? 10 : 0), lineY + 1); g.restore();
  }
  const px = x + 52, py = compact ? y + h / 2 : y + h - 50;
  g.strokeStyle = "#7A766A"; g.lineWidth = 2; rr(g, px - 24, py - 24, 48, 48, 14); g.stroke();
  g.lineWidth = 3.2; g.lineCap = "round"; g.beginPath(); g.moveTo(px - 10, py); g.lineTo(px + 10, py); g.moveTo(px, py - 10); g.lineTo(px, py + 10); g.stroke();
  const sx = x + w - 22 - 60, sy = compact ? y + h / 2 - 30 : y + h - 22 - 60;
  g.save(); g.globalAlpha = s.typed ? 1 : 0.45; g.fillStyle = C.clOrange; rr(g, sx, sy, 60, 60, 16); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 4.2; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(sx + 30, sy + 44); g.lineTo(sx + 30, sy + 17); g.moveTo(sx + 19, sy + 28); g.lineTo(sx + 30, sy + 17); g.lineTo(sx + 41, sy + 28); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- Excel
// stato: { filledA (0..1), timeDX (px: "9:41" che scivola in A2), selA, flash (0..1), rows }
export const XL = { TB: 66, HDR: 34, RH: 62, CW0: 56, CWA: 196, CWB: 568 };
export function drawExcel(g, W, H, s) {
  const { TB, HDR, RH, CW0, CWA, CWB } = XL, rows = s.rows || 4;
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  g.fillStyle = C.xlGreen; g.fillRect(0, 0, W, TB);
  g.fillStyle = "#fff"; g.font = `600 ${FS.xl}px ${FONT_UI}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("Messaggi WhatsApp.xlsx", W / 2 + 20, TB / 2 + 2); g.textAlign = "left";
  const gy = TB, xA = CW0, xB = CW0 + CWA, xE = CW0 + CWA + CWB, sel = s.selA || 0;
  if (s.flash) { g.fillStyle = `rgba(223,246,221,${s.flash})`; g.fillRect(xA, gy + HDR + RH, W - xA, RH); }
  g.fillStyle = C.xlHead; g.fillRect(0, gy, W, HDR); g.fillRect(0, gy, CW0, H - gy);
  if (sel) {
    g.save(); g.globalAlpha = sel;
    g.fillStyle = "#D2E8DA"; g.fillRect(xB, gy, CWB, HDR); g.fillRect(0, gy + HDR + RH, CW0, RH);
    g.fillStyle = C.xlGreen; g.fillRect(xB, gy + HDR - 3, CWB, 3); g.fillRect(CW0 - 3, gy + HDR + RH, 3, RH);
    g.restore();
  }
  g.fillStyle = "#BDBDBD"; g.beginPath(); g.moveTo(CW0 - 8, gy + HDR - 8); g.lineTo(CW0 - 8, gy + 12); g.lineTo(CW0 - 28, gy + HDR - 8); g.closePath(); g.fill();
  g.strokeStyle = C.xlGrid; g.lineWidth = 1.5; g.beginPath();
  for (const x of [xA, xB, xE]) { g.moveTo(x, gy); g.lineTo(x, H); }
  g.moveTo(0, gy + HDR); g.lineTo(W, gy + HDR);
  for (let r = 1; r <= rows; r++) { const y = gy + HDR + r * RH; g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke();
  g.font = `400 28px ${FONT_UI}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = C.xlHeadTxt; g.fillText("A", xA + CWA / 2, gy + HDR / 2 + 1);
  g.fillStyle = sel > 0.5 ? C.xlGreen : C.xlHeadTxt; g.fillText("B", xB + CWB / 2, gy + HDR / 2 + 1);
  for (let r = 1; r <= rows; r++) { g.fillStyle = sel > 0.5 && r === 2 ? C.xlGreen : C.xlHeadTxt; g.fillText(String(r), CW0 / 2, gy + HDR + (r - 0.5) * RH + 1); }
  g.textAlign = "left";
  const cy = (r) => gy + HDR + (r - 0.5) * RH + 1;
  g.fillStyle = C.xlInk; g.font = `700 ${FS.xl}px ${FONT_UI}`;
  g.fillText("Ora", xA + 16, cy(1)); g.fillText("Messaggio", xB + 16, cy(1));
  if (s.filledA) {
    g.save(); g.globalAlpha = s.filledA; g.font = `400 ${FS.xl}px ${FONT_UI}`;
    g.save(); g.beginPath(); g.rect(xA, gy + HDR + RH, CWA, RH); g.clip();
    g.textAlign = "right"; g.fillText("9:41", xB - 16 + (s.timeDX || 0), cy(2)); g.restore();
    g.fillText("Io sono Luca.", xB + 16, cy(2));
    g.restore();
  }
  if (sel) {
    const y2 = gy + HDR + RH;
    g.save(); g.globalAlpha = sel;
    g.strokeStyle = C.xlGreen; g.lineWidth = 4; g.strokeRect(xB + 1, y2 + 1, CWB - 4, RH - 2);
    g.fillStyle = "#fff"; g.fillRect(xE - 13, y2 + RH - 9, 14, 14); g.fillStyle = C.xlGreen; g.fillRect(xE - 11, y2 + RH - 7, 10, 10);
    g.restore();
  }
  return { b2: { x: xB, y: gy + HDR + RH, w: CWB, h: RH } };
}
