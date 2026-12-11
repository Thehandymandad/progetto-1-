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
