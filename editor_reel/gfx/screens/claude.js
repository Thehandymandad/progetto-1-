// App Claude (tema chiaro crema): saluto, compositore, messaggio inviato, risposta in Lora che si scrive.
// st: { user, greeting, text, typeA, typeB, send, kbIn, reply, replyA, replyB }
import { rr, lin, eout, back, typed, wrapLines } from '../core/util.js';
import { statusBar, keyboardAnim, spark } from '../core/ui.js';

export default {
  name: 'claude', dark: false, accent: '#D97757',
  draw(x, w, h, t, st) {
    const MSG = st.text || '';
    x.fillStyle = '#FAF9F5'; x.fillRect(0, 0, w, h); statusBar(x, w, '#1f1e1d', st.clock);
    x.strokeStyle = '#3d3929'; x.lineWidth = 4; x.lineCap = 'round'; for (const y of [122, 138]) { x.beginPath(); x.moveTo(34, y); x.lineTo(70, y); x.stroke(); }
    x.fillStyle = '#3d3929'; x.font = '500 28px Lora'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Claude', w / 2, 130);
    x.strokeStyle = '#3d3929'; x.lineWidth = 3.5; rr(x, w - 74, 112, 38, 38, 10); x.stroke(); x.beginPath(); x.moveTo(w - 55, 122); x.lineTo(w - 55, 140); x.moveTo(w - 64, 131); x.lineTo(w - 46, 131); x.stroke();
    const sent = MSG && t >= st.send; const ga = 1 - lin(t, st.send, st.send + 0.17);
    if (ga > 0) {
      x.globalAlpha = ga; spark(x, w / 2, 430, 46, t * 0.8, '#D97757'); x.fillStyle = '#3d3929'; x.font = '400 52px Lora'; x.fillText(st.greeting || `Buonasera, ${st.user || 'Luca'}`, w / 2, 530);
      x.fillStyle = '#8a8578'; x.font = '400 24px Inter'; x.fillText('Come posso aiutarti oggi?', w / 2, 585); x.globalAlpha = 1;
    }
    const txt = typed(MSG, st.typeA, st.typeB, t);
    const kbk = st.kbIn == null ? 0 : eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, st.send, st.send + 0.25)));
    const kbY = keyboardAnim(x, w, h, false, kbk, MSG, st.typeA, st.typeB, t);
    const cH = 150, cY = Math.min(kbY, h) - cH - 24;
    x.fillStyle = '#fff'; rr(x, 22, cY, w - 44, cH, 30); x.fill(); x.strokeStyle = '#e3dfd4'; x.lineWidth = 2; x.stroke();
    x.textAlign = 'left'; x.font = '400 28px Inter';
    if (txt && !sent) {
      x.fillStyle = '#1f1e1d'; const L = wrapLines(x, txt, w - 110); L.slice(-2).forEach((l, i) => x.fillText(l, 50, cY + 40 + i * 36));
      if (Math.floor(t * 4) % 2 === 0) { const lw = x.measureText(L[L.length - 1]).width; x.fillStyle = '#D97757'; x.fillRect(52 + lw, cY + 24 + (Math.min(L.length, 2) - 1) * 36, 3, 34); }
    } else { x.fillStyle = '#a39e93'; x.fillText('Scrivi a Claude', 50, cY + 40); }
    x.strokeStyle = '#8a8578'; x.lineWidth = 3; x.beginPath(); x.arc(66, cY + cH - 38, 18, 0, 7); x.stroke(); x.beginPath(); x.moveTo(66, cY + cH - 48); x.lineTo(66, cY + cH - 28); x.moveTo(56, cY + cH - 38); x.lineTo(76, cY + cH - 38); x.stroke();
    const on = txt.length > 0 && !sent; const pl = t > st.send - 0.07 && t < st.send + 0.05 ? 1.12 : 1;
    x.fillStyle = on ? '#D97757' : '#e8c4b5'; rr(x, w - 100 - (pl - 1) * 30, cY + cH - 70, 62 * pl, 56 * pl, 14); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(w - 69, cY + cH - 28); x.lineTo(w - 69, cY + cH - 58); x.moveTo(w - 81, cY + cH - 46); x.lineTo(w - 69, cY + cH - 58); x.lineTo(w - 57, cY + cH - 46); x.stroke();
    if (sent) {
      const k = back(lin(t, st.send, st.send + 0.17)); x.save(); x.translate(w - 30, 240); x.scale(k, k); x.font = '400 28px Inter';
      const L = wrapLines(x, MSG, 380); const bw = Math.max(...L.map(l => x.measureText(l).width)) + 50; x.fillStyle = '#F0EEE6'; rr(x, -bw, 0, bw, 30 + L.length * 38, 22); x.fill();
      x.fillStyle = '#1f1e1d'; x.textAlign = 'left'; L.forEach((l, i) => x.fillText(l, -bw + 25, 34 + i * 38)); x.restore();
      const by = 240 + 30 + L.length * 38 + 34;
      if (st.reply && t > st.replyA - 0.12) {
        spark(x, 52, by + 20, 22, t * 3, '#D97757');
        x.font = '400 29px Lora'; x.fillStyle = '#1f1e1d'; const s = typed(st.reply, st.replyA, st.replyB, t); wrapLines(x, s, w - 90).forEach((l, i) => x.fillText(l, 40, by + 80 + i * 44));
      }
    }
  },
};
