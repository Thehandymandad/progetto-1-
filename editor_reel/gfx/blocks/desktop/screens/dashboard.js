// Dashboard scura: barra laterale a icone, tre KPI con contatori che salgono e variazione %, grafico a linee che si
// disegna con area sfumata, punto luminoso in testa e valore finale.
// st: { heading, period, kpis:[{label,value,prefix,suffix,dec,delta}], series:[…], labels:[…], chartTitle, unit, last }
// tempi: chart (parola d'inizio del grafico)   target: kpi, chart, end
import { rr, lin, eout, eio, F, text, glyph, pill, scaleAt, pop, fmtNum, clamp, endOf } from '../kit.js';

const SB = 92, HD = 88, KY = 104, KH = 156, CY = 284;
export default {
  name: 'dashboard', dark: true, accent: '#60A5FA', tb: 56, barBg: '#15171d', barFg: '#c9ced8', title: 'Analisi · Dashboard', autoType: false,
  defaults: {
    heading: 'Panoramica', period: 'Ultimi 30 giorni', chartTitle: 'Fatturato mensile', unit: 'k€',
    kpis: [{ label: 'Fatturato', value: 48250, prefix: '€ ', delta: '+18%' }, { label: 'Nuovi clienti', value: 126, delta: '+32%' }, { label: 'Ore risparmiate', value: 312, delta: '+41%' }],
    series: [18, 22, 21, 27, 31, 30, 38, 46], labels: ['Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
  },
  focus: 'end', zoomScale: 1.5,
  prepare(c, s, r, st) {
    st.kA = s.t0 + 0.5; st.kD = 1.1;
    st.chA = st.at(r.chart, s.t0 + 0.9); st.chB = Math.min(st.chA + (r.chartDur ?? 1.6), Math.max(st.chA + 0.6, endOf(st) - 0.2));
    st.kpis.forEach((k, i) => c.sfx('pop', st.kA + i * 0.15, 0.4, { f: 900 + i * 150 }));
    c.sfx('riser', st.chA, 0.35, { d: st.chB - st.chA }); c.sfx('ding', st.chB, 0.5, { f: 1760 });
  },
  targets(w, h, st) { const P = plot(w, h); return { kpi: [SB + 40 + 160, KY + KH / 2], chart: [(P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2], end: [P.x1 - 60, P.y0 + 60] }; },
  draw(x, w, h, t, st) {
    x.fillStyle = '#0d0f14'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#0a0b0f'; x.fillRect(0, 0, SB, h);
    x.fillStyle = '#60A5FA'; rr(x, SB / 2 - 24, 22, 48, 48, 14); x.fill(); glyph(x, 'chart', SB / 2, 46, 24, '#0d0f14', 4);
    ['home', 'chart', 'user', 'gear'].forEach((g, i) => { const on = i === 1; const Y = 130 + i * 76; if (on) { x.fillStyle = '#1c2230'; rr(x, 14, Y - 28, SB - 28, 56, 14); x.fill(); } glyph(x, g, SB / 2, Y, 30, on ? '#60A5FA' : '#6b7280', 3); });
    text(x, st.heading, SB + 40, HD / 2 + 4, 40, '#f3f4f6', { weight: 800 });
    x.strokeStyle = '#2a2f3a'; x.lineWidth = 2; rr(x, w - 330, HD / 2 - 22, 230, 48, 24); x.stroke(); glyph(x, 'cal', w - 300, HD / 2 + 2, 22, '#9aa3b2', 2.5);
    text(x, st.period, w - 278, HD / 2 + 3, 22, '#c9ced8', { weight: 500 });
    x.fillStyle = '#F59E0B'; x.beginPath(); x.arc(w - 56, HD / 2 + 2, 24, 0, 7); x.fill(); text(x, 'S', w - 56, HD / 2 + 3, 22, '#111', { weight: 800, align: 'center' });
    // KPI
    const n = st.kpis.length, gap = 24, kw = (w - SB - 80 - gap * (n - 1)) / n;
    st.kpis.forEach((k, i) => {
      const X = SB + 40 + i * (kw + gap); const a = st.kA + i * 0.15; const pk = pop(t, a, 0.36, 1.3);
      scaleAt(x, X + kw / 2, KY + KH / 2, pk, () => {
        x.fillStyle = '#161a22'; rr(x, X, KY, kw, KH, 20); x.fill(); x.strokeStyle = '#252a35'; x.lineWidth = 2; x.stroke();
        text(x, k.label, X + 26, KY + 38, 24, '#9aa3b2', { weight: 600 });
        const v = (k.value || 0) * eout(lin(t, a + 0.1, a + 0.1 + st.kD));
        text(x, (k.prefix || '') + fmtNum(k.dec ? v : Math.round(v), k.dec || 0) + (k.suffix || ''), X + 26, KY + 98, 50, '#ffffff', { weight: 800, maxW: kw - 40 });
        if (k.delta) { const up = !/^-/.test(k.delta); pill(x, X + 26, KY + 136, (up ? '▲ ' : '▼ ') + k.delta, up ? 'rgba(34,197,94,0.16)' : 'rgba(248,113,113,0.16)', up ? '#4ade80' : '#f87171', 20, 12, 32); }
      });
    });
    // grafico
    const P = plot(w, h); const ck = pop(t, st.t0 + 0.6, 0.4, 1.1);
    scaleAt(x, (P.cx0 + P.cx1) / 2, (P.cy0 + P.cy1) / 2, Math.min(1, ck) * 0.04 + 0.96 * (ck > 0 ? 1 : 0), () => {
      x.fillStyle = '#161a22'; rr(x, P.cx0, P.cy0, P.cx1 - P.cx0, P.cy1 - P.cy0, 22); x.fill(); x.strokeStyle = '#252a35'; x.lineWidth = 2; x.stroke();
      text(x, st.chartTitle, P.cx0 + 28, P.cy0 + 40, 26, '#e5e7eb', { weight: 700 });
      x.fillStyle = '#60A5FA'; x.beginPath(); x.arc(P.cx1 - 170, P.cy0 + 40, 7, 0, 7); x.fill(); text(x, '2026', P.cx1 - 154, P.cy0 + 41, 22, '#9aa3b2', { weight: 500 });
      x.strokeStyle = 'rgba(70,80,95,0.25)'; x.setLineDash([4, 6]); x.beginPath(); x.arc(P.cx1 - 80, P.cy0 + 40, 7, 0, 7); x.stroke(); x.setLineDash([]); text(x, '2025', P.cx1 - 64, P.cy0 + 41, 22, '#6b7280', { weight: 500 });
      const mx = Math.max(...st.series) * 1.15; const ys = v => P.y1 - (v / mx) * (P.y1 - P.y0); const xs = i => P.x0 + i * (P.x1 - P.x0) / (st.series.length - 1);
      for (let g = 0; g <= 3; g++) { const v = mx * g / 3; const Y = ys(v); x.fillStyle = '#232835'; x.fillRect(P.x0, Y, P.x1 - P.x0, 1.5); text(x, Math.round(v) + ' ' + st.unit, P.x0 - 14, Y, 20, '#6b7280', { weight: 500, align: 'right' }); }
      st.labels.forEach((l, i) => text(x, l, xs(i), P.y1 + 26, 20, '#6b7280', { weight: 500, align: 'center' }));
      // anno precedente (tratteggio)
      x.strokeStyle = 'rgba(120,130,150,0.45)'; x.lineWidth = 3; x.setLineDash([8, 8]); x.beginPath(); st.series.forEach((v, i) => { const Y = ys(v * 0.72 + 2); i ? x.lineTo(xs(i), Y) : x.moveTo(xs(i), Y); }); x.stroke(); x.setLineDash([]);
      const k = eio(lin(t, st.chA, st.chB)); if (k <= 0) return;
      const N = st.series.length - 1; const f = k * N; const pts = [];
      for (let i = 0; i <= Math.floor(f); i++) pts.push([xs(i), ys(st.series[i])]);
      if (f < N) { const i = Math.floor(f), e = f - i; pts.push([xs(i) + (xs(i + 1) - xs(i)) * e, ys(st.series[i] + (st.series[i + 1] - st.series[i]) * e)]); }
      const gr = x.createLinearGradient(0, P.y0, 0, P.y1); gr.addColorStop(0, 'rgba(96,165,250,0.45)'); gr.addColorStop(1, 'rgba(96,165,250,0)');
      x.fillStyle = gr; x.beginPath(); x.moveTo(pts[0][0], P.y1); pts.forEach(p => x.lineTo(...p)); x.lineTo(pts[pts.length - 1][0], P.y1); x.closePath(); x.fill();
      x.strokeStyle = '#60A5FA'; x.lineWidth = 5; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke();
      const hd = pts[pts.length - 1]; const glow = x.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], 34); glow.addColorStop(0, 'rgba(147,197,253,0.9)'); glow.addColorStop(1, 'rgba(96,165,250,0)');
      x.fillStyle = glow; x.beginPath(); x.arc(hd[0], hd[1], 34, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(hd[0], hd[1], 8, 0, 7); x.fill();
      if (k >= 1) {
        const tk = pop(t, st.chB, 0.34, 1.7); const lab = st.last || ('€ ' + st.series[N] + st.unit.replace('€', ''));
        scaleAt(x, hd[0], hd[1] - 30, tk, () => { x.font = F(30, 800); const tw = x.measureText(lab).width + 36; x.fillStyle = '#60A5FA'; rr(x, hd[0] - tw + 20, hd[1] - 86, tw, 56, 14); x.fill(); text(x, lab, hd[0] - tw / 2 + 20, hd[1] - 57, 30, '#0d0f14', { weight: 800, align: 'center' }); });
      }
    });
  },
};
function plot(w, h) {
  const cx0 = SB + 40, cx1 = w - 40, cy0 = CY, cy1 = h - 26;
  return { cx0, cx1, cy0, cy1, x0: cx0 + 100, x1: cx1 - 50, y0: cy0 + 92, y1: cy1 - 52 };
}
