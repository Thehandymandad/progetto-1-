// DM in stile Instagram (tema scuro): profilo in alto, bolla inviata col gradiente viola→blu che dipende
// dalla posizione sullo schermo, reazione a cuore che salta sulla bolla, "Visualizzato", risposta.
// st: { contact, user, avatar, avatarColor, text, reply, heart (parola della reazione), history, clock }
import { rr, typed, lin, eout, clamp } from './_kit.js';
import { statusBar, keyboardAnim, typingDots } from '../../core/ui.js';
import { ensureTyping, stackBubbles, keyK, pop, spring, circle, txt, G, homeBar, fieldText, ev } from './_kit.js';

const IGB = '#3797F0';
function avatarGrad(x, cx, cy, r, col, label) {
  const g = x.createLinearGradient(cx - r, cy + r, cx + r, cy - r); g.addColorStop(0, col || '#F58529'); g.addColorStop(1, '#C13584');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); txt(x, label, cx, cy + 1, `700 ${Math.round(r * 0.8)}px Inter`, '#fff', 'center');
}

export default {
  name: 'instagram_dm', dark: true, accent: '#D62976',
  prepare(c, s, r, st) {
    ensureTyping(c, s, r, st, 'Ho visto la tua storia, il nuovo logo è stupendo! 😍', 'Grazie mille!! Ci ho lavorato tutta la settimana 🙏', { replyDelay: 1.7 });
    if (st.history === undefined) st.history = [{ me: false, text: 'Ehi! Come va? 👋' }];
    st.heartT = st.send != null ? st.at(r.heart, st.send + 0.75) : null;
    if (st.heartT != null) c.sfx('pop', st.heartT, 0.8, { f: 1300 });
    if (st.replyA != null) c.sfx('pop', st.replyA, 0.7, { f: 800 });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    const TXT = st.text || ''; const kbk = keyK(st, t);
    const kbY = h - kbk * 400; const barH = 112; const barY = Math.min(kbY, h - 34) - barH;
    const name = st.contact || 'Sofia Ricci', user = st.user || 'sofia.ricci', ini = st.avatar || name.split(' ').map(p => p[0]).join('').slice(0, 2);
    x.save(); x.beginPath(); x.rect(0, 190, w, barY - 190); x.clip();
    // profilo in alto
    avatarGrad(x, w / 2, 330, 78, st.avatarColor, ini);
    txt(x, name, w / 2, 448, '700 30px Inter', '#F5F5F5', 'center');
    txt(x, user + ' · Instagram', w / 2, 486, '400 22px Inter', '#A8A8A8', 'center');
    txt(x, '1.248 follower · 86 post', w / 2, 516, '400 22px Inter', '#A8A8A8', 'center');
    x.fillStyle = '#262626'; rr(x, w / 2 - 125, 548, 250, 56, 14); x.fill(); txt(x, 'Visualizza profilo', w / 2, 577, '600 23px Inter', '#F5F5F5', 'center');
    // bolle
    const list = (st.history || []).map(b => ({ ...b }));
    const sent = TXT && t >= st.send;
    if (sent) list.push({ me: true, text: TXT, k: pop(t, st.send, 0.3), sent: true, padBottom: 0 });
    const dotsOn = st.reply && sent && t > st.heartT + 0.35 && t < st.replyA;
    const hk = st.heartT != null && t >= st.heartT ? spring(t, st.heartT, 0.6) : 0;
    const gapH = hk > 0 ? 30 : 0;
    if (dotsOn) list.push({ me: false, text: ' ', minW: 60, dots: true, k: pop(t, st.heartT + 0.35, 0.3), gapAbove: gapH + 30 });
    if (st.reply && t >= st.replyA) list.push({ me: false, text: st.reply, k: pop(t, st.replyA, 0.32), gapAbove: gapH + 30 });
    const last = list[list.length - 1];
    const grad = x.createLinearGradient(0, 200, 0, barY); grad.addColorStop(0, '#9B3CF2'); grad.addColorStop(0.55, '#5C5CF4'); grad.addColorStop(1, '#2F86F6');
    const R = stackBubbles(x, w, barY - 20 - (last?.sent ? gapH + 30 : 0), list, {
      font: '400 30px Inter', lh: 39, txtMe: '#fff', txtOther: '#F5F5F5', r: 34, maxW: 390, gap: 8, padX: 26, padY: 17,
      fill: b => (b.me ? grad : '#262626'),
      after(x, b, X, Y, bw, bh) { if (b.dots) typingDots(x, X + bw / 2, Y + bh / 2 + 2, t, '#A8A8A8', 7); },
    });
    // reazione a cuore sulla bolla inviata + "Visualizzato"
    const sr = R.find(q => q.b.sent);
    if (sr && hk > 0) {
      const big = lin(t, st.heartT - 0.05, st.heartT + 0.7);
      if (big < 1) { x.save(); x.globalAlpha = clamp(1.6 - 1.6 * big); const s = 60 + 170 * eout(Math.min(1, big * 1.6)); G.heart(x, sr.X + sr.w / 2, sr.Y + sr.h / 2 - big * 40, s, '#FF3040'); x.restore(); }
      x.save(); x.translate(sr.X + 34, sr.Y + sr.h + 6); x.scale(hk, hk);
      circle(x, 0, 0, 29, '#000'); circle(x, 0, 0, 25, '#262626'); G.heart(x, 0, 2, 36, '#FF3040'); x.restore();
    }
    if (sr && st.heartT != null && t > st.heartT + 0.2 && !(st.reply && t >= st.replyA)) {
      const k = pop(t, st.heartT + 0.2, 0.3); x.save(); x.translate(w - 32, sr.Y + sr.h + 22); x.scale(k, k); txt(x, 'Visualizzato', 0, 0, '400 22px Inter', '#A8A8A8', 'right'); x.restore();
    }
    x.restore();
    // intestazione
    x.fillStyle = '#000'; x.fillRect(0, 0, w, 190); x.fillStyle = '#262626'; x.fillRect(0, 189, w, 1.5);
    statusBar(x, w, '#F5F5F5', st.clock);
    G.back(x, 34, 138, 38, '#F5F5F5', 4.5);
    avatarGrad(x, 96, 138, 30, st.avatarColor, ini);
    txt(x, name, 140, 124, '700 27px Inter', '#F5F5F5'); txt(x, 'Attiva ora', 140, 156, '400 21px Inter', '#A8A8A8');
    circle(x, 118, 160, 9, '#000'); circle(x, 118, 160, 6.5, '#2BD94D');
    G.phone(x, w - 118, 138, 44, '#F5F5F5', 3.2); G.video(x, w - 46, 138, 46, '#F5F5F5', 3.2);
    // barra
    x.fillStyle = '#000'; x.fillRect(0, barY, w, h - barY);
    x.fillStyle = '#262626'; rr(x, 18, barY + 18, w - 36, 76, 38); x.fill();
    circle(x, 58, barY + 56, 28, IGB); G.camera(x, 58, barY + 57, 32, '#fff', 3);
    const typing = st.typeA != null && t >= st.kbIn + 0.08 && t < st.send; const s = typed(TXT, st.typeA ?? 0, st.typeB ?? 0, t);
    if (s && t < st.send + 0.1) {
      fieldText(x, s.length > 20 ? '…' + s.slice(-20) : s, 102, barY + 56, w - 250, 36, 1, '400 28px Inter', '#F5F5F5', IGB, t, typing && t < st.send);
      const pl = t > st.send - 0.07 && t < st.send + 0.06 ? 1.12 : 1; x.save(); x.translate(w - 70, barY + 56); x.scale(pl, pl); txt(x, 'Invia', 0, 0, '700 28px Inter', IGB, 'center'); x.restore();
    } else {
      txt(x, 'Messaggio...', 102, barY + 56, '400 28px Inter', '#A8A8A8');
      G.mic(x, w - 176, barY + 56, 38, '#F5F5F5', 3); G.image(x, w - 118, barY + 56, 38, '#F5F5F5', 3); G.smile(x, w - 60, barY + 56, 38, '#F5F5F5', 3);
    }
    if (kbk > 0) keyboardAnim(x, w, h, true, kbk, TXT, st.typeA, st.typeB, t); else homeBar(x, w, h, '#F5F5F5');
  },
};
