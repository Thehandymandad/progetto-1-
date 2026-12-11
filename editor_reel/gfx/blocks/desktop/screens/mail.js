// Client email chiaro (stile Mail): barra laterale con cartelle, finestra "Nuovo messaggio" con A (chip del
// destinatario), Oggetto, testo che si scrive e allegato; "Invia" fa volare via il messaggio, compare nella
// cartella Inviati e un toast "Messaggio inviato".
// st: { to, toName, subject, text, attach }   target: send, body, to
import { rr, lin, eout, F, text, wrapLines, typedText, typing, caretAt, glyph, button, pop, scaleAt, toast, initials, appear } from '../kit.js';
import { drawIcon } from '../../../core/icons.js';
import { pressK } from '../desk.js';

const SB = 250, TBR = 76, ROW = 70;
export default {
  name: 'mail', dark: false, accent: '#0A84FF', tb: 56, title: 'Posta', sendSfx: 'swoosh',
  defaults: {
    to: 'marco@rossi.it', toName: 'Marco Rossi', subject: 'Il tuo preventivo è pronto',
    text: 'Ciao Marco, in allegato trovi il preventivo. Fammi sapere se hai domande!', attach: 'Preventivo.pdf',
  },
  typeDelay: 1.25, focus: 'body', zoomScale: 1.45,
  targets(w, h) { return { send: [w - 100, TBR / 2], body: [SB + 380, TBR + ROW * 2 + 110], to: [SB + 260, TBR + ROW / 2] }; },
  click: st => ({ to: 'send', t: st.send ?? st.t0 + 2 }),
  draw(x, w, h, t, st) {
    const sent = st.send != null && t >= st.send;
    // barra laterale
    x.fillStyle = '#efeff2'; x.fillRect(0, 0, SB, h); x.fillStyle = '#dcdce0'; x.fillRect(SB - 1.5, 0, 1.5, h);
    text(x, 'Preferiti', 26, 36, 20, '#8a8a8e', { weight: 600 });
    const folders = [['inbox', 'In arrivo', '12'], ['send', 'Inviati', ''], ['file', 'Bozze', sent ? '' : '1'], ['folder', 'Archivio', '']];
    folders.forEach(([g, lb, n], i) => {
      const Y = 82 + i * 60; const on = sent ? i === 1 : i === 0;
      if (on) { x.fillStyle = '#d6d6db'; rr(x, 12, Y - 26, SB - 24, 52, 12); x.fill(); }
      glyph(x, g, 44, Y, 26, '#0A84FF', 3); text(x, lb, 74, Y + 1, 26, '#1d1d1f', { weight: on ? 600 : 500 });
      if (n) text(x, n, SB - 30, Y + 1, 22, '#8a8a8e', { weight: 600, align: 'right' });
    });
    // sotto: cartella Inviati con il nuovo messaggio
    x.fillStyle = '#fff'; x.fillRect(SB, 0, w - SB, h);
    if (sent) {
      text(x, 'Inviati', SB + 40, 56, 36, '#1d1d1f', { weight: 800 }); text(x, '1 messaggio · ora', SB + 40, 98, 22, '#8a8a8e', { weight: 500 });
      const k = pop(t, st.send + 0.25, 0.35, 1.4);
      scaleAt(x, SB + 40, 170, k, () => {
        x.fillStyle = '#e8f1ff'; rr(x, SB + 24, 130, w - SB - 48, 128, 16); x.fill();
        initials(x, SB + 84, 194, 32, '#5E5CE6', st.toName[0]);
        text(x, st.toName, SB + 134, 168, 28, '#1d1d1f', { weight: 700 }); text(x, 'ora', w - 50, 168, 22, '#8a8a8e', { weight: 500, align: 'right' });
        text(x, st.subject, SB + 134, 204, 26, '#1d1d1f', { weight: 600, maxW: w - SB - 220 });
        text(x, st.text, SB + 134, 236, 22, '#6e6e73', { weight: 400, maxW: w - SB - 220 });
      });
      [0, 1, 2].forEach(i => { x.fillStyle = '#f2f2f4'; rr(x, SB + 24, 280 + i * 110, w - SB - 48, 90, 14); x.fill(); });
    }
    // finestra di composizione (vola via all'invio)
    const fk = sent ? eout(lin(t, st.send, st.send + 0.42)) : 0;
    if (fk < 1) {
      x.save(); x.translate(0, -fk * (h + 80)); const sc = 1 - 0.12 * fk; x.translate((SB + w) / 2, h / 2); x.scale(sc, sc); x.translate(-(SB + w) / 2, -h / 2);
      x.fillStyle = '#fff'; x.fillRect(SB, 0, w - SB, h);
      // barra strumenti
      x.fillStyle = '#f7f7f9'; x.fillRect(SB, 0, w - SB, TBR); x.fillStyle = '#e3e3e6'; x.fillRect(SB, TBR - 1.5, w - SB, 1.5);
      text(x, 'Nuovo messaggio', SB + 36, TBR / 2 + 1, 28, '#1d1d1f', { weight: 700 });
      glyph(x, 'clip', w - 260, TBR / 2, 30, '#6e6e73', 3);
      const pk = Math.max(pressK(st, t), st.cursor ? pressK(st, t, st.cursor[0].t) : 0);
      button(x, w - 178, 12, 152, TBR - 24, 'Invia', '#0A84FF', '#fff', { size: 26, weight: 700, r: 12, press: pk, icon: (X, Y) => glyph(x, 'send', X + 36, Y + (TBR - 24) / 2, 24, '#fff') });
      // campi
      const fy = TBR; text(x, 'A:', SB + 36, fy + ROW / 2, 28, '#8a8a8e', { weight: 500 });
      const ck = pop(t, st.t0 + 0.45, 0.32, 1.6);
      scaleAt(x, SB + 100, fy + ROW / 2, ck, () => {
        x.font = F(26, 600); const cw = x.measureText(st.to).width + 70; x.fillStyle = '#e3efff'; rr(x, SB + 92, fy + 14, cw, ROW - 28, (ROW - 28) / 2); x.fill();
        initials(x, SB + 113, fy + ROW / 2, 15, '#5E5CE6', st.toName[0]); text(x, st.to, SB + 138, fy + ROW / 2 + 1, 26, '#0a5fd6', { weight: 600 });
      });
      x.fillStyle = '#ececef'; x.fillRect(SB + 30, fy + ROW, w - SB - 60, 1.5);
      text(x, 'Oggetto:', SB + 36, fy + ROW * 1.5, 28, '#8a8a8e', { weight: 500 });
      const subj = st.subject.slice(0, Math.round(lin(t, st.t0 + 0.7, st.t0 + 1.05) * st.subject.length));
      text(x, subj, SB + 160, fy + ROW * 1.5 + 1, 32, '#1d1d1f', { weight: 700, maxW: w - SB - 200 });
      x.fillStyle = '#ececef'; x.fillRect(SB + 30, fy + ROW * 2, w - SB - 60, 1.5);
      // testo
      const s = typedText(st, t); x.font = F(36, 400); const L = wrapLines(x, s, w - SB - 100); const LH = 54, by = fy + ROW * 2 + 56;
      L.forEach((l, i) => text(x, l, SB + 40, by + i * LH, 36, '#1d1d1f', { weight: 400 }));
      if (st.typeA != null && t > st.typeA - 0.5 && !sent) { x.font = F(36, 400); caretAt(x, SB + 42 + x.measureText(L[L.length - 1] || '').width, by + (L.length - 1) * LH, 44, '#0A84FF', t, 3.5); }
      // allegato
      if (st.attach) {
        const ak = pop(t, st.t0 + 0.95, 0.3, 1.5);
        scaleAt(x, SB + 40, h - 70, ak, () => {
          x.strokeStyle = '#dcdce0'; x.lineWidth = 2; rr(x, SB + 40, h - 112, 310, 84, 14); x.stroke();
          drawIcon(x, 'pdf', SB + 82, h - 70, 52); text(x, st.attach, SB + 120, h - 82, 24, '#1d1d1f', { weight: 600 }); text(x, '248 KB', SB + 120, h - 52, 20, '#8a8a8e', { weight: 500 });
        });
      }
      x.restore();
    }
    toast(x, w + SB, h, 'Messaggio inviato', sent ? lin(t, st.send + 0.35, st.send + 0.7) : 0, { y: h - 64 });
  },
};
