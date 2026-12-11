// Terminale (zsh scuro): prompt colorato, comando digitato, all'Invio l'output scorre riga per riga con un
// indicatore di lavoro, e l'ultima riga "✓ fatto" in verde. Poi torna il prompt.
// st: { dir, text (comando), output:[righe], login }   Prefissi output: "✓" verde, "!" giallo, "✗" rosso, "›" grigio.
// target: cmd, done
import { lin, eout, F, text, typedText, MONO, steps, spinner, blink, checkBadge } from '../kit.js';

const FS = 36, LH = 54, PAD = 34;
export default {
  name: 'terminal', dark: true, accent: '#34D399', tb: 56, keepText: true, sendSfx: 'pop', sendF: 700, afterType: 1.6,
  barBg: '#2a2a2c', barFg: '#b8b8bc', title: st => `${st.dir.replace('~/', '')} — zsh — 100×30`,
  defaults: {
    dir: '~/automazioni', text: 'npm run automazione', login: 'Ultimo accesso: gio 11 dic 09:41 su ttys002',
    output: ['› Leggo 128 ordini da Shopify', '› Scrivo 128 righe su Sheets', '› Invio 12 email ai clienti', '✓ fatto in 3,2 s'],
  },
  typeDelay: 0.8, focus: 'done', zoomScale: 1.45,
  prepare(c, s, r, st) {
    const a = (st.send ?? s.t0 + 1) + 0.3; const n = st.output.length;
    st.outT = steps(c, s, r, st, n, a, Math.min(a + 0.42 * (n - 1), Math.max(a, s.tOut - 0.9)), { key: 'outputAt', sfx: null });
    st.outT.forEach((tt, i) => { const ok = /^✓/.test(st.output[i]); c.sfx(ok ? 'ding' : 'tick', tt, ok ? 0.6 : 0.35, ok ? { f: 1568 } : {}); });
  },
  targets(w, h, st, t) {
    const n = st.output.length; return { cmd: [w * 0.42, PAD + LH * 1.5], done: [w * 0.3, PAD + LH * (2 + n) - LH / 2] };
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
    if (shown === st.output.length && st.send != null && t >= st.send) lines.push({ prompt: true, cmd: '', live: true });
    const maxL = Math.floor((h - PAD) / LH); const off = Math.max(0, lines.length - maxL);
    lines.slice(off).forEach((L, i) => {
      const Y = PAD + i * LH + LH / 2;
      if (L.prompt) {
        let X = PAD; X += text(x, '➜', X, Y, FS, '#34D399', { weight: 700, fam: MONO }) + 18;
        X += text(x, st.dir, X, Y, FS, '#22D3EE', { weight: 700, fam: MONO }) + 18;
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
  },
};
