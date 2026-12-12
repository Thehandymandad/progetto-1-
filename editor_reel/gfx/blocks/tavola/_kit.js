// Attrezzi comuni del pacchetto TAVOLA (grafica editoriale, tipografica, che si costruisce a strati sulle parole).
// Non è un blocco: lo importano i blocchi di questa cartella.
// Tutto è disegnato in 2D nelle coordinate canoniche del palco (1080x1040): withStage() mette la trasformazione.
import { lin, eout, eio, back, clamp, mix, hexRgb, rgba, rng } from '../../core/util.js';
import { drawIcon } from '../../core/icons.js';
import { clipPanel } from '../data/_kit.js';

// Lora corsivo non è nell'elenco font del motore: lo carichiamo qui (fonts.css ha le @font-face)
await Promise.all(['italic 400 30px Lora', 'italic 500 30px Lora'].map(f => document.fonts.load(f).catch(() => null)));

// ---------- palette ----------
export const P = {
  ink: '#F3EDE6',      // testo bianco caldo
  soft: '#CFC4BA',     // testo secondario chiaro
  grey: '#9A8F86',     // occhiello, etichette
  dim: '#5E554F',      // dettagli, barre spente
  line: 'rgba(255,255,255,0.12)',
  faint: 'rgba(255,255,255,0.06)',
  accent: '#FF5A36',   // rosso-arancio di default
};
export const F = {
  sans: (w, s) => `${w} ${s}px Inter`,
  mono: (w, s) => `${w} ${s}px "JetBrains Mono"`,
  serif: s => `italic 500 ${s}px Lora`,
};
const _m = document.createElement('canvas').getContext('2d');
export const meas = () => _m;
export const setLS = (x, px) => { if ('letterSpacing' in x) x.letterSpacing = px + 'px'; };

// ---------- stato di vita ----------
// a = entrata 0..1 (eout), o = uscita 0..1 (eio), alpha complessiva
export function life(c, t, din = 0.35) { const a = eout(lin(t, c.t0, c.t0 + din)); const o = eio(lin(t, c.tOut, c.t1)); return { a, o, alpha: (1 - o) }; }
// testo che sale di pochi px in dissolvenza: { a (0..1), dy }
export function rise(t, ta, dur = 0.38, dy = 16) { const k = eout(lin(t, ta, ta + dur)); return { a: k, dy: (1 - k) * dy }; }

// trasformazione palco: disegna in coordinate canoniche 1080x1040 dentro il pannello
export function withStage(x, c, k, fn) {
  x.save(); clipPanel(x, c, k); const [ox, oy] = c.L.toFrame(0, 0); x.translate(ox, oy); x.scale(c.S, c.S); fn(x); x.restore();
}

// ---------- tempi sulle parole ----------
// risolutore sequenziale: ogni riferimento è cercato dopo il precedente; fb = riserva
export function seqRef(c, s) {
  let after = s.at?.i;
  const fn = (ref, fb) => {
    if (ref == null) return fb;
    const sp = c.span(ref, after); if (!sp) return fb;
    if (sp[2] != null) after = sp[2];
    return sp[0];
  };
  fn.end = (ref, fb) => { if (ref == null) return fb; const sp = c.span(ref, after); return sp ? sp[1] : fb; };
  return fn;
}

// ---------- numeri: "1,1T" "400+" "$1,60" "2.200" "5×" ----------
export function parseNum(v) {
  if (typeof v === 'number') { const dec = Math.min(2, (String(v).split('.')[1] || '').length); return { pre: '', suf: '', value: v, dec, dsep: ',', group: Math.abs(v) >= 10000, ok: true }; }
  const s = String(v ?? ''); const m = s.match(/^(.*?)(\d[\d.,]*)(.*)$/);
  if (!m) return { pre: s, suf: '', value: 0, dec: 0, ok: false };
  let [, pre, num, suf] = m; let dsep = ',', group = false, value, dec = 0;
  num = num.replace(/[.,]$/, (q) => { suf = q + suf; return ''; });
  if (num.includes(',')) { group = num.includes('.'); const [i, d = ''] = num.split(','); value = parseFloat(i.replace(/\./g, '') + '.' + d); dec = d.length; }
  else if (/^\d{1,3}(\.\d{3})+$/.test(num)) { group = true; value = parseFloat(num.replace(/\./g, '')); }
  else if (num.includes('.')) { dsep = '.'; const d = num.split('.')[1]; value = parseFloat(num); dec = d.length; }
  else value = parseFloat(num);
  return { pre, suf, value, dec, dsep, group, ok: isFinite(value) };
}
export function fmtNum(n, v) {
  const s = Math.abs(v).toFixed(n.dec); let [i, d] = s.split('.');
  if (n.group) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, n.dsep === ',' ? '.' : ',');
  return n.pre + (v < 0 ? '−' : '') + i + (d ? n.dsep + d : '') + n.suf;
}
// testo del numero al tempo t: conta da 0 al valore tra a e a+dur
export function countStr(n, raw, t, a, dur = 1.0) {
  if (!n.ok) return String(raw ?? '');
  const k = eout(lin(t, a, a + dur)); if (k >= 1) return typeof raw === 'number' ? fmtNum(n, n.value) : String(raw);
  const p = Math.pow(10, n.dec); return fmtNum(n, Math.round(n.value * k * p) / p);
}

// ---------- testo ricco: *accento* e _corsivo serif_ ----------
export function richWords(s) {
  const out = []; let acc = false, ital = false, cur = '';
  const push = () => { if (cur) out.push({ s: cur, acc, ital }); cur = ''; };
  for (const ch of String(s ?? '')) {
    if (ch === '*') { push(); acc = !acc; continue; }
    if (ch === '_') { push(); ital = !ital; continue; }
    if (ch === ' ') { push(); out.push({ sp: true }); continue; }
    cur += ch;
  }
  push();
  // unisce pezzi attaccati (es. "co*sti*") in un'unica parola con più segmenti
  const words = []; let w = null;
  for (const p of out) { if (p.sp) { w = null; continue; } if (!w) { w = { segs: [] }; words.push(w); } w.segs.push(p); }
  return words;
}
const segFont = (sg, fs, weight) => (sg.ital ? F.serif(Math.round(fs * 1.04)) : F.sans(weight, fs));
// impagina il testo ricco su più righe entro maxW, scendendo di corpo fino a minFs. -> { fs, lines:[{y, words:[{x, w, segs:[{x,w,..}]}], w}], h }
export function richLayout(s, { size = 96, minFs = 64, maxW = 900, maxLines = 2, weight = 900, lh = 1.08, ls = -0.02 } = {}) {
  const words = richWords(s); const x = _m; let fs = size, lines = [];
  // se c'è un pezzo in corsivo dopo una parte dritta, si prova prima a metterlo a capo intero ("Tre strade." / "Un solo modello.")
  const isIt = wd => wd.segs.every(sg => sg.ital); const brk = words.findIndex((wd, i) => i > 0 && isIt(wd) && !isIt(words[i - 1]));
  const tryLay = (fs, force) => {
    setLS(x, fs * ls); const lines = []; let cur = null; const spS = (x.font = F.sans(weight, fs), x.measureText(' ').width);
    setLS(x, 0); const spI = (x.font = F.serif(Math.round(fs * 1.04)), x.measureText(' ').width); setLS(x, fs * ls);
    words.forEach((wd, i) => {
      const space = wd.segs[0].ital ? spI : spS; let ww = 0; const segs = wd.segs.map(sg => { x.font = segFont(sg, fs, weight); const w = x.measureText(sg.s).width; const o = { ...sg, x: ww, w }; ww += w; return o; });
      if (cur && (cur.w + space + ww > maxW || (force && i === brk))) { lines.push(cur); cur = null; }
      if (!cur) cur = { words: [], w: 0 }; else cur.w += space;
      cur.words.push({ x: cur.w, w: ww, segs }); cur.w += ww;
    });
    if (cur) lines.push(cur);
    return lines;
  };
  const ok = (L, n) => L.length <= n && L.every(l => l.w <= maxW);
  let done = false;
  if (brk > 0 && maxLines >= 2) for (fs = size; fs >= minFs; fs -= 2) { lines = tryLay(fs, true); if (lines.length === 2 && ok(lines, 2)) { done = true; break; } }
  if (!done) for (fs = size; fs >= minFs; fs -= 2) { lines = tryLay(fs, false); if (ok(lines, maxLines)) break; }
  if (fs < minFs) fs = minFs;
  setLS(x, 0);
  lines.forEach((l, i) => (l.y = fs * 0.8 + i * fs * lh));
  return { fs, lines, h: fs * (0.8 + 0.28) + (lines.length - 1) * fs * lh, weight, ls };
}
// disegna il testo ricco: parole che salgono in dissolvenza sfalsate di "stagger"; evidenziatore sotto le parole accento
export function drawRich(x, lay, X, Y, t, ta, { accent = P.accent, color = P.ink, ital = P.soft, alpha = 1, stagger = 0.07, mark = true, markAt = null, align = 'left', glow = 0 } = {}) {
  const { fs, weight } = lay; let wi = 0; const nW = lay.lines.reduce((a, l) => a + l.words.length, 0);
  const tMark = markAt ?? ta + 0.25 + nW * stagger;
  x.save(); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  for (const l of lay.lines) {
    const lx = X + (align === 'center' ? -l.w / 2 : align === 'right' ? -l.w : 0);
    // evidenziatore: banda morbida sotto le parole accento della riga
    if (mark) {
      const acc = l.words.filter(w => w.segs.some(sg => sg.acc)); if (acc.length) {
        const a0 = Math.min(...acc.map(w => w.x + w.segs.find(sg => sg.acc).x)), a1 = Math.max(...acc.map(w => { const ss = w.segs.filter(sg => sg.acc).pop(); return w.x + ss.x + ss.w; }));
        const k = eout(lin(t, tMark, tMark + 0.5)); if (k > 0) {
          x.globalAlpha = alpha; x.fillStyle = rgba(accent, 0.22); const bh = fs * 0.24;
          x.beginPath(); x.roundRect(lx + a0 - fs * 0.05, Y + l.y - fs * 0.1, (a1 - a0 + fs * 0.1) * k, bh, bh * 0.3); x.fill();
        }
      }
    }
    for (const w of l.words) {
      const r = rise(t, ta + wi * stagger, 0.4, fs * 0.18); wi++; if (r.a <= 0) continue;
      x.globalAlpha = alpha * r.a;
      for (const sg of w.segs) {
        x.font = segFont(sg, fs, weight); setLS(x, sg.ital ? 0 : fs * lay.ls);
        x.fillStyle = sg.acc ? accent : sg.ital ? ital : color;
        if (glow && sg.acc) { x.shadowColor = rgba(accent, 0.6); x.shadowBlur = fs * 0.35 * glow; } else x.shadowBlur = 0;
        x.fillText(sg.s, lx + w.x + sg.x, Y + l.y + r.dy);
      }
    }
  }
  setLS(x, 0); x.restore();
}

// ---------- etichette ----------
// testo singolo con salita in dissolvenza
export function label(x, s, X, Y, { font = F.mono(400, 30), color = P.grey, align = 'left', base = 'alphabetic', alpha = 1, ls = 0, maxW = 0, upper = false } = {}) {
  if (s == null || s === '') return 0; s = String(s); if (upper) s = s.toUpperCase();
  x.save(); x.font = font; setLS(x, ls); x.textAlign = align; x.textBaseline = base; x.globalAlpha = alpha; x.fillStyle = color;
  if (maxW) { let w = x.measureText(s).width; if (w > maxW) { x.translate(X, Y); x.scale(maxW / w, maxW / w); X = 0; Y = 0; } }
  x.fillText(s, X, Y); const w = x.measureText(s).width; x.restore(); return w;
}
export function textW(s, font, ls = 0) { _m.font = font; setLS(_m, ls); const w = _m.measureText(String(s ?? '')).width; setLS(_m, 0); return w; }
// riduce il corpo finché il testo sta in maxW
export function fit(s, weight, size, fam, maxW, min = 10) { let fs = size; const f = fam === 'mono' ? F.mono : F.sans; while (fs > min && textW(s, f(weight, fs)) > maxW) fs -= 1; return fs; }
// a capo
export function wrap(s, font, maxW) {
  _m.font = font; const out = [];
  for (const para of String(s ?? '').split('\n')) { let cur = ''; for (const w of para.split(' ')) { const q = cur ? cur + ' ' + w : w; if (_m.measureText(q).width > maxW && cur) { out.push(cur); cur = w; } else cur = q; } out.push(cur); }
  return out;
}

// icona piena 2D (tessera della libreria) con ombra morbida e filo di luce sul bordo
export function glossyIcon(x, name, cx, cy, size, alpha = 1) {
  if (!name) return; x.save(); x.globalAlpha = alpha;
  x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = size * 0.3; x.shadowOffsetY = size * 0.1; x.fillStyle = '#000';
  x.beginPath(); x.roundRect(cx - size / 2, cy - size / 2, size, size, size * 0.225); x.fill(); x.restore();
  x.save(); x.globalAlpha = alpha; drawIcon(x, name, cx, cy, size);
  const g = x.createLinearGradient(0, cy - size / 2, 0, cy + size / 2); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
  x.strokeStyle = g; x.lineWidth = Math.max(1.5, size * 0.03); x.beginPath(); x.roundRect(cx - size / 2 + 0.5, cy - size / 2 + 0.5, size - 1, size - 1, size * 0.225); x.stroke(); x.restore();
}
// puntino d'accento
export function dot(x, cx, cy, r, color, alpha = 1, glow = true) {
  x.save(); x.globalAlpha = alpha; x.fillStyle = color; if (glow) { x.shadowColor = color; x.shadowBlur = r * 3; }
  x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.restore();
}
// mescola due colori esadecimali (k 0..1)
export function mixHex(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(k)))).join(',')})`; }

export { lin, eout, eio, back, clamp, mix, hexRgb, rgba, rng };
