// Etichetta di testo su piano 3D (si muove con gli oggetti 3D, resta sempre di fronte).
import * as THREE from 'three';
import { canvasTex } from '../../core/util.js';
import { fitFont } from '../../core/util.js';
// lines: [{ text, size, weight, font, color }]; w = larghezza in px palco. Restituisce un Group (piano centrato).
export function labelPlane(c, lines, { w = 1000, stroke = true, gap = 0.18, res = 1 } = {}) {
  lines = lines.filter(l => l && l.text);
  const H = lines.reduce((a, l) => a + l.size * (1 + gap), 0) + 30;
  const T = canvasTex(Math.round(w * res), Math.round(H * res)); const x = T.ctx; x.scale(res, res);
  let y = 15; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  for (const l of lines) {
    const fam = l.font || 'Montserrat', wt = l.weight || 900; const fs = fitFont(x, l.text, wt, l.size, fam, w - 30);
    x.font = `${wt} ${fs}px ${fam}`; const cy = y + l.size * (1 + gap) / 2;
    if (stroke && l.stroke !== false) { x.lineWidth = fs * 0.16; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.strokeText(l.text, w / 2, cy); }
    x.fillStyle = l.color || '#fff'; x.fillText(l.text, w / 2, cy); y += l.size * (1 + gap);
  }
  T.tex.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ map: T.tex, transparent: true, toneMapped: false, depthWrite: false }));
  const g = c.group(); g.add(m); g.userData.h = H; return g;
}
