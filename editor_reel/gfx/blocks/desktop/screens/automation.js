// Costruttore di automazioni (generico, stile editor a nodi): tela scura a puntini, nodi con icona collegati da linee
// curve che si disegnano; con "Esegui" un pallino luminoso scorre lungo i collegamenti e ogni nodo prende la spunta.
// st: { name, nodes:[{icon,label,sub}], run (parola) }   tempi: nodesAt (parole), run   target: run, nodes, last
import { rr, lin, eout, eio, F, text, glyph, pop, scaleAt, steps, checkBadge, toast, mix, endOf, button } from '../kit.js';
import { drawIcon } from '../../../core/icons.js';
import { pressK } from '../desk.js';

const TBR = 80, NW = 204, NH = 190, LINK = 0.5;
export default {
  name: 'automation', dark: true, accent: '#A78BFA', tb: 56, barBg: '#16181e', barFg: '#c9ced8', title: st => st.name, autoType: false,
  defaults: {
    name: 'Email → AI → Foglio',
    nodes: [{ icon: 'gmail', label: 'Nuova email', sub: 'Trigger' }, { icon: 'ai', label: 'Riassumi', sub: 'AI' }, { icon: 'sheets', label: 'Aggiungi riga', sub: 'Foglio' }, { icon: 'slack', label: 'Avvisa il team', sub: 'Chat' }],
  },
  focus: 'nodes', zoomScale: 1.3,
  prepare(c, s, r, st) {
    const n = st.nodes.length; const a = s.t0 + 0.5;
    st.nT = steps(c, s, r, st, n, a, a + 0.32 * (n - 1), { key: 'nodesAt', f: 700, df: 140, gain: 0.5 });
    st.runT = st.at(r.run, Math.min(st.nT[n - 1] + 0.75, endOf(st) - LINK * (n - 1) - 0.4));
    st.doneT = st.nodes.map((_, i) => st.runT + 0.15 + i * LINK);
    c.sfx('click', st.runT, 0.8); c.sfx('riser', st.runT + 0.1, 0.3, { d: LINK * (n - 1) });
    st.doneT.forEach((tt, i) => c.sfx('pop', tt, 0.55, { f: 1200 + i * 180 })); c.sfx('ding', st.doneT[n - 1] + 0.15, 0.55, { f: 1760 });
  },
  targets(w, h, st) { const P = pos(w, h, st.nodes.length); return { run: [w - 110, TBR / 2], nodes: [w / 2, (P[0][1] + P[P.length - 1][1]) / 2], last: P[P.length - 1] }; },
  click: st => ({ to: 'run', t: st.runT }),
  draw(x, w, h, t, st) {
    x.fillStyle = '#121419'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < w; i += 34) for (let j = TBR; j < h; j += 34) x.fillRect(i + 8, j + 8, 3, 3);
    // barra
    x.fillStyle = '#191c24'; x.fillRect(0, 0, w, TBR); x.fillStyle = '#262a35'; x.fillRect(0, TBR - 1.5, w, 1.5);
    drawIcon(x, 'flow', 52, TBR / 2, 46); text(x, st.name, 92, TBR / 2 + 1, 28, '#f3f4f6', { weight: 700, maxW: w - 560 });
    const on = lin(t, st.runT, st.runT + 0.25);
    text(x, on > 0.5 ? 'Attivo' : 'Inattivo', w - 400, TBR / 2 + 1, 22, on > 0.5 ? '#4ade80' : '#9aa3b2', { weight: 600 });
    x.fillStyle = on > 0.5 ? '#22c55e' : '#3a3f4b'; rr(x, w - 300, TBR / 2 - 17, 64, 34, 17); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(w - 283 + 30 * eout(on), TBR / 2, 13, 0, 7); x.fill();
    button(x, w - 196, 16, 170, TBR - 32, 'Esegui', '#7C5CFF', '#fff', { size: 24, weight: 700, r: 12, press: pressK(st, t, st.runT), icon: (X, Y) => glyph(x, 'play', X + 34, Y + (TBR - 32) / 2, 20, '#fff') });
    const P = pos(w, h, st.nodes.length);
    // collegamenti
    for (let i = 0; i < P.length - 1; i++) {
      const a = [P[i][0] + NW / 2, P[i][1]], b = [P[i + 1][0] - NW / 2, P[i + 1][1]];
      const k = eio(lin(t, st.nT[i + 1] - 0.1, st.nT[i + 1] + 0.3)); if (k <= 0) continue;
      const curve = u => bez(a, b, u);
      x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = '#3d4352'; x.beginPath(); for (let u = 0; u <= k + 1e-6; u += 0.02) { const p = curve(Math.min(u, k)); u ? x.lineTo(...p) : x.moveTo(...p); } x.stroke();
      const rk = lin(t, st.doneT[i], st.doneT[i + 1]);
      if (rk > 0) {
        x.strokeStyle = '#A78BFA'; x.lineWidth = 6; x.beginPath(); for (let u = 0; u <= rk + 1e-6; u += 0.02) { const p = curve(Math.min(u, rk)); u ? x.lineTo(...p) : x.moveTo(...p); } x.stroke();
        if (rk < 1) { const p = curve(eio(rk)); const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(196,181,253,0.9)'); g.addColorStop(1, 'rgba(167,139,250,0)'); x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], 30, 0, 7); x.fill(); }
      }
      // pallini continui lungo il collegamento dopo l'esecuzione
      if (t > st.doneT[P.length - 1]) { const u = ((t - st.doneT[i]) * 0.8) % 1; const p = curve(u); x.fillStyle = 'rgba(196,181,253,0.9)'; x.beginPath(); x.arc(p[0], p[1], 6, 0, 7); x.fill(); }
      const m = curve(0.5); if (k >= 1) { x.fillStyle = '#121419'; x.beginPath(); x.arc(m[0], m[1], 13, 0, 7); x.fill(); x.strokeStyle = '#3d4352'; x.lineWidth = 3; x.stroke(); glyph(x, 'plus', m[0], m[1], 12, '#9aa3b2', 2.5); }
    }
    // nodi
    st.nodes.forEach((N, i) => {
      const [cx, cy] = P[i]; const k = pop(t, st.nT[i], 0.36, 1.5); if (k <= 0) return;
      const done = t >= st.doneT[i]; const fl = done ? 1 - lin(t, st.doneT[i], st.doneT[i] + 0.6) : 0;
      scaleAt(x, cx, cy, k * (1 + 0.05 * Math.sin(Math.PI * lin(t, st.doneT[i], st.doneT[i] + 0.3))), () => {
        x.save(); x.shadowColor = done ? `rgba(34,197,94,${0.3 + 0.4 * fl})` : 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.shadowOffsetY = done ? 0 : 10;
        x.fillStyle = '#1e222c'; rr(x, cx - NW / 2, cy - NH / 2, NW, NH, 26); x.fill(); x.restore();
        x.strokeStyle = done ? '#22c55e' : '#323846'; x.lineWidth = done ? 4 : 2.5; rr(x, cx - NW / 2, cy - NH / 2, NW, NH, 26); x.stroke();
        drawIcon(x, N.icon, cx, cy - 36, 86);
        text(x, N.label, cx, cy + 40, fit(x, N.label, 27, NW - 24), '#f3f4f6', { weight: 700, align: 'center', maxW: NW - 24 });
        text(x, `${i + 1} · ${N.sub || ''}`, cx, cy + 72, 20, '#9aa3b2', { weight: 500, align: 'center', maxW: NW - 24 });
        x.fillStyle = '#121419'; x.strokeStyle = '#4b5263'; x.lineWidth = 3;
        if (i > 0) { x.beginPath(); x.arc(cx - NW / 2, cy, 9, 0, 7); x.fill(); x.stroke(); }
        if (i < st.nodes.length - 1) { x.beginPath(); x.arc(cx + NW / 2, cy, 9, 0, 7); x.fill(); x.stroke(); }
      });
      checkBadge(x, cx + NW / 2 - 18, cy - NH / 2 + 18, 22, lin(t, st.doneT[i], st.doneT[i] + 0.3), '#22c55e');
    });
    const last = st.doneT[st.doneT.length - 1] + 0.2;
    toast(x, w, h, `Esecuzione riuscita · ${st.nodes.length} passaggi`, lin(t, last, last + 0.35), { bg: '#22262f', y: h - 56, size: 27 });
  },
};
function pos(w, h, n) {
  const x0 = 50 + NW / 2, x1 = w - 50 - NW / 2; const mid = TBR + (h - TBR) / 2 - 24; const dy = n > 3 ? 88 : 60;
  return [...Array(n)].map((_, i) => [n === 1 ? w / 2 : mix(x0, x1, i / (n - 1)), mid + (i % 2 ? dy : -dy)]);
}
function bez(a, b, u) {
  const d = Math.max(60, (b[0] - a[0]) * 0.55); const c1 = [a[0] + d, a[1]], c2 = [b[0] - d, b[1]]; const v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]];
}
function fit(x, s, size, maxW) { x.font = F(size, 700); while (size > 20 && x.measureText(s).width > maxW) { size -= 1; x.font = F(size, 700); } return size; }
