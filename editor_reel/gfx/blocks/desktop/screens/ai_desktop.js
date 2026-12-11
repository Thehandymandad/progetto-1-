// Chat AI desktop (stile Claude: crema #FAF9F5 o scuro #262624 con "theme":"dark", scintilla #D97757, risposta in
// serif Lora): barra laterale con chat recenti, saluto al centro con il compositore; all'invio il compositore scende,
// compare il messaggio a destra e la risposta si scrive parola per parola.
// st: { text, reply, greeting, brand, recents:[…], theme }   target: send, reply, composer
import { rr, lin, eout, eio, F, text, wrapLines, typedText, typing, caretAt, glyph, trafficLights, mix, scaleAt, back } from '../kit.js';
import { spark } from '../../../core/ui.js';
import { pressK } from '../desk.js';

const SB = 260;
const TH = {
  light: { bg: '#FAF9F5', side: '#F0EEE6', line: '#e3dfd4', ink: '#1f1e1d', soft: '#3d3929', mute: '#8a8578', box: '#ffffff', bub: '#F0EEE6', bar: '#ebe8df' },
  dark: { bg: '#262624', side: '#1f1e1d', line: '#3a3935', ink: '#f2f0ea', soft: '#e8e4da', mute: '#9a958a', box: '#30302e', bub: '#141413', bar: '#1c1b1a' },
};
export default {
  name: 'ai_desktop', dark: false, accent: '#D97757', tb: 56, sendF: 1000,
  defaults: {
    brand: 'Claude', greeting: 'Come posso aiutarti oggi?',
    recents: ['Piano editoriale', 'Email ai clienti', 'Analisi vendite', 'Idee per il sito'],
    text: 'Scrivi una mail al cliente per il ritardo',
    reply: 'Ecco una bozza: «Gentile Marco, la consegna slitta a venerdì. Ci scusiamo per l’attesa e restiamo a disposizione.»',
  },
  typeDelay: 0.9, focus: 'reply', zoomScale: 1.35,
  targets(w, h, st, t) { const c = comp(w, h, st, t); return { send: [c.x + c.w - 48, c.y + c.h - 40], composer: [c.x + 200, c.y + 50], reply: [SB + (w - SB) / 2, 330] }; },
  click: st => ({ to: 'send', t: st.send ?? st.t0 + 2 }),
  bar(x, w, h, t, st) { const C = TH[st.theme === 'dark' ? 'dark' : 'light']; x.fillStyle = C.bar; x.fillRect(0, 0, w, h); trafficLights(x, 34, h / 2, 11); text(x, st.brand, w / 2, h / 2 + 1, 26, C.soft, { weight: 500, fam: 'Lora', align: 'center' }); },
  draw(x, w, h, t, st) {
    const C = TH[st.theme === 'dark' ? 'dark' : 'light']; const sent = st.send != null && t >= st.send;
    x.fillStyle = C.bg; x.fillRect(0, 0, w, h);
    // barra laterale
    x.fillStyle = C.side; x.fillRect(0, 0, SB, h); x.fillStyle = C.line; x.fillRect(SB - 1.5, 0, 1.5, h);
    x.strokeStyle = '#D97757'; x.lineWidth = 2.5; rr(x, 20, 24, SB - 40, 54, 14); x.stroke(); glyph(x, 'plus', 50, 51, 20, '#D97757', 3);
    text(x, 'Nuova chat', 72, 52, 23, '#D97757', { weight: 600 });
    text(x, 'Recenti', 24, 120, 20, C.mute, { weight: 600 });
    const rec = sent ? [st.text, ...st.recents] : st.recents;
    rec.slice(0, 6).forEach((r, i) => { const Y = 162 + i * 50; const on = sent && i === 0; if (on) { x.fillStyle = C.line; rr(x, 12, Y - 22, SB - 24, 44, 10); x.fill(); } text(x, r, 26, Y + 1, 22, on ? C.ink : C.soft, { weight: on ? 600 : 400, maxW: SB - 50 }); });
    x.fillStyle = '#c96442'; x.beginPath(); x.arc(44, h - 44, 20, 0, 7); x.fill(); text(x, 'S', 44, h - 43, 20, '#fff', { weight: 700, align: 'center' }); text(x, 'Piano Pro', 76, h - 43, 21, C.soft, { weight: 500 });
    const MX = SB + (w - SB) / 2;
    // saluto (sale e scompare all'invio)
    const ga = sent ? 1 - lin(t, st.send, st.send + 0.25) : 1;
    if (ga > 0) {
      x.save(); x.globalAlpha = ga; x.translate(0, -(1 - ga) * 40);
      x.font = F(44, 400, 'Lora'); const gw = Math.min(x.measureText(st.greeting).width, w - SB - 160); spark(x, MX - gw / 2 - 12, 196, 30, t * 0.8, '#D97757'); text(x, st.greeting, MX + 30, 198, 44, C.soft, { weight: 400, fam: 'Lora', align: 'center', maxW: w - SB - 160 });
      x.restore();
    }
    // conversazione
    if (sent) {
      const k = back(lin(t, st.send, st.send + 0.22)); x.font = F(30, 400); const L = wrapLines(x, st.text, 520);
      const bw = Math.max(...L.map(l => x.measureText(l).width)) + 56, bh = 34 + L.length * 42;
      scaleAt(x, w - 50, 40, k, () => { x.fillStyle = C.bub; rr(x, w - 50 - bw, 30, bw, bh, 22); x.fill(); L.forEach((l, i) => text(x, l, w - 50 - bw + 28, 30 + 38 + i * 42, 30, C.ink, { weight: 400 })); });
      const ry = 30 + bh + 50;
      if (st.reply && t > st.replyA - 0.4) {
        spark(x, SB + 66, ry + 14, 22, t * (t < st.replyB ? 4 : 0.6), '#D97757');
        const s = typedWords(st.reply, st.replyA, st.replyB, t); x.font = F(32, 400, 'Lora'); const R = wrapLines(x, s, w - SB - 170);
        R.forEach((l, i) => text(x, l, SB + 106, ry + 16 + i * 48, 32, C.ink, { weight: 400, fam: 'Lora' }));
      }
    }
    // compositore
    const c = comp(w, h, st, t); const on = typing(st, t);
    x.save(); x.shadowColor = 'rgba(0,0,0,0.08)'; x.shadowBlur = 18; x.shadowOffsetY = 4; x.fillStyle = C.box; rr(x, c.x, c.y, c.w, c.h, 26); x.fill(); x.restore();
    x.strokeStyle = on ? '#d9b8a8' : C.line; x.lineWidth = 2; rr(x, c.x, c.y, c.w, c.h, 26); x.stroke();
    const s = sent ? '' : typedText(st, t);
    if (s && (st.typeA == null || t >= st.typeA)) { x.font = F(32, 400); const L = wrapLines(x, s, c.w - 70).slice(-2); L.forEach((l, i) => text(x, l, c.x + 32, c.y + 44 + i * 42, 32, C.ink, { weight: 400 })); x.font = F(32, 400); caretAt(x, c.x + 34 + x.measureText(L[L.length - 1]).width, c.y + 44 + (L.length - 1) * 42, 38, '#D97757', t); }
    else text(x, sent ? 'Rispondi…' : 'Scrivi un messaggio…', c.x + 32, c.y + 44, 30, C.mute, { weight: 400 });
    x.strokeStyle = C.mute; x.lineWidth = 2; rr(x, c.x + 24, c.y + c.h - 60, 44, 40, 10); x.stroke(); glyph(x, 'plus', c.x + 46, c.y + c.h - 40, 18, C.mute, 2.5);
    text(x, 'Rapido', c.x + c.w - 120, c.y + c.h - 40, 22, C.mute, { weight: 500, align: 'right' });
    const act = s.length > 0 && !sent; const pk = Math.max(pressK(st, t), st.cursor ? pressK(st, t, st.cursor[0].t) : 0);
    scaleAt(x, c.x + c.w - 48, c.y + c.h - 40, 1 - 0.1 * pk, () => { x.fillStyle = act ? '#D97757' : '#e8c4b5'; rr(x, c.x + c.w - 76, c.y + c.h - 66, 56, 52, 14); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.lineJoin = 'round'; const X = c.x + c.w - 48, Y = c.y + c.h - 40; x.beginPath(); x.moveTo(X, Y + 13); x.lineTo(X, Y - 13); x.moveTo(X - 11, Y - 3); x.lineTo(X, Y - 14); x.lineTo(X + 11, Y - 3); x.stroke(); });
  },
};
function comp(w, h, st, t) {
  const W = Math.min(760, w - SB - 100), H = 150; const k = st.send != null ? eio(lin(t, st.send, st.send + 0.45)) : 0;
  return { x: SB + (w - SB - W) / 2, y: mix(262, h - H - 26, k), w: W, h: H };
}
// la risposta compare parola per parola
function typedWords(s, a, b, t) { const ws = s.split(' '); const n = Math.round(lin(t, a, b) * ws.length); return ws.slice(0, n).join(' '); }
