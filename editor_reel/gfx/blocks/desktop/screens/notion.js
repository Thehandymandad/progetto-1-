// Pagina di appunti (stile Notion, generico): barra laterale chiara, copertina, icona, titolo che si scrive,
// proprietà (Stato che diventa "Completato"), checklist che compare e si spunta voce per voce.
// st: { space, pages:[…], text (titolo), items:[…], due, icon }   tempi: itemsAt, checksAt (parole) target: title, list
import { rr, lin, eout, F, text, typedText, typing, caretAt, glyph, checkbox, pill, pop, scaleAt, steps, endOf } from '../kit.js';
import { drawIcon } from '../../../core/icons.js';

const SB = 260, IY = 390, IH = 64;
export default {
  name: 'notion', dark: false, accent: '#2383E2', tb: 56, title: st => st.text || 'Senza titolo', sendSfx: false, sendDelay: 0.05, afterType: 2.2,
  defaults: {
    space: 'Il mio spazio', pages: ['Lancio prodotto', 'Contenuti', 'Clienti', 'Riunioni'], icon: 'rocket', due: '20 dic 2026',
    text: 'Lancio nuovo prodotto', items: ['Scrivere il copy della landing', 'Registrare il video demo', 'Collegare il modulo a Sheets', 'Programmare la newsletter'],
  },
  typeDelay: 0.7, focus: 'list', zoomScale: 1.4,
  prepare(c, s, r, st) {
    const n = st.items.length; const a = (st.send ?? s.t0 + 0.4) + 0.15;
    st.itemT = steps(c, s, r, st, n, a, a + 0.12 * (n - 1), { key: 'itemsAt', sfx: null });
    const b = st.itemT[n - 1] + 0.45; st.checkT = steps(c, s, r, st, n, b, Math.min(b + 0.45 * (n - 1), endOf(st) - 0.3), { key: 'checksAt', sfx: 'pop', f: 1400, df: 150, gain: 0.5 });
    c.sfx('ding', st.checkT[n - 1] + 0.3, 0.45, { f: 1760 });
  },
  targets(w, h) { return { title: [SB + 330, 248], list: [SB + 330, IY + 2 * IH] }; },
  click: st => ({ to: 'list', t: st.checkT?.[0] ?? st.t0 + 2 }),
  draw(x, w, h, t, st) {
    x.fillStyle = '#F7F7F5'; x.fillRect(0, 0, SB, h); x.fillStyle = '#ebebea'; x.fillRect(SB - 1.5, 0, 1.5, h);
    initials(x, 40, 40, 17, '#e0dfdc', 'S', '#37352F'); text(x, st.space, 68, 41, 24, '#37352F', { weight: 600, maxW: SB - 80 });
    [['search', 'Cerca'], ['home', 'Home'], ['inbox', 'Posta in arrivo']].forEach(([g, lb], i) => { glyph(x, g, 40, 96 + i * 46, 22, '#91918e', 2.6); text(x, lb, 66, 97 + i * 46, 23, '#5f5e5b', { weight: 500 }); });
    text(x, 'Privato', 24, 256, 20, '#91918e', { weight: 600 });
    st.pages.forEach((p, i) => {
      const Y = 298 + i * 46; const on = i === 0; if (on) { x.fillStyle = '#EAEAE8'; rr(x, 10, Y - 21, SB - 20, 42, 8); x.fill(); }
      glyph(x, 'file', 40, Y, 22, '#91918e', 2.4); text(x, i === 0 ? (st.text || p) : p, 66, Y + 1, 23, on ? '#37352F' : '#5f5e5b', { weight: on ? 600 : 500, maxW: SB - 80 });
    });
    // pagina
    const PX = SB; x.fillStyle = '#fff'; x.fillRect(PX, 0, w - PX, h);
    text(x, 'Privato  /  ' + (st.text || 'Senza titolo'), PX + 30, 30, 20, '#91918e', { weight: 500, maxW: 560 });
    text(x, 'Condividi', w - 90, 30, 21, '#37352F', { weight: 500, align: 'right' }); glyph(x, 'star', w - 50, 30, 22, '#91918e', 2.4);
    const g = x.createLinearGradient(PX, 0, w, 0); g.addColorStop(0, '#FDE68A'); g.addColorStop(0.5, '#FBCFE8'); g.addColorStop(1, '#BFDBFE'); x.fillStyle = g; x.fillRect(PX, 58, w - PX, 106);
    drawIcon(x, st.icon, PX + 120, 166, 104);
    const ML = PX + 72;
    const s = typedText(st, t);
    if (st.typeA != null && t < st.typeA && !s) text(x, 'Senza titolo', ML, 260, 54, '#d3d3d1', { weight: 800 });
    else { const tw = text(x, st.typeA != null && t < st.typeA ? '' : s, ML, 260, 54, '#37352F', { weight: 800, maxW: w - ML - 40 }); if (typing(st, t) || (st.typeA != null && t > st.typeA - 0.5 && t < st.send)) caretAt(x, ML + tw + 4, 260, 56, '#37352F', t, 3); }
    // proprietà
    const done = st.checkT && t >= st.checkT[st.checkT.length - 1] + 0.2;
    glyph(x, 'list', ML + 10, 330, 20, '#91918e', 2.4); text(x, 'Stato', ML + 34, 331, 23, '#91918e', { weight: 500 });
    const pk = done ? pop(t, st.checkT[st.checkT.length - 1] + 0.2, 0.3, 1.8) : 1;
    scaleAt(x, ML + 190, 331, pk, () => pill(x, ML + 160, 331, done ? 'Completato' : 'In corso', done ? '#DBEDDB' : '#FDECC8', done ? '#1C3829' : '#402C1B', 22, 14, 38));
    glyph(x, 'cal', ML + 400, 330, 20, '#91918e', 2.4); text(x, 'Scadenza  ' + st.due, ML + 424, 331, 23, '#91918e', { weight: 500 });
    // checklist
    st.items.forEach((it, i) => {
      const ta = st.itemT[i]; const k = pop(t, ta, 0.3, 1.2); if (k <= 0) return; const Y = IY + i * IH;
      x.save(); x.translate(0, (1 - Math.min(1, k)) * 20);
      const ck = lin(t, st.checkT[i], st.checkT[i] + 0.3);
      checkbox(x, ML, Y - 17, 34, ck, '#2383E2', '#9b9a97', 6);
      const tw = text(x, it, ML + 56, Y + 1, 33, ck > 0.5 ? '#9b9a97' : '#37352F', { weight: 500, maxW: w - ML - 100 });
      if (ck > 0) { x.fillStyle = '#9b9a97'; x.fillRect(ML + 56, Y, Math.min(tw, w - ML - 100) * eout(ck), 2.5); }
      x.restore();
    });
  },
};
function initials(x, cx, cy, r, bg, label, fg) { x.fillStyle = bg; rr(x, cx - r, cy - r, r * 2, r * 2, 6); x.fill(); text(x, label, cx, cy + 1, r * 1.1, fg, { weight: 700, align: 'center' }); }
