// Kit comune agli schermi del pacchetto "more": tempi di default, bolle, tocchi, interruttori, toast, glifi.
// Solo per gli schermi in screens/more/. Canvas 600 x 1329.
import { rr, lin, eout, eio, back, elastic, clamp, mix, wrapLines } from '../../core/util.js';

// ---------- tempi ----------
// istante "frazione f" della scena, se la parola ref non c'è (o non è indicata)
export function ev(st, ref, f) {
  const D = clamp(st.tOut - st.t0 - 0.95, 1.2, 6.5);
  return st.at(ref, st.t0 + 0.6 + D * f);
}
// elenco di elementi {at}: tempi dalla parola o distribuiti tra f0 e f1
export function itemTimes(st, items, f0 = 0.05, f1 = 0.8) {
  const n = items.length;
  return items.map((it, i) => ev(st, it.at, n > 1 ? mix(f0, f1, i / (n - 1)) : f0));
}
// testo e risposta di default per le chat, con gli stessi tempi/effetti del blocco phone
export function ensureTyping(c, s, r, st, defText, defReply, opt = {}) {
  const delay = opt.delay ?? 0.9;
  if (st.typeA == null && r.text === undefined && !r.type && defText) {
    st.text = defText; setTyping(c, st, st.t0 + delay, st.t0 + delay + clamp(defText.length * 0.055, 0.5, 2.4), r);
  }
  if (st.reply === undefined && r.reply === undefined && defReply) st.reply = defReply;
  if (st.reply && st.send != null) {
    const d = r.replyDelay ?? opt.replyDelay ?? 0.85;
    st.replyA = Math.min(st.send + d, Math.max(st.send + 0.3, st.tOut - 1.1));
    st.replyB = st.replyA + (r.replyDur ?? clamp(st.reply.length * 0.02, 0.5, 2.2));
  }
}
// imposta a mano un intervallo di digitazione (con clic e pop di invio)
export function setTyping(c, st, A, B, r = {}, pop = true) {
  st.typeA = A; st.typeB = B; st.send = B + (r.sendDelay ?? 0.05);
  st.kbIn = st.kbIn != null && st.kbIn < A ? st.kbIn : Math.max(st.t0 + 0.45, A - 0.6);
  clicks(c, st.text || '', A, B);
  if (pop) c.sfx('pop', st.send, 0.9, { f: 1100 });
}
export function clicks(c, text, A, B, gain = 0.8) { const n = text.length; for (let i = 0; i < n; i++) c.sfx('click', A + i * (B - A) / n, gain); }

// ---------- animazioni ----------
export const pop = (t, a, d = 0.35) => back(lin(t, a, a + d));     // entrata con molla
export const spring = (t, a, d = 0.55) => elastic(lin(t, a, a + d));
export const fade = (t, a, d = 0.2) => eout(lin(t, a, a + d));
export const keyK = (st, t, outAt) => st.kbIn == null ? 0 : eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, (outAt ?? st.send) + 0.01, (outAt ?? st.send) + 0.26)));
export function countTo(from, to, k) { return from + (to - from) * k; }
// numero in formato italiano: 1.234,56
export function fmtNum(n, dec = 2) { const neg = n < 0; let [i, d] = Math.abs(n).toFixed(dec).split('.'); i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (neg ? '-' : '') + i + (dec ? ',' + d : ''); }

// ---------- forme ----------
export function circle(x, cx, cy, r, col) { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
export function stroke(x, col, lw = 3) { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; }
export function line(x, pts) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
export function txt(x, s, X, Y, font, col, align = 'left', base = 'middle') { x.font = font; x.fillStyle = col; x.textAlign = align; x.textBaseline = base; x.fillText(s, X, Y); }
export function homeBar(x, w, h, col) { x.fillStyle = col; rr(x, w / 2 - 70, h - 22, 140, 9, 5); x.fill(); }
// spunta disegnata progressivamente (k 0..1)
export function checkMark(x, cx, cy, s, k, col, lw) {
  if (k <= 0) return; stroke(x, col, lw ?? s * 0.16);
  const p = [[cx - s * 0.42, cy + s * 0.02], [cx - s * 0.12, cy + s * 0.32], [cx + s * 0.45, cy - s * 0.3]];
  const l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]); const L = (l1 + l2) * k;
  x.beginPath(); x.moveTo(...p[0]);
  if (L <= l1) x.lineTo(mix(p[0][0], p[1][0], L / l1), mix(p[0][1], p[1][1], L / l1));
  else { x.lineTo(...p[1]); const q = (L - l1) / l2; x.lineTo(mix(p[1][0], p[2][0], q), mix(p[1][1], p[2][1], q)); }
  x.stroke();
}
// interruttore stile iOS: k 0 spento → 1 acceso
export function toggle(x, X, Y, k, on = '#34C759', off = '#E9E9EA', W = 92, H = 56) {
  x.save(); x.fillStyle = off; rr(x, X, Y, W, H, H / 2); x.fill();
  if (k > 0) { x.globalAlpha = clamp(k * 1.4); x.fillStyle = on; rr(x, X, Y, W, H, H / 2); x.fill(); x.globalAlpha = 1; }
  const kk = clamp(k, 0, 1.1); const cx = X + H / 2 + (W - H) * kk; x.shadowColor = 'rgba(0,0,0,0.25)'; x.shadowBlur = 6; x.shadowOffsetY = 2;
  circle(x, cx, Y + H / 2, H / 2 - 4, '#fff'); x.restore();
}
// tocco del dito: cerchio che scende e onda che si allarga
export function tapFx(x, X, Y, t, tt, col = 'rgba(255,255,255,0.55)', ring = 'rgba(0,0,0,0.25)') {
  const a = lin(t, tt - 0.18, tt), b = lin(t, tt, tt + 0.45); if (a <= 0 || b >= 1) return;
  x.save();
  if (b <= 0) { x.globalAlpha = a; circle(x, X, Y, 46 - 10 * a, col); stroke(x, ring, 3); x.beginPath(); x.arc(X, Y, 46 - 10 * a, 0, 7); x.stroke(); }
  else { x.globalAlpha = 1 - b; circle(x, X, Y, 36, col); stroke(x, col, 6); x.beginPath(); x.arc(X, Y, 36 + 60 * eout(b), 0, 7); x.stroke(); }
  x.restore();
}
// snackbar/toast in basso
export function toast(x, w, y, text, k, o = {}) {
  if (k <= 0) return; x.save(); x.translate(0, (1 - k) * 160); x.globalAlpha = clamp(k * 2);
  x.fillStyle = o.bg || '#303030'; rr(x, 28, y, w - 56, 92, o.r ?? 16); x.fill();
  txt(x, text, 60, y + 46, o.font || '500 28px Inter', o.fg || '#fff');
  if (o.action) txt(x, o.action, w - 60, y + 46, '600 28px Inter', o.ac || '#A8C7FA', 'right');
  x.restore();
}
// fumetto con coda (tail 'l' | 'r' | null)
export function bubblePath(x, X, Y, w, h, r, tail) {
  x.beginPath(); x.roundRect(X, Y, w, h, r);
  if (tail === 'r') { x.moveTo(X + w - 18, Y + h - 30); x.quadraticCurveTo(X + w, Y + h - 6, X + w + 12, Y + h); x.quadraticCurveTo(X + w - 14, Y + h + 2, X + w - 34, Y + h - 10); x.closePath(); }
  if (tail === 'l') { x.moveTo(X + 34, Y + h - 10); x.quadraticCurveTo(X + 14, Y + h + 2, X - 12, Y + h); x.quadraticCurveTo(X, Y + h - 6, X + 18, Y + h - 30); x.closePath(); }
}
// pila di bolle dal basso. b: {me, text, k, font?, gapAbove?, padBottom?, tail?} ; o: stile.
// La bolla più recente entra con molla e la pila scorre su in modo morbido. Restituisce [{b,X,Y,w,h}].
export function stackBubbles(x, w, bottom, list, o) {
  const font = o.font || '400 30px Inter', lh = o.lh || 40, padX = o.padX ?? 22, padY = o.padY ?? 16, maxW = o.maxW || w * 0.64, gap = o.gap ?? 12, side = o.side ?? 26;
  const M = list.map(b => {
    x.font = b.font || font; const L = wrapLines(x, b.text || ' ', maxW);
    const tw = Math.max(...L.map(l => x.measureText(l).width)); const lastW = x.measureText(L[L.length - 1]).width;
    const extraW = (b.me ? o.metaMe : o.metaOther) ?? 0; const inline = extraW && !o.metaBelow && lastW + extraW <= maxW + 6;
    const bw = Math.max(tw, inline ? lastW + extraW : 0, o.minW || 0, b.minW || 0) + padX * 2;
    const bh = L.length * lh + padY * 2 + (extraW && !inline && !o.metaBelow ? 24 : 0) + (o.metaBelow ? 26 : 0) + (b.padBottom || 0);
    return { L, bw, bh };
  });
  const out = []; const n = list.length;
  let by = bottom + (n ? (1 - clamp(list[n - 1].k ?? 1)) * (M[n - 1].bh + gap) : 0);
  for (let i = n - 1; i >= 0; i--) {
    const b = list[i], { L, bw, bh } = M[i];
    const X = b.me ? w - side - bw : side + (b.indent || 0), Y = by - bh; const k = b.k ?? 1;
    const ax = b.me ? X + bw : X;
    x.save(); x.translate(ax, by); x.scale(k, k); x.translate(-ax, -by);
    x.fillStyle = typeof o.fill === 'function' ? o.fill(b, X, Y, bw, bh) : (b.me ? o.colMe : o.colOther);
    if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = 3; x.shadowOffsetY = 1.5; }
    bubblePath(x, X, Y, bw, bh, o.r ?? 20, o.tail && (b.tail ?? true) ? (b.me ? 'r' : 'l') : null); x.fill(); x.shadowColor = 'transparent';
    x.font = b.font || font; x.fillStyle = b.me ? o.txtMe : o.txtOther; x.textAlign = 'left'; x.textBaseline = 'middle';
    L.forEach((l, li) => x.fillText(l, X + padX, Y + padY + lh / 2 + li * lh));
    o.after?.(x, b, X, Y, bw, bh, L);
    x.restore();
    out.unshift({ b, X, Y, w: bw, h: bh }); by = Y - gap - (b.gapAbove || 0);
  }
  return out;
}
// testo digitato su più righe dentro un campo (mostra le ultime n righe) + cursore
export function fieldText(x, s, X, Y, maxW, lh, n, font, col, caretCol, t, showCaret = true) {
  x.font = font; x.fillStyle = col; x.textAlign = 'left'; x.textBaseline = 'middle';
  const L = wrapLines(x, s, maxW).slice(-n); L.forEach((l, i) => x.fillText(l, X, Y + i * lh));
  if (showCaret && Math.floor(t * 4) % 2 === 0) { const lw = x.measureText(L[L.length - 1] || '').width; x.fillStyle = caretCol; x.fillRect(X + lw + 2, Y + (L.length - 1) * lh - lh * 0.42, 3, lh * 0.84); }
  return L.length;
}

// ---------- glifi semplici a tratto (24x24 virtuali, scalati con s) ----------
export const G = {
  search(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.arc(cx - s * 0.1, cy - s * 0.1, s * 0.32, 0, 7); x.stroke(); line(x, [[cx + s * 0.13, cy + s * 0.13], [cx + s * 0.4, cy + s * 0.4]]); },
  menu(x, cx, cy, s, col, lw = 3.5) { stroke(x, col, lw); for (const d of [-0.3, 0, 0.3]) line(x, [[cx - s * 0.4, cy + d * s], [cx + s * 0.4, cy + d * s]]); },
  plus(x, cx, cy, s, col, lw = 3.5) { stroke(x, col, lw); line(x, [[cx - s * 0.4, cy], [cx + s * 0.4, cy]]); line(x, [[cx, cy - s * 0.4], [cx, cy + s * 0.4]]); },
  close(x, cx, cy, s, col, lw = 3.5) { stroke(x, col, lw); line(x, [[cx - s * 0.32, cy - s * 0.32], [cx + s * 0.32, cy + s * 0.32]]); line(x, [[cx + s * 0.32, cy - s * 0.32], [cx - s * 0.32, cy + s * 0.32]]); },
  back(x, cx, cy, s, col, lw = 4) { stroke(x, col, lw); line(x, [[cx + s * 0.18, cy - s * 0.4], [cx - s * 0.22, cy], [cx + s * 0.18, cy + s * 0.4]]); },
  arrowL(x, cx, cy, s, col, lw = 3.5) { stroke(x, col, lw); line(x, [[cx + s * 0.4, cy], [cx - s * 0.4, cy]]); line(x, [[cx - s * 0.05, cy - s * 0.35], [cx - s * 0.4, cy], [cx - s * 0.05, cy + s * 0.35]]); },
  chevR(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); line(x, [[cx - s * 0.12, cy - s * 0.25], [cx + s * 0.13, cy], [cx - s * 0.12, cy + s * 0.25]]); },
  chevD(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); line(x, [[cx - s * 0.25, cy - s * 0.1], [cx, cy + s * 0.15], [cx + s * 0.25, cy - s * 0.1]]); },
  dots(x, cx, cy, s, col, vertical = false) { for (const d of [-0.28, 0, 0.28]) circle(x, cx + (vertical ? 0 : d * s), cy + (vertical ? d * s : 0), s * 0.08, col); },
  up(x, cx, cy, s, col, lw = 4) { stroke(x, col, lw); line(x, [[cx, cy + s * 0.35], [cx, cy - s * 0.35]]); line(x, [[cx - s * 0.3, cy - s * 0.05], [cx, cy - s * 0.35], [cx + s * 0.3, cy - s * 0.05]]); },
  mic(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.roundRect(cx - s * 0.14, cy - s * 0.42, s * 0.28, s * 0.52, s * 0.14); x.stroke(); x.beginPath(); x.arc(cx, cy - s * 0.04, s * 0.27, 0.15, Math.PI - 0.15); x.stroke(); line(x, [[cx, cy + s * 0.24], [cx, cy + s * 0.4]]); },
  camera(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.roundRect(cx - s * 0.42, cy - s * 0.26, s * 0.84, s * 0.6, s * 0.1); x.stroke(); x.beginPath(); x.arc(cx, cy + s * 0.04, s * 0.15, 0, 7); x.stroke(); line(x, [[cx - s * 0.15, cy - s * 0.26], [cx - s * 0.08, cy - s * 0.38], [cx + s * 0.08, cy - s * 0.38], [cx + s * 0.15, cy - s * 0.26]]); },
  video(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.roundRect(cx - s * 0.45, cy - s * 0.25, s * 0.6, s * 0.5, s * 0.1); x.stroke(); line(x, [[cx + s * 0.18, cy - s * 0.05], [cx + s * 0.45, cy - s * 0.22], [cx + s * 0.45, cy + s * 0.22], [cx + s * 0.18, cy + s * 0.05]]); },
  phone(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.moveTo(cx - s * 0.32, cy - s * 0.38); x.quadraticCurveTo(cx - s * 0.42, cy + s * 0.05, cx + s * 0.05, cy + s * 0.38); x.lineTo(cx + s * 0.3, cy + s * 0.22); x.lineTo(cx + s * 0.12, cy + s * 0.02); x.lineTo(cx - s * 0.02, cy + s * 0.12); x.quadraticCurveTo(cx - s * 0.12, cy, cx - s * 0.12, cy - s * 0.1); x.lineTo(cx - s * 0.02, cy - s * 0.22); x.lineTo(cx - s * 0.2, cy - s * 0.42); x.closePath(); x.stroke(); },
  clip(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.save(); x.translate(cx, cy); x.rotate(0.7); x.beginPath(); x.moveTo(s * 0.08, -s * 0.2); x.lineTo(s * 0.08, s * 0.22); x.arc(0, s * 0.22, s * 0.08, 0, Math.PI); x.lineTo(-s * 0.08, -s * 0.3); x.arc(0, -s * 0.3, s * 0.16, Math.PI, 0); x.lineTo(s * 0.16, s * 0.25); x.stroke(); x.restore(); },
  heart(x, cx, cy, s, col, fill = true, lw = 3) {
    x.beginPath(); x.moveTo(cx, cy + s * 0.36); x.bezierCurveTo(cx - s * 0.7, cy - s * 0.1, cx - s * 0.32, cy - s * 0.62, cx, cy - s * 0.22);
    x.bezierCurveTo(cx + s * 0.32, cy - s * 0.62, cx + s * 0.7, cy - s * 0.1, cx, cy + s * 0.36); x.closePath();
    if (fill) { x.fillStyle = col; x.fill(); } else { stroke(x, col, lw); x.stroke(); }
  },
  bell(x, cx, cy, s, col, lw = 3, fill = false) {
    x.beginPath(); x.moveTo(cx - s * 0.36, cy + s * 0.2); x.quadraticCurveTo(cx - s * 0.26, cy + s * 0.08, cx - s * 0.26, cy - s * 0.08); x.quadraticCurveTo(cx - s * 0.26, cy - s * 0.38, cx, cy - s * 0.4);
    x.quadraticCurveTo(cx + s * 0.26, cy - s * 0.38, cx + s * 0.26, cy - s * 0.08); x.quadraticCurveTo(cx + s * 0.26, cy + s * 0.08, cx + s * 0.36, cy + s * 0.2); x.closePath();
    if (fill) { x.fillStyle = col; x.fill(); } else { stroke(x, col, lw); x.stroke(); }
    x.beginPath(); x.arc(cx, cy + s * 0.28, s * 0.08, 0, Math.PI); fill ? x.fill() : x.stroke();
  },
  pencil(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.save(); x.translate(cx, cy); x.rotate(-Math.PI / 4); x.beginPath(); x.roundRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.66, 3); x.stroke(); line(x, [[-s * 0.1, s * 0.24], [0, s * 0.42], [s * 0.1, s * 0.24]]); x.restore(); },
  send(x, cx, cy, s, col) { x.fillStyle = col; x.beginPath(); x.moveTo(cx - s * 0.4, cy - s * 0.38); x.lineTo(cx + s * 0.45, cy); x.lineTo(cx - s * 0.4, cy + s * 0.38); x.lineTo(cx - s * 0.28, cy); x.closePath(); x.fill(); },
  star(x, cx, cy, s, col, fill = true, lw = 2.5) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.2 : s * 0.46; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); if (fill) { x.fillStyle = col; x.fill(); } else { stroke(x, col, lw); x.stroke(); } },
  share(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); line(x, [[cx, cy + s * 0.1], [cx, cy - s * 0.42]]); line(x, [[cx - s * 0.18, cy - s * 0.25], [cx, cy - s * 0.42], [cx + s * 0.18, cy - s * 0.25]]); line(x, [[cx - s * 0.12, cy - s * 0.1], [cx - s * 0.3, cy - s * 0.1], [cx - s * 0.3, cy + s * 0.4], [cx + s * 0.3, cy + s * 0.4], [cx + s * 0.3, cy - s * 0.1], [cx + s * 0.12, cy - s * 0.1]]); },
  lock(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.arc(cx, cy - s * 0.12, s * 0.2, Math.PI, 0); x.lineTo(cx + s * 0.2, cy); x.moveTo(cx - s * 0.2, cy); x.lineTo(cx - s * 0.2, cy - s * 0.12); x.stroke(); x.fillStyle = col; x.beginPath(); x.roundRect(cx - s * 0.3, cy - s * 0.02, s * 0.6, s * 0.44, 4); x.fill(); },
  thumb(x, cx, cy, s, col, lw = 3, down = false) { x.save(); x.translate(cx, cy); if (down) x.scale(1, -1); stroke(x, col, lw); x.beginPath(); x.roundRect(-s * 0.42, -s * 0.04, s * 0.18, s * 0.44, 3); x.stroke(); x.beginPath(); x.moveTo(-s * 0.18, -s * 0.04); x.lineTo(-s * 0.02, -s * 0.42); x.quadraticCurveTo(s * 0.12, -s * 0.42, s * 0.08, -s * 0.12); x.lineTo(s * 0.36, -s * 0.12); x.quadraticCurveTo(s * 0.44, -s * 0.08, s * 0.4, s * 0.04); x.lineTo(s * 0.3, s * 0.36); x.quadraticCurveTo(s * 0.26, s * 0.4, s * 0.18, s * 0.4); x.lineTo(-s * 0.18, s * 0.4); x.stroke(); x.restore(); },
  smile(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.arc(cx, cy, s * 0.4, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy + s * 0.02, s * 0.22, 0.3, Math.PI - 0.3); x.stroke(); circle(x, cx - s * 0.14, cy - s * 0.12, s * 0.05, col); circle(x, cx + s * 0.14, cy - s * 0.12, s * 0.05, col); },
  image(x, cx, cy, s, col, lw = 3) { stroke(x, col, lw); x.beginPath(); x.roundRect(cx - s * 0.4, cy - s * 0.34, s * 0.8, s * 0.68, s * 0.12); x.stroke(); line(x, [[cx - s * 0.36, cy + s * 0.24], [cx - s * 0.1, cy - s * 0.02], [cx + s * 0.08, cy + s * 0.14], [cx + s * 0.2, cy + s * 0.04], [cx + s * 0.38, cy + s * 0.22]]); circle(x, cx + s * 0.14, cy - s * 0.14, s * 0.06, col); },
  gear(x, cx, cy, s, col, hole = '#fff') { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI * 2 / 32, r = (i % 4 < 2) ? s * 0.44 : s * 0.34; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); circle(x, cx, cy, s * 0.15, hole); },
};
export { rr, lin, eout, eio, back, elastic, clamp, mix, wrapLines };
export { typed, ellipsis, fitFont, rgba, shade, rng } from '../../core/util.js';
