// Chat WhatsApp (tema scuro): contatto, tastiera, testo digitato, bolla inviata con spunte blu, risposta opzionale.
// st: { contact, avatar, clock, text, typeA, typeB, send, kbIn, reply, replyA, history:[{me,text,time}] }
// Testo grande (textScale): negli zoom del blocco phone st.ts > 1 e la schermata si RIDISEGNA più grande (come il
// "testo grande" di iOS) invece di essere ritagliata: intestazione, campo, bolle e font crescono di ts, il testo va a
// capo dentro la larghezza dello schermo, la tastiera resta larga quanto lo schermo (10 tasti interi per riga) e cresce
// solo in altezza. Nessun elemento esce ai lati.
// Scrive anche st.focusRect (campo di scrittura, poi bolla inviata) per gli zoom a ritaglio.
import { rr, lin, eout, eio, back, mix, typed, wrapLines } from '../core/util.js';
import { statusBar, keyboardAnim, ticks, typingDots } from '../core/ui.js';

export default {
  name: 'whatsapp', dark: true, accent: '#25D366', textScale: true,
  draw(x, w, h, t, st) {
    const s = Math.max(1, st.ts || 1);                 // fattore del testo grande
    const ks = 1 + (s - 1) * 0.5;                       // la tastiera cresce meno (solo in altezza)
    const hdrB = 100 + 90 * s;                          // fondo dell'intestazione
    x.fillStyle = '#0b141a'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.035)'; for (let i = 0; i < 14; i++) for (let j = 0; j < 26; j++) { x.beginPath(); x.arc(20 + i * 45 + (j % 2) * 22, 140 + j * 45, 4 + ((i * 7 + j * 3) % 3), 0, 7); x.fill(); }
    const TXT = st.text || '';
    const typing = st.kbIn != null && t >= st.kbIn + 0.08 && t < st.send; const txt = typed(TXT, st.typeA, st.typeB, t);
    const kbk = st.kbIn == null ? 0 : eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, st.send + 0.01, st.send + 0.26)));
    const kbY = keyboardAnim(x, w, h, true, kbk, TXT, st.typeA, st.typeB, t, ks);
    // barra di scrittura: il campo cresce in altezza se il testo va a capo
    const fFs = 31 * s, fLh = 40 * s, bR = 40 * (1 + (s - 1) * 0.5), fieldR = w - 24 - 2 * bR, tX = 14 + 56 * s, tMax = fieldR - tX - 18 * s;
    x.font = `400 ${fFs}px Inter`;
    const shown = txt.length && t < st.send ? txt : '';
    const fLines = shown ? wrapLines(x, shown, tMax) : [''];
    const fH = 76 * s + (fLines.length - 1) * fLh;
    const barY = Math.min(kbY, h) - 24 * s - fH;
    // bolle: storia + inviata + risposta, impilate dal basso (ritagliate sotto l'intestazione)
    const bubbles = [...(st.history || [])];
    if (TXT && t >= st.send) bubbles.push({ me: true, text: TXT, time: st.clock, k: back(lin(t, st.send, st.send + 0.18)) });
    if (st.reply && t >= st.replyA) bubbles.push({ me: false, text: typed(st.reply, st.replyA, st.replyB, t), time: st.clock, k: back(lin(t, st.replyA - 0.05, st.replyA + 0.13)) });
    const bFs = 30 * s, bLh = 40 * s, pad = 20 * s, metaW = (b) => (b.me ? 118 : 70) * s;
    const bubbleBox = (b) => {
      x.font = `400 ${bFs}px Inter`;
      const L = wrapLines(x, b.text || ' ', Math.min(w * 0.62 * s, w - 60 - 2 * pad));
      const lw = Math.max(...L.map(l => x.measureText(l).width)), last = x.measureText(L[L.length - 1]).width;
      // ora e spunte sulla stessa riga dell'ultima frase se ci stanno, altrimenti su una riga sotto (come WhatsApp)
      const inline = last + metaW(b) + 2 * pad <= w - 60;
      const bw = Math.max(inline ? last + metaW(b) : 0, lw, metaW(b)) + 2 * pad;
      const bh = 30 * s + L.length * bLh + 14 * s + (inline ? 0 : 26 * s);
      return { L, bw, bh };
    };
    // data e avviso di crittografia (in alto nella chat)
    const cy0 = hdrB + 30 * s;
    x.font = `500 ${20 * s}px Inter`; const cw = x.measureText('OGGI').width + 64 * s;
    const nY0 = cy0 + 62 * s, nm = Math.max(36, 70 - 45 * (s - 1));   // margini dell'avviso (più larghi col testo grande)
    x.font = `400 ${19 * s}px Inter`; const nL0 = wrapLines(x, '🔒 I messaggi sono crittografati end-to-end.\nTocca per saperne di più.', w - 2 * nm - 40 * s);
    // la chat scorre: se campo e bolle arrivano fin sotto l'avviso, data e avviso salgono (e passano sotto l'intestazione)
    const sumB = bubbles.reduce((a, b) => a + (bubbleBox(b).bh + 14 * s) * Math.min(1, b.k ?? 1), 0);
    const scroll = Math.max(0, nY0 + 22 * s + nL0.length * 24 * s + 16 * s - (barY - 30 * s - sumB));
    x.save(); x.beginPath(); x.rect(0, hdrB, w, h - hdrB); x.clip(); x.translate(0, -scroll);
    x.fillStyle = '#182229'; rr(x, w / 2 - cw / 2, cy0, cw, 40 * s, 10 * s); x.fill(); x.fillStyle = '#8696a0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OGGI', w / 2, cy0 + 21 * s);
    x.font = `400 ${19 * s}px Inter`; const nL = wrapLines(x, '🔒 I messaggi sono crittografati end-to-end.\nTocca per saperne di più.', w - 2 * nm - 40 * s);
    const nY = cy0 + 62 * s, nH = 22 * s + nL.length * 24 * s;
    x.fillStyle = '#1a2a24'; rr(x, nm, nY, w - 2 * nm, nH, 12 * s); x.fill(); x.fillStyle = '#ffd279';
    nL.forEach((l, i) => x.fillText(l, w / 2, nY + 11 * s + 12 * s + i * 24 * s));
    x.restore();
    let by = barY - 30 * s; let sentR = null, replyR = null;
    x.save(); x.beginPath(); x.rect(0, hdrB, w, h - hdrB); x.clip();
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; const { L, bw, bh } = bubbleBox(b);
      if (b.me && b.text === TXT && !sentR) sentR = [w - 30 - bw, by - bh, bw, bh]; else if (!b.me && st.reply && b.k != null && !replyR) replyR = [30, by - bh, bw, bh];
      const k = b.k ?? 1; x.save(); x.translate(b.me ? w - 30 : 30, by); x.scale(k, k);
      const X0 = b.me ? -bw : 0; x.fillStyle = b.me ? '#005c4b' : '#202c33'; rr(x, X0, -bh, bw, bh, 16 * s); x.fill();
      x.font = `400 ${bFs}px Inter`; x.fillStyle = '#e9edef'; x.textAlign = 'left'; x.textBaseline = 'middle'; L.forEach((l, li) => x.fillText(l, X0 + pad, -bh + 34 * s + li * bLh));
      x.fillStyle = b.me ? '#8fbfb3' : '#8696a0'; x.font = `400 ${18 * s}px Inter`; x.textAlign = 'right';
      const mx = X0 + bw - pad, my = -22 * s;
      x.fillText(b.time || st.clock, b.me ? mx - 46 * s : mx, my);
      if (b.me) { x.save(); x.translate(mx - 36 * s, my - 6 * s); x.scale(s, s); ticks(x, 0, 0); x.restore(); }
      x.restore();
      by -= bh + 14 * s;
    }
    const replying = st.send != null && t > st.send + 0.06 && (st.replyA == null || t < st.replyA);
    if (replying && st.reply) { x.fillStyle = '#202c33'; rr(x, 30, barY - 30 * s - 64 * s, 110 * s, 64 * s, 18 * s); x.fill(); typingDots(x, 30 + 55 * s, barY - 30 * s - 32 * s, t, '#8696a0', 7 * s); }
    x.restore();
    // zona da inquadrare negli zoom a ritaglio: campo di scrittura -> bolla inviata -> risposta
    if (TXT) {
      x.font = `400 ${fFs}px Inter`; const fw = Math.min(x.measureText(TXT).width, tMax);
      const fR = [22, barY - 8, fw + 98 * s, fH + 16];
      if (!sentR) { const { bw, bh } = bubbleBox({ me: true, text: TXT }); sentR = [w - 30 - bw, barY - 30 * s - bh, bw, bh]; }
      const k = st.send == null ? 0 : eio(lin(t, st.send - 0.2, st.send + 0.22));
      let R = fR.map((v, i) => mix(v, sentR[i], k));
      if (replyR) { const kr = eio(lin(t, st.replyA, st.replyA + 0.45)); R = R.map((v, i) => mix(v, replyR[i], kr)); }
      st.focusRect = R;
    }
    // barra di scrittura
    x.fillStyle = '#1f2c34'; rr(x, 14, barY, fieldR - 14, fH, 38 * s); x.fill();
    x.font = `400 ${fFs}px Inter`; x.textAlign = 'left'; x.textBaseline = 'middle';
    const ly = i => barY + 39 * s + i * fLh;
    if (shown) { x.fillStyle = '#e9edef'; fLines.forEach((l, i) => x.fillText(l, tX, ly(i))); } else { x.fillStyle = '#8696a0'; x.fillText('Messaggio', tX, ly(0)); }
    if (typing && Math.floor(t * 4) % 2 === 0) { const li = fLines.length - 1; const cx = tX + (shown ? x.measureText(fLines[li]).width : 0) + 3; x.fillStyle = '#00a884'; x.fillRect(cx, ly(li) - 19 * s, 3 * s, 38 * s); }
    x.lineWidth = 3 * s; x.strokeStyle = '#8696a0'; x.beginPath(); x.arc(14 + 28 * s, barY + fH - 38 * s, 14 * s, 0, 7); x.stroke();
    const sendOn = txt.length > 0 && t < st.send + 0.11; const pulse = t > st.send - 0.07 && t < st.send + 0.06 ? 1.15 : 1;
    const bx = w - 12 - bR, byc = barY + fH - 38 * s, q = bR / 40;
    x.fillStyle = '#00a884'; x.beginPath(); x.arc(bx, byc, bR * pulse, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = '#fff';
    x.save(); x.translate(bx, byc); x.scale(q, q);
    if (sendOn) { x.beginPath(); x.moveTo(-18, -18); x.lineTo(24, 0); x.lineTo(-18, 18); x.lineTo(-10, 0); x.closePath(); x.fill(); }
    else { rr(x, -8, -22, 16, 28, 8); x.fill(); x.lineWidth = 3.5; x.beginPath(); x.arc(0, -2, 15, 0.2, Math.PI - 0.2); x.stroke(); x.fillRect(-2, 12, 4, 10); }
    x.restore();
    // intestazione (disegnata per ultima: le bolle che salgono passano sotto)
    x.fillStyle = '#1f2c34'; x.fillRect(0, 0, w, hdrB); statusBar(x, w, '#e9edef', st.clock);
    const hy = 100 + 35 * s, ar = 34 * s, ax = 64 + 34 * s;   // centro riga, raggio e x dell'avatar
    x.strokeStyle = '#e9edef'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, hy - 20 * Math.min(s, 1.3)); x.lineTo(28, hy); x.lineTo(44, hy + 20 * Math.min(s, 1.3)); x.stroke();
    x.fillStyle = st.avatarColor || '#25D366'; x.beginPath(); x.arc(ax, hy, ar, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${30 * s}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(st.avatar || 'AI', ax, hy + 1);
    const nx = ax + ar + 14, name = st.contact || 'Assistente Excel';
    x.textAlign = 'left'; x.font = `600 ${30 * s}px Inter`;
    const icons = nx + x.measureText(name).width < w - 165;           // icone a destra solo se il nome ci sta
    x.fillStyle = '#e9edef'; x.fillText(name, nx, hy - 13 * s);
    x.fillStyle = replying ? '#21c063' : '#8696a0'; x.font = `${replying ? 500 : 400} ${22 * s}px Inter`; x.fillText(replying ? 'sta scrivendo…' : 'online', nx, hy + 21 * s);
    x.strokeStyle = '#e9edef'; x.lineWidth = 3.5;
    if (icons) { rr(x, w - 150, hy - 13, 38, 28, 6); x.stroke(); x.beginPath(); x.moveTo(w - 112, hy + 1); x.lineTo(w - 98, hy - 9); x.lineTo(w - 98, hy + 11); x.closePath(); x.stroke(); }
    x.fillStyle = '#e9edef'; for (const yy of [-12, 0, 12]) { x.beginPath(); x.arc(w - (icons ? 50 : 28), hy + yy, 3, 0, 7); x.fill(); }
  },
};
