// Contenuti della tavola: un modulo per tipo di item. Per aggiungere un tipo: scrivi { prep, height, draw } e
// registralo in ITEMS. Coordinate canoniche del palco; y = bordo alto dell'item; W = larghezza utile.
//   prep(c, s, it, R)        tempi delle righe (R = risolutore sequenziale delle parole) ed effetti sonori
//   height(it, W)            altezza in px palco
//   draw(x, it, t, X, y, W, A)   A = { accent, alpha }
import { P, F, rise, parseNum, countStr, label, textW, fit, wrap, glossyIcon, dot, mixHex, lin, eout, clamp, rgba } from './_kit.js';

// testo con *parole accento*
function marked(x, s, X, Y, font, color, accent, alpha = 1, align = 'left') {
  const parts = String(s ?? '').split('*'); x.save(); x.font = font; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.globalAlpha = alpha;
  const W = parts.reduce((a, p) => a + x.measureText(p).width, 0); let cx = align === 'center' ? X - W / 2 : align === 'right' ? X - W : X;
  parts.forEach((p, i) => { x.fillStyle = i % 2 ? accent : color; x.fillText(p, cx, Y); cx += x.measureText(p).width; }); x.restore(); return W;
}
const markedW = (s, font) => textW(String(s ?? '').replace(/\*/g, ''), font);
function box(x, X, Y, w, h, r, { fill = null, stroke = P.line, lw = 2 } = {}) {
  x.beginPath(); x.roundRect(X, Y, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
// tempi delle righe: ognuna sulla sua parola, altrimenti ogni "gap" secondi dopo la precedente
function rowTimes(R, rows, t0, gap, refKey = 'at') { let prev = t0 - gap; return rows.map((row, i) => { const t = Math.max(R(row?.[refKey], i === 0 ? t0 : prev + gap), i === 0 ? t0 : prev + 0.1); prev = t; return t; }); }

// ---------------------------------------------------------------- numero gigante
const numero = {
  prep(c, s, it) {
    it._n = parseNum(it.value); it._dur = it.count === false || !it._n.ok ? 0 : (it.dur ?? 1.0);
    c.sfx('pop', it.t, 0.35, { f: 760 });
    if (it._dur) for (let i = 1; i <= 8; i++) c.sfx('tick', it.t + it._dur * (1 - Math.pow(1 - i / 9, 2)), 0.16);
  },
  _m(it, W) {
    const fs = it.size ?? 190; const vf = F.sans(900, fs); const vw = textW(String(it.value ?? ''), vf, -fs * 0.03);
    const lf = F.sans(600, 46), sf = F.mono(400, 32);
    const lw = Math.max(markedW(it.label, lf), it.sub ? textW(it.sub, sf) : 0);
    const inline = it.inline ?? (vw + 50 + lw <= W);
    return { fs, vf, vw, lf, sf, inline };
  },
  height(it, W) { const m = numero._m(it, W); return m.inline ? m.fs * 0.78 : m.fs * 0.78 + 30 + (it.label ? 50 : 0) + (it.sub ? 44 : 0); },
  draw(x, it, t, X, y, W, A) {
    const m = numero._m(it, W); const r = rise(t, it.t, 0.4, 18); if (r.a <= 0) return;
    const base = y + m.fs * 0.74;
    x.save(); x.font = m.vf; x.textBaseline = 'alphabetic'; x.globalAlpha = A.alpha * r.a; if ('letterSpacing' in x) x.letterSpacing = (-m.fs * 0.03) + 'px';
    x.fillStyle = it.hi ? A.accent : P.ink; if (it.hi) { x.shadowColor = rgba(A.accent, 0.45); x.shadowBlur = m.fs * 0.25; }
    x.fillText(countStr(it._n, it.value, t, it.t, it._dur), X, base + r.dy); x.restore();
    const r2 = rise(t, it.t + 0.12, 0.4, 14); if (r2.a <= 0) return;
    let lx, ly;
    if (m.inline) { lx = X + m.vw + 50; const mid = base - m.fs * 0.36; ly = it.sub ? mid - 6 : mid + 17; }
    else { lx = X; ly = base + 30 + 40; }
    if (it.label) marked(x, it.label, lx, ly + r2.dy, m.lf, P.soft, A.accent, A.alpha * r2.a);
    if (it.sub) label(x, it.sub, lx, ly + (it.label ? 46 : 0) + r2.dy, { font: m.sf, color: P.grey, alpha: A.alpha * r2.a });
  },
};

// ---------------------------------------------------------------- barre orizzontali sottili
const ROW_H = 86;
const barre = {
  prep(c, s, it, R) {
    const rows = it.rows || []; const ts = rowTimes(R, rows, it.t, 0.45);
    it._rows = rows.map((row, i) => ({ ...row, t: ts[i], n: parseNum(row.text ?? row.value) }));
    let wi = it.win == null ? -1 : typeof it.win === 'number' ? it.win : rows.findIndex(r => String(r.label).toLowerCase() === String(it.win).toLowerCase());
    it._win = wi; it._tw = wi >= 0 ? R(it.winAt, ts[ts.length - 1] + 0.7) : null;
    it._max = it.max ?? Math.max(...rows.map(r => +r.value || 0), 1e-9);
    it._rows.forEach((row, i) => { c.sfx('tick', row.t, 0.35); c.sfx('whoosh', row.t + 0.02, 0.12, { d: 0.25 }); });
    if (it._tw != null) c.sfx('ding', it._tw, 0.3, { f: 1320 });
  },
  _m(it, W) {
    const lf = F.sans(700, 44), vf = F.mono(700, 42);
    const lw = Math.min(W * 0.34, Math.max(...it._rows.map(r => textW(r.label, lf)), 60));
    const vw = Math.max(...it._rows.map(r => textW(r.text ?? String(r.value), vf)), 60);
    return { lf, vf, lw, vw };
  },
  height(it) { return it._rows.length * ROW_H - 18; },
  draw(x, it, t, X, y, W, A) {
    const m = barre._m(it, W); const bx = X + m.lw + 30, bw = W - m.lw - 30 - m.vw - 30;
    const kw = it._tw == null ? 0 : eout(lin(t, it._tw, it._tw + 0.4));
    it._rows.forEach((row, i) => {
      const r = rise(t, row.t, 0.38, 14); if (r.a <= 0) return;
      const cy = y + i * ROW_H + 34 + r.dy; const isW = i === it._win; const al = A.alpha * r.a;
      // etichetta
      const lc = isW ? mixHex(P.soft, P.ink, kw) : (it._win >= 0 ? mixHex(P.soft, P.grey, kw) : P.soft);
      label(x, row.label, X, cy + 15, { font: m.lf, color: lc, alpha: al, maxW: m.lw });
      // binario e barra
      x.save(); x.globalAlpha = al; x.fillStyle = P.faint; x.beginPath(); x.roundRect(bx, cy - 6, bw, 12, 6); x.fill();
      const g = eout(lin(t, row.t + 0.05, row.t + 0.85)); const w = Math.max(12, bw * clamp((+row.value || 0) / it._max) * g);
      const bc = isW ? mixHex('#B8ADA4', A.accent, kw) : (it._win >= 0 ? mixHex('#B8ADA4', '#6A605A', kw) : '#B8ADA4');
      if (isW && kw > 0) { x.shadowColor = rgba(A.accent, 0.6 * kw); x.shadowBlur = 18; }
      x.fillStyle = bc; x.beginPath(); x.roundRect(bx, cy - 6, w, 12, 6); x.fill(); x.restore();
      // valore a destra (conta con la barra)
      const vs = countStr(row.n, row.text ?? row.value, t, row.t + 0.05, 0.8);
      label(x, vs, X + W, cy + 15, { font: m.vf, color: isW ? mixHex(P.ink, A.accent, kw) : (it._win >= 0 ? mixHex(P.ink, P.grey, kw) : P.ink), align: 'right', alpha: al });
    });
  },
};

// ---------------------------------------------------------------- waffle (griglia di quadratini)
const waffle = {
  prep(c, s, it, R) {
    it._n = Math.max(1, Math.min(400, it.n ?? 100)); it._on = clamp(it.on ?? 5, 0, it._n);
    it._ton = Math.max(R(it.onAt, it.t + 0.75), it.t + 0.45);
    c.sfx('tick', it.t, 0.3); c.sfx('pop', it._ton, 0.3, { f: 980 });
  },
  _m(it, W) {
    const n = it._n; const cols = it.cols ?? (n <= 12 ? n : n <= 60 ? 10 : n <= 200 ? 20 : 25);
    const rows = Math.ceil(n / cols); const pitch = Math.min(it.cell ?? 58, W / cols); const cell = pitch * 0.8;
    return { cols, rows, pitch, cell, gh: rows * pitch - (pitch - cell) };
  },
  height(it, W) { const m = waffle._m(it, W); return m.gh + (it.label === false ? 0 : 76); },
  draw(x, it, t, X, y, W, A) {
    const m = waffle._m(it, W); const n = it._n;
    // ordine d'accensione: le prime "on" celle, oppure quelle in "cells" (indici)
    const lit = new Set(it.cells || [...Array(it._on).keys()]);
    for (let i = 0; i < n; i++) {
      const cx = i % m.cols, cy = Math.floor(i / m.cols);
      const ta = it.t + (cx + cy) / (m.cols + m.rows) * 0.55; const k = eout(lin(t, ta, ta + 0.3)); if (k <= 0) continue;
      const on = lit.has(i); const li = on ? [...lit].indexOf(i) : 0;
      const kon = on ? eout(lin(t, it._ton + li * Math.min(0.06, 0.5 / Math.max(1, lit.size)), it._ton + li * Math.min(0.06, 0.5 / Math.max(1, lit.size)) + 0.3)) : 0;
      const px = X + cx * m.pitch, py = y + cy * m.pitch + (1 - k) * 8;
      x.save(); x.globalAlpha = A.alpha * k;
      x.fillStyle = kon > 0 ? mixHex('#3A322E', A.accent, kon) : '#3A322E';
      if (kon > 0) { x.shadowColor = rgba(A.accent, 0.55 * kon); x.shadowBlur = 14; }
      x.beginPath(); x.roundRect(px, py, m.cell, m.cell, m.cell * 0.16); x.fill(); x.restore();
    }
    if (it.label === false) return;
    const r = rise(t, it._ton + 0.1, 0.4, 12); if (r.a <= 0) return;
    const ly = y + m.gh + 60 + r.dy; let lx = X;
    if (it.count !== false) {
      x.save(); x.globalAlpha = A.alpha * r.a; x.fillStyle = A.accent; x.beginPath(); x.roundRect(lx, ly - 30, 30, 30, 5); x.fill(); x.restore(); lx += 48;
      lx += label(x, it.countText ?? `${it._on} su ${n}`, lx, ly, { font: F.mono(700, 42), color: A.accent, alpha: A.alpha * r.a }) + 26;
    }
    if (it.label) marked(x, it.label, lx, ly, F.sans(600, 44), P.soft, A.accent, A.alpha * r.a);
  },
};

// ---------------------------------------------------------------- colonne di confronto
const colonne = {
  prep(c, s, it, R) {
    const cols = (it.cols || []).slice(0, 4); const ts = rowTimes(R, cols, it.t, 0.35);
    it._cols = cols.map((cl, i) => ({ ...cl, t: ts[i] })); it._win = it.win == null ? -1 : typeof it.win === 'number' ? it.win : cols.findIndex(cl => String(cl.title).toLowerCase() === String(it.win).toLowerCase());
    it._tw = it._win >= 0 ? R(it.winAt, ts[ts.length - 1] + 0.6) : null;
    it._cols.forEach(cl => c.sfx('tick', cl.t, 0.3)); if (it._tw != null) c.sfx('ding', it._tw, 0.3, { f: 1320 });
  },
  _m(it, W) {
    const n = Math.max(1, it._cols.length), gap = 26, cw = (W - gap * (n - 1)) / n, pad = 28;
    const tfs = Math.min(...it._cols.map(cl => fit(cl.title ?? '', 800, 48, 'sans', cw - pad * 2 - (cl.icon ? 60 : 0), 36)));
    // corpo delle righe: 43, più piccolo solo se una parola da sola non sta nella colonna (min 34)
    const allW = it._cols.flatMap(cl => (cl.lines || []).flatMap(l => String(typeof l === 'string' ? l : l.text).split(' ')));
    const lfs = Math.min(43, ...allW.map(w => fit(w, 500, 43, 'sans', cw - pad * 2, 34))); const lf = F.sans(500, lfs);
    const lines = it._cols.map(cl => (cl.lines || []).map(l => wrap(typeof l === 'string' ? l : l.text, lf, cw - pad * 2)));
    const body = Math.max(...lines.map(ls => ls.reduce((a, l) => a + l.length * 54 + 14, 0)), 0);
    return { n, gap, cw, pad, tfs, lf, lines, h: pad + tfs + 34 + body + pad - 6 };
  },
  height(it, W) { return colonne._m(it, W).h; },
  draw(x, it, t, X, y, W, A) {
    const m = colonne._m(it, W); const kw = it._tw == null ? 0 : eout(lin(t, it._tw, it._tw + 0.4));
    it._cols.forEach((cl, i) => {
      const r = rise(t, cl.t, 0.4, 18); if (r.a <= 0) return;
      const cx = X + i * (m.cw + m.gap), cy = y + r.dy, al = A.alpha * r.a; const isW = i === it._win;
      x.save(); x.globalAlpha = al;
      box(x, cx, cy, m.cw, m.h, 20, { fill: isW ? `rgba(255,255,255,${0.035 + 0.02 * kw})` : 'rgba(255,255,255,0.035)', stroke: isW ? mixHex('#3C3430', A.accent, kw * 0.85) : P.line, lw: 2 });
      if (isW && kw > 0) { x.fillStyle = A.accent; x.globalAlpha = al * kw; x.beginPath(); x.roundRect(cx + m.pad, cy - 3, (m.cw - m.pad * 2) * kw, 6, 3); x.fill(); }
      x.restore();
      let tx = cx + m.pad; if (cl.icon) { glossyIcon(x, cl.icon, tx + 22, cy + m.pad + m.tfs * 0.42, 44, al); tx += 60; }
      label(x, cl.title, tx, cy + m.pad + m.tfs * 0.8, { font: F.sans(800, m.tfs), color: isW ? mixHex(P.ink, A.accent, kw) : P.ink, alpha: al });
      // filo sotto il titolo
      x.save(); x.globalAlpha = al; x.fillStyle = P.line; x.fillRect(cx + m.pad, cy + m.pad + m.tfs + 14, m.cw - m.pad * 2, 2); x.restore();
      let ly = cy + m.pad + m.tfs + 34;
      (cl.lines || []).forEach((l, j) => {
        const rl = rise(t, cl.t + 0.1 + j * 0.08, 0.38, 10);
        for (const s of m.lines[i][j]) { ly += 54; if (rl.a > 0) label(x, s, cx + m.pad, ly - 12 + rl.dy, { font: m.lf, color: P.soft, alpha: A.alpha * r.a * rl.a }); }
        ly += 14;
      });
    });
  },
};

// ---------------------------------------------------------------- elenco con date
const EL_H = 84;
const elenco = {
  prep(c, s, it, R) { const rows = it.rows || []; const ts = rowTimes(R, rows, it.t, 0.4); it._rows = rows.map((row, i) => ({ ...row, t: ts[i] })); it._rows.forEach(row => c.sfx('tick', row.t, 0.3)); },
  _m(it, W) { const kf = F.mono(700, 40), vf = F.sans(600, 46); const kw = Math.max(...it._rows.map(r => textW(r.k ?? '', kf)), 0); return { kf, vf, kw: kw ? kw + 44 : 0 }; },
  height(it) { return it._rows.length * EL_H; },
  draw(x, it, t, X, y, W, A) {
    const m = elenco._m(it, W);
    it._rows.forEach((row, i) => {
      const r = rise(t, row.t, 0.38, 12); if (r.a <= 0) return; const al = A.alpha * r.a; const yy = y + i * EL_H;
      // filo separatore che cresce da sinistra
      const g = eout(lin(t, row.t, row.t + 0.5)); x.save(); x.globalAlpha = A.alpha; x.fillStyle = P.line; x.fillRect(X, yy + EL_H - 1, W * g, 2); x.restore();
      const base = yy + EL_H / 2 + 15 + r.dy;
      if (row.k != null) label(x, row.k, X, base - 1, { font: m.kf, color: row.hi ? A.accent : P.grey, alpha: al });
      const vx = X + m.kw; const fs = fit(row.v ?? '', 600, 46, 'sans', W - m.kw - (row.hi ? 40 : 0), 34);
      marked(x, row.v ?? '', vx, base, F.sans(600, fs), row.hi ? P.ink : P.soft, A.accent, al);
      if (row.hi) dot(x, X + W - 12, base - 14, 8, A.accent, al);
    });
  },
};

// ---------------------------------------------------------------- nodi: una scatola collegata ai figli
const nodi = {
  prep(c, s, it, R) {
    const ch = (it.children || []).slice(0, 4).map(k => (typeof k === 'string' ? { text: k } : { ...k }));
    const ts = rowTimes(R, ch, it.t + 0.5, 0.3); ch.forEach((k, i) => (k.t = ts[i])); it._ch = ch;
    c.sfx('pop', it.t, 0.3, { f: 700 }); ch.forEach((k, i) => c.sfx('tick', k.t, 0.3));
  },
  _m(it, W) {
    const RH = 112, GV = 112, CH = 104, pad = 32;
    const rf = F.sans(800, 50); const rw = Math.min(W * 0.7, textW(it.root ?? '', rf) + pad * 2 + (it.icon ? 76 : 0));
    const n = Math.max(1, it._ch.length), gap = 26, cw = (W - gap * (n - 1)) / n;
    const cfs = Math.min(...it._ch.map(k => fit(k.text ?? '', 600, 44, 'sans', cw - pad * 2 + 8 - (k.icon ? 62 : 0), 34)));
    return { RH, GV, CH, pad, rf, rw, n, gap, cw, cfs, h: RH + GV + CH };
  },
  height(it, W) { return nodi._m(it, W).h; },
  draw(x, it, t, X, y, W, A) {
    const m = nodi._m(it, W); const cx = X + W / 2;
    // linee (sotto le scatole)
    it._ch.forEach((k, i) => {
      const g = eout(lin(t, k.t - 0.05, k.t + 0.35)); if (g <= 0) return;
      const tx = X + i * (m.cw + m.gap) + m.cw / 2; const y0 = y + m.RH, ym = y + m.RH + m.GV / 2, y1 = y + m.RH + m.GV;
      const pts = [[cx, y0], [cx, ym], [tx, ym], [tx, y1]]; const segs = []; let L = 0;
      for (let j = 1; j < pts.length; j++) { const d = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); segs.push(d); L += d; }
      let left = L * g; x.save(); x.globalAlpha = A.alpha; x.strokeStyle = 'rgba(255,255,255,0.26)'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...pts[0]);
      let hx = pts[0][0], hy = pts[0][1];
      for (let j = 1; j < pts.length && left > 0; j++) { const f = Math.min(1, left / Math.max(segs[j - 1], 1e-6)); hx = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f; hy = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f; x.lineTo(hx, hy); left -= segs[j - 1]; }
      x.stroke(); x.restore();
      if (g < 1) dot(x, hx, hy, 6, A.accent, A.alpha); else dot(x, tx, y1 - 1, 5, A.accent, A.alpha * 0.9, false);
    });
    // radice
    const r = rise(t, it.t, 0.4, 14);
    if (r.a > 0) {
      const bx = cx - m.rw / 2, by = y + r.dy; x.save(); x.globalAlpha = A.alpha * r.a;
      box(x, bx, by, m.rw, m.RH, 22, { fill: rgba(A.accent, 0.10), stroke: rgba(A.accent, 0.75), lw: 2.5 }); x.restore();
      let tx = bx + m.pad; if (it.icon) { glossyIcon(x, it.icon, tx + 28, by + m.RH / 2, 56, A.alpha * r.a); tx += 76; }
      label(x, it.root, tx, by + m.RH / 2 + 18, { font: m.rf, color: P.ink, alpha: A.alpha * r.a, maxW: bx + m.rw - m.pad - tx });
    }
    // figli
    it._ch.forEach((k, i) => {
      const rk = rise(t, k.t + 0.2, 0.38, 14); if (rk.a <= 0) return;
      const bx = X + i * (m.cw + m.gap), by = y + m.RH + m.GV + rk.dy; const al = A.alpha * rk.a;
      x.save(); x.globalAlpha = al; box(x, bx, by, m.cw, m.CH, 20, { fill: 'rgba(255,255,255,0.04)', stroke: P.line, lw: 2 }); x.restore();
      let tw = textW(k.text, F.sans(600, m.cfs)) + (k.icon ? 62 : 0); let tx = bx + (m.cw - tw) / 2;
      if (k.icon) { glossyIcon(x, k.icon, tx + 23, by + m.CH / 2, 46, al); tx += 62; }
      label(x, k.text, tx, by + m.CH / 2 + m.cfs * 0.36, { font: F.sans(600, m.cfs), color: P.ink, alpha: al });
    });
  },
};

export const ITEMS = { numero, barre, waffle, colonne, elenco, nodi };
