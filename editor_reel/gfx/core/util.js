// Funzioni comuni a tutti i blocchi: easing, forme, canvas, testo.
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const eio = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = x => 1 - Math.pow(1 - x, 3);
export const ein = x => x * x * x;
export const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const elastic = x => (x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1);
export const mix = (a, b, k) => a + (b - a) * k;
export const pulse = (t, a, d) => Math.sin(Math.PI * lin(t, a, a + d)); // 0→1→0

// piccolo PRNG deterministico (stesso risultato ad ogni render)
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
export const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
export function shade(h, f) { const [r, g, b] = hexRgb(h); const m = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }

// ---- forme 3D ----
export function rrShape(w, h, r) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
export function shapeGeoUV(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 24); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  return g;
}
export function canvasTex(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, ctx: cv.getContext('2d'), tex };
}
const _glow = {};
export function glowTex(hex = '#28ff8c') {
  if (_glow[hex]) return _glow[hex];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const [r, g, b] = hexRgb(hex); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},0.8)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.userData.shared = true; return (_glow[hex] = t);
}
export function glowSprite(hex, size = 100) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(hex), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.set(size, size, 1); return s;
}
export function phys(color, o = {}) { return new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, ...o }); }

export function dispose(obj) {
  obj.traverse(o => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) { if (m.map && !m.map.userData.shared) m.map.dispose(); if (!m.userData.shared) m.dispose(); }
  });
}

// ---- 2D ----
export function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
export function typed(text, t0, t1, t) { const n = Math.round(clamp((t - t0) / (t1 - t0)) * text.length); return text.slice(0, n); }
export function wrapLines(x, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const ws = para.split(' '); let cur = '';
    for (const w of ws) { const s = cur ? cur + ' ' + w : w; if (x.measureText(s).width > maxW && cur) { out.push(cur); cur = w; } else cur = s; }
    out.push(cur);
  }
  return out;
}
export function fitFont(x, text, weight, size, family, maxW) {
  let s = size; x.font = `${weight} ${s}px ${family}`;
  while (s > 8 && x.measureText(text).width > maxW) { s -= 2; x.font = `${weight} ${s}px ${family}`; }
  return s;
}
export function ellipsis(x, text, maxW) {
  if (x.measureText(text).width <= maxW) return text;
  let s = text; while (s.length > 1 && x.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
}
