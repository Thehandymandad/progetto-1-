// Negozio online generico (tema chiaro): scheda prodotto → "Aggiungi al carrello" (la miniatura vola nel
// carrello) → riepilogo e pagamento → "Ordine confermato" con la spunta e i coriandoli.
// st: { product, price, oldPrice, color, cart (parola), checkout (parola), pay (parola), done (parola), address }
import { rr, lin, eout, eio, back, clamp, mix, ellipsis, rgba, shade, wrapLines } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { drawIcon } from '../../core/icons.js';
import { ev, pop, circle, txt, G, homeBar, fmtNum, stroke, line, tapFx, checkMark, rng } from './_kit.js';

// cuffie disegnate (prodotto)
function headphones(x, cx, cy, s, col) {
  const dk = shade(col, -0.35), lt = shade(col, 0.25);
  x.save(); x.translate(cx, cy); x.lineCap = 'round';
  x.strokeStyle = dk; x.lineWidth = s * 0.11; x.beginPath(); x.arc(0, s * 0.05, s * 0.62, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
  x.strokeStyle = lt; x.lineWidth = s * 0.04; x.beginPath(); x.arc(0, s * 0.05, s * 0.62, Math.PI * 1.2, Math.PI * 1.5); x.stroke();
  for (const sx of [-1, 1]) {
    const ex = sx * s * 0.56, ey = s * 0.32;
    x.fillStyle = dk; x.beginPath(); x.roundRect(ex - s * 0.07 * sx - s * 0.06, ey - s * 0.36, s * 0.12, s * 0.3, s * 0.05); x.fill();
    const g = x.createLinearGradient(ex - s * 0.2, ey - s * 0.3, ex + s * 0.2, ey + s * 0.3); g.addColorStop(0, lt); g.addColorStop(1, dk);
    x.fillStyle = g; x.beginPath(); x.roundRect(ex - s * 0.2, ey - s * 0.3, s * 0.4, s * 0.6, s * 0.18); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(ex - (sx > 0 ? s * 0.2 : -s * 0.08) - (sx > 0 ? 0 : s * 0.0), ey - s * 0.24, s * 0.12, s * 0.48, s * 0.06); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(ex - s * 0.06, ey - s * 0.16, s * 0.05, s * 0.1, -0.3, 0, 7); x.fill();
  }
  x.restore();
}
export { headphones };

export default {
  name: 'shop', dark: false, accent: '#F97316',
  prepare(c, s, r, st) {
    st.product = r.product || 'Cuffie Wireless Pro'; st.price = Number(r.price ?? 129); st.oldPrice = r.oldPrice === undefined ? 159 : r.oldPrice; st.col = r.color || '#3B4A6B';
    st.tCart = ev(st, r.cart, 0.12); st.tCheck = Math.max(st.tCart + 0.7, st.at(r.checkout, st.tCart + 1.0));
    st.tPay = Math.max(st.tCheck + 0.6, ev(st, r.pay, 0.55)); st.tDone = Math.max(st.tPay + 0.5, st.at(r.done, st.tPay + 0.9));
    c.sfx('click', st.tCart, 0.9); c.sfx('pop', st.tCart + 0.55, 0.7, { f: 1200 }); c.sfx('swoosh', st.tCheck, 0.6);
    c.sfx('click', st.tPay, 0.9); c.sfx('ding', st.tDone, 0.8, { f: 1250 }); c.sfx('cash', st.tDone + 0.05, 0.5);
  },
  draw(x, w, h, t, st) {
    const slide = eio(lin(t, st.tCheck, st.tCheck + 0.4));
    if (slide < 1) { x.save(); x.translate(-slide * w * 0.3, 0); product(x, w, h, t, st); x.restore(); }
    if (slide > 0) { x.save(); x.translate((1 - slide) * w, 0); x.shadowColor = 'rgba(0,0,0,0.2)'; x.shadowBlur = 30; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.shadowColor = 'transparent'; checkout(x, w, h, t, st); x.restore(); }
    if (t >= st.tDone) done(x, w, h, t, st);
    statusBar(x, w, '#111', st.clock); homeBar(x, w, h, '#111');
  },
};

function header(x, w, title, t, st, badge) {
  G.back(x, 34, 130, 36, '#111', 4.5); txt(x, title, w / 2, 130, '700 28px Inter', '#111', 'center');
  // carrello
  stroke(x, '#111', 3.4); line(x, [[w - 86, 112], [w - 76, 112], [w - 68, 146], [w - 38, 146], [w - 32, 122], [w - 72, 122]]); circle(x, w - 66, 156, 4.5, '#111'); circle(x, w - 42, 156, 4.5, '#111');
  if (badge) { const k = back(lin(t, st.tCart + 0.55, st.tCart + 0.85)); x.save(); x.translate(w - 34, 108); x.scale(k, k); circle(x, 0, 0, 15, '#F97316'); txt(x, '1', 0, 1, '700 19px Inter', '#fff', 'center'); x.restore(); }
}
function product(x, w, h, t, st) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  header(x, w, 'Negozio', t, st, t >= st.tCart + 0.55);
  x.fillStyle = '#F3F4F6'; rr(x, 24, 180, w - 48, 470, 32); x.fill();
  const fl = Math.sin(t * 1.6) * 6; x.fillStyle = 'rgba(0,0,0,0.08)'; x.beginPath(); x.ellipse(w / 2, 600, 160 - fl, 18, 0, 0, 7); x.fill();
  headphones(x, w / 2, 400 + fl, 300, st.col);
  [0, 1, 2, 3].forEach(i => circle(x, w / 2 - 33 + i * 22, 625, i === 0 ? 6 : 5, i === 0 ? '#111' : '#C7C9CE'));
  x.fillStyle = '#fff'; rr(x, w - 96, 200, 52, 52, 26); x.fill(); G.heart(x, w - 70, 228, 30, '#111', false, 2.6);
  x.font = '700 36px Inter'; txt(x, ellipsis(x, st.product, w - 60), 32, 708, '700 36px Inter', '#111');
  for (let i = 0; i < 5; i++) G.star(x, 44 + i * 30, 754, 28, i < 4 ? '#F59E0B' : '#FCD34D');
  txt(x, '4,8 · 1.204 recensioni', 200, 755, '400 22px Inter', '#6B7280');
  txt(x, fmtNum(st.price) + ' €', 32, 822, '800 46px Inter', '#111');
  if (st.oldPrice) {
    x.font = '800 46px Inter'; const pw = x.measureText(fmtNum(st.price) + ' €').width; const os = fmtNum(st.oldPrice) + ' €'; x.font = '400 26px Inter'; const ow = x.measureText(os).width;
    txt(x, os, 52 + pw, 826, '400 26px Inter', '#9CA3AF'); x.fillStyle = '#9CA3AF'; x.fillRect(52 + pw, 826, ow, 2);
    const pc = '-' + Math.round((1 - st.price / st.oldPrice) * 100) + '%'; x.fillStyle = '#FEE2E2'; rr(x, 68 + pw + ow, 806, 76, 40, 12); x.fill(); txt(x, pc, 106 + pw + ow, 827, '700 22px Inter', '#DC2626', 'center');
  }
  txt(x, 'Colore', 32, 892, '600 24px Inter', '#111');
  [st.col, '#E5E7EB', '#B45309'].forEach((cc, i) => { if (i === 0) { stroke(x, '#111', 3); x.beginPath(); x.arc(150 + i * 70, 892, 28, 0, 7); x.stroke(); } circle(x, 150 + i * 70, 892, 21, cc); });
  txt(x, '✓ Spedizione gratuita · consegna in 2 giorni', 32, 960, '500 22px Inter', '#059669');
  x.font = '400 24px Inter'; wrapLines(x, st.desc || 'Cancellazione attiva del rumore, 40 ore di autonomia e ricarica rapida. Leggere e comode tutto il giorno.', w - 64).slice(0, 3).forEach((l, i) => txt(x, l, 32, 1012 + i * 34, '400 24px Inter', '#4B5563'));
  // pulsante
  const added = t >= st.tCart + 0.1; const pk = 1 - 0.05 * Math.sin(Math.PI * lin(t, st.tCart - 0.08, st.tCart + 0.14));
  x.save(); x.translate(w / 2, 1180); x.scale(pk, pk); x.fillStyle = added ? '#059669' : '#111'; rr(x, -(w - 64) / 2, -46, w - 64, 92, 46); x.fill();
  txt(x, added ? '✓  Aggiunto al carrello' : 'Aggiungi al carrello', 0, 1, '700 29px Inter', '#fff', 'center'); x.restore();
  tapFx(x, w / 2 + 60, 1180, t, st.tCart, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.6)');
  // miniatura che vola nel carrello
  const fk = lin(t, st.tCart + 0.05, st.tCart + 0.55);
  if (fk > 0 && fk < 1) { const e = eio(fk); const X = mix(w / 2, w - 60, e), Y = mix(400, 130, e) - Math.sin(Math.PI * e) * 120; const sc = mix(1, 0.18, e);
    x.save(); x.translate(X, Y); x.scale(sc, sc); x.fillStyle = '#F3F4F6'; rr(x, -170, -170, 340, 340, 60); x.fill(); headphones(x, 0, 0, 240, st.col); x.restore(); }
}
function checkout(x, w, h, t, st) {
  header(x, w, 'Pagamento', t, st, true);
  txt(x, 'Riepilogo ordine', 32, 220, '700 30px Inter', '#111');
  x.fillStyle = '#F3F4F6'; rr(x, 32, 256, 120, 120, 22); x.fill(); headphones(x, 92, 316, 84, st.col);
  x.font = '600 27px Inter'; txt(x, ellipsis(x, st.product, w - 230), 176, 290, '600 27px Inter', '#111'); txt(x, 'Quantità: 1', 176, 328, '400 22px Inter', '#6B7280');
  txt(x, fmtNum(st.price) + ' €', 176, 362, '700 24px Inter', '#111');
  const rows = [['Subtotale', fmtNum(st.price) + ' €', '#111'], ['Spedizione', 'Gratis', '#059669']];
  rows.forEach(([a, b, cc], i) => { txt(x, a, 32, 440 + i * 50, '400 25px Inter', '#4B5563'); txt(x, b, w - 32, 440 + i * 50, '500 25px Inter', cc, 'right'); });
  x.fillStyle = '#E5E7EB'; x.fillRect(32, 520, w - 64, 2);
  txt(x, 'Totale', 32, 570, '700 32px Inter', '#111'); txt(x, fmtNum(st.price) + ' €', w - 32, 570, '800 36px Inter', '#111', 'right');
  txt(x, 'Pagamento', 32, 660, '700 26px Inter', '#111');
  x.strokeStyle = '#111'; x.lineWidth = 2.5; rr(x, 32, 690, w - 64, 96, 20); x.stroke(); drawIcon(x, 'card', 86, 738, 56); txt(x, 'Carta •••• 4242', 132, 726, '600 25px Inter', '#111'); txt(x, 'Scadenza 08/28', 132, 758, '400 21px Inter', '#6B7280');
  circle(x, w - 70, 738, 15, '#111'); circle(x, w - 70, 738, 6, '#fff');
  txt(x, 'Consegna', 32, 850, '700 26px Inter', '#111');
  x.strokeStyle = '#E5E7EB'; rr(x, 32, 880, w - 64, 96, 20); x.stroke(); drawIcon(x, 'pin', 86, 928, 56); txt(x, st.address || 'Via Roma 12, Milano', 132, 916, '600 25px Inter', '#111'); txt(x, 'Arriva giovedì 19 dicembre', 132, 948, '400 21px Inter', '#6B7280');
  const pk = 1 - 0.05 * Math.sin(Math.PI * lin(t, st.tPay - 0.08, st.tPay + 0.14));
  x.save(); x.translate(w / 2, 1180); x.scale(pk, pk); x.fillStyle = '#F97316'; rr(x, -(w - 64) / 2, -46, w - 64, 92, 46); x.fill();
  if (t >= st.tPay + 0.05 && t < st.tDone) { stroke(x, '#fff', 5); x.beginPath(); x.arc(0, 0, 22, t * 9, t * 9 + 4.4); x.stroke(); }
  else { G.lock(x, -150, -2, 34, '#fff', 3); txt(x, 'Paga ' + fmtNum(st.price) + ' €', 14, 1, '700 29px Inter', '#fff', 'center'); }
  x.restore();
  tapFx(x, w / 2 + 40, 1180, t, st.tPay, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.6)');
}
function done(x, w, h, t, st) {
  const k = eout(lin(t, st.tDone, st.tDone + 0.3)); x.save(); x.translate(0, (1 - k) * 120);
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  const ck = back(lin(t, st.tDone + 0.05, st.tDone + 0.45));
  x.save(); x.translate(w / 2, 470); x.scale(ck, ck); circle(x, 0, 0, 120, 'rgba(34,197,94,0.15)'); circle(x, 0, 0, 92, '#22C55E');
  checkMark(x, 0, 4, 100, lin(t, st.tDone + 0.25, st.tDone + 0.55), '#fff', 14); x.restore();
  txt(x, 'Ordine confermato!', w / 2, 660, '800 42px Inter', '#111', 'center');
  txt(x, 'Ordine n. 48213', w / 2, 716, '500 25px Inter', '#6B7280', 'center');
  x.fillStyle = '#F3F4F6'; rr(x, 40, 780, w - 80, 120, 24); x.fill(); headphones(x, 110, 840, 80, st.col);
  x.font = '600 26px Inter'; txt(x, ellipsis(x, st.product, w - 260), 180, 822, '600 26px Inter', '#111'); txt(x, 'Arriva giovedì 19 dicembre', 180, 860, '400 22px Inter', '#059669');
  x.fillStyle = '#111'; rr(x, 32, 1134, w - 64, 92, 46); x.fill(); txt(x, 'Segui il pacco', w / 2, 1181, '700 29px Inter', '#fff', 'center');
  // coriandoli
  const R = rng(7); const ct = t - st.tDone;
  if (ct > 0 && ct < 2.2) for (let i = 0; i < 46; i++) {
    const a = R() * Math.PI * 2, v = 260 + R() * 420, col = ['#F97316', '#22C55E', '#3B82F6', '#EAB308', '#EC4899'][i % 5];
    const px = w / 2 + Math.cos(a) * v * ct, py = 470 + Math.sin(a) * v * ct + 520 * ct * ct; x.save(); x.translate(px, py); x.rotate(ct * 6 + i); x.globalAlpha = clamp(1.6 - ct * 0.75);
    x.fillStyle = col; x.fillRect(-7, -4, 14, 8); x.restore();
  }
  x.restore();
}
