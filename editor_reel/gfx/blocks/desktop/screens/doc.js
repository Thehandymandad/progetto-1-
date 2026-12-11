// Documento (stile editor di testi chiaro): barra strumenti con stile/carattere/B I U, pagina bianca su fondo grigio,
// titolo e testo che si scrive con il cursore, conteggio parole in basso.
// st: { file, title, text, intro }   target: title, text, share
import { rr, lin, eout, F, text, wrapLines, typedText, typing, caretAt, glyph, button, pop, scaleAt } from '../kit.js';
import { drawIcon } from '../../../core/icons.js';

const TB = 74;
export default {
  name: 'doc', dark: false, accent: '#2B7CD3', tb: 60, icon: 'docs', sendSfx: false, afterType: 0.7,
  title: st => `${st.file} — Modificato`,
  defaults: {
    file: 'Proposta Rossi', title: 'Proposta per Rossi Srl',
    text: 'Ciao Marco, ecco la proposta: automatizziamo preventivi e fatture, così risparmi 10 ore a settimana.',
  },
  typeDelay: 0.8, focus: 'text', zoomScale: 1.5,
  targets(w, h, st, t) { return { title: [w / 2, TB + 120], text: [w / 2, TB + 260], share: [w - 110, TB / 2] }; },
  click: st => ({ to: 'share', t: (st.typeB ?? st.t0 + 1.5) + 0.5 }),
  draw(x, w, h, t, st) {
    x.fillStyle = '#eef0f3'; x.fillRect(0, 0, w, h);
    // barra strumenti
    x.fillStyle = '#f8f9fb'; x.fillRect(0, 0, w, TB); x.fillStyle = '#dfe3e8'; x.fillRect(0, TB - 2, w, 2);
    glyph(x, 'back', 40, TB / 2, 24, '#5f6368', 3.5); glyph(x, 'fwd', 80, TB / 2, 24, '#5f6368', 3.5);
    const dd = (X, label, wd) => { x.strokeStyle = '#d5d9de'; x.lineWidth = 2; rr(x, X, 14, wd, TB - 28, 8); x.stroke(); text(x, label, X + 14, TB / 2 + 1, 24, '#3c4043', { weight: 500 }); x.fillStyle = '#5f6368'; x.beginPath(); x.moveTo(X + wd - 26, TB / 2 - 4); x.lineTo(X + wd - 14, TB / 2 - 4); x.lineTo(X + wd - 20, TB / 2 + 4); x.fill(); };
    dd(120, 'Testo normale', 210); dd(345, 'Inter', 130); dd(490, '12', 72);
    const titling = st.typeA == null || t < st.typeA;
    ['B', 'I', 'U'].forEach((b, i) => {
      const X = 590 + i * 54; if (b === 'B' && !titling) { x.fillStyle = '#dbe7fb'; rr(x, X - 22, 16, 44, TB - 32, 8); x.fill(); }
      text(x, b, X, TB / 2 + 1, 28, '#3c4043', { weight: b === 'B' ? 800 : 500, fam: b === 'I' ? 'Lora' : 'Inter', align: 'center' });
      if (b === 'U') { x.fillStyle = '#3c4043'; x.fillRect(X - 10, TB / 2 + 15, 20, 2.5); }
    });
    glyph(x, 'list', 770, TB / 2, 26, '#5f6368', 3);
    const cl = st.cursor?.[0]?.t; const pk = cl != null ? Math.sin(Math.PI * lin(t, cl - 0.06, cl + 0.14)) : 0;
    button(x, w - 190, 14, 160, TB - 28, 'Condividi', '#0b57d0', '#fff', { size: 24, weight: 600, press: pk });
    // pagina
    const PX = 110, PW = w - 220, PY = TB + 36;
    x.save(); x.shadowColor = 'rgba(0,0,0,0.12)'; x.shadowBlur = 20; x.shadowOffsetY = 4; x.fillStyle = '#fff'; x.fillRect(PX, PY, PW, h); x.restore();
    const ML = PX + 80, MW = PW - 160;
    text(x, st.title, ML, PY + 86, 48, '#1f1f1f', { weight: 800, maxW: MW });
    x.fillStyle = '#c7ccd3'; x.fillRect(ML, PY + 126, 120, 4);
    text(x, 'Preparata il 11 dicembre · 2 pagine', ML, PY + 164, 24, '#80868b', { weight: 500 });
    // testo che si scrive
    const s = typedText(st, t); x.font = F(34, 400); const lines = wrapLines(x, s, MW); const LH = 52; const y0 = PY + 236;
    lines.forEach((l, i) => text(x, l, ML, y0 + i * LH, 34, '#202124', { weight: 400 }));
    if (st.typeA == null || t >= st.typeA - 0.5) { const last = lines[lines.length - 1] || ''; x.font = F(34, 400); caretAt(x, ML + x.measureText(last).width + 3, y0 + (lines.length - 1) * LH, 44, '#1a73e8', t, 3.5); }
    // barra di stato
    const words = s.trim() ? s.trim().split(/\s+/).length : 0;
    x.fillStyle = '#f8f9fb'; x.fillRect(0, h - 44, w, 44); x.fillStyle = '#dfe3e8'; x.fillRect(0, h - 44, w, 1.5);
    text(x, `Pagina 1 di 1 · ${words} parole`, 30, h - 22, 22, '#5f6368', { weight: 500 });
    text(x, typing(st, t) ? 'Salvataggio…' : 'Tutte le modifiche salvate', w - 30, h - 22, 22, '#5f6368', { weight: 500, align: 'right' });
  },
};
