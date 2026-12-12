// Terminale (zsh scuro): prompt colorato, comando digitato, all'Invio l'output scorre riga per riga con un
// indicatore di lavoro, e l'ultima riga "✓ fatto" in verde. Poi torna il prompt.
// st: { cwd (cartella del prompt, es. "~/laser"), text (comando), output:[righe], login }
//     Prefissi output: "✓" verde, "!" giallo, "✗" rosso, "›" grigio.
// (compatibilità: un "dir" scritto come stringa vale come cwd; "dir" numerico resta la direzione d'entrata della finestra)
// ask = testo scritto nel riquadro d'ingresso di Claude Code ("> …") che compare dopo l'output al posto del prompt
//       (askIn comparsa, askA..askB digitazione; senza tempi: subito dopo l'ultima riga). askWrap = larghezza a capo,
//       askBoxW = larghezza del riquadro (default tutta la finestra).
// target: cmd, done, ask
import { lin, eout, eio, mix, clamp, F, text, typedText, MONO, steps, spinner, blink, checkBadge, rr, spring } from '../kit.js';

const FS = 36, LH = 54, PAD = 34;
export default {
  name: 'terminal', dark: true, accent: '#34D399', tb: 56, keepText: true, sendSfx: 'pop', sendF: 700, afterType: 1.6,
  barBg: '#2a2a2c', barFg: '#b8b8bc', title: st => `${String(st.cwd).replace('~/', '')} — zsh — 100×30`,
  defaults: {
    cwd: '~/automazioni', text: 'npm run automazione', login: 'Ultimo accesso: gio 11 dic 09:41 su ttys002',
    output: ['› Leggo 128 ordini da Shopify', '› Scrivo 128 righe su Sheets', '› Invio 12 email ai clienti', '✓ fatto in 3,2 s'],
  },
  typeDelay: 0.8, focus: 'done', zoomScale: 1.45,
  init(st, r) { if (typeof r.dir === 'string' && r.cwd == null) st.cwd = r.dir; },
  prepare(c, s, r, st) {
    const a = (st.send ?? s.t0 + 1) + 0.3; const n = st.output.length;
    st.outT = steps(c, s, r, st, n, a, Math.min(a + 0.42 * (n - 1), Math.max(a, s.tOut - 0.9)), { key: 'outputAt', sfx: null });
    st.outT.forEach((tt, i) => { const ok = /^✓/.test(st.output[i]); c.sfx(ok ? 'ding' : 'tick', tt, ok ? 0.6 : 0.35, ok ? { f: 1568 } : {}); });
    if (st.ask && st.askA == null) {   // riquadro di Claude Code con digitazione automatica dopo l'output
      st.askIn = (st.outT[n - 1] ?? a) + 0.35; st.askA = st.askIn + 0.3;
      st.askB = Math.max(st.askA + 0.4, Math.min(st.askA + clamp(st.ask.length * 0.05, 0.6, 2), s.tOut - 0.5));
      const m = st.ask.length; for (let i = 0; i < m; i++) if (st.ask[i] !== ' ') c.sfx('click', st.askA + i * (st.askB - st.askA) / m, 0.6);
    }
  },
  targets(w, h, st, t) {
    const n = st.output.length; const done = [w * 0.3, PAD + LH * (2 + n) - LH / 2];
    const o = { cmd: [w * 0.42, PAD + LH * 1.5], done };
    if (st.ask != null) {
      const B = askBox(w, st), k = eio(lin(t, st.askIn ?? 0, (st.askIn ?? 0) + 0.5));
      o.ask = [mix(done[0], PAD, k), mix(done[1], B.y + B.h / 2 + 10, k)];
    }
    return o;
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#16171b'; x.fillRect(0, 0, w, h);
    const lines = [];
    lines.push({ s: st.login, c: '#7d8590', size: 26 });
    lines.push({ prompt: true, cmd: typedText(st, t), live: st.send == null || t < st.send });
    const shown = st.outT.filter(tt => t >= tt).length;
    for (let i = 0; i < shown; i++) lines.push({ s: st.output[i], k: lin(t, st.outT[i], st.outT[i] + 0.16) });
    const running = st.send != null && t >= st.send && shown < st.output.length;
    if (running) lines.push({ spin: true });
    const done = shown === st.output.length && st.send != null && t >= st.send;
    const askOn = done && st.ask != null && t >= (st.askIn ?? -1e9);
    if (done && !askOn) lines.push({ prompt: true, cmd: '', live: true });
    const maxL = Math.floor((h - PAD) / LH); const off = Math.max(0, lines.length - maxL);
    lines.slice(off).forEach((L, i) => {
      const Y = PAD + i * LH + LH / 2;
      if (L.prompt) {
        let X = PAD; X += text(x, '➜', X, Y, FS, '#34D399', { weight: 700, fam: MONO }) + 18;
        X += text(x, st.cwd, X, Y, FS, '#22D3EE', { weight: 700, fam: MONO }) + 18;
        if (L.cmd) X += text(x, L.cmd, X, Y, FS, '#f2f2f2', { weight: 400, fam: MONO });
        if (L.live && blink(t)) { x.fillStyle = '#d0d0d0'; x.fillRect(X + 3, Y - FS * 0.62, FS * 0.6, FS * 1.2); }
      } else if (L.spin) {
        spinner(x, PAD + 14, Y, 13, t, '#facc15', 4); text(x, 'in esecuzione…', PAD + 44, Y, FS, '#facc15', { weight: 400, fam: MONO });
      } else if (L.s != null) {
        const ok = /^✓/.test(L.s), warn = /^!/.test(L.s), err = /^✗/.test(L.s), dim = /^›/.test(L.s);
        const col = ok ? '#4ade80' : warn ? '#facc15' : err ? '#f87171' : dim ? '#c9d1d9' : (L.c || '#e6e6e6');
        x.save(); if (L.k != null) x.translate(0, (1 - eout(L.k)) * 18);
        if (ok) {
          checkBadge(x, PAD + 20, Y, 20, L.k ?? 1, '#22c55e');
          text(x, L.s.replace(/^✓\s*/, ''), PAD + 56, Y, FS + 4, col, { weight: 700, fam: MONO });
        } else if (dim) {
          text(x, '›', PAD, Y, FS, '#7d8590', { weight: 700, fam: MONO }); text(x, L.s.replace(/^›\s*/, ''), PAD + 40, Y, FS - 2, col, { weight: 400, fam: MONO, maxW: w - PAD * 2 - 40 });
        } else text(x, L.s, PAD, Y, L.size || FS - 2, col, { weight: 400, fam: L.size ? 'Inter' : MONO, maxW: w - PAD * 2 });
        x.restore();
      }
    });
    if (askOn) drawAsk(x, w, t, st);
  },
};

// riquadro d'ingresso di Claude Code: bordo arancio tenue, "> " e il testo che va a capo dentro askWrap
function askBox(w, st) {
  const n = st.output.length, wrapW = st.askWrap ?? (w - 2 * PAD - 110);
  const words = String(st.ask).split(' '); const rows = []; let cur = '';
  const cw = FS * 0.6;   // JetBrains Mono: larghezza fissa
  for (const wd of words) { const s = cur ? cur + ' ' + wd : wd; if (s.length * cw > wrapW && cur) { rows.push(cur); cur = wd; } else cur = s; }
  rows.push(cur);
  const y = PAD + (2 + n) * LH + 6, h = rows.length * LH + 30;
  return { x: PAD - 6, y, w: Math.min(w - 2 * PAD + 12, st.askBoxW ?? 1e9), h, rows, cw };
}
function drawAsk(x, w, t, st) {
  const B = askBox(w, st); const k = spring(Math.min(1, lin(t, st.askIn ?? -1e9, (st.askIn ?? -1e9) + 0.3)), 1.4);
  x.save(); x.translate(B.x, B.y); x.scale(1, Math.max(0.01, k)); x.translate(-B.x, -B.y);
  x.fillStyle = '#1c1d22'; rr(x, B.x, B.y, B.w, B.h, 16); x.fill();
  x.strokeStyle = '#D97757'; x.globalAlpha = 0.85; x.lineWidth = 3; rr(x, B.x, B.y, B.w, B.h, 16); x.stroke(); x.globalAlpha = 1;
  const n = st.askA == null ? st.ask.length : st.askN ? st.askN(t) : Math.round(clamp((t - st.askA) / (st.askB - st.askA)) * st.ask.length);
  const X0 = B.x + 30; let left = n, Y = B.y + 15 + LH / 2, cx = X0 + 44, cy = Y;
  text(x, '>', X0, Y, FS, '#9a9a9a', { weight: 700, fam: MONO });
  B.rows.forEach((row, i) => {
    const take = Math.max(0, Math.min(row.length, left)); left -= take + 1; const yy = Y + i * LH;
    if (take > 0 || i === 0) { text(x, row.slice(0, take), X0 + 44, yy, FS, '#f2f2f2', { weight: 400, fam: MONO }); if (take > 0 || i === 0) { cx = X0 + 44 + take * B.cw; cy = yy; } }
  });
  const typing = st.askA != null && t >= st.askA && t < st.askB + 0.1;
  if (typing || blink(t)) { x.fillStyle = '#d0d0d0'; x.fillRect(cx + 3, cy - FS * 0.62, FS * 0.6, FS * 1.2); }
  st._askCaret = [cx, cy];
  x.restore();
  text(x, '? per le scorciatoie', B.x + 30, B.y + B.h * k + 30, 24, '#6e7681', { weight: 400, fam: MONO });
}
