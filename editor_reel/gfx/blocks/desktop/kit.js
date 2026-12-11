// Kit del pacchetto desktop: pezzi di interfaccia 2D e aiuti per i tempi, condivisi da tutti gli schermi desktop.
// Coordinate: lo schermo disegna nell'area contenuto (sotto la barra titolo), in px canvas (finestra 920x600 a 1.25x
// => area 1150 x 690 circa). Regola dei font: testo chiave >= 46 px (=> >= 30 px su YouTube), contenuto >= 26 px.
import { rr, lin, eout, eio, back, clamp, mix, wrapLines, ellipsis } from '../../core/util.js';

export { rr, lin, eout, eio, back, clamp, mix, wrapLines, ellipsis };
export const TAU = Math.PI * 2;
export const F = (size, weight = 500, fam = 'Inter') => `${weight} ${size}px ${fam}`;
export const MONO = 'JetBrains Mono';

// testo con allineamento in una riga
export function text(x, s, X, Y, size, color, { weight = 500, fam = 'Inter', align = 'left', base = 'middle', maxW } = {}) {
  x.font = F(size, weight, fam); x.fillStyle = color; x.textAlign = align; x.textBaseline = base;
  x.fillText(maxW ? ellipsis(x, String(s), maxW) : String(s), X, Y);
  return x.measureText(String(s)).width;
}
// molla morbida: back con rimbalzo regolabile (s=1.70158 = back classico)
export const spring = (k, s = 1.1) => { const c3 = s + 1; return 1 + c3 * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
// comparsa di un elemento: 0..1 con molla, durata d
export const pop = (t, a, d = 0.32, s = 1.3) => (t <= a ? 0 : spring(lin(t, a, a + d), s));
export const appear = (t, a, d = 0.25) => eout(lin(t, a, a + d));
export const pulse = (t, a, d) => Math.sin(Math.PI * lin(t, a, a + d));
// testo digitato: rispetta typeA/typeB; senza digitazione mostra tutto
export function typedText(st, t, s = st.text || '') {
  if (st.typeA == null) return s;
  const n = Math.round(clamp((t - st.typeA) / (st.typeB - st.typeA)) * s.length); return s.slice(0, n);
}
export const typing = (st, t) => st.typeA != null && t >= st.typeA - 0.05 && t < st.send;
export const blink = t => Math.floor(t * 3.2) % 2 === 0;
export function caretAt(x, X, Y, h, col, t, w = 3) { if (blink(t)) { x.fillStyle = col; x.fillRect(X, Y - h / 2, w, h); } }

// scala intorno a un punto (per pop di bottoni, card, bolle)
export function scaleAt(x, cx, cy, k, fn) { if (k <= 0.001) return; x.save(); x.translate(cx, cy); x.scale(k, k); x.translate(-cx, -cy); fn(); x.restore(); }

// ---- tempi (in prepare) ----
// n momenti: da r[key] (parole) se c'è, altrimenti distribuiti tra a e b. Registra un effetto per ognuno.
export function steps(c, s, r, st, n, a, b, { key = 'steps', sfx = 'pop', f = 1200, df = 110, gain = 0.5 } = {}) {
  let ts = null;
  if (Array.isArray(r[key]) && r[key].length) {
    ts = r[key].slice(0, n).map(ref => (typeof ref === 'number' && ref < 0 ? null : st.at(ref, null)));
  }
  const B = Math.max(b, a + 0.25 * (n - 1));
  const even = i => (n <= 1 ? a : a + (B - a) * i / (n - 1));
  const out = [...Array(n)].map((_, i) => (ts && ts[i] != null ? ts[i] : even(i)));
  if (sfx) out.forEach((t, i) => c.sfx(sfx, t, gain, { f: f + i * df }));
  return out;
}
// fine utile della scena per le animazioni interne (lascia l'ultimo stato in vista)
export const endOf = st => Math.max(st.t0 + 1.2, st.tOut - 0.55);

// ---- pezzi di UI ----
export function trafficLights(x, X, Y, r = 11, dim = false) {
  const cs = dim ? ['#5a5a5e', '#5a5a5e', '#5a5a5e'] : ['#FF5F57', '#FEBC2E', '#28C840'];
  const ss = dim ? ['#4a4a4e', '#4a4a4e', '#4a4a4e'] : ['#E2463F', '#E1A116', '#1AAB29'];
  cs.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(X + i * r * 3.2, Y, r, 0, TAU); x.fill(); x.strokeStyle = ss[i]; x.lineWidth = 1.5; x.stroke(); });
}
// barra titolo macOS standard: chiara o scura, titolo centrato (con icona opzionale)
export function titleBar(x, w, h, { dark = false, title = '', bg, fg, icon, drawIconFn } = {}) {
  x.fillStyle = bg || (dark ? '#2a2a2c' : '#ececec'); x.fillRect(0, 0, w, h);
  x.fillStyle = dark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.12)'; x.fillRect(0, h - 1.5, w, 1.5);
  trafficLights(x, 34, h / 2, 11);
  if (title) {
    x.font = F(26, 600); const tw = x.measureText(title).width; const ix = icon && drawIconFn ? 40 : 0;
    if (ix) drawIconFn(x, icon, w / 2 - tw / 2 - 20, h / 2, 30);
    text(x, title, w / 2 + ix / 2, h / 2 + 1, 26, fg || (dark ? '#d8d8da' : '#4a4a4c'), { weight: 600, align: 'center', maxW: w - 300 });
  }
}
export function button(x, X, Y, w, h, label, bg, fg = '#fff', { size = 28, weight = 600, r = h / 2, press = 0, icon } = {}) {
  scaleAt(x, X + w / 2, Y + h / 2, 1 - 0.08 * press, () => {
    x.fillStyle = bg; rr(x, X, Y, w, h, r); x.fill();
    if (icon) icon(X, Y);
    text(x, label, X + w / 2 + (icon ? 14 : 0), Y + h / 2 + 1, size, fg, { weight, align: 'center' });
  });
}
export function pill(x, X, Y, label, bg, fg, size = 22, padX = 14, h = 36) {
  x.font = F(size, 600); const w = x.measureText(label).width + padX * 2;
  x.fillStyle = bg; rr(x, X, Y - h / 2, w, h, h / 2); x.fill(); text(x, label, X + padX, Y + 1, size, fg, { weight: 600 }); return w;
}
// casella di spunta animata: k 0..1 (riempimento + segno che si disegna)
export function checkbox(x, X, Y, s, k, col = '#2383E2', border = '#9b9a97', round = 6) {
  x.save(); x.lineWidth = 3; x.strokeStyle = border; rr(x, X, Y, s, s, round); x.stroke();
  if (k > 0) {
    const kk = Math.min(1, k * 1.6); scaleAt(x, X + s / 2, Y + s / 2, spring(kk, 1.6), () => { x.fillStyle = col; rr(x, X, Y, s, s, round); x.fill(); });
    const d = clamp((k - 0.3) / 0.7); if (d > 0) {
      x.strokeStyle = '#fff'; x.lineWidth = s * 0.14; x.lineCap = 'round'; x.lineJoin = 'round';
      const p = [[X + s * 0.24, Y + s * 0.52], [X + s * 0.42, Y + s * 0.7], [X + s * 0.78, Y + s * 0.3]];
      const l1 = 0.4; x.beginPath(); x.moveTo(...p[0]);
      if (d < l1) x.lineTo(mix(p[0][0], p[1][0], d / l1), mix(p[0][1], p[1][1], d / l1));
      else { x.lineTo(...p[1]); const e = (d - l1) / (1 - l1); x.lineTo(mix(p[1][0], p[2][0], e), mix(p[1][1], p[2][1], e)); }
      x.stroke();
    }
  }
  x.restore();
}
// segno di spunta in un cerchio (badge "fatto")
export function checkBadge(x, cx, cy, r, k, col = '#22C55E') {
  if (k <= 0) return; scaleAt(x, cx, cy, spring(Math.min(1, k), 1.8), () => {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = r * 0.24; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(cx - r * 0.42, cy + r * 0.02); x.lineTo(cx - r * 0.1, cy + r * 0.34); x.lineTo(cx + r * 0.45, cy - r * 0.3); x.stroke();
  });
}
export function spinner(x, cx, cy, r, t, col = '#8a8a8a', lw = 4) {
  x.save(); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, t * 7, t * 7 + 4.2); x.stroke(); x.restore();
}
export function initials(x, cx, cy, r, bg, label, { square = false, fg = '#fff' } = {}) {
  x.fillStyle = bg; if (square) { rr(x, cx - r, cy - r, r * 2, r * 2, r * 0.32); x.fill(); } else { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  text(x, label, cx, cy + 1, Math.round(r * 0.82), fg, { weight: 700, align: 'center' });
}
// icone di linea semplici (toolbar): 'search', 'plus', 'back', 'fwd', 'reload', 'menu', 'bell', 'gear', 'share', 'star', 'lock'
export function glyph(x, name, cx, cy, s, col, lw = 3) {
  x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; const h = s / 2;
  const L = pts => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(cx + a * h, cy + b * h) : x.moveTo(cx + a * h, cy + b * h))); x.stroke(); };
  switch (name) {
    case 'search': x.beginPath(); x.arc(cx - h * 0.15, cy - h * 0.15, h * 0.6, 0, TAU); x.stroke(); L([[0.3, 0.3], [0.85, 0.85]]); break;
    case 'plus': L([[-0.8, 0], [0.8, 0]]); L([[0, -0.8], [0, 0.8]]); break;
    case 'back': L([[0.3, -0.7], [-0.4, 0], [0.3, 0.7]]); break;
    case 'fwd': L([[-0.3, -0.7], [0.4, 0], [-0.3, 0.7]]); break;
    case 'reload': x.beginPath(); x.arc(cx, cy, h * 0.7, -0.4, Math.PI * 1.55); x.stroke(); L([[0.62, -0.95], [0.66, -0.3], [0.05, -0.36]]); break;
    case 'menu': for (const y of [-0.6, 0, 0.6]) L([[-0.8, y], [0.8, y]]); break;
    case 'bell': x.beginPath(); x.moveTo(cx - h * 0.7, cy + h * 0.45); x.quadraticCurveTo(cx - h * 0.55, cy + h * 0.2, cx - h * 0.55, cy - h * 0.1); x.arc(cx, cy - h * 0.1, h * 0.55, Math.PI, 0); x.quadraticCurveTo(cx + h * 0.55, cy + h * 0.2, cx + h * 0.7, cy + h * 0.45); x.closePath(); x.stroke(); L([[-0.2, 0.75], [0.2, 0.75]]); break;
    case 'gear': x.beginPath(); x.arc(cx, cy, h * 0.32, 0, TAU); x.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; L([[Math.cos(a) * 0.55, Math.sin(a) * 0.55], [Math.cos(a) * 0.85, Math.sin(a) * 0.85]]); } break;
    case 'share': L([[0, 0.3], [0, -0.85]]); L([[-0.4, -0.45], [0, -0.85], [0.4, -0.45]]); L([[-0.35, -0.1], [-0.7, -0.1], [-0.7, 0.85], [0.7, 0.85], [0.7, -0.1], [0.35, -0.1]]); break;
    case 'star': x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.4 : 0.9; x.lineTo(cx + Math.cos(a) * q * h, cy + Math.sin(a) * q * h); } x.closePath(); x.stroke(); break;
    case 'lock': rr(x, cx - h * 0.6, cy - h * 0.1, h * 1.2, h * 0.9, h * 0.15); x.fill(); x.beginPath(); x.arc(cx, cy - h * 0.15, h * 0.38, Math.PI, 0); x.stroke(); break;
    case 'send': x.beginPath(); x.moveTo(cx - h * 0.8, cy - h * 0.7); x.lineTo(cx + h * 0.85, cy); x.lineTo(cx - h * 0.8, cy + h * 0.7); x.lineTo(cx - h * 0.45, cy); x.closePath(); x.fill(); break;
    case 'clip': x.beginPath(); x.moveTo(cx + h * 0.4, cy - h * 0.2); x.lineTo(cx - h * 0.2, cy + h * 0.45); x.arc(cx - h * 0.35, cy + h * 0.3, h * 0.2, Math.PI * 0.25, Math.PI * 1.25); x.lineTo(cx + h * 0.35, cy - h * 0.6); x.arc(cx + h * 0.48, cy - h * 0.48, h * 0.18, Math.PI * 1.25, Math.PI * 0.25); x.lineTo(cx - h * 0.05, cy + h * 0.1); x.stroke(); break;
    case 'grid': for (const a of [-0.75, 0.1]) for (const b of [-0.75, 0.1]) { rr(x, cx + a * h, cy + b * h, h * 0.65, h * 0.65, h * 0.12); x.fill(); } break;
    case 'list': for (const y of [-0.6, 0, 0.6]) { x.beginPath(); x.arc(cx - h * 0.7, cy + y * h, h * 0.1, 0, TAU); x.fill(); L([[-0.35, y], [0.8, y]]); } break;
    case 'play': x.beginPath(); x.moveTo(cx - h * 0.45, cy - h * 0.65); x.lineTo(cx + h * 0.65, cy); x.lineTo(cx - h * 0.45, cy + h * 0.65); x.closePath(); x.fill(); break;
    case 'cal': rr(x, cx - h * 0.8, cy - h * 0.65, h * 1.6, h * 1.45, h * 0.2); x.stroke(); L([[-0.8, -0.2], [0.8, -0.2]]); L([[-0.4, -0.9], [-0.4, -0.5]]); L([[0.4, -0.9], [0.4, -0.5]]); break;
    case 'home': L([[-0.8, 0], [0, -0.75], [0.8, 0]]); L([[-0.55, -0.2], [-0.55, 0.8], [0.55, 0.8], [0.55, -0.2]]); break;
    case 'chart': L([[-0.8, 0.8], [-0.8, -0.8]]); L([[-0.8, 0.8], [0.8, 0.8]]); L([[-0.5, 0.35], [-0.1, -0.1], [0.2, 0.15], [0.7, -0.55]]); break;
    case 'user': x.beginPath(); x.arc(cx, cy - h * 0.3, h * 0.38, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx, cy + h * 0.95, h * 0.8, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); break;
    case 'folder': x.beginPath(); x.moveTo(cx - h * 0.85, cy + h * 0.7); x.lineTo(cx - h * 0.85, cy - h * 0.65); x.lineTo(cx - h * 0.25, cy - h * 0.65); x.lineTo(cx - h * 0.05, cy - h * 0.4); x.lineTo(cx + h * 0.85, cy - h * 0.4); x.lineTo(cx + h * 0.85, cy + h * 0.7); x.closePath(); x.stroke(); break;
    case 'inbox': L([[-0.85, 0.1], [-0.85, 0.75], [0.85, 0.75], [0.85, 0.1]]); L([[-0.85, 0.1], [-0.6, -0.7], [0.6, -0.7], [0.85, 0.1], [0.3, 0.1], [0.15, 0.35], [-0.15, 0.35], [-0.3, 0.1], [-0.85, 0.1]]); break;
    case 'trash': L([[-0.75, -0.55], [0.75, -0.55]]); L([[-0.25, -0.55], [-0.2, -0.8], [0.2, -0.8], [0.25, -0.55]]); L([[-0.55, -0.55], [-0.45, 0.8], [0.45, 0.8], [0.55, -0.55]]); break;
    case 'file': L([[-0.55, -0.85], [0.25, -0.85], [0.6, -0.5], [0.6, 0.85], [-0.55, 0.85], [-0.55, -0.85]]); L([[0.25, -0.85], [0.25, -0.5], [0.6, -0.5]]); break;
    case 'branch': x.beginPath(); x.arc(cx - h * 0.4, cy - h * 0.6, h * 0.2, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx - h * 0.4, cy + h * 0.6, h * 0.2, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx + h * 0.45, cy - h * 0.3, h * 0.2, 0, TAU); x.stroke(); L([[-0.4, -0.4], [-0.4, 0.4]]); x.beginPath(); x.moveTo(cx + h * 0.45, cy - h * 0.1); x.quadraticCurveTo(cx + h * 0.45, cy + h * 0.25, cx - h * 0.35, cy + h * 0.4); x.stroke(); break;
    case 'dots': for (const a of [-0.6, 0, 0.6]) { x.beginPath(); x.arc(cx + a * h, cy, h * 0.13, 0, TAU); x.fill(); } break;
    case 'check': L([[-0.7, 0], [-0.2, 0.55], [0.75, -0.55]]); break;
    case 'x': L([[-0.6, -0.6], [0.6, 0.6]]); L([[0.6, -0.6], [-0.6, 0.6]]); break;
    default: x.beginPath(); x.arc(cx, cy, h * 0.6, 0, TAU); x.stroke();
  }
  x.restore();
}
// notifica a comparsa in basso (toast): k 0..1 con molla
export function toast(x, w, h, label, k, { bg = '#1f2937', fg = '#fff', icon = '#22C55E', y = h - 70, size = 30 } = {}) {
  if (k <= 0) return; x.font = F(size, 600); const tw = x.measureText(label).width + 110;
  const yy = y + (1 - spring(Math.min(1, k), 1.4)) * 140;
  x.save(); x.shadowColor = 'rgba(0,0,0,0.3)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = bg; rr(x, w / 2 - tw / 2, yy - 34, tw, 68, 34); x.fill(); x.restore();
  checkBadge(x, w / 2 - tw / 2 + 40, yy, 17, 1, icon); text(x, label, w / 2 - tw / 2 + 72, yy + 1, size, fg, { weight: 600 });
}

// ---- puntatore del mouse (freccia macOS) ----
export function cursorArrow(x, X, Y, s = 1, press = 0) {
  const k = s * (1 - 0.14 * press);
  x.save(); x.translate(X, Y); x.scale(k, k);
  x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 40); x.lineTo(9.5, 31); x.lineTo(16, 46); x.lineTo(23, 43); x.lineTo(16.5, 28.5); x.lineTo(29, 28.5); x.closePath();
  x.fillStyle = '#fff'; x.fill(); x.shadowColor = 'transparent';
  x.beginPath(); x.moveTo(3, 6.5); x.lineTo(3, 33); x.lineTo(10.5, 26); x.lineTo(17.3, 41.5); x.lineTo(19.5, 40.5); x.lineTo(12.8, 25.5); x.lineTo(22, 25.5); x.closePath();
  x.fillStyle = '#0b0b0c'; x.fill(); x.restore();
}
export function clickRing(x, X, Y, k, col) {
  if (k <= 0 || k >= 1) return; x.save();
  x.globalAlpha = 0.85 * (1 - k); x.strokeStyle = col; x.lineWidth = 6 * (1 - k) + 2; x.beginPath(); x.arc(X, Y, 14 + 46 * eout(k), 0, TAU); x.stroke();
  x.globalAlpha = 0.35 * (1 - k); x.fillStyle = col; x.beginPath(); x.arc(X, Y, 12 + 22 * eout(k), 0, TAU); x.fill(); x.restore();
}

// ---- colorazione sintassi semplice (Python / JS) ----
const KW = new Set(['import', 'from', 'def', 'return', 'if', 'else', 'elif', 'for', 'in', 'while', 'class', 'async', 'await', 'const', 'let', 'var', 'function', 'export', 'default', 'new', 'try', 'except', 'with', 'as', 'not', 'and', 'or', 'True', 'False', 'None', 'true', 'false', 'null', 'of']);
export const SYN = { kw: '#C586C0', fn: '#DCDCAA', str: '#CE9178', num: '#B5CEA8', com: '#6A9955', txt: '#D4D4D4', var: '#9CDCFE', cls: '#4EC9B0', pun: '#D4D4D4' };
export function tokens(line) {
  const out = []; const re = /(#.*$|\/\/.*$)|("[^"]*"?|'[^']*'?|f"[^"]*"?)|(\b\d+(?:[.,]\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g; let m;
  while ((m = re.exec(line))) {
    if (m[1]) out.push([m[1], SYN.com]); else if (m[2]) out.push([m[2], SYN.str]); else if (m[3]) out.push([m[3], SYN.num]);
    else if (m[4]) { const w = m[4]; const nx = line[re.lastIndex]; out.push([w, KW.has(w) ? SYN.kw : nx === '(' ? SYN.fn : /^[A-Z][A-Z_]+$/.test(w) ? SYN.cls : /^[A-Z]/.test(w) ? SYN.cls : SYN.var]); }
    else out.push([m[5] || m[6], SYN.pun]);
  }
  return out;
}
export function drawCode(x, line, X, Y, size) {
  x.font = F(size, 400, MONO); x.textAlign = 'left'; x.textBaseline = 'middle'; let cx = X;
  for (const [s, c] of tokens(line)) { x.fillStyle = c; x.fillText(s, cx, Y); cx += x.measureText(s).width; }
  return cx;
}
// formattazione numeri all'italiana
export function fmtNum(v, dec = 0) {
  const neg = v < 0; const [i, d] = Math.abs(v).toFixed(dec).split('.');
  return (neg ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
export function parseNum(s) { const v = parseFloat(String(s).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(v) ? v : 0; }
