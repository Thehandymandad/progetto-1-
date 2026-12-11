// Chat con un assistente AI generico (tema scuro): stato vuoto con suggerimenti, domanda inviata,
// "sta pensando", risposta che si scrive in streaming con il cursore, poi le azioni sotto la risposta.
// st: { botName, accent, text, reply, user }   (botName e accent cambiano nome e colore dell'assistente)
import { rr, lin, eout, typed, clamp, wrapLines } from './_kit.js';
import { statusBar, keyboardAnim } from '../../core/ui.js';
import { ensureTyping, keyK, pop, circle, txt, G, homeBar, fieldText, stroke, line } from './_kit.js';

function logo(x, cx, cy, r, col, rot = 0) {
  circle(x, cx, cy, r, col);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = '#fff'; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.2 : r * 0.62; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  x.closePath(); x.fill(); x.restore();
}

export default {
  name: 'ai_chat', dark: true, accent: '#8B5CF6',
  prepare(c, s, r, st) {
    st.accent = r.accent || '#8B5CF6'; st.botName = r.botName || 'Assistente';
    ensureTyping(c, s, r, st, 'Scrivimi una mail di benvenuto per i nuovi clienti',
      'Certo! Ecco una proposta:\nOggetto: Benvenuto a bordo! 🎉\nCiao, grazie per averci scelto. Da oggi hai accesso a tutti i nostri servizi: se hai domande, rispondi pure a questa mail.', { replyDelay: 0.9 });
    if (r.reply && st.replyA != null && r.replyDur == null) st.replyB = st.replyA + clamp(st.reply.length * 0.02, 0.5, 2.6);
    if (st.replyA != null) c.sfx('ding', st.replyB + 0.05, 0.25, { f: 1320 });
  },
  draw(x, w, h, t, st) {
    const A = st.accent, MSG = st.text || '';
    x.fillStyle = '#212121'; x.fillRect(0, 0, w, h);
    const kbk = keyK(st, t); const kbY = h - kbk * 400;
    const cH = 140, cY = Math.min(kbY, h - 30) - cH - 16;
    const sent = MSG && st.send != null && t >= st.send;
    // stato vuoto
    const ek = sent ? 1 - eout(lin(t, st.send, st.send + 0.25)) : 1;
    if (ek > 0) {
      x.save(); x.translate(w / 2, 560 - 190 * kbk); x.scale(0.9 + 0.1 * ek, 0.9 + 0.1 * ek); x.globalAlpha = ek;
      logo(x, 0, -110, 50, A, t * 0.4); txt(x, 'Come posso aiutarti?', 0, 0, '700 40px Inter', '#ECECEC', 'center');
      const chips = [['Scrivi una mail', '#F59E0B'], ['Riassumi un PDF', '#38BDF8'], ['Crea un piano', '#34D399'], ['Idee per un post', '#F472B6']];
      chips.forEach(([s, col], i) => {
        const X = (i % 2 ? 8 : -268), Y = 70 + Math.floor(i / 2) * 92; x.strokeStyle = '#3A3A3A'; x.lineWidth = 2; rr(x, X, Y, 260, 76, 22); x.stroke();
        circle(x, X + 34, Y + 38, 9, col); txt(x, s, X + 56, Y + 39, '500 23px Inter', '#C9C9C9');
      });
      x.restore();
    }
    // conversazione
    if (sent) {
      x.save(); x.beginPath(); x.rect(0, 180, w, cY - 190); x.clip();
      const k = pop(t, st.send, 0.3); x.font = '400 30px Inter'; const L = wrapLines(x, MSG, 380); const bw = Math.max(...L.map(l => x.measureText(l).width)) + 52; const bh = 30 + L.length * 40;
      x.save(); x.translate(w - 28, 220); x.scale(k, k); x.fillStyle = '#303030'; rr(x, -bw, 0, bw, bh, 28); x.fill();
      x.fillStyle = '#ECECEC'; x.textAlign = 'left'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, -bw + 26, 35 + i * 40)); x.restore();
      let y = 220 + bh + 44;
      if (st.reply && t > st.send + 0.25) {
        const thinking = t < st.replyA;
        logo(x, 50, y + 6, 22, A, thinking ? t * 3 : 0); txt(x, st.botName, 86, y + 7, '700 25px Inter', '#ECECEC');
        if (thinking) { const dd = '.'.repeat(1 + Math.floor(t * 4) % 3); txt(x, 'Sta pensando' + dd, 30, y + 66, '400 29px Inter', '#9B9B9B'); }
        else {
          const s = typed(st.reply, st.replyA, st.replyB, t); x.font = '400 30px Inter'; const RL = wrapLines(x, s, w - 70);
          RL.forEach((l, i) => txt(x, l, 32, y + 66 + i * 44, i === 0 || /^Oggetto/.test(l) ? '600 30px Inter' : '400 30px Inter', '#ECECEC'));
          const lastY = y + 66 + (RL.length - 1) * 44;
          if (t < st.replyB + 0.05) { x.font = RL.length === 1 || /^Oggetto/.test(RL[RL.length - 1]) ? '600 30px Inter' : '400 30px Inter'; circle(x, 32 + x.measureText(RL[RL.length - 1]).width + 16, lastY, 9, '#ECECEC'); }
          else { const ak = pop(t, st.replyB + 0.05, 0.3); const ay = lastY + 62; x.save(); x.translate(32, ay); x.scale(ak, ak);
            stroke(x, '#9B9B9B', 2.6); x.strokeRect(0, -12, 20, 24); x.strokeRect(6, -18, 20, 24);
            G.thumb(x, 70, 0, 34, '#9B9B9B', 2.6); G.thumb(x, 118, 2, 34, '#9B9B9B', 2.6, true);
            x.beginPath(); x.arc(166, 0, 13, 0.6, Math.PI * 1.9); x.stroke(); line(x, [[176, -16], [178, -6], [168, -4]]); x.restore(); }
        }
      }
      x.restore();
    }
    // intestazione
    statusBar(x, w, '#ECECEC', st.clock);
    stroke(x, '#ECECEC', 3.6); line(x, [[32, 124], [70, 124]]); line(x, [[32, 142], [58, 142]]);
    x.font = '600 30px Inter'; const tw = x.measureText(st.botName).width; txt(x, st.botName, w / 2 - 12, 133, '600 30px Inter', '#ECECEC', 'center'); G.chevD(x, w / 2 + tw / 2 + 8, 134, 26, '#9B9B9B', 3);
    stroke(x, '#ECECEC', 3.2); rr(x, w - 76, 114, 38, 38, 9); x.stroke(); G.pencil(x, w - 52, 128, 26, '#ECECEC', 3);
    // compositore
    x.fillStyle = '#303030'; rr(x, 18, cY, w - 36, cH, 34); x.fill();
    const s = typed(MSG, st.typeA ?? 0, st.typeB ?? 0, t); const typing = st.typeA != null && t >= st.kbIn + 0.08 && !sent;
    if (s && !sent) fieldText(x, s, 46, cY + 40, w - 100, 36, 2, '400 28px Inter', '#ECECEC', A, t, typing);
    else txt(x, `Chiedi a ${st.botName}`, 46, cY + 40, '400 28px Inter', '#9B9B9B');
    stroke(x, '#B4B4B4', 3); x.beginPath(); x.arc(56, cY + cH - 38, 19, 0, 7); x.stroke(); G.plus(x, 56, cY + cH - 38, 22, '#B4B4B4', 3);
    G.mic(x, w - 120, cY + cH - 38, 38, '#B4B4B4', 3);
    const on = s.length > 0 && !sent; const pl = st.send != null && t > st.send - 0.07 && t < st.send + 0.05 ? 1.12 : 1;
    circle(x, w - 58, cY + cH - 38, 26 * pl, on ? '#ECECEC' : '#4A4A4A'); G.up(x, w - 58, cY + cH - 38, 28, on ? '#212121' : '#9B9B9B', 4);
    if (kbk > 0) keyboardAnim(x, w, h, true, kbk, MSG, st.typeA, st.typeB, t); else homeBar(x, w, h, '#ECECEC');
  },
};
