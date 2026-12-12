// Attrezzi comuni del pacchetto DATI: tempi sulle parole, formati numerici italiani, testo 2D proiettato
// sugli oggetti 3D, esplosioni di luce e schegge, ombre a contatto, materiali.
// Non è un blocco: lo importano i blocchi di questa cartella.
import * as THREE from 'three';
import { lin, eout, eio, ein, back, elastic, mix, pulse, clamp, rng, phys, glowSprite, hexRgb, rgba, shade, canvasTex, rrShape, shapeGeoUV, fitFont, wrapLines } from '../../core/util.js';
import { panelRect } from '../../core/stage.js';

// ---------- tempi ----------
// inizio della parola "ref" (dopo la parola della scena), oppure il valore di riserva
export function tAt(c, s, ref, fb) {
  if (ref == null) return fb;
  if (typeof ref === 'number' && ref < 0) return fb;
  const sp = c.span(ref, s.at?.i);
  return sp ? sp[0] : fb;
}
// fine della parola (per "grow" e simili)
export function tEnd(c, s, ref, fb) { const sp = ref == null ? null : c.span(ref, s.at?.i); return sp ? sp[1] : fb; }
// stato di vita di una scena: a = entrata 0..1, o = uscita 0..1 (già con eio)
export function life(c, t, d = 0.4) { const a = lin(t, c.t0, c.t0 + d); const o = eio(lin(t, c.tOut, c.t1)); return { a, o, k: back(a) * (1 - o) }; }
// tick sonori durante un conteggio che segue la curva "ease": più fitti all'inizio, radi alla fine
export function countTicks(c, a, b, ease = eout, n = 16, gain = 0.28) {
  if (!(b > a)) return;
  const inv = y => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ease(m) < y) lo = m; else hi = m; } return lo; };
  for (let i = 1; i < n; i++) c.sfx('tick', a + (b - a) * inv(i / n), gain * (0.7 + 0.3 * (i / n)));
}

// ---------- numeri all'italiana ----------
// 2400 -> "2.400"   12.5 -> "12,5"   -3 -> "−3"
export function fmtNum(v, dec = 0) {
  const s = Math.abs(v).toFixed(dec); const [i, d] = s.split('.');
  const neg = v < 0 && Math.abs(v) >= Math.pow(10, -dec) / 2;
  return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
// unità comode: "€" -> "2.400 €", "%" -> "45%", "h" -> "12 h", "x" -> "10x", "ore" -> "12 ore"
export function unitParts(unit, r = {}) {
  let pre = r.prefix ?? '', suf = r.suffix;
  if (suf == null) {
    if (!unit) suf = '';
    else if (unit === '%' || unit === 'x' || unit === 'k') suf = unit;
    else if (unit === '$') { pre = r.prefix ?? '$'; suf = ''; }
    else suf = ' ' + unit;
  }
  return [pre, suf];
}
export function fmtVal(v, r = {}, dec) {
  const [pre, suf] = unitParts(r.unit, r); const d = dec ?? r.decimals ?? 0;
  const sign = r.sign && v > 0 ? r.sign : '';
  return sign + pre + fmtNum(v, d) + suf;
}
// valore che conta da "from" a "to" tra a e b (eout), arrotondato ai decimali
export function countAt(t, a, b, from, to, dec = 0, ease = eout) {
  const v = from + (to - from) * ease(lin(t, a, b)); const p = Math.pow(10, dec); return Math.round(v * p) / p;
}
export const decOf = v => { const s = String(v); const i = s.indexOf('.'); return i < 0 ? 0 : Math.min(2, s.length - i - 1); };

// ---------- colori ----------
export const hexInt = h => parseInt(String(h).replace('#', ''), 16);
export const ACC = { green: '#2DDC82', gold: '#FFC83D', blue: '#4DA3FF', red: '#FF5A5F', purple: '#A78BFA', orange: '#FF9F43', cyan: '#22D3EE', pink: '#F472B6' };
export const PALETTE = ['#2DDC82', '#4DA3FF', '#FFC83D', '#FF6B8B', '#A78BFA', '#22D3EE'];
export const col = (v, fb) => (v ? (ACC[v] || v) : fb);

// ---------- 2D nel fotogramma ----------
const _v = new THREE.Vector3();
// posizione in px del fotogramma di un punto locale di un oggetto 3D (usare in over(): la camera è già aggiornata)
export function proj(c, obj, lx = 0, ly = 0, lz = 0) {
  _v.set(lx, ly, lz); obj.updateWorldMatrix(true, false); obj.localToWorld(_v); _v.project(c.camera);
  return [(_v.x + 1) / 2 * c.L.W, (1 - _v.y) / 2 * c.L.H];
}
// limita il disegno 2D al pannello (così nulla finisce sul volto durante l'apertura dello split)
// il motore disegna già i blocchi del palco traslati con il pannello e ritagliati su di esso: qui basta il pannello a
// split completo (nelle coordinate traslate coincide con il pannello vero anche mentre entra o esce)
export function clipPanel(x, c, k) { const P = panelRect(c.L, 1); x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h + 60, P.r); x.clip(); }
// testo con ombra morbida e bagliore opzionale
export function txt(x, s, X, Y, size, o = {}) {
  const { color = '#fff', weight = 900, family = 'Montserrat', align = 'center', base = 'middle', glow = null, shadow = 0.55, maxW = 0, sc = 1, box = null } = o;
  let fs = size; x.font = `${weight} ${fs}px ${family}`;
  if (maxW) while (fs > 10 && x.measureText(s).width > maxW) { fs -= 2; x.font = `${weight} ${fs}px ${family}`; }
  // box = c: il testo resta dentro il palco (u 40..1040) spostandolo di lato se serve
  if (box) { const w = x.measureText(s).width * sc; const lx = box.L.toFrame(48, 0)[0], rx = box.L.toFrame(1032, 0)[0];
    const l = align === 'center' ? X - w / 2 : align === 'right' ? X - w : X; if (l < lx) X += lx - l; else if (l + w > rx) X -= l + w - rx; }
  x.save(); x.translate(X, Y); if (sc !== 1) x.scale(sc, sc); x.font = `${weight} ${fs}px ${family}`;
  x.textAlign = align; x.textBaseline = base;
  if (shadow) { x.shadowColor = `rgba(0,0,0,${shadow})`; x.shadowBlur = fs * 0.22; x.shadowOffsetY = fs * 0.06; }
  if (glow) { x.save(); x.shadowColor = glow; x.shadowBlur = fs * 0.5; x.shadowOffsetY = 0; x.fillStyle = color; x.fillText(s, 0, 0); x.restore(); }
  x.fillStyle = color; x.fillText(s, 0, 0); x.restore(); return fs;
}
// spunta disegnata (i glifi ✓ non sono nel font)
export function checkMark(x, cx, cy, s, color = '#fff', w = 0.2) {
  x.save(); x.strokeStyle = color; x.lineWidth = s * w; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(cx - s * 0.36, cy + s * 0.02); x.lineTo(cx - s * 0.1, cy + s * 0.28); x.lineTo(cx + s * 0.38, cy - s * 0.26); x.stroke(); x.restore();
}
// freccia su/giù disegnata
export function arrowMark(x, cx, cy, s, up = true, color = '#fff') {
  x.save(); x.translate(cx, cy); if (!up) x.rotate(Math.PI); x.fillStyle = color; x.beginPath();
  x.moveTo(0, -s * 0.5); x.lineTo(s * 0.45, 0); x.lineTo(s * 0.17, 0); x.lineTo(s * 0.17, s * 0.5); x.lineTo(-s * 0.17, s * 0.5); x.lineTo(-s * 0.17, 0); x.lineTo(-s * 0.45, 0); x.closePath(); x.fill(); x.restore();
}
// faccia scura in vetro per le card (gradiente, bordo nel colore, riflesso in alto)
export function glassFace(x, w, h, r, accent, o = {}) {
  const { top = '#1a2230', bot = '#0b1018', border = 0.55, lw = 5 } = o;
  x.clearRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot);
  x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, w, h, r); x.fill();
  const [R, G, B] = hexRgb(accent);
  const rg = x.createRadialGradient(w * 0.5, 0, 10, w * 0.5, 0, Math.max(w, h) * 0.9);
  rg.addColorStop(0, `rgba(${R},${G},${B},0.22)`); rg.addColorStop(1, `rgba(${R},${G},${B},0)`); x.fillStyle = rg; x.beginPath(); x.roundRect(0, 0, w, h, r); x.fill();
  const hl = x.createLinearGradient(0, 0, 0, h * 0.35); hl.addColorStop(0, 'rgba(255,255,255,0.10)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = hl; x.beginPath(); x.roundRect(0, 0, w, h * 0.35, [r, r, 0, 0]); x.fill();
  x.strokeStyle = `rgba(${R},${G},${B},${border})`; x.lineWidth = lw; x.beginPath(); x.roundRect(lw / 2, lw / 2, w - lw, h - lw, r - lw / 2); x.stroke();
}

// ---------- 3D ----------
export { phys };
// plastica lucida dai colori pieni: niente tone mapping (l'ACES li sbiadirebbe) e colore scurito per compensare la luce
export function vivid(hex, opt = {}) {
  const { dark = -0.42, ...o } = opt;
  return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(shade(hex, dark)), metalness: 0.05, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.3,
    emissive: new THREE.Color(hex), emissiveIntensity: 0, toneMapped: false, ...o });
}
// metallo dorato / argento per monete e dettagli
export const gold = (o = {}) => new THREE.MeshPhysicalMaterial({ color: 0xF5B92E, metalness: 0.95, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, ...o });
// bagliore additive con opacità gestibile
export function glow(c, hex, size) { const s = glowSprite(hex, size); s.material.opacity = 0; return s; }
// ombra a contatto: macchia scura morbida sotto un oggetto
let _shTex = null;
function shadowTex() {
  if (_shTex) return _shTex; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.5, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _shTex = new THREE.CanvasTexture(cv); _shTex.userData.shared = true; return _shTex;
}
export function contactShadow(w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.8 }));
  m.renderOrder = -1; return m;
}
// esplosione: lampo di luce + anello + schegge lucide che volano via. update(t, tb, pos(Vector3 mondo), scala)
export function makeBurst(c, hex, n = 18, seed = 5, spread = 1) {
  const rand = rng(seed); const colr = new THREE.Color(hex);
  const flash = glowSprite(hex, 200); const ring = glowSprite(hex, 200); c.root.add(flash, ring);
  const mat = new THREE.MeshPhysicalMaterial({ color: colr.clone().lerp(new THREE.Color(0xffffff), 0.6), emissive: colr, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.3 });
  const shards = []; for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(9 + rand() * 11), mat); const a = rand() * Math.PI * 2, e = (rand() - 0.5) * 1.2;
    m.userData = { d: new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar((260 + rand() * 260) * spread), r: 2 + rand() * 6 };
    c.root.add(m); shards.push(m);
  }
  const all = [flash, ring, ...shards]; all.forEach(o => (o.visible = false));
  return {
    update(t, tb, P, sc = 1) {
      const b = lin(t, tb, tb + 0.5); const on = b > 0 && b < 1; all.forEach(o => (o.visible = on)); if (!on) return;
      const e = eout(b); const S = c.S * sc;
      flash.position.set(P.x, P.y, P.z + 40); flash.scale.setScalar((220 + 700 * e) * S); flash.material.opacity = (1 - b) * 0.6;
      ring.position.set(P.x, P.y, P.z + 30); ring.scale.setScalar((120 + 1500 * e) * S); ring.material.opacity = (1 - b) * 0.5;
      shards.forEach(m => { const d = m.userData.d; m.position.set(P.x + d.x * e * S, P.y + d.y * e * S, P.z + 30 + d.z * e); m.rotation.set(t * m.userData.r, t * m.userData.r * 0.7, 0); m.scale.setScalar((1 - b * 0.85) * S * sc); });
    },
  };
}
// distintivo 3D con spunta (o croce): disco lucido + glifo estruso bianco
export function checkBadge3D(hex = '#22c55e', kind = 'check', R = 80) {
  const g = new THREE.Group(); const k = R / 110;
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 36 * k, 48), vivid(hex, { dark: -0.3 })); disk.rotation.x = Math.PI / 2; g.add(disk);
  const sh = new THREE.Shape();
  if (kind === 'cross') { const a = 18, b = 62; sh.moveTo(-b, -b + a); sh.lineTo(-b + a, -b); sh.lineTo(0, -a); sh.lineTo(b - a, -b); sh.lineTo(b, -b + a); sh.lineTo(a, 0); sh.lineTo(b, b - a); sh.lineTo(b - a, b); sh.lineTo(0, a); sh.lineTo(-b + a, b); sh.lineTo(-b, b - a); sh.lineTo(-a, 0); sh.closePath(); }
  else { sh.moveTo(-62, 4); sh.lineTo(-20, -40); sh.lineTo(66, 48); sh.lineTo(48, 66); sh.lineTo(-20, -4); sh.lineTo(-44, 22); sh.closePath(); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 22, bevelEnabled: true, bevelThickness: 5, bevelSize: 4, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1, toneMapped: false }));
  m.scale.setScalar(k); m.position.z = 14 * k; g.add(m); return g;
}
// gruppo con pivot: comodo per far crescere le cose dal basso
export function pivot(c, obj, dy = 0) { const p = new THREE.Group(); obj.position.y = dy; p.add(obj); return p; }
export { THREE, lin, eout, eio, ein, back, elastic, mix, pulse, clamp, rng, hexRgb, rgba, shade, canvasTex, rrShape, shapeGeoUV, fitFont, wrapLines, glowSprite };
