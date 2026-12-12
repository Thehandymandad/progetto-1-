// Pezzi di interfaccia 2D riusati dagli schermi: barra di stato, tastiera, scintilla, avatar, spunte.
import { rr, clamp } from './util.js';

export function statusBar(x, w, col, clock = '18:43') {
  x.save(); x.fillStyle = col; x.font = '600 26px Inter'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(clock, 58, 46);
  x.fillStyle = '#000'; rr(x, w / 2 - 80, 22, 160, 46, 23); x.fill();
  x.fillStyle = col; for (let i = 0; i < 4; i++) x.fillRect(w - 190 + i * 11, 54 - 8 - i * 5, 7, 8 + i * 5);
  rr(x, w - 130, 34, 46, 24, 7); x.strokeStyle = col; x.lineWidth = 2.5; x.stroke(); x.fillRect(w - 126, 38, 34, 16); x.restore();
}
// tastiera con tasto premuto in evidenza (anteprima sopra il tasto). ks = fattore d'altezza (testo grande negli zoom):
// la tastiera resta larga quanto lo schermo, sempre 10 tasti interi per riga, e cresce solo in altezza.
export function keyboard(x, w, h, dark, hitChar, ks = 1) {
  const kh = 400 * ks, y0 = h - kh; x.save(); x.fillStyle = dark ? '#202124' : '#d3d6dc'; x.fillRect(0, y0, w, kh);
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']; const kw = (w - 20) / 10; const hc = hitChar ? hitChar.toLowerCase() : null;
  const RP = 82 * ks, KH = 68 * ks, fs = Math.min(32 * ks, kw * 0.62);
  x.textBaseline = 'middle';
  rows.forEach((r, ri) => {
    const off = ri === 1 ? kw / 2 : ri === 2 ? kw * 1.5 : 0;
    [...r].forEach((c, ci) => {
      const X = 10 + off + ci * kw, Y = y0 + 18 * ks + ri * RP; const hit = c === hc;
      x.fillStyle = hit ? (dark ? '#6b6f76' : '#ffffff') : (dark ? '#46484d' : '#fdfdfe'); rr(x, X + 4, Y, kw - 8, KH, 10); x.fill();
      x.fillStyle = dark ? '#f1f1f1' : '#111'; x.font = `500 ${fs}px Inter`; x.textAlign = 'center'; x.fillText(c, X + kw / 2, Y + KH * 0.53);
      if (hit) { const ph = 92 * ks; x.fillStyle = dark ? '#6b6f76' : '#fff'; rr(x, X - 4, Y - ph - 4, kw + 8, ph, 14); x.fill(); x.fillStyle = dark ? '#fff' : '#111'; x.font = `600 ${Math.min(46 * ks, kw * 0.9)}px Inter`; x.fillText(c, X + kw / 2, Y - ph / 2 - 4); }
    });
  });
  const SY = y0 + 18 * ks + 3 * RP;
  x.fillStyle = hitChar === ' ' ? (dark ? '#6b6f76' : '#fff') : (dark ? '#46484d' : '#fdfdfe'); rr(x, w * 0.25, SY, w * 0.5, KH, 10); x.fill();
  x.fillStyle = dark ? '#aaa' : '#555'; x.font = `500 ${Math.min(26 * ks, 34)}px Inter`; x.textAlign = 'center'; x.fillText('spazio', w / 2, SY + KH * 0.53);
  x.restore(); return y0;
}
// tastiera che entra/esce: kbk 0..1, restituisce la y del bordo alto (ks = fattore d'altezza, vedi keyboard)
export function keyboardAnim(x, w, h, dark, kbk, text, ta, tb, t, ks = 1) {
  if (kbk <= 0) return h;
  const kh = 400 * ks; x.save(); x.translate(0, (1 - kbk) * kh);
  const ci = Math.floor(clamp((t - ta) / (tb - ta)) * text.length - 0.001);
  const ch = t > ta && t < tb + 0.02 ? text[Math.max(0, ci)] : null;
  const y = keyboard(x, w, h, dark, ch, ks) + (1 - kbk) * kh; x.restore(); return y;
}
export function spark(x, cx, cy, r, rot, col) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.strokeStyle = col; x.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const l = r * (i % 2 ? 0.78 : 1); x.lineWidth = r * 0.17; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke(); }
  x.restore();
}
export function avatar(x, cx, cy, r, bg, label, fg = '#fff') {
  x.save(); x.fillStyle = bg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.fillStyle = fg; x.font = `800 ${Math.round(r * 0.88)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, cx, cy + 1); x.restore();
}
export function ticks(x, X, Y, col = '#53bdeb', double = true) {
  x.save(); x.strokeStyle = col; x.lineWidth = 3; x.lineCap = 'round';
  for (const o of double ? [0, 9] : [0]) { x.beginPath(); x.moveTo(X + o, Y); x.lineTo(X + 6 + o, Y + 7); x.lineTo(X + 18 + o, Y - 8); x.stroke(); }
  x.restore();
}
export function backChevron(x, X, Y, col, lw = 5) { x.save(); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + 16, Y - 20); x.lineTo(X, Y); x.lineTo(X + 16, Y + 20); x.stroke(); x.restore(); }
export function caret(x, X, Y, h, col, t) { if (Math.floor(t * 4) % 2 === 0) { x.fillStyle = col; x.fillRect(X, Y, 3, h); } }
// tre puntini "sta scrivendo"
export function typingDots(x, cx, cy, t, col = '#8696a0', r = 7) { for (let i = 0; i < 3; i++) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i * 0.9)); x.fillStyle = col; x.globalAlpha = a; x.beginPath(); x.arc(cx + (i - 1) * r * 2.8, cy - a * 3, r, 0, 7); x.fill(); } x.globalAlpha = 1; }
