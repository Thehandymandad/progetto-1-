// Editor di codice scuro (stile VS Code): barra attività, esplora file, scheda, numeri di riga, colori della sintassi,
// righe che si scrivono con il cursore, riga corrente evidenziata, barra di stato blu.
// st: { file, project, pre (codice già presente), text (codice digitato), files:[…] }   target: caret, top
import { rr, lin, F, text, typedText, typing, caretAt, glyph, MONO, drawCode } from '../kit.js';

const AB = 64, SB = 230, TAB = 56, ST = 38, FS = 30, LH = 45;
export default {
  name: 'code', dark: true, accent: '#3B9EFF', tb: 56, keepText: true, sendSfx: false, afterType: 0.8,
  barBg: '#1f1f1f', barFg: '#cccccc', title: st => `${st.file} — ${st.project}`,
  defaults: {
    file: 'automazione.py', project: 'negozio', files: ['automazione.py', 'config.json', 'requirements.txt', '.env'],
    pre: 'import requests\nfrom negozio import ordini_di_oggi\n\nWEBHOOK = "https://hook.esempio.it/team"\n\n',
    text: 'def avvisa(ordine):\n    # un messaggio per ogni ordine\n    testo = f"Nuovo ordine: {ordine.totale}€"\n    requests.post(WEBHOOK, data=testo)\n\nfor o in ordini_di_oggi():\n    avvisa(o)',
  },
  typeDelay: 0.8, typeRate: 0.025, typeMax: 4.5, focus: 'caret', zoomScale: 1.45,
  targets(w, h, st, t) {
    const all = (st.pre || '') + typedText(st, t); const ls = all.split('\n'); const n = ls.length;
    const cx = AB + SB + 84; x0.font = F(FS, 400, MONO);
    return { caret: [cx + x0.measureText(ls[n - 1]).width, TAB + 18 + (n - 0.5) * LH], top: [w / 2, TAB + 120] };
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#1f1f1f'; x.fillRect(0, 0, w, h);
    // barra attività
    x.fillStyle = '#181818'; x.fillRect(0, 0, AB, h);
    ['file', 'search', 'branch', 'play', 'grid'].forEach((g, i) => { const on = i === 0; if (on) { x.fillStyle = '#0078D4'; x.fillRect(0, 22 + i * 70, 4, 50); } glyph(x, g, AB / 2, 47 + i * 70, 32, on ? '#e6e6e6' : '#7d7d7d', 3); });
    // esplora
    x.fillStyle = '#181818'; x.fillRect(AB, 0, SB, h); x.fillStyle = '#2b2b2b'; x.fillRect(AB + SB - 1, 0, 1, h);
    text(x, 'ESPLORA', AB + 22, 34, 20, '#9d9d9d', { weight: 600 });
    text(x, '⌄ ' + st.project.toUpperCase(), AB + 16, 80, 22, '#cccccc', { weight: 700 });
    st.files.forEach((f, i) => {
      const Y = 124 + i * 46; const on = f === st.file;
      if (on) { x.fillStyle = '#37373d'; x.fillRect(AB, Y - 22, SB - 1, 44); }
      const ext = f.split('.').pop(); const col = ext === 'py' ? '#4B8BBE' : ext === 'json' ? '#CBCB41' : ext === 'txt' ? '#8a8a8a' : '#e5c07b';
      x.fillStyle = col; rr(x, AB + 30, Y - 9, 18, 18, 4); x.fill();
      text(x, f, AB + 60, Y + 1, 22, on ? '#ffffff' : '#c5c5c5', { weight: 500, maxW: SB - 70 });
    });
    // schede
    const EX = AB + SB; x.fillStyle = '#181818'; x.fillRect(EX, 0, w - EX, TAB);
    x.fillStyle = '#1f1f1f'; x.fillRect(EX, 0, 290, TAB); x.fillStyle = '#0078D4'; x.fillRect(EX, 0, 290, 3);
    x.fillStyle = '#4B8BBE'; rr(x, EX + 20, TAB / 2 - 9, 18, 18, 4); x.fill();
    text(x, st.file, EX + 50, TAB / 2 + 1, 24, '#ffffff', { weight: 500 });
    const dirty = typing(st, t); if (dirty) { x.fillStyle = '#e6e6e6'; x.beginPath(); x.arc(EX + 262, TAB / 2, 7, 0, 7); x.fill(); } else glyph(x, 'x', EX + 262, TAB / 2, 14, '#9d9d9d', 2.5);
    text(x, 'config.json', EX + 320, TAB / 2 + 1, 24, '#8a8a8a', { weight: 500 });
    // codice
    const all = (st.pre || '') + typedText(st, t); const ls = all.split('\n');
    const cur = ls.length - 1; const y0 = TAB + 18;
    const maxL = Math.floor((h - ST - y0) / LH); const off = Math.max(0, ls.length - maxL);
    for (let i = off; i < ls.length; i++) {
      const Y = y0 + (i - off) * LH + LH / 2;
      if (i === cur) { x.fillStyle = '#2a2d2e'; x.fillRect(EX, Y - LH / 2, w - EX, LH); }
      text(x, String(i + 1), EX + 56, Y, 26, i === cur ? '#cccccc' : '#6e7681', { weight: 400, fam: MONO, align: 'right' });
      const end = drawCode(x, ls[i], EX + 84, Y, FS);
      if (i === cur && (st.typeA == null || t > st.typeA - 0.6)) caretAt(x, end + 1, Y, 38, '#aeafad', t, 3);
    }
    // barra di stato
    x.fillStyle = '#0078D4'; x.fillRect(0, h - ST, w, ST);
    text(x, '⎇ main', 20, h - ST / 2, 22, '#fff', { weight: 500 });
    text(x, `Ln ${cur + 1}, Col ${ls[cur].length + 1}   UTF-8   Python 3.12`, w - 20, h - ST / 2, 22, '#fff', { weight: 500, align: 'right' });
  },
};
const x0 = document.createElement('canvas').getContext('2d');
