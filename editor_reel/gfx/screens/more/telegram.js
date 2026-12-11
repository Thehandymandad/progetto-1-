// Telegram (tema chiaro): sfondo a gradiente con disegnini, bolle verdi/bianche con coda, spunte verdi,
// "sta scrivendo…" nell'intestazione, risposta che arriva con molla.
// st: { contact, avatar, avatarColor, text, reply, history:[{me,text,time}], clock }
import { rr, lin, eout, typed, clamp } from './_kit.js';
import { statusBar, keyboardAnim, ticks } from '../../core/ui.js';
import { ensureTyping, stackBubbles, keyK, pop, circle, txt, G, homeBar, fieldText } from './_kit.js';

const BLUE = '#2AABEE';
let PAT = null;
function wallpaper(x, w, h) {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#CFE3B4'); g.addColorStop(0.45, '#E7E6AE'); g.addColorStop(1, '#9FCFB3'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  // disegnini sparsi (deterministici)
  x.save(); x.strokeStyle = 'rgba(70,110,60,0.13)'; x.lineWidth = 3; x.lineCap = 'round';
  for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) {
    const cx = 40 + i * 104 + (j % 2) * 50, cy = 210 + j * 76, k = (i * 5 + j * 3) % 5; x.beginPath();
    if (k === 0) x.arc(cx, cy, 13, 0, 7);
    else if (k === 1) { x.moveTo(cx - 12, cy + 8); x.lineTo(cx, cy - 12); x.lineTo(cx + 12, cy + 8); x.closePath(); }
    else if (k === 2) { x.moveTo(cx - 14, cy); x.lineTo(cx + 14, cy); x.moveTo(cx, cy - 14); x.lineTo(cx, cy + 14); }
    else if (k === 3) { x.roundRect(cx - 12, cy - 9, 24, 18, 5); }
    else { x.moveTo(cx - 12, cy - 6); x.quadraticCurveTo(cx, cy - 20, cx + 12, cy - 6); x.quadraticCurveTo(cx, cy + 16, cx - 12, cy - 6); }
    x.stroke();
  }
  x.restore();
}

export default {
  name: 'telegram', dark: false, accent: BLUE,
  prepare(c, s, r, st) {
    ensureTyping(c, s, r, st, 'Perfetto, ci vediamo alle 18 in ufficio!', 'Ok, ci sono! Porto anche il report 👍');
    if (st.history === undefined) st.history = [
      { me: false, text: 'Ciao! Hai visto il file che ti ho mandato stamattina?', time: '18:38' },
      { me: true, text: 'Sì, l’ho appena aperto 👀', time: '18:40' },
    ];
    if (st.replyA != null) c.sfx('pop', st.replyA, 0.7, { f: 760 });
  },
  draw(x, w, h, t, st) {
    wallpaper(x, w, h);
    const TXT = st.text || '';
    const kbk = keyK(st, t);
    // area chat (sotto l'intestazione, sopra la barra)
    x.save();
    const kbY = h - kbk * 400; const barH = 104; const barY = Math.min(kbY, h - 34) - barH;
    x.beginPath(); x.rect(0, 190, w, barY - 190); x.clip();
    const pill = 'rgba(70,100,60,0.35)';
    x.fillStyle = pill; rr(x, w / 2 - 52, 214, 104, 40, 20); x.fill(); txt(x, 'Oggi', w / 2, 235, '600 22px Inter', '#fff', 'center');
    const list = (st.history || []).map(b => ({ ...b }));
    if (TXT && t >= st.send) list.push({ me: true, text: TXT, time: st.clock, k: pop(t, st.send, 0.3), sent: true });
    if (st.reply && t >= st.replyA) list.push({ me: false, text: st.reply, time: st.clock, k: pop(t, st.replyA, 0.32) });
    stackBubbles(x, w, barY - 22, list, {
      font: '400 30px Inter', lh: 39, colMe: '#E1FFC7', colOther: '#FFFFFF', txtMe: '#000', txtOther: '#000', r: 22, tail: true,
      metaMe: 96, metaOther: 66, maxW: 400, shadow: 'rgba(0,0,0,0.12)', gap: 10,
      after(x, b, X, Y, bw, bh) {
        x.font = '400 19px Inter'; x.textAlign = 'right'; x.textBaseline = 'middle';
        x.fillStyle = b.me ? '#3FAE45' : '#8E8E93'; x.fillText(b.time || st.clock, X + bw - (b.me ? 46 : 16), Y + bh - 20);
        if (b.me) { const read = !b.sent || (st.replyA != null ? t > st.replyA - 0.4 : t > st.send + 0.5); ticks(x, X + bw - 42, Y + bh - 21, '#3FAE45', read); }
      },
    });
    x.restore();
    // intestazione
    x.fillStyle = 'rgba(248,248,248,0.97)'; x.fillRect(0, 0, w, 190); x.fillStyle = '#d8d8d8'; x.fillRect(0, 189, w, 1.5);
    statusBar(x, w, '#000', st.clock);
    G.back(x, 36, 136, 36, BLUE, 5); txt(x, 'Chat', 58, 136, '400 28px Inter', BLUE);
    const replying = st.send != null && st.reply && t > st.send + 0.25 && t < st.replyA;
    txt(x, st.contact || 'Giulia Bianchi', w / 2, 120, '600 30px Inter', '#000', 'center');
    if (replying) { const d = '.'.repeat(1 + Math.floor(t * 4) % 3); txt(x, 'sta scrivendo' + d, w / 2 - 88, 156, '400 22px Inter', BLUE, 'left'); }
    else txt(x, 'online', w / 2, 156, '400 22px Inter', BLUE, 'center');
    const ag = x.createLinearGradient(0, 100, 0, 172); ag.addColorStop(0, st.avatarColor || '#FF9A6B'); ag.addColorStop(1, '#F2546A');
    x.fillStyle = ag; x.beginPath(); x.arc(w - 66, 136, 34, 0, 7); x.fill(); txt(x, st.avatar || 'GB', w - 66, 137, '700 26px Inter', '#fff', 'center');
    // barra di scrittura
    x.fillStyle = '#F6F6F6'; x.fillRect(0, barY, w, barH + (h - barY)); x.fillStyle = '#d8d8d8'; x.fillRect(0, barY, w, 1.5);
    const typing = st.typeA != null && t >= st.kbIn + 0.08 && t < st.send; const s = typed(TXT, st.typeA ?? 0, st.typeB ?? 0, t);
    G.clip(x, 42, barY + 50, 40, '#8E8E93', 3.2);
    x.fillStyle = '#fff'; rr(x, 76, barY + 20, w - 176, 64, 32); x.fill(); x.strokeStyle = '#dcdcdc'; x.lineWidth = 2; x.stroke();
    if (s && t < st.send) fieldText(x, s.length > 22 ? '…' + s.slice(-22) : s, 100, barY + 52, w - 230, 36, 1, '400 29px Inter', '#000', BLUE, t, typing);
    else { txt(x, 'Messaggio', 100, barY + 52, '400 29px Inter', '#A3A3A8'); }
    G.smile(x, w - 130, barY + 52, 38, '#8E8E93', 2.8);
    const on = s.length > 0 && t < st.send + 0.1;
    if (on) { const pl = t > st.send - 0.07 && t < st.send + 0.06 ? 1.14 : 1; circle(x, w - 52, barY + 52, 30 * pl, BLUE); G.up(x, w - 52, barY + 52, 34, '#fff', 4); }
    else G.mic(x, w - 52, barY + 52, 46, '#8E8E93', 3.2);
    if (kbk > 0) keyboardAnim(x, w, h, false, kbk, TXT, st.typeA, st.typeB, t); else homeBar(x, w, h, '#000');
  },
};
