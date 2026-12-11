// Styleframe di IMG_0695: un fotogramma fermo per battuta (02_regia.md), ?shot=1..7.
// Ogni shot descrive lo stato delle cose nell'istante scelto; il passo di animazione riuserà gli stessi pezzi.
import * as THREE from "three";
import { createStage, makeWindow, makeAppIcon, makeSpark, makeWire, makeDust, place, P } from "./lib/stage.js";
import { drawWA, drawClaude, drawExcel, waBubbleRect } from "./lib/ui.js";

const DEG = Math.PI / 180;
const WA_RECT = [150, 50, 930, 810], CL_RECT = [170, 50, 950, 810], XL_RECT = [120, 462, 960, 830];
const STRIP = [150, 34, 930, 278];

// didascalie: [testo, colore parola chiave | null]
const CAPS = {
  0: [["Apri"]],
  1: [["Apri"], ["WhatsApp", "#25D366"], ["e"], ["scrivi:"]],
  3: [["Poi,"], ["una"], ["volta"], ["fatto,", "#53BDEB"]],
  4: [["apri"], ["Claude", "#D97757"], ["e"], ["scrivi:"]],
  6: [["Ora"], ["vedrai"], ["che"], ["WhatsApp", "#25D366"]],
  7: [["ad"], ["Excel.", "#21A366"]],
};

// finestra posata nel rettangolo dello storyboard, con l'icona agganciata all'angolo in alto a sinistra
function windowAt(S, rect, opts, iconType) {
  const [x0, y0, x1, y1] = rect, w = x1 - x0, h = y1 - y0;
  const win = makeWindow({ w, h, ...opts });
  place(win.group, (x0 + x1) / 2, (y0 + y1) / 2);
  win.group.rotation.set(-1.2 * DEG, 1.5 * DEG, 0); // galleggio leggero: si vede lo spessore
  S.scene.add(win.group);
  if (iconType) {
    const ic = makeAppIcon(iconType, 96, { pool: false });
    ic.group.position.copy(win.local(-14, 48, 26));
    win.group.add(ic.group); win.icon = ic;
  }
  win.rect = rect;
  // px della finestra → px del riquadro (senza tilt: per collocare oggetti liberi)
  win.toStage = (x, y) => [x0 + win.inset + x, y0 + win.inset + y];
  return win;
}
function park(win) { // battute 4-5: WhatsApp da parte, scura, per metà fuori campo (x −200–190, y 250–630)
  const g = win.group; g.scale.setScalar(0.5); place(g, -5, 440, -20); g.rotation.set(0, 8 * DEG, -1 * DEG); win.dim = 0.68;
}

const SHOTS = {
  // extra · fotogramma 0,30 s della battuta 1: l'icona di WhatsApp da 300 px sul palco (per approvare il materiale)
  0: { face: "00", cam: [540, 480, 1], build(S) {
    const ic = makeAppIcon("whatsapp", 300); place(ic.group, 540, 400, 0); ic.group.rotation.set(-4 * DEG, 6 * DEG, 0); S.scene.add(ic.group); ic.sweep(-0.4);
  } },
  // 1 · "Apri WhatsApp e scrivi:" — la chat appena aperta dall'icona, campo pronto con il cursore
  1: { face: "01", cam: [540, 480, 1], build(S) {
    const wa = windowAt(S, WA_RECT, { paint: drawWA, state: { cursor: true, phDim: true } }, "whatsapp");
  } },
  // 2 · "Io sono Luca." — camera avvicinata alla barra: il testo scritto, il tasto è diventato la freccia
  2: { face: "02", cam: [540, 556, 1.25], build(S) {
    windowAt(S, WA_RECT, { paint: drawWA, state: { typed: "Io sono Luca.", cursor: true } }, "whatsapp");
  } },
  // 3 · "Poi, una volta fatto," — la bolla inviata, spunte appena diventate blu (pop)
  3: { face: "03", cam: [575, 488, 1.08], build(S) {
    windowAt(S, WA_RECT, { paint: drawWA, state: { bubble: true, ticks: "blue", tickPop: 1.18 } }, "whatsapp");
  } },
  // 4 · "apri Claude e scrivi:" — la finestra di Claude aperta, box pronto; WhatsApp parcheggiata a sinistra
  4: { face: "04", cam: [540, 480, 1], build(S) {
    const wa = windowAt(S, WA_RECT, { paint: drawWA, state: { bubble: true, ticks: "blue" } }, "whatsapp"); park(wa);
    const cl = windowAt(S, CL_RECT, { paint: drawClaude, state: { mode: "home", cursor: true, phDim: true } }, "claude");
  } },
  // 5 · "Ciao, adesso vieni qui con me." — inviato: la bolla dell'utente, sotto solo la scintilla che pulsa
  5: { face: "05", cam: [540, 480, 1], build(S) {
    const wa = windowAt(S, WA_RECT, { paint: drawWA, state: { bubble: true, ticks: "blue" } }, "whatsapp"); park(wa);
    windowAt(S, CL_RECT, { paint: drawClaude, state: { mode: "sent", sparkGlow: 1 } }, "claude");
  } },
  // 6 · "Ora vedrai che WhatsApp" — si torna su WhatsApp: la scintilla ha disegnato il contorno neon attorno alla bolla
  6: { face: "06", cam: [565, 470, 1.04], build(S) {
    const wa = windowAt(S, WA_RECT, { paint: drawWA, state: { bubble: true, ticks: "blue", outline: 1 } }, "whatsapp");
    const b = wa.info.bubble, [bx, by] = wa.toStage(b.x + b.w / 2, b.y + b.h + 8);
    const sp = makeSpark(64, { glowR: 64, glowA: 0.45 }); place(sp.group, bx, by, 40); S.scene.add(sp.group);
  } },
  // 7 · CLIMAX "si collega direttamente ad Excel." — la riga 2 appena compilata
  7: { face: "07", cam: [540, 480, 1], build(S) {
    const wa = windowAt(S, STRIP, { paint: drawWA, state: { compact: true, bubble: true, ticks: "blue", outline: 1, outlineGlow: 0.7 } }, "whatsapp");
    const xl = windowAt(S, XL_RECT, { paint: drawExcel, state: { filled: true, selected: true, flash: 0.75 } }, "excel");
    xl.group.rotation.set(1.0 * DEG, 1.2 * DEG, 0);
    const b = wa.info.bubble, [wx, wy0] = wa.toStage(b.x + b.w / 2, b.y + b.h + 8), wy1 = XL_RECT[1] + 2;
    const len = wy1 - wy0, mid = len / 2; // la scintilla sta a metà del filo, che sotto di lei si interrompe
    const wire = makeWire(len, { gap: mid, gapR: 28 }); place(wire, wx, (wy0 + wy1) / 2, 30); S.scene.add(wire);
    const sp = makeSpark(72, { glowR: 90, glowA: 0.5 }); place(sp.group, wx, wy0 + mid, 44); S.scene.add(sp.group);
  } },
};

async function main() {
  const n = +(new URLSearchParams(location.search).get("shot") || 1), shot = SHOTS[n];
  await Promise.all([
    document.fonts.load('400 48px "Source Serif 4"'), document.fonts.load('500 40px "Source Serif 4"'),
    document.fonts.load('400 44px "Inter"'), document.fonts.load('600 40px "Inter"'), document.fonts.load('700 40px "Inter"'),
    document.fonts.load('600 52px "Inter Display"'),
  ]);
  const face = document.getElementById("face");
  await new Promise((res) => { face.onload = res; face.onerror = res; face.src = `./face/${shot.face}.jpg`; });
  const caps = document.getElementById("caps");
  (CAPS[n] || []).forEach(([t, col]) => { const s = document.createElement("span"); s.textContent = t; if (col) s.style.color = col; caps.appendChild(s); });
  const S = createStage(document.getElementById("gl"));
  S.scene.add(makeDust(24, n));
  shot.build(S);
  S.setCamera(...shot.cam);
  S.render();
  window.__READY = true;
}
main().catch((e) => { document.title = "ERR " + e.message; console.error(e); window.__READY = "error:" + e.message; });
