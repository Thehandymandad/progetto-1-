// IMG_0695 · grafica del Reel (riquadro alto 1080×960), storyboard 02_regia.md.
// Ogni fotogramma è funzione pura del tempo t (evento hf-seek): niente clock, niente random non seminato.
// Coordinate in px del riquadro (x da sinistra, y dall'alto), come nello storyboard.
import * as THREE from "three";
import { createStage, makeWindow, makeAppIcon, makeSpark, makeDust, makeRipple, makeCard, glowSprite, P, GW, GH, DIST } from "./stage.js";
import { drawWA, drawClaude, drawExcel, drawWABubble, waBubbleRect, bubbleOutline, outlineAt, CL_RESP, XL, WA, FS, C, FONT_UI, FONT, SERIF } from "./ui.js";

// ------------------------------------------------------------------ tempo
const cl = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, d) => cl((t - a) / d);
const eio = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = (x) => 1 - Math.pow(1 - cl(x), 3);
const ein = (x) => Math.pow(cl(x), 3);
// molla sottosmorzata in secondi (rimbalzo leggero): 0 → 1 con ~10% di sovraelongazione, ferma in ~0,45 s
function spr(t, t0, w = 16, z = 0.58) {
  const x = t - t0; if (x <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
}
const D = Math.PI / 180;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// parole (parole_montate.json, timeline montata)
const W_ = {
  apri: 0.067, whatsapp: 0.587, e1: 1.247, scrivi1: 1.407, io: [2.055, 2.36], sono: [2.36, 2.77], luca: [2.83, 3.19],
  fatto: 4.157, apri2: 4.837, claude: 5.147, scrivi2: 5.547,
  ciao: [6.315, 6.6], adesso: [6.71, 7.09], vieni: [7.09, 7.48], qui: [7.48, 7.64], con: [7.64, 7.76], me: [7.76, 7.955],
  ora: 8.25, wa2: 9.08, collega: 9.74, direttamente: 10.28, excel: 11.17, END: 12.4,
};
// scrittura lettera per lettera a tempo di parlato: ogni parola distribuisce le sue lettere nel proprio intervallo
function typed(t, words, sep = " ") {
  let out = "";
  words.forEach(([w, a, b, br], i) => {
    if (t < a) return;
    if (i > 0) out += br ? "\n" : sep;
    const n = w.length, k = Math.min(n, Math.floor(((t - a) / Math.max(0.01, b - a)) * n) + 1);
    out += w.slice(0, k);
  });
  return out;
}
const WA_WORDS = [["Io", ...W_.io], ["sono", ...W_.sono], ["Luca.", ...W_.luca]];
const CL_WORDS = [["Ciao,", ...W_.ciao], ["adesso", ...W_.adesso], ["vieni", ...W_.vieni], ["qui", ...W_.qui], ["con", ...W_.con, true], ["me.", ...W_.me]];
const blink = (t, t0) => ((t - t0) % 1.0) < 0.55; // cursore: 0,55 s acceso, 0,45 spento

// galleggio leggero (≤ ±1°, ±2 px): mai fermo, mai una capriola; tenuto basso per la banda didascalie (A4)
const float = (t, ph) => ({ rx: 0.6 * D * Math.sin(t * 0.8 + ph), ry: 0.8 * D * Math.sin(t * 0.55 + ph * 1.7), dy: 2 * Math.sin(t * 0.9 + ph * 0.6) });

// ------------------------------------------------------------------ costruzione
const canvas = document.getElementById("gl");
const S = createStage(canvas);
const dust = makeDust(26, 3); S.scene.add(dust);
let wa, cl_, xl, iWA, iCL, iXL, rip, spark, copy, avGlow, pulse, wireA, wireB, wireGlow;
// Regola 5 (finestre sempre intere): le UI si disegnano più piccole e la camera si avvicina meno.
// Le finestre conservano la grafica in px UI (780×760, 840×368) e vengono scalate di U nel mondo.
// U × zoom ≥ 0,82 per i testi da 44 px e ≥ 0,90 per la riga di Excel (40 px) → ≥ 36 px a schermo.
const U_WA = 0.8, U_CL = 0.8, U_XL = 0.88;
const WA_C = [540, 430], CL_C = [600, 440], XL_C = [540, 480 + 368 * U_XL / 2];
const STRIP_TOP = 100, STRIP_H = 244; // striscia del climax: alto 244 px UI (195 px nel mondo)
const rc = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];

// filo al neon: segmento verticale stirabile (texture uniforme in verticale).
// R2: due strati. "glow" = solo l'alone, continuo su tutto il filo (una mesh, mai interrotto);
// "core" = linea piena + anima chiara, l'unica parte che si interrompe attorno alla scintilla.
// Entrambe le texture sono trasparenti ai lati: nessun bordo di piano visibile.
function makeSeg(kind = "core") {
  const c = document.createElement("canvas"); c.width = 320; c.height = 16; const g = c.getContext("2d");
  const lg = (stops) => { const gr = g.createLinearGradient(0, 0, 320, 0); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
  const N = (a) => `rgba(255,154,74,${a})`;
  g.fillStyle = kind === "glow"
    ? lg([[0, N(0)], [0.32, N(0.10)], [0.44, N(0.42)], [0.47, N(0.6)], [0.5, N(0.62)], [0.53, N(0.6)], [0.56, N(0.42)], [0.68, N(0.10)], [1, N(0)]])
    : lg([[0, N(0)], [0.455, N(0)], [0.482, N(1)], [0.5, "rgba(255,240,222,1)"], [0.518, N(1)], [0.545, N(0)], [1, N(0)]]);
  g.fillRect(0, 0, 320, 16);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(160, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false }));
  S.scene.add(m);
  return { set(x, y0, y1, z, a = 1) { const L = y1 - y0; m.visible = L > 1 && a > 0.003; if (!m.visible) return; const p = P(x, (y0 + y1) / 2, z); m.position.copy(p); m.scale.set(1, L, 1); m.material.opacity = a; } };
}

function build() {
  wa = makeWindow({ w: 780, h: 760, paint: drawWA, state: {} }); S.scene.add(wa.group);
  cl_ = makeWindow({ w: 780, h: 760, paint: drawClaude, state: {} }); S.scene.add(cl_.group);
  xl = makeWindow({ w: 840, h: 368, paint: drawExcel, state: {} }); S.scene.add(xl.group);
  iWA = makeAppIcon("whatsapp", 300); iCL = makeAppIcon("claude", 300); iXL = makeAppIcon("excel", 200);
  [iWA, iCL, iXL].forEach((i) => S.scene.add(i.group));
  rip = makeRipple(); S.scene.add(rip.mesh);
  spark = makeSpark(72, { glowR: 90, glowA: 0.5 }); S.scene.add(spark.group);
  avGlow = glowSprite(new THREE.Color("#FF9A4A"), 150, 0); S.scene.add(avGlow);
  pulse = new THREE.Group(); const pc = glowSprite(new THREE.Color("#FFFFFF"), 34, 1), ph = glowSprite(new THREE.Color("#FF9A4A"), 130, 0.8); pc.position.z = 1; pulse.add(ph, pc); S.scene.add(pulse);
  wireGlow = makeSeg("glow"); wireA = makeSeg(); wireB = makeSeg();
  // la copia della bolla (stessa grafica dell'originale)
  const g0 = document.createElement("canvas").getContext("2d");
  const b = waBubbleRect(g0, 0, 0, WA.BUB_H_C), CW = Math.ceil(-b.x) + 60, CH = WA.BUB_H_C + 30;
  copy = makeCard(CW, CH, (g) => drawWABubble(g, { x: 24, y: 12, w: -b.x, h: WA.BUB_H_C }, { ticks: "blue" }));
  copy.group.traverse((o) => { o.renderOrder = 12; }); // R4: la copia del messaggio passa sempre sopra la scintilla (renderOrder 10/11)
  copy.bw = -b.x; S.scene.add(copy.group);
}

// trasformazione di una finestra: centro (px), z, scala, rotazioni
function setXf(obj, cx, cy, z = 0, s = 1, rx = 0, ry = 0, rz = 0) {
  obj.position.copy(P(cx, cy, z)); obj.scale.setScalar(s); obj.rotation.set(rx, ry, rz);
}
// punto della faccia UI di una finestra (px della UI) → mondo
const W2 = (win, x, y, z = 4) => { win.group.updateMatrixWorld(true); return win.group.localToWorld(win.local(x, y, z)); };
const DOCK = (win) => W2(win, -14, 48, 26); // dove si aggancia l'icona (angolo in alto a sinistra)
function placeIcon(icon, pos, size, base, rx = 0, ry = 0, sq = 1) {
  icon.group.visible = size > 1;
  icon.setPool(cl((size - 110) / (base - 110))); // la pozza di luce calda resta solo sotto l'icona grande
  icon.group.position.copy(pos); icon.group.scale.set(size / base * sq, size / base * (2 - sq), size / base * sq); icon.group.rotation.set(rx, ry, 0);
}
const V = (x, y, z = 0) => P(x, y, z);
// opacità di un oggetto qualsiasi (ricorda l'opacità di partenza di ogni materiale)
function fadeObj(obj, a) {
  obj.traverse((o) => { const m = o.material; if (!m) return;
    if (m.userData.fade0 == null) m.userData.fade0 = { op: m.opacity, tr: m.transparent };
    const f0 = m.userData.fade0; const tr = a < 1 || f0.tr;
    if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
    m.opacity = f0.op * a; });
}
// riporta i materiali allo stato di partenza (da chiamare prima di chi ne governa l'opacità, es. setPool)
function unfadeObj(obj) {
  obj.traverse((o) => { const m = o.material; if (!m || m.userData.fade0 == null) return;
    const f0 = m.userData.fade0; m.opacity = f0.op; if (m.transparent !== f0.tr) { m.transparent = f0.tr; m.needsUpdate = true; } delete m.userData.fade0; });
}
// A4: nessuna grafica sotto y 842 (anche nel rimbalzo d'apertura e nel galleggio). Proietta il bordo basso
// della finestra (spessore compreso) con la camera attuale e, se sfora, la alza di quel tanto.
function keepAbove(win, lim = 840) {
  if (!win.group.visible) return;
  S.camera.updateMatrixWorld(true); win.group.updateMatrixWorld(true);
  const sy = (v) => (1 - v.clone().project(S.camera).y) / 2 * GH;
  let maxY = -1e9;
  for (const x of [0, win.w / 2, win.w]) maxY = Math.max(maxY, sy(win.group.localToWorld(win.local(x, win.h, 0))));
  if (maxY <= lim) return;
  const p = win.group.position.clone(), q = p.clone(); q.y -= 10;
  const perUnit = (sy(q) - sy(p)) / 10; // px di schermo per unità di mondo
  win.group.position.y += (maxY - lim) / perUnit;
}
// tocco: schiacciata a 0,92 e ritorno con molla
const press = (t, t0) => (t < t0 ? 1 : t < t0 + 0.07 ? 1 - 0.08 * eout((t - t0) / 0.07) : 0.92 + 0.08 * spr(t, t0 + 0.07, 18, 0.5));

// ------------------------------------------------------------------ un fotogramma
function renderAt(t) {
  // ---------- camera (centro px, zoom)
  let cam = [540, 480, 1];
  const K = {
    // zoom ricalibrati (regola 5): ci si avvicina, ma ogni finestra resta intera con ≥ 40 px d'aria
    full: [540, 480, 1], bar: [540, 472, 1.18], b3a: [552, 472, 1.07], b3: [566, 470, 1.12], box: [600, 480, 1.16], back: [580, 476, 1.05],
    b6a: [540, 472, 1.04], b6: [556, 470, 1.1], cl7: [540, 470, 1.03],
  };
  if (t < 1.4) cam = K.full;
  else if (t < 3.19) cam = lerp3(K.full, K.bar, eio(prog(t, 1.4, 0.4)));
  else if (t < 3.55) cam = lerp3(K.bar, K.b3a, eio(prog(t, 3.19, 0.36)));
  else if (t < 4.57) cam = lerp3(K.b3a, K.b3, eout(prog(t, 3.55, 0.6)));
  else if (t < 5.55) cam = lerp3(K.b3, K.full, eio(prog(t, 4.57, 0.4)));
  else if (t < 7.96) cam = lerp3(K.full, K.box, eio(prog(t, 5.55, 0.4)));
  else if (t < 8.25) cam = lerp3(K.box, K.back, eio(prog(t, 7.96, 0.26)));
  else if (t < 8.75) cam = lerp3(K.back, K.b6a, eio(prog(t, 8.25, 0.5)));
  else if (t < 9.74) cam = lerp3(K.b6a, K.b6, eio(prog(t, 8.75, 0.95)));
  else if (t < 11.2) cam = lerp3(K.b6, K.cl7, eio(prog(t, 9.74, 0.56)));
  else cam = [540, 470, lerp(1.03, 1.045, eio(prog(t, 11.2, 1.2)))]; // push lentissimo finale
  let shake = 0;
  if (t >= W_.excel && t < W_.excel + 0.15) shake = 1.6 * Math.sin((t - W_.excel) * 70) * (1 - (t - W_.excel) / 0.15);
  S.setCamera(cam[0], cam[1] + shake, cam[2]);

  // polvere: sale piano
  dust.position.y = t * 6;
  // A4: la polvere non scende mai sulla banda delle didascalie (si spegne sotto y 826 a schermo)
  S.camera.updateMatrixWorld(true); dust.updateMatrixWorld(true);
  for (const d of dust.children) { const v = d.getWorldPosition(new THREE.Vector3()).project(S.camera); d.visible = (1 - v.y) / 2 * GH < 826; }

  // ================= WHATSAPP =================
  const fw = float(t, 0.3);
  const tOpenWA = W_.whatsapp;
  let waVis = t >= tOpenWA;
  let waS = 1, waC = [...WA_C], waZ = 0, waRY = 0, waRZ = 0, waDim = 0;
  if (t < tOpenWA + 0.6) { const q = spr(t, tOpenWA); waS = lerp(0.3, 1, q); waC = [540, lerp(400, waC[1], q)]; }
  // parcheggio (4,57–4,84) e ritorno (8,25–8,75)
  // parcheggio: piccola e scura DIETRO la finestra di Claude, ne sporge a sinistra (sempre dentro il quadro)
  const PARK = { c: [350, 440], z: -80, s: 0.5, ry: 8 * D, rz: -1 * D, dim: 0.68 };
  const pk = eio(prog(t, 4.57, 0.27)), back = spr(t, W_.ora, 13, 0.62), backDim = eio(prog(t, W_.ora, 0.5));
  if (t >= 4.57 && t < W_.ora) {
    waC = [lerp(waC[0], PARK.c[0], pk), lerp(waC[1], PARK.c[1], pk)]; waZ = PARK.z * pk; waS = lerp(1, PARK.s, pk); waRY = PARK.ry * pk; waRZ = PARK.rz * pk; waDim = PARK.dim * pk;
  } else if (t >= W_.ora) {
    const k = back;
    waC = [lerp(PARK.c[0], waC[0], k), lerp(PARK.c[1], waC[1], k)]; waZ = lerp(PARK.z - 40, 0, eio(prog(t, W_.ora, 0.5))); waS = lerp(PARK.s, 1, k); waRY = lerp(PARK.ry, 0, k); waRZ = lerp(PARK.rz, 0, k); waDim = PARK.dim * (1 - backDim);
  }
  // climax: la finestra si accorcia e sale (9,74–10,04)
  const cmp = eio(prog(t, W_.collega, 0.3));
  let waH = 760;
  if (t >= W_.collega) {
    waH = lerp(760, STRIP_H, cmp);
    const top = lerp(WA_C[1] - 760 * U_WA / 2, STRIP_TOP, cmp);
    waC = [waC[0], top + waH * U_WA / 2];
  }
  wa.setSize(780, waH);
  wa.group.visible = waVis;
  setXf(wa.group, waC[0], waC[1] + fw.dy * (1 - cmp), waZ, waS * U_WA, fw.rx * (1 - cmp * 0.5), fw.ry * (1 - cmp * 0.5) + waRY, waRZ);
  keepAbove(wa);
  wa.setDim(waDim);
  // stato UI di WhatsApp
  const st = { compact: cmp };
  st.phA = 1 - 0.55 * eio(prog(t, W_.scrivi1, 0.2));
  if (t >= W_.scrivi1 && t < W_.luca[1]) st.cursor = t < W_.io[0] ? blink(t, W_.scrivi1) : true;
  if (t >= W_.io[0] && t < W_.luca[1]) st.typed = typed(t, WA_WORDS);
  st.btnSend = t >= W_.io[0] && t < W_.luca[1] + 0.12;
  st.btnPress = press(t, W_.luca[1]) * (t < W_.io[0] ? 1 : 1);
  if (t >= W_.luca[1]) { st.phA = t < W_.luca[1] + 0.25 ? eio(prog(t, W_.luca[1] + 0.05, 0.2)) : 1; }
  if (t >= W_.luca[1]) {
    st.bubble = true; st.sendP = +spr(t, W_.luca[1], 14, 0.62).toFixed(4);
    st.ticks = t >= W_.fatto ? "blue" : "grey";
    st.tickPop = t >= W_.fatto ? +(1.4 - 0.4 * spr(t, W_.fatto, 18, 0.45)).toFixed(4) : 1;
  }
  // contorno al neon (9,28–9,68), poi 70% dopo l'atterraggio in Excel; a 11,80 si riaccende ≤ 0,2 s (A5)
  const TR0 = 9.28, TR1 = 9.68;
  if (t >= TR0) {
    st.outline = +eio(prog(t, TR0, TR1 - TR0)).toFixed(4);
    let k = 1 - 0.3 * eio(prog(t, W_.excel, 0.2));
    if (t >= 11.8) k = 0.7 + 0.25 * Math.sin(Math.PI * prog(t, 11.8, 0.2));
    st.outlineK = +k.toFixed(3);
  }
  wa.set(st);
  wa.setSweep(t > tOpenWA + 0.35 && t < tOpenWA + 1.0 ? lerp(0.9, -0.9, prog(t, tOpenWA + 0.35, 0.6)) : null);

  // ---------- icona WhatsApp: grande sul palco → tocco → si apre e si aggancia
  {
    const fi = float(t, 1.1);
    const big = V(540, 400 + 4 * Math.sin(t * 1.6), 40);
    const sq = press(t, 0.45);
    if (t < tOpenWA) {
      placeIcon(iWA, big, 300, 300, 2 * D * Math.sin(t * 1.2) - 3 * D, 2 * D * Math.sin(t * 0.9 + 1), sq);
    } else {
      const k = eio(prog(t, tOpenWA, 0.42)), dock = DOCK(wa);
      const pos = big.clone().lerp(dock, k);
      placeIcon(iWA, pos, lerp(300, 96 * waS * U_WA, k), 300, lerp(-3 * D, fi.rx, k), lerp(0, waRY, k), sq);
    }
    iWA.sweep(t < 0.45 ? lerp(1, -1, prog(t, 0, 0.45)) : null);
  }

  // ================= CLAUDE =================
  const tOpenCL = W_.claude;
  const fc = float(t, 2.2);
  let clS = 1, clC = [...CL_C], clA = 1, clX = 0, clZ = 0;
  if (t < tOpenCL + 0.6) { const q = spr(t, tOpenCL); clS = lerp(0.3, 1, q); clC = [lerp(560, clC[0], q), lerp(400, clC[1], q)]; }
  // G3-2 uscita (8,25–8,50, un solo movimento power2.in): scala 1 → 0,85, x +50 px, opacità 1 → 0,
  // e da 8,25 sta DIETRO WhatsApp (spinta in profondità a z −260, con scala e posizione compensate: a schermo non salta)
  if (t >= W_.ora) { const k = prog(t, W_.ora, 0.25), e = k * k; clX = 50 * e; clS = 1 - 0.15 * e; clA = 1 - e; clZ = -260; }
  cl_.group.visible = t >= tOpenCL && clA > 0.003;
  let clF = 1, clPx = [clC[0] + clX, clC[1] + fc.dy];
  if (clZ) { // compensazione prospettica rispetto all'asse della camera
    const Dc = S.camera.position.z; clF = (Dc - clZ) / Dc;
    clPx = [cam[0] + (clPx[0] - cam[0]) * clF, cam[1] + (clPx[1] - cam[1]) * clF];
  }
  setXf(cl_.group, clPx[0], clPx[1], clZ, Math.max(1e-4, clS * U_CL * clF), fc.rx, fc.ry, 0);
  keepAbove(cl_);
  cl_.setOpacity(t >= tOpenCL ? clA : 0);
  const cs = {};
  cs.phA = 1 - 0.5 * eio(prog(t, W_.scrivi2, 0.2));
  if (t >= W_.scrivi2 && t < W_.me[1] + 0.01) cs.cursor = t < W_.ciao[0] ? blink(t, W_.scrivi2) : true;
  // R5: il testo resta nel box fino a 8,00, poi sale nella bolla; saluto e scintilla centrale svaniscono in 0,12 s da 7,96
  // (≤ 25% già a 8,033, prima che la bolla arrivi alla loro altezza a 8,067)
  if (t >= W_.ciao[0] && t < 8.0) cs.typed = typed(t, CL_WORDS);
  if (t >= 7.96) {
    cs.fadeP = +eio(prog(t, 7.96, 0.12)).toFixed(4); cs.boxP = +eio(prog(t, 7.96, 0.3)).toFixed(4);
  }
  if (t >= 8.0) {
    cs.sendP = Math.max(0.0001, +spr(t, 8.0, 14, 0.62).toFixed(4)); // a 8,00 esatto il testo è già nella bolla (ferma), nessun fotogramma con il box vuoto
    cs.respA = +eout(prog(t, 8.04, 0.15)).toFixed(3); cs.respGlow = +(0.55 + 0.45 * Math.sin((t - 8.04) * 2 * Math.PI / 0.7)).toFixed(3);
    cs.respHide = t >= W_.ora; // a 8,25 la scintilla si stacca: da qui è l'oggetto 3D
  }
  cl_.set(cs);
  cl_.setSweep(t > tOpenCL + 0.35 && t < tOpenCL + 1.0 ? lerp(0.9, -0.9, prog(t, tOpenCL + 0.35, 0.6)) : null);
  {
    // icona Claude: sale dal basso (4,837), tocco (5,10), si apre (5,147)
    // sale dal basso restando sopra la banda delle didascalie (parte piccola a y 660, A4)
    const up = spr(t, W_.apri2, 15, 0.6);
    const big = V(560, lerp(660, 400, up) + 4 * Math.sin(t * 1.6), 40);
    const upS = lerp(0.45, 1, Math.min(1.05, up));
    const sq = press(t, 5.1);
    unfadeObj(iCL.group);
    if (t < tOpenCL) placeIcon(iCL, big, 300 * upS, 300, -3 * D + 2 * D * Math.sin(t * 1.2), 2 * D * Math.sin(t * 0.9), sq);
    else { const k = eio(prog(t, tOpenCL, 0.42)), dock = DOCK(cl_); placeIcon(iCL, big.clone().lerp(dock, k), lerp(300, 96 * clS * U_CL * clF, k), 300, 0, 0, sq); }
    // la visibilità va decisa DOPO placeIcon (che la imposta in base alla sola dimensione)
    iCL.group.visible = t >= W_.apri2 && t < W_.ora + 0.3;
    if (t >= W_.ora) iCL.group.visible = clA > 0.02;
    if (t >= W_.ora) fadeObj(iCL.group, clA); // l'icona agganciata svanisce con la finestra
    iCL.sweep(null);
  }
  // onda di tocco (WhatsApp 0,45; Claude 5,10)
  {
    let diam = 0, a = 0, pos = null;
    for (const [t0, c] of [[0.45, [540, 400]], [5.1, [560, 400]]]) if (t >= t0 && t < t0 + 0.3) { const k = prog(t, t0, 0.3); diam = 480 * eout(k); a = 0.4 * (1 - k); pos = V(c[0], c[1], 120); }
    if (pos) rip.mesh.position.copy(pos); rip.set(diam, a);
  }

  // ================= SCINTILLA (oggetto che viaggia) =================
  let sp = null; // { pos, size, glowR, glowA }
  const avatar = () => W2(wa, 140, 55, 8);
  if (t >= W_.ora && t < 8.62) {
    // si stacca dalla finestra di Claude e vola sull'avatar del contatto "Claude"
    const from = V(CL_C[0] - 390 * U_CL + U_CL * (10 + CL_RESP.x), CL_C[1] - 380 * U_CL + U_CL * (10 + CL_RESP.y), 40), to = avatar(), k = eio(prog(t, W_.ora, 0.37));
    to.z += 30; const p = from.clone().lerp(to, k); p.y += 70 * Math.sin(Math.PI * k); p.z += 60 * Math.sin(Math.PI * k);
    sp = { pos: p, size: lerp(72, 40, k), glowR: lerp(90, 50, k), glowA: 0.5 };
  } else if (t >= W_.wa2 && t < TR0) {
    // esce dall'avatar e scende sul fondo della bolla
    const b = wa.info.bubble, O = bubbleOutline(b, 8), st0 = outlineAt(O, 0);
    const to = W2(wa, st0[0], st0[1], 10), k = eio(prog(t, W_.wa2, TR0 - W_.wa2));
    const p = avatar().lerp(to, k); p.z += 30 * Math.sin(Math.PI * k);
    sp = { pos: p, size: lerp(40, 64, k), glowR: lerp(50, 64, k), glowA: 0.45 };
  } else if (t >= TR0 && t < 9.95) {
    // traccia il contorno e si ferma al centro del lato basso (poi segue la bolla mentre la finestra si accorcia)
    const b = wa.info.bubble, O = bubbleOutline(b, 8), q = outlineAt(O, st.outline);
    sp = { pos: W2(wa, q[0], q[1], 10), size: 64, glowR: 64, glowA: 0.45 };
  }
  // avatar acceso: impulso arancio quando la scintilla ci entra (8,62), alone tenue fino a 9,08
  {
    let a = 0;
    if (t >= 8.6 && t < W_.wa2 + 0.15) a = (0.35 + 0.65 * Math.exp(-(t - 8.6) * 7)) * (1 - prog(t, W_.wa2, 0.15)) * prog(t, 8.58, 0.04);
    avGlow.visible = a > 0.003; if (avGlow.visible) { avGlow.position.copy(avatar()); avGlow.material.opacity = 0.9 * a; avGlow.scale.setScalar(1 + 0.25 * Math.exp(-(t - 8.6) * 7)); }
  }

  // ================= CLIMAX: filo, Excel, copia =================
  const wireX = () => { const b = wa.info.bubble; return W2(wa, b.x + b.w / 2, b.y + b.h + 8, 10); };
  let wire = null; // { y0, y1 } px
  const toPx = (v) => [v.x + GW / 2, GH / 2 - v.y];
  const EXL_C = XL_C, ICON_XL = [t >= 9.74 ? toPx(wireX())[0] : 640, 600]; // l'icona di Excel nasce sotto il filo
  // Excel: icona 10,05, si apre 10,28
  const xq = spr(t, W_.direttamente);
  let xlS = lerp(0.24, 1, xq), xlC = [lerp(ICON_XL[0], EXL_C[0], xq), lerp(ICON_XL[1], EXL_C[1], xq)];
  if (t >= W_.excel) xlS *= 1 + 0.025 * Math.exp(-(t - W_.excel) * 7) * Math.sin((t - W_.excel) * 22); // piccolo rimbalzo all'atterraggio
  const fx = float(t, 4.1);
  xl.group.visible = t >= W_.direttamente;
  setXf(xl.group, xlC[0], xlC[1] + fx.dy * 0.5, 0, xlS * U_XL, fx.rx * 0.5, fx.ry * 0.5, 0);
  keepAbove(xl);
  const xs = {};
  if (t >= W_.excel) {
    xs.filledA = +eio(prog(t, W_.excel, 0.14)).toFixed(3);
    xs.timeDX = +(lerp(40, 0, eout(prog(t, W_.excel, 0.3)))).toFixed(1);
    xs.selA = 1; xs.flash = +(1 - prog(t, W_.excel, 0.6)).toFixed(3);
  }
  // arrivo dell'impulso (12,10): la riga 2 si riaccende di verde chiaro e resta accesa fino alla fine
  if (t >= 12.1) xs.flash = +Math.max(xs.flash || 0, 0.85 * eout(prog(t, 12.1, 0.12)) - 0.25 * prog(t, 12.22, 0.18)).toFixed(3);
  xl.set(xs);
  xl.setSweep(t > 10.62 && t < 11.1 ? lerp(0.9, -0.9, prog(t, 10.62, 0.45)) : null);
  {
    const app = spr(t, 10.05, 16, 0.55);
    const big = V(ICON_XL[0], ICON_XL[1], 40);
    if (t < W_.direttamente) placeIcon(iXL, big, 200 * Math.max(0.001, app), 200, -3 * D, 2 * D * Math.sin(t), 1);
    else { const k = eio(prog(t, W_.direttamente, 0.42)); placeIcon(iXL, big.clone().lerp(DOCK(xl), k), lerp(200, 96 * xlS * U_XL, k), 200, 0, 0, 1); }
    iXL.group.visible = iXL.group.visible && t >= 10.05;
  }
  // filo: la testa (la scintilla) scende dal fondo della bolla fino all'icona (9,95–10,28), poi il filo arriva al bordo di Excel
  if (t >= 9.95) {
    const s0 = toPx(wireX());
    const headY = lerp(s0[1], ICON_XL[1] - 100, eio(prog(t, 9.95, W_.direttamente - 9.95)));
    let endY = headY;
    if (t >= W_.direttamente) { const top = toPx(W2(xl, 0, -10, 0))[1]; endY = Math.min(top, ICON_XL[1] - 100); }
    wire = { x: s0[0], y0: s0[1], y1: endY };
    // la scintilla: testa del filo, poi a metà del filo (10,28–10,58) dove resta e brilla
    let sy = headY;
    if (t >= W_.direttamente) sy = lerp(ICON_XL[1] - 100, (wire.y0 + wire.y1) / 2, eio(prog(t, W_.direttamente, 0.3)));
    const glowA = 0.5 + (t >= 10.58 ? 0.1 * Math.sin((t - 10.58) * 5) : 0);
    sp = { pos: V(wire.x, sy, 44), size: lerp(64, 72, prog(t, 9.95, 0.2)), glowR: 90, glowA };
  } else if (t >= 9.74 && sp) {
    sp.pos = wireX(); sp.pos.z += 30;
  }
  if (wire) {
    const gy = sp ? toPx(sp.pos)[1] : null, R = 28;
    const z = 30;
    wireGlow.set(wire.x, wire.y0, wire.y1, z - 1); // alone continuo, anche sotto la scintilla
    if (gy != null && gy > wire.y0 + R && gy < wire.y1 + R) { wireA.set(wire.x, wire.y0, Math.min(wire.y1, gy - R), z); wireB.set(wire.x, gy + R, wire.y1, z); }
    else { wireA.set(wire.x, wire.y0, wire.y1, z); wireB.set(0, 0, 0, z, 0); }
  } else { wireGlow.set(0, 0, 0, 0, 0); wireA.set(0, 0, 0, 0, 0); wireB.set(0, 0, 0, 0, 0); }
  if (sp) { spark.group.position.copy(sp.pos); spark.set(sp.size, sp.glowR, sp.glowA, 1); spark.spark.rotation.z = 0.15 * Math.sin(t * 1.3); }
  else spark.set(0, 1, 0, 0);

  // copia della bolla: si stacca (10,55), scala 0,6, scende lungo il filo, atterra in B2 (11,17) e diventa la riga
  if (t >= 10.55 && t < W_.excel + 0.2 && wire) {
    const b = wa.info.bubble, o = W2(wa, b.x + b.w / 2, b.y + b.h / 2, 30), op = toPx(o);
    xl.group.updateMatrixWorld(true);
    const b2 = toPx(W2(xl, XL.CW0 + XL.CWA + XL.CWB / 2, XL.TB + XL.HDR + XL.RH * 1.5, 30));
    // all'atterraggio il testo della copia combacia con quello della cella B2 (40 px = 44 px × 0,91), così il passaggio è pulito
    const sEnd = U_XL * FS.xl / FS.waBub, CW = copy.bw + 60, textL = toPx(W2(xl, XL.CW0 + XL.CWA + 16, 0, 30))[0];
    const xEnd = textL - sEnd * (24 + 26 - CW / 2) + 4; // +4 / −5 px: misurati sui fotogrammi, il testo della copia combacia con B2
    const k1 = eio(prog(t, 10.55, 0.18)), k2 = eio(prog(t, 10.7, W_.excel - 10.7 - 0.03)), kx = eio(prog(t, 10.92, 0.25));
    const x = lerp(lerp(op[0], wire.x, k1), xEnd, kx), y = lerp(op[1] + 60 * k1, b2[1] - 3, k2);
    const sc = lerp(lerp(U_WA, 0.6 * U_WA, k1), sEnd, eio(prog(t, 10.92, 0.25)));
    copy.group.position.copy(V(x, y, 70)); copy.group.scale.setScalar(sc);
    copy.setOpacity(1 - eio(prog(t, W_.excel, 0.14)));
  } else copy.setOpacity(0);

  // impulso di luce lungo il filo fino a B2 (11,85–12,25)
  if (t >= 11.85 && t < 12.3 && wire) {
    // l'impulso corre sul filo fino al bordo di Excel (sul bianco della tabella non si vedrebbe): lì si accende la riga 2
    const k = prog(t, 11.85, 0.27), y = lerp(wire.y0, wire.y1, k * k * (3 - 2 * k));
    pulse.visible = k < 1; pulse.position.copy(V(wire.x, y, 50)); const a = Math.min(1, 3 * Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.0001))); pulse.children[0].material.opacity = 0.8 * a; pulse.children[1].material.opacity = a;
  } else pulse.visible = false;

  S.render();
}

// ------------------------------------------------------------------ misura dei margini (regola 5: finestre sempre intere)
// rettangolo a schermo (px del riquadro 1080×960) di ogni finestra visibile: faccia + fianco + retro della lastra,
// allargato dell'ombra (16 px ai lati e in alto, 40 px in basso). Icone: scatola 3D proiettata.
const SH_PAD = { l: 16, r: 16, t: 16, b: 40 };
function screenBox(pts) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { const v = p.clone().project(S.camera); const x = (v.x + 1) / 2 * GW, y = (1 - v.y) / 2 * GH; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
function hfBounds() {
  S.camera.updateMatrixWorld(true);
  const out = {};
  for (const [k, w] of [["wa", wa], ["claude", cl_], ["excel", xl]]) {
    if (!w.group.visible) continue;
    w.group.updateMatrixWorld(true);
    const pts = [];
    for (const x of [0, w.w]) for (const y of [0, w.h]) for (const z of [0, -w.depth]) pts.push(w.group.localToWorld(w.local(x, y, z)));
    const b = screenBox(pts), zf = DIST / S.camera.position.z, f = w.group.scale.x * zf; // ombra: in scala con finestra e zoom
    const px = w.group.scale.x * DIST / (S.camera.position.z - w.group.position.z); // px a schermo per 1 px di UI
    out[k] = { px: +px.toFixed(4), slab: b.map((v) => +v.toFixed(1)), hull: [b[0] - SH_PAD.l * f, b[1] - SH_PAD.t * f, b[2] + SH_PAD.r * f, b[3] + SH_PAD.b * f].map((v) => +v.toFixed(1)) };
  }
  for (const [k, ic] of [["iWA", iWA], ["iCL", iCL], ["iXL", iXL]]) {
    if (!ic.group.visible) continue;
    const bb = new THREE.Box3().setFromObject(ic.group.children[0].children[0], true); if (bb.isEmpty()) continue; // solo il corpo dell'icona
    const pts = []; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) pts.push(new THREE.Vector3(x, y, z));
    out[k] = { slab: screenBox(pts).map((v) => +v.toFixed(1)) };
  }
  out.zoom = +(DIST / S.camera.position.z).toFixed(4);
  return out;
}
window.__hfBounds = hfBounds;

// ------------------------------------------------------------------ avvio
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
let ready;
window.__hf.buildReady["stage"] = new Promise((r) => (ready = r));
const FONTS = [`400 44px ${FONT_UI}`, `600 40px ${FONT_UI}`, `700 40px ${FONT_UI}`, `400 48px ${SERIF}`, `500 40px ${SERIF}`, `600 52px ${FONT}`];
Promise.all(FONTS.map((f) => document.fonts.load(f))).catch(() => {}).finally(() => {
  build();
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
  window.__renderAt = renderAt;
  renderAt(0);
  S.renderer.compileAsync ? S.renderer.compileAsync(S.scene, S.camera).then(() => { renderAt(0); ready(); }) : ready();
});
