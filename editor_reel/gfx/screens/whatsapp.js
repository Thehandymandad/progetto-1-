// Chat WhatsApp (tema scuro): contatto, tastiera, testo digitato, bolla inviata con spunte blu, risposta opzionale.
// st: { contact, avatar, clock, text, typeA, typeB, send, kbIn, reply, replyA, history:[{me,text,time}] }
// Per lo zoom del blocco phone scrive st.focusRect: il campo di scrittura mentre si digita, poi la bolla inviata.
import { rr, lin, eout, eio, back, mix, typed, wrapLines } from '../core/util.js';
import { statusBar, keyboardAnim, ticks, typingDots } from '../core/ui.js';

export default {
  name: 'whatsapp', dark: true, accent: '#25D366',
  draw(x, w, h, t, st) {
    x.fillStyle = '#0b141a'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.035)'; for (let i = 0; i < 14; i++) for (let j = 0; j < 26; j++) { x.beginPath(); x.arc(20 + i * 45 + (j % 2) * 22, 140 + j * 45, 4 + ((i * 7 + j * 3) % 3), 0, 7); x.fill(); }
    x.fillStyle = '#1f2c34'; x.fillRect(0, 0, w, 190); statusBar(x, w, '#e9edef', st.clock);
    x.strokeStyle = '#e9edef'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, 115); x.lineTo(28, 135); x.lineTo(44, 155); x.stroke();
    x.fillStyle = st.avatarColor || '#25D366'; x.beginPath(); x.arc(98, 135, 34, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 30px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(st.avatar || 'AI', 98, 136);
    x.textAlign = 'left'; x.fillStyle = '#e9edef'; x.font = '600 30px Inter'; x.fillText(st.contact || 'Assistente Excel', 146, 122);
    const replying = st.send != null && t > st.send + 0.06 && (st.replyA == null || t < st.replyA);
    x.fillStyle = '#8696a0'; x.font = '400 22px Inter'; x.fillText(replying ? 'sta scrivendo…' : 'online', 146, 156);
    x.strokeStyle = '#e9edef'; x.lineWidth = 3.5; rr(x, w - 150, 122, 38, 28, 6); x.stroke(); x.beginPath(); x.moveTo(w - 112, 136); x.lineTo(w - 98, 126); x.lineTo(w - 98, 146); x.closePath(); x.stroke();
    x.fillStyle = '#e9edef'; for (const yy of [124, 136, 148]) { x.beginPath(); x.arc(w - 50, yy, 3, 0, 7); x.fill(); }
    x.fillStyle = '#182229'; rr(x, w / 2 - 60, 220, 120, 40, 10); x.fill(); x.fillStyle = '#8696a0'; x.font = '500 20px Inter'; x.textAlign = 'center'; x.fillText('OGGI', w / 2, 241);
    x.fillStyle = '#1a2a24'; rr(x, 70, 282, w - 140, 70, 12); x.fill(); x.fillStyle = '#ffd279'; x.font = '400 19px Inter';
    x.fillText('🔒 I messaggi sono crittografati end-to-end.', w / 2, 306); x.fillText('Tocca per saperne di più.', w / 2, 330);
    const TXT = st.text || '';
    const typing = st.kbIn != null && t >= st.kbIn + 0.08 && t < st.send; const txt = typed(TXT, st.typeA, st.typeB, t);
    const kbk = st.kbIn == null ? 0 : eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, st.send + 0.01, st.send + 0.26)));
    const kbY = keyboardAnim(x, w, h, true, kbk, TXT, st.typeA, st.typeB, t);
    const barY = Math.min(kbY, h) - 100;
    // bolle: storia + inviata + risposta, impilate dal basso
    const bubbles = [...(st.history || [])];
    if (TXT && t >= st.send) bubbles.push({ me: true, text: TXT, time: st.clock, k: back(lin(t, st.send, st.send + 0.18)) });
    if (st.reply && t >= st.replyA) bubbles.push({ me: false, text: typed(st.reply, st.replyA, st.replyB, t), time: st.clock, k: back(lin(t, st.replyA - 0.05, st.replyA + 0.13)) });
    let by = barY - 30; let sentR = null, replyR = null;
    x.font = '400 30px Inter';
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; const L = wrapLines(x, b.text || ' ', w * 0.62); const bh = 30 + L.length * 40 + 14; const bw = Math.max(...L.map(l => x.measureText(l).width)) + (b.me ? 150 : 110);
      if (b.me && b.text === TXT && !sentR) sentR = [w - 30 - bw, by - bh, bw, bh]; else if (!b.me && st.reply && b.k != null && !replyR) replyR = [30, by - bh, bw, bh];
      const k = b.k ?? 1; x.save(); x.translate(b.me ? w - 30 : 30, by); x.scale(k, k);
      const X0 = b.me ? -bw : 0; x.fillStyle = b.me ? '#005c4b' : '#202c33'; rr(x, X0, -bh, bw, bh, 16); x.fill();
      x.fillStyle = '#e9edef'; x.textAlign = 'left'; x.textBaseline = 'middle'; L.forEach((l, li) => x.fillText(l, X0 + 20, -bh + 34 + li * 40));
      x.fillStyle = b.me ? '#8fbfb3' : '#8696a0'; x.font = '400 18px Inter'; x.fillText(b.time || st.clock, b.me ? -118 : bw - 70, -22);
      if (b.me) ticks(x, -58, -28); x.font = '400 30px Inter'; x.restore();
      by -= bh + 14;
    }
    if (replying && st.reply) { x.fillStyle = '#202c33'; rr(x, 30, barY - 30 - 64 - (bubbles.length ? 0 : 0), 110, 64, 18); x.fill(); typingDots(x, 85, barY - 62, t); }
    // zona da inquadrare negli zoom: campo di scrittura -> bolla inviata -> risposta
    if (TXT) {
      x.font = '400 31px Inter'; const fw = Math.min(x.measureText(TXT).width, w - 190);
      const fieldR = [22, barY - 8, fw + 98, 92];
      if (!sentR) { x.font = '400 30px Inter'; const L = wrapLines(x, TXT, w * 0.62); const bh = 30 + L.length * 40 + 14, bw = Math.max(...L.map(l => x.measureText(l).width)) + 150; sentR = [w - 30 - bw, barY - 30 - bh, bw, bh]; }
      const k = st.send == null ? 0 : eio(lin(t, st.send - 0.2, st.send + 0.22));
      let R = fieldR.map((v, i) => mix(v, sentR[i], k));
      if (replyR) { const kr = eio(lin(t, st.replyA, st.replyA + 0.45)); R = R.map((v, i) => mix(v, replyR[i], kr)); }
      st.focusRect = R;
    }
    // barra di scrittura
    x.fillStyle = '#1f2c34'; rr(x, 14, barY, w - 118, 76, 38); x.fill();
    x.font = '400 31px Inter'; x.textAlign = 'left'; x.textBaseline = 'middle';
    if (txt.length && t < st.send) { x.fillStyle = '#e9edef'; x.fillText(txt, 70, barY + 39); } else { x.fillStyle = '#8696a0'; x.fillText('Messaggio', 70, barY + 39); }
    if (typing && Math.floor(t * 4) % 2 === 0) { const cx = 70 + (t < st.send ? x.measureText(txt).width : 0) + 3; x.fillStyle = '#00a884'; x.fillRect(cx, barY + 20, 3, 38); }
    x.lineWidth = 3; x.strokeStyle = '#8696a0'; x.beginPath(); x.arc(42, barY + 38, 14, 0, 7); x.stroke();
    const sendOn = txt.length > 0 && t < st.send + 0.11; const pulse = t > st.send - 0.07 && t < st.send + 0.06 ? 1.15 : 1;
    x.fillStyle = '#00a884'; x.beginPath(); x.arc(w - 52, barY + 38, 40 * pulse, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = '#fff';
    if (sendOn) { x.beginPath(); x.moveTo(w - 70, barY + 20); x.lineTo(w - 28, barY + 38); x.lineTo(w - 70, barY + 56); x.lineTo(w - 62, barY + 38); x.closePath(); x.fill(); }
    else { rr(x, w - 60, barY + 16, 16, 28, 8); x.fill(); x.lineWidth = 3.5; x.beginPath(); x.arc(w - 52, barY + 36, 15, 0.2, Math.PI - 0.2); x.stroke(); x.fillRect(w - 54, barY + 50, 4, 10); }
  },
};
