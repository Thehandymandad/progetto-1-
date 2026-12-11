// Foglio di calcolo desktop (stile Excel, verde #107C41): barra titolo verde, schede della barra multifunzione,
// barra della formula, griglia A/B/C e 1/2/3. Le righe si riempiono una a una, poi si scrive =SOMMA(...) nella
// cella del totale (con l'intervallo evidenziato) e all'Invio appare il totale.
// st: { file, cols:[…], rows:[[…],…], total:"Totale", sumCol (indice, default ultima), currency:"€ ", text (formula) }
// target: total, formula, last (ultima riga)
import { rr, lin, eout, F, text, pop, appear, typedText, typing, caretAt, glyph, trafficLights, scaleAt, steps, fmtNum, parseNum } from '../kit.js';

const G = '#107C41';
const L = { rib: 58, fx: 66, head: 46, rowH: 60, rn: 64 };

export default {
  name: 'sheet', dark: false, accent: '#21A366', tb: 60,
  defaults: {
    file: 'Clienti 2026.xlsx', cols: ['Cliente', 'Servizio', 'Importo'],
    rows: [['Rossi Srl', 'Sito web', '1.200'], ['Bianchi & C.', 'Logo', '450'], ['Verdi Studio', 'SEO', '2.300'], ['Neri Food', 'Social', '980'], ['Galli Moda', 'E-commerce', '1.520']],
    total: 'Totale', currency: '€ ',
  },
  sendSfx: 'ding', sendF: 1760, keepText: true, focus: 'total', zoomScale: 1.7,
  typeDelay: st => 0.55 + (st.rows?.length || 0) * 0.3 + 0.35,
  init(st, r) {
    const n = st.rows.length; st.sumCol = st.sumCol ?? st.cols.length - 1;
    const L1 = String.fromCharCode(65 + st.sumCol);
    if (!r.text) st.text = `=SOMMA(${L1}2:${L1}${n + 1})`;
  },
  prepare(c, s, r, st) {
    const n = st.rows.length;
    const end = (st.typeA ?? st.tOut - 1) - 0.35;
    st.rowT = steps(c, s, r, st, n, s.t0 + 0.55, Math.min(end, s.t0 + 0.55 + 0.3 * (n - 1)), { key: 'rowsAt', f: 1300, df: 120, gain: 0.45 });
    st.sum = st.rows.reduce((a, row) => a + parseNum(row[st.sumCol]), 0);
  },
  bar(x, w, h, t, st) {
    x.fillStyle = G; x.fillRect(0, 0, w, h); trafficLights(x, 34, h / 2, 11);
    const saved = st.send != null && t > st.send + 0.5;
    text(x, st.file, w / 2, h / 2 + 1, 26, '#fff', { weight: 600, align: 'center' });
    text(x, saved ? 'Salvato' : st.send != null && t > st.send ? 'Salvataggio…' : 'Modificato', w - 30, h / 2 + 1, 22, 'rgba(255,255,255,0.8)', { weight: 500, align: 'right' });
    glyph(x, 'search', w - 200, h / 2, 24, 'rgba(255,255,255,0.85)', 3);
  },
  targets(w, h, st) {
    const g = grid(w, st); const n = st.rows.length; const sc = st.sumCol;
    return { total: [g.xs[sc] + g.ws[sc] / 2, g.y0 + (n + 1) * L.rowH + L.rowH / 2], formula: [380, L.rib + L.fx / 2], last: [w / 2, g.y0 + n * L.rowH + L.rowH / 2] };
  },
  click: st => ({ to: 'total', t: (st.typeA ?? st.t0 + 1.4) - 0.25 }),
  draw(x, w, h, t, st) {
    const g = grid(w, st); const n = st.rows.length, sc = st.sumCol;
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    // barra multifunzione (solo schede)
    x.fillStyle = '#f3f2f1'; x.fillRect(0, 0, w, L.rib);
    ['File', 'Home', 'Inserisci', 'Formule', 'Dati', 'Revisione'].forEach((s, i) => {
      const X = 30 + i * 150; const on = s === 'Home';
      text(x, s, X, L.rib / 2 + 1, 26, on ? G : '#3b3a39', { weight: on ? 700 : 500 });
      if (on) { x.fillStyle = G; rr(x, X, L.rib - 6, 80, 5, 2); x.fill(); }
    });
    x.fillStyle = '#e1dfdd'; x.fillRect(0, L.rib - 1, w, 1);
    // barra della formula
    const fy = L.rib; x.fillStyle = '#fff'; x.fillRect(0, fy, w, L.fx); x.fillStyle = '#e1dfdd'; x.fillRect(0, fy + L.fx - 1.5, w, 1.5);
    const editing = typing(st, t) || (st.typeA != null && t > st.typeA - 0.3 && t < st.send);
    const selRow = activeRow(st, t);
    const cellName = selRow == null ? 'A1' : selRow === 'total' ? `${String.fromCharCode(65 + sc)}${n + 2}` : `A${selRow + 2}`;
    x.strokeStyle = '#c8c6c4'; x.lineWidth = 2; rr(x, 14, fy + 10, 120, L.fx - 20, 6); x.stroke(); text(x, cellName, 74, fy + L.fx / 2 + 1, 26, '#323130', { weight: 600, align: 'center' });
    text(x, 'fx', 170, fy + L.fx / 2 + 1, 28, '#605e5c', { weight: 400, fam: 'Lora' });
    x.fillStyle = '#e1dfdd'; x.fillRect(212, fy + 12, 2, L.fx - 24);
    let fxText = '';
    if (st.typeA != null && t >= st.typeA) fxText = t < st.send ? typedText(st, t) : st.text;
    else if (selRow != null && selRow !== 'total') fxText = st.rows[selRow][0];
    if (fxText) { const tw = text(x, fxText, 234, fy + L.fx / 2 + 1, 32, '#201f1e', { weight: 500 }); if (editing) caretAt(x, 238 + tw, fy + L.fx / 2, 36, '#201f1e', t); }
    // intestazioni colonne
    const y0 = g.y0 - L.head; x.fillStyle = '#f3f2f1'; x.fillRect(0, y0, w, L.head);
    g.xs.forEach((cx, i) => { const on = selRow === 'total' ? i === sc : selRow != null && i === 0; if (on) { x.fillStyle = '#d3f0e0'; x.fillRect(cx, y0, g.ws[i], L.head); x.fillStyle = G; x.fillRect(cx, y0 + L.head - 4, g.ws[i], 4); } text(x, String.fromCharCode(65 + i), cx + g.ws[i] / 2, y0 + L.head / 2 + 1, 24, on ? G : '#605e5c', { weight: 600, align: 'center' }); });
    // righe
    const rowsN = Math.ceil((h - g.y0) / L.rowH);
    for (let ri = 0; ri < rowsN; ri++) {
      const Y = g.y0 + ri * L.rowH; x.fillStyle = '#f3f2f1'; x.fillRect(0, Y, L.rn, L.rowH);
      text(x, String(ri + 1), L.rn / 2, Y + L.rowH / 2 + 1, 24, '#605e5c', { weight: 500, align: 'center' });
    }
    // intestazione tabella (riga 1)
    st.cols.forEach((cn, i) => { x.fillStyle = '#e9f5ee'; x.fillRect(g.xs[i], g.y0, g.ws[i], L.rowH); text(x, cn, g.xs[i] + 18, g.y0 + L.rowH / 2 + 1, 28, '#0b5a2e', { weight: 700, align: i === sc ? 'left' : 'left' }); });
    // dati
    st.rows.forEach((row, ri) => {
      const ta = st.rowT[ri]; const k = lin(t, ta, ta + 0.2); if (k <= 0) return; const Y = g.y0 + (ri + 1) * L.rowH;
      x.fillStyle = `rgba(33,163,102,${0.22 * (1 - lin(t, ta + 0.2, ta + 0.8))})`; x.fillRect(L.rn, Y, w - L.rn, L.rowH);
      x.save(); x.beginPath(); x.rect(L.rn, Y, w, L.rowH); x.clip(); x.translate(0, (1 - eout(k)) * 26);
      row.forEach((v, ci) => { if (ci >= g.xs.length) return; const num = ci === sc; text(x, num ? st.currency + v : v, num ? g.xs[ci] + g.ws[ci] - 18 : g.xs[ci] + 18, Y + L.rowH / 2 + 1, 28, '#201f1e', { weight: 500, align: num ? 'right' : 'left', maxW: g.ws[ci] - 30 }); });
      x.restore();
    });
    // riga del totale
    const TY = g.y0 + (n + 1) * L.rowH; const showTot = st.typeA == null || t > st.typeA - 0.4;
    if (showTot) {
      x.fillStyle = '#fafafa'; x.fillRect(L.rn, TY, w - L.rn, L.rowH);
      text(x, st.total, g.xs[0] + 18, TY + L.rowH / 2 + 1, 30, '#201f1e', { weight: 800 });
      const cx = g.xs[sc], cw = g.ws[sc];
      if (st.typeA != null && t >= st.typeA && t < st.send) {
        const s = typedText(st, t); const tw = text(x, s, cx + 14, TY + L.rowH / 2 + 1, 28, '#201f1e', { weight: 500 }); caretAt(x, cx + 17 + tw, TY + L.rowH / 2, 34, '#201f1e', t);
        if (/\d.*:/.test(s)) { // intervallo evidenziato come in Excel
          x.fillStyle = 'rgba(45,110,230,0.10)'; x.fillRect(cx, g.y0 + L.rowH, cw, n * L.rowH);
          x.strokeStyle = '#2d6ee6'; x.lineWidth = 3.5; x.strokeRect(cx + 2, g.y0 + L.rowH + 2, cw - 4, n * L.rowH - 4);
        }
      } else if (st.send == null || t >= st.send) {
        const k = pop(t, st.send ?? -1, 0.38, 1.8);
        x.fillStyle = `rgba(33,163,102,${0.35 * (1 - lin(t, (st.send ?? -1) + 0.3, (st.send ?? -1) + 1.2))})`; x.fillRect(cx, TY, cw, L.rowH);
        scaleAt(x, cx + cw - 20, TY + L.rowH / 2, k, () => text(x, st.currency + fmtNum(st.sum), cx + cw - 18, TY + L.rowH / 2 + 2, 44, G, { weight: 800, align: 'right' }));
      }
    }
    // griglia
    x.strokeStyle = '#e1dfdd'; x.lineWidth = 1.5;
    for (let ri = 0; ri <= rowsN; ri++) { const Y = g.y0 + ri * L.rowH; x.beginPath(); x.moveTo(0, Y); x.lineTo(w, Y); x.stroke(); }
    [L.rn, ...g.xs.slice(1), g.xs[g.xs.length - 1] + g.ws[g.ws.length - 1]].forEach(X => { x.beginPath(); x.moveTo(X, y0); x.lineTo(X, h); x.stroke(); });
    if (showTot) { x.strokeStyle = '#201f1e'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(L.rn, TY); x.lineTo(g.xs[sc] + g.ws[sc], TY); x.stroke(); }
    // cella selezionata (bordo verde con quadratino)
    if (selRow != null) {
      const Y = selRow === 'total' ? TY : g.y0 + (selRow + 1) * L.rowH; const X = selRow === 'total' ? g.xs[sc] : g.xs[0], W2 = selRow === 'total' ? g.ws[sc] : g.ws[0];
      x.strokeStyle = G; x.lineWidth = 4.5; x.strokeRect(X + 1, Y + 1, W2 - 2, L.rowH - 2); x.fillStyle = G; x.fillRect(X + W2 - 7, Y + L.rowH - 7, 12, 12); x.fillStyle = '#fff'; x.fillRect(X + W2 - 7, Y + L.rowH - 9, 12, 2);
    }
    // schede dei fogli in basso
    x.fillStyle = '#f3f2f1'; x.fillRect(0, h - 46, w, 46); x.fillStyle = '#fff'; x.fillRect(90, h - 46, 170, 46); x.fillStyle = G; x.fillRect(90, h - 6, 170, 4);
    text(x, 'Foglio1', 175, h - 22, 22, G, { weight: 700, align: 'center' }); text(x, '+', 50, h - 22, 30, '#605e5c', { weight: 400, align: 'center' });
  },
};

function grid(w, st) {
  const n = st.cols.length; const avail = w - L.rn - 120; const base = [0.38, 0.32, 0.3];
  const ws = st.widths || (n === 3 ? base.map(f => Math.round(avail * f)) : Array(n).fill(Math.round(avail / n)));
  const xs = []; let X = L.rn; ws.forEach(cw => { xs.push(X); X += cw; });
  return { xs, ws, y0: L.rib + L.fx + L.head };
}
function activeRow(st, t) {
  if (st.typeA != null && t > st.typeA - 0.3) return 'total';
  let a = null; st.rowT.forEach((ta, i) => { if (t > ta) a = i; }); return a;
}
