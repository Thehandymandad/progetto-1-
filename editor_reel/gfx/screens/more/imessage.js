// Messaggi in stile iOS (tema chiaro): bolle blu/grigie molto arrotondate con coda, "Consegnato" sotto
// l'ultimo messaggio inviato, tre puntini mentre l'altro scrive, poi la risposta.
// st: { contact, avatar, text, reply, history:[{me,text}], clock }
import { rr, typed, clamp } from './_kit.js';
import { statusBar, keyboardAnim, typingDots } from '../../core/ui.js';
import { ensureTyping, stackBubbles, keyK, pop, circle, txt, G, homeBar, fieldText } from './_kit.js';

const BLUE = '#0B84FE';

export default {
  name: 'imessage', dark: false, accent: '#34C759',
  prepare(c, s, r, st) {
    ensureTyping(c, s, r, st, 'Alle 20:30 da me, porto io le pizze 🍕', 'Grande! Ci sono 🙌', { replyDelay: 1.25 });
    if (st.history === undefined) st.history = [
      { me: false, text: 'Ci sei stasera per la partita?' },
      { me: true, text: 'Certo! A che ora?' },
    ];
    if (st.send != null) c.sfx('ding', st.send + 0.35, 0.25, { f: 1500 });
    if (st.replyA != null) c.sfx('pop', st.replyA, 0.7, { f: 820 });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    const TXT = st.text || ''; const kbk = keyK(st, t);
    const kbY = h - kbk * 400; const barH = 100; const barY = Math.min(kbY, h - 34) - barH;
    // chat
    x.save(); x.beginPath(); x.rect(0, 230, w, barY - 230); x.clip();
    txt(x, 'iMessage', w / 2, 262, '600 20px Inter', '#8E8E93', 'center'); txt(x, 'Oggi 18:41', w / 2, 288, '400 20px Inter', '#8E8E93', 'center');
    const list = (st.history || []).map(b => ({ ...b }));
    const sent = TXT && t >= st.send;
    if (sent) list.push({ me: true, text: TXT, k: pop(t, st.send, 0.3), sent: true });
    const dotsOn = st.reply && sent && t > st.send + 0.45 && t < st.replyA;
    const gapDel = 34;
    if (dotsOn) list.push({ me: false, text: ' ', minW: 64, dots: true, k: pop(t, st.send + 0.45, 0.3), gapAbove: gapDel });
    if (st.reply && t >= st.replyA) list.push({ me: false, text: st.reply, k: pop(t, st.replyA, 0.32), gapAbove: gapDel });
    const lastSent = list.length && list[list.length - 1].sent;
    const R = stackBubbles(x, w, barY - 18 - (lastSent ? gapDel : 0), list, {
      font: '400 31px Inter', lh: 40, colMe: BLUE, colOther: '#E9E9EB', txtMe: '#fff', txtOther: '#000', r: 30, tail: true, maxW: 390, gap: 8, padX: 24, padY: 15,
      after(x, b, X, Y, bw, bh) { if (b.dots) typingDots(x, X + bw / 2, Y + bh / 2 + 2, t, '#8E8E93', 7); },
    });
    const sr = R.find(q => q.b.sent);
    if (sr && t > st.send + 0.35) {
      const k = pop(t, st.send + 0.35, 0.3); x.save(); x.translate(w - 30, sr.Y + sr.h + 18); x.scale(k, k);
      txt(x, 'Consegnato', 0, 0, '600 23px Inter', '#8E8E93', 'right'); x.restore();
    }
    x.restore();
    // intestazione
    x.fillStyle = 'rgba(247,247,247,0.98)'; x.fillRect(0, 0, w, 230); x.fillStyle = '#d6d6d6'; x.fillRect(0, 229, w, 1.5);
    statusBar(x, w, '#000', st.clock);
    G.back(x, 34, 140, 38, BLUE, 5); x.fillStyle = BLUE; rr(x, 56, 122, 46, 36, 18); x.fill(); txt(x, '12', 79, 141, '600 22px Inter', '#fff', 'center');
    const ag = x.createLinearGradient(0, 96, 0, 172); ag.addColorStop(0, '#A9AFBB'); ag.addColorStop(1, '#868B97');
    x.fillStyle = ag; x.beginPath(); x.arc(w / 2, 136, 40, 0, 7); x.fill(); txt(x, st.avatar || (st.contact || 'Marco')[0].toUpperCase(), w / 2, 138, '600 36px Inter', '#fff', 'center');
    const nm = st.contact || 'Marco'; x.font = '500 23px Inter'; const nw = x.measureText(nm).width;
    txt(x, nm, w / 2 - 8, 200, '500 23px Inter', '#000', 'center'); G.chevR(x, w / 2 + nw / 2 + 4, 200, 22, '#8E8E93', 2.6);
    G.video(x, w - 52, 140, 46, BLUE, 3.4);
    // barra di scrittura
    x.fillStyle = '#fff'; x.fillRect(0, barY, w, h - barY);
    circle(x, 48, barY + 50, 28, '#E9E9EB'); G.plus(x, 48, barY + 50, 30, '#7C7C80', 3.6);
    x.strokeStyle = '#D1D1D6'; x.lineWidth = 2; rr(x, 90, barY + 18, w - 116, 64, 32); x.stroke();
    const typing = st.typeA != null && t >= st.kbIn + 0.08 && t < st.send; const s = typed(TXT, st.typeA ?? 0, st.typeB ?? 0, t);
    if (s && t < st.send) fieldText(x, s.length > 22 ? '…' + s.slice(-22) : s, 114, barY + 50, w - 250, 36, 1, '400 29px Inter', '#000', BLUE, t, typing);
    else txt(x, 'iMessage', 114, barY + 50, '400 29px Inter', '#A3A3A8');
    if (s.length && t < st.send + 0.1) { const pl = t > st.send - 0.07 && t < st.send + 0.06 ? 1.14 : 1; circle(x, w - 60, barY + 50, 24 * pl, BLUE); G.up(x, w - 60, barY + 50, 28, '#fff', 4); }
    else G.mic(x, w - 60, barY + 50, 40, '#8E8E93', 3);
    if (kbk > 0) keyboardAnim(x, w, h, false, kbk, TXT, st.typeA, st.typeB, t); else homeBar(x, w, h, '#000');
  },
};
