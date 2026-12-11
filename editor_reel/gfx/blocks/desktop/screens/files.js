// Cartella di file (stile Finder chiaro): barra laterale con Preferiti/iCloud/Tag, barra con nome cartella, griglia
// di file che compaiono uno a uno (icone con il tipo), poi uno viene selezionato. Barra di stato con il conteggio.
// st: { folder, files:[nomi], select (nome o indice) }   tempi: filesAt, selectAt (parole)   target: selected
import { rr, lin, eout, F, text, wrapLines, glyph, pop, scaleAt, steps, ellipsis, endOf } from '../kit.js';

const SB = 240, TBR = 78, COLS = 4, CW = 222, CHH = 236;
const TYPES = { pdf: ['PDF', '#E5484D'], xlsx: ['XLSX', '#107C41'], csv: ['CSV', '#107C41'], docx: ['DOCX', '#2B7CD3'], pptx: ['PPTX', '#D9480F'], txt: ['TXT', '#8E8E93'], zip: ['ZIP', '#8E8E93'], mp4: ['MP4', '#AF52DE'], mov: ['MOV', '#AF52DE'], json: ['JSON', '#E5A100'] };
export default {
  name: 'files', dark: false, accent: '#0A84FF', tb: 56, title: st => st.folder, autoType: false,
  defaults: { folder: 'Fatture 2026', files: ['Fattura_001.pdf', 'Fattura_002.pdf', 'Clienti.xlsx', 'Contratto.docx', 'Logo.png', 'Report_Q4.pdf', 'Foto_evento.jpg', 'Archivio.zip'], select: 2 },
  focus: 'selected', zoomScale: 1.5,
  prepare(c, s, r, st) {
    const n = Math.min(st.files.length, 8); const a = s.t0 + 0.55;
    st.fT = steps(c, s, r, st, n, a, a + 0.16 * (n - 1), { key: 'filesAt', f: 1100, df: 70, gain: 0.4 });
    st.sel = typeof st.select === 'number' ? st.select : Math.max(0, st.files.indexOf(st.select));
    st.selT = st.at(r.selectAt, Math.min(st.fT[n - 1] + 0.6, endOf(st)));
  },
  targets(w, h, st) { const i = st.sel; return { selected: [SB + 30 + (i % COLS) * CW + CW / 2 + 50, TBR + 20 + Math.floor(i / COLS) * CHH + 110] }; },
  click: st => ({ to: 'selected', t: st.selT }),
  draw(x, w, h, t, st) {
    x.fillStyle = '#e9e9ec'; x.fillRect(0, 0, SB, h); x.fillStyle = '#d6d6da'; x.fillRect(SB - 1.5, 0, 1.5, h);
    const side = [['Preferiti', null], ['Scrivania', 'folder'], ['Documenti', 'folder'], ['Download', 'folder'], [st.folder, 'folder'], ['iCloud', null], ['iCloud Drive', 'folder'], ['Tag', null]];
    let Y = 34; side.forEach(([lb, g]) => {
      if (!g) { text(x, lb, 22, Y, 19, '#8e8e93', { weight: 700 }); Y += 40; return; }
      const on = lb === st.folder; if (on) { x.fillStyle = '#d0d0d5'; rr(x, 10, Y - 21, SB - 20, 42, 9); x.fill(); }
      glyph(x, g, 40, Y, 22, '#0A84FF', 2.6); text(x, lb, 64, Y + 1, 22, '#1d1d1f', { weight: on ? 600 : 500, maxW: SB - 80 }); Y += 46;
    });
    [['Rosso', '#FF3B30'], ['Verde', '#34C759']].forEach(([lb, col]) => { x.fillStyle = col; x.beginPath(); x.arc(40, Y, 8, 0, 7); x.fill(); text(x, lb, 64, Y + 1, 22, '#1d1d1f', { weight: 500 }); Y += 44; });
    // area file
    x.fillStyle = '#fff'; x.fillRect(SB, 0, w - SB, h);
    x.fillStyle = '#f6f6f8'; x.fillRect(SB, 0, w - SB, TBR); x.fillStyle = '#e1e1e5'; x.fillRect(SB, TBR - 1.5, w - SB, 1.5);
    glyph(x, 'back', SB + 36, TBR / 2, 24, '#6e6e73', 3.5); glyph(x, 'fwd', SB + 76, TBR / 2, 24, '#c7c7cc', 3.5);
    text(x, st.folder, SB + 110, TBR / 2 + 1, 30, '#1d1d1f', { weight: 800 });
    x.fillStyle = '#e1e1e6'; rr(x, w - 270, TBR / 2 - 20, 62, 40, 9); x.fill(); glyph(x, 'grid', w - 239, TBR / 2, 22, '#1d1d1f'); glyph(x, 'list', w - 182, TBR / 2, 22, '#6e6e73', 2.6);
    glyph(x, 'search', w - 60, TBR / 2, 26, '#6e6e73', 3);
    const n = st.fT.length; const selOn = t >= st.selT; const shown = st.fT.filter(tt => t >= tt).length;
    st.files.slice(0, n).forEach((f, i) => {
      const k = pop(t, st.fT[i], 0.34, 1.5); if (k <= 0) return;
      const cx = SB + 30 + (i % COLS) * CW + CW / 2, cy = TBR + 20 + Math.floor(i / COLS) * CHH + 80;
      const on = selOn && i === st.sel; const sk = on ? pop(t, st.selT, 0.25, 2) : 0;
      scaleAt(x, cx, cy + 20, k, () => {
        x.save(); x.translate(0, (1 - Math.min(1, k)) * -30);
        if (on) { x.fillStyle = 'rgba(10,132,255,0.16)'; rr(x, cx - 84, cy - 78, 168, 156, 18); x.fill(); }
        fileIcon(x, f, cx, cy, 1 + 0.04 * Math.sin(Math.PI * Math.min(1, sk)));
        x.font = F(23, 500); const L = wrapLines(x, f.replace(/_/g, '_​'), CW - 30).slice(0, 2).map(l => ellipsis(x, l, CW - 30));
        L.forEach((l, j) => {
          const ly = cy + 106 + j * 30;
          if (on) { const lw = x.measureText(l).width + 22; x.fillStyle = '#0A84FF'; rr(x, cx - lw / 2, ly - 15, lw, 30, 8); x.fill(); }
          text(x, l, cx, ly + 1, 23, on ? '#fff' : '#1d1d1f', { weight: on ? 600 : 500, align: 'center' });
        });
        x.restore();
      });
    });
    x.fillStyle = '#f6f6f8'; x.fillRect(SB, h - 42, w - SB, 42); x.fillStyle = '#e1e1e5'; x.fillRect(SB, h - 42, w - SB, 1.5);
    text(x, `${selOn ? '1 di ' : ''}${shown} elementi · 48,2 GB disponibili`, (SB + w) / 2, h - 20, 21, '#6e6e73', { weight: 500, align: 'center' });
  },
};
// icona file: foglio con angolo piegato e fascia col tipo; immagini con miniatura; zip con cerniera
export function fileIcon(x, name, cx, cy, s = 1) {
  const ext = (name.split('.').pop() || '').toLowerCase(); const W = 104 * s, H = 132 * s, X = cx - W / 2, Y = cy - H / 2, fo = 30 * s;
  x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 10; x.shadowOffsetY = 4;
  if (['png', 'jpg', 'jpeg', 'heic'].includes(ext)) {
    x.fillStyle = '#fff'; rr(x, X - 12 * s, Y + 14 * s, W + 24 * s, H - 28 * s, 8 * s); x.fill(); x.restore();
    const g = x.createLinearGradient(0, Y + 20 * s, 0, Y + H - 20 * s); g.addColorStop(0, ext === 'png' ? '#C4B5FD' : '#7DD3FC'); g.addColorStop(1, ext === 'png' ? '#8B5CF6' : '#0EA5E9');
    x.fillStyle = g; rr(x, X - 6 * s, Y + 20 * s, W + 12 * s, H - 40 * s, 5 * s); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.moveTo(X, Y + H - 26 * s); x.lineTo(X + W * 0.38, Y + H * 0.45); x.lineTo(X + W * 0.62, Y + H * 0.62); x.lineTo(X + W * 0.78, Y + H * 0.52); x.lineTo(X + W + 6 * s, Y + H - 26 * s); x.closePath(); x.fill();
    x.fillStyle = '#FDE68A'; x.beginPath(); x.arc(X + W * 0.75, Y + H * 0.33, 10 * s, 0, 7); x.fill(); return;
  }
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + W - fo, Y); x.lineTo(X + W, Y + fo); x.lineTo(X + W, Y + H); x.lineTo(X, Y + H); x.closePath(); x.fill(); x.restore();
  x.strokeStyle = '#d1d1d6'; x.lineWidth = 1.5; x.stroke();
  x.fillStyle = '#e5e5ea'; x.beginPath(); x.moveTo(X + W - fo, Y); x.lineTo(X + W - fo, Y + fo); x.lineTo(X + W, Y + fo); x.closePath(); x.fill();
  const [lab, col] = TYPES[ext] || [ext.toUpperCase().slice(0, 4), '#8E8E93'];
  x.fillStyle = '#e5e5ea'; for (let i = 0; i < 4; i++) x.fillRect(X + 16 * s, Y + 36 * s + i * 13 * s, (i === 3 ? 40 : 70) * s, 5 * s);
  x.fillStyle = col; rr(x, X + 10 * s, Y + H - 44 * s, W - 20 * s, 30 * s, 6 * s); x.fill();
  text(x, lab, cx, Y + H - 28 * s, 18 * s, '#fff', { weight: 800, align: 'center' });
}
