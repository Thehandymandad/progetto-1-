// Il pannello "palco": gradiente scuro, bagliore del colore della scena,
// pavimento prospettico a griglia che scorre, bordo luminoso.
import { mix } from './util.js';

export function panelRect(L, k) {
  const st = L.stage;
  if (L.side === 'bottom') { const seam = mix(L.H + 40, st.y, k); return { x: 0, y: seam, w: L.W, h: L.H - seam, seam, r: [56, 56, 0, 0] }; }
  // left
  const right = mix(-40, st.x + st.w, k); return { x: right - st.w, y: 0, w: st.w, h: L.H, seam: right, r: [0, 56, 56, 0] };
}

export function drawStage(x, L, t, k, [r, g, b]) {
  if (k <= 0.001) return;
  const P = panelRect(L, k);
  x.save(); x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h + 60, P.r); x.clip();
  const gr = L.side === 'bottom' ? x.createLinearGradient(0, P.y, 0, L.H) : x.createLinearGradient(P.x + P.w, 0, P.x, 0);
  gr.addColorStop(0, '#121821'); gr.addColorStop(1, '#05070b'); x.fillStyle = gr; x.fillRect(P.x, P.y, P.w, P.h);
  const gx = P.x + P.w / 2, gy = P.y + P.h / 2;
  const rg = x.createRadialGradient(gx, gy, 20, gx, gy, Math.max(P.w, P.h) * 0.62);
  rg.addColorStop(0, `rgba(${r},${g},${b},0.42)`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = rg; x.fillRect(P.x, P.y, P.w, P.h);
  // pavimento prospettico
  x.strokeStyle = `rgba(${r},${g},${b},0.16)`; x.lineWidth = 2; const hz = P.y + P.h * 0.25, bot = P.y + P.h + 40;
  for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(gx + i * 30, hz); x.lineTo(gx + i * 260, bot); x.stroke(); }
  for (let j = 0; j < 12; j++) { const f = (j + (t * 0.8) % 1) / 12; const y = hz + Math.pow(f, 2.2) * (bot - hz); x.globalAlpha = f; x.beginPath(); x.moveTo(P.x, y); x.lineTo(P.x + P.w, y); x.stroke(); }
  x.globalAlpha = 1; x.restore();
  // bordo luminoso
  x.save(); x.strokeStyle = `rgba(${r},${g},${b},0.95)`; x.lineWidth = 5; x.shadowColor = `rgb(${r},${g},${b})`; x.shadowBlur = 26;
  x.beginPath(); x.roundRect(P.x, P.y, P.w, L.side === 'bottom' ? L.H : P.h, P.r); x.stroke(); x.restore();
}

// Fondo "caldo" delle inquadrature YouTube (SCHEDA e SCHERMO): marrone-nero, vignetta, griglia appena visibile,
// bagliore morbido del colore d'accento dietro il palco. Copre tutto il fotogramma tranne il "buco" della scheda del
// volto (rettangolo arrotondato), con alone e bordo sottile attorno al buco.
//   a = quanto è dentro l'inquadratura (0 = volto pieno, niente fondo)   hole = {x,y,w,h,r}   glow = [x,y] del palco
export function drawWarm(x, L, t, a, hole, [r, g, b], glow) {
  if (a <= 0.001) return;
  const { W, H } = L;
  x.save(); x.globalAlpha = a;
  const bg = x.createRadialGradient(W * 0.5, H * 0.42, 60, W * 0.5, H * 0.42, W * 0.62);
  bg.addColorStop(0, '#2a1b13'); bg.addColorStop(0.55, '#1a110c'); bg.addColorStop(1, '#0b0705');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  if (glow) {
    const gg = x.createRadialGradient(glow[0], glow[1], 30, glow[0], glow[1], 760);
    gg.addColorStop(0, `rgba(${r},${g},${b},0.13)`); gg.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gg; x.fillRect(0, 0, W, H);
  }
  // griglia appena visibile, che scorre piano
  x.strokeStyle = 'rgba(255,222,200,0.035)'; x.lineWidth = 1; const step = 64, off = (t * 6) % step;
  x.beginPath();
  for (let gx = -step + off; gx < W + step; gx += step) { x.moveTo(Math.round(gx) + 0.5, 0); x.lineTo(Math.round(gx) + 0.5, H); }
  for (let gy = -step + off; gy < H + step; gy += step) { x.moveTo(0, Math.round(gy) + 0.5); x.lineTo(W, Math.round(gy) + 0.5); }
  x.stroke();
  const vg = x.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.66);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  // alone attorno alla scheda: riempimento con ombra colorata, poi il buco toglie il riempimento e resta solo l'alone
  x.globalAlpha = 1;
  x.save(); x.shadowColor = `rgba(${r},${g},${b},${0.85 * a})`; x.shadowBlur = 70; x.fillStyle = `rgba(${r},${g},${b},${0.5 * a})`;
  x.beginPath(); x.roundRect(hole.x, hole.y, hole.w, hole.h, hole.r); x.fill(); x.restore();
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
  x.beginPath(); x.roundRect(hole.x, hole.y, hole.w, hole.h, hole.r); x.fill();
  x.globalCompositeOperation = 'source-over';
  // bordo sottile, accento schiarito
  const m = v => Math.round(v + (255 - v) * 0.35);
  x.strokeStyle = `rgba(${m(r)},${m(g)},${m(b)},${0.9 * a})`; x.lineWidth = 2.5;
  x.beginPath(); x.roundRect(hole.x, hole.y, hole.w, hole.h, hole.r); x.stroke();
  x.restore();
}
