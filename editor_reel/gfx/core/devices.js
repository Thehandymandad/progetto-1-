// Oggetti 3D con uno schermo disegnato su canvas: telefono, finestra desktop, pannello, laptop.
import * as THREE from 'three';
import { rrShape, shapeGeoUV, phys, canvasTex } from './util.js';

// ---- telefono (dal tuo editor): corpo in metallo, cornice, schermo canvas 600 px, riflesso, tasti ----
export const PHONE = { W: 470, H: 1000, R: 74 };
// res = densità del canvas dello schermo (2 per gli zoom ravvicinati): gli schermi disegnano sempre in 600 x 1329
// logici (w,h restituiti), il canvas reale è res volte più grande e ctx è già scalato.
export function makePhone({ color = 0x2a2d33, res = 1 } = {}) {
  const { W: PW, H: PH, R: PR } = PHONE; const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(PW, PH, PR), { depth: 34, bevelEnabled: true, bevelThickness: 10, bevelSize: 9, bevelSegments: 6, curveSegments: 24 }),
    new THREE.MeshPhysicalMaterial({ color, metalness: 0.85, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }));
  body.position.z = -34 - 10; g.add(body);
  const bez = new THREE.Mesh(shapeGeoUV(rrShape(PW - 6, PH - 6, PR - 4), PW, PH), new THREE.MeshBasicMaterial({ color: 0x050505 })); bez.position.z = 10.5; g.add(bez);
  const SW = PW - 34, SH = PH - 34;
  const S = canvasTex(Math.round(600 * res), Math.round(600 * res * SH / SW)); S.ctx.setTransform(res, 0, 0, res, 0, 0);
  const scr = new THREE.Mesh(shapeGeoUV(rrShape(SW, SH, PR - 18), SW, SH), new THREE.MeshBasicMaterial({ map: S.tex, toneMapped: false })); scr.position.z = 11; g.add(scr);
  const sheen = new THREE.Mesh(shapeGeoUV(rrShape(SW, SH, PR - 18), SW, SH), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1 })); sheen.position.z = 11.5; g.add(sheen);
  const bm = new THREE.MeshPhysicalMaterial({ color: 0x3a3d44, metalness: 0.9, roughness: 0.3 });
  for (const [y, h] of [[220, 110], [80, 110]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(10, h, 16), bm); b.position.set(-PW / 2 - 12, y, -20); g.add(b); }
  const pb = new THREE.Mesh(new THREE.BoxGeometry(10, 160, 16), bm); pb.position.set(PW / 2 + 12, 160, -20); g.add(pb);
  return { g, cv: S.cv, ctx: S.ctx, tex: S.tex, w: Math.round(S.cv.width / res), h: Math.round(S.cv.height / res), res, SW, SH };
}

// ---- finestra desktop (macOS-like): lastra di vetro scuro spessa, barra con semafori disegnata nel canvas ----
// w,h = dimensioni nel mondo (px palco). Il canvas ha la stessa proporzione, a 1.25x per nitidezza.
export function makeWindow({ w = 900, h = 600, r = 26, frame = 0x1b1f27, res = 1.25 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + 16, h + 16, r + 6), { depth: 14, bevelEnabled: true, bevelThickness: 5, bevelSize: 4, bevelSegments: 4, curveSegments: 18 }),
    phys(frame, { metalness: 0.5, roughness: 0.3 }));
  body.position.z = -14 - 5; g.add(body);
  const S = canvasTex(Math.round(w * res), Math.round(h * res));
  const scr = new THREE.Mesh(shapeGeoUV(rrShape(w, h, r), w, h), new THREE.MeshBasicMaterial({ map: S.tex, toneMapped: false, transparent: true })); scr.position.z = 1; g.add(scr);
  return { g, cv: S.cv, ctx: S.ctx, tex: S.tex, w: S.cv.width, h: S.cv.height, ww: w, wh: h, res };
}

// ---- pannello/carta: come la finestra ma con bordo colorato (per tabelle, card, grafici) ----
export function makeCard({ w = 900, h = 370, r = 26, color = 0x1D8A4E, res = 1.14, depth = 10 } = {}) {
  const g = new THREE.Group();
  const S = canvasTex(Math.round(w * res), Math.round(h * res));
  const face = new THREE.Mesh(shapeGeoUV(rrShape(w, h, r), w, h), new THREE.MeshBasicMaterial({ map: S.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  g.add(face);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + 12, h + 12, r + 4), { depth, bevelEnabled: false, curveSegments: 18 }), phys(color, { metalness: 0.2, roughness: 0.35 }));
  back.position.z = -depth - 2; g.add(back);
  return { g, cv: S.cv, ctx: S.ctx, tex: S.tex, w: S.cv.width, h: S.cv.height, face, back };
}

// ---- laptop: base + schermo incernierato (lo schermo è una finestra senza bordo) ----
export function makeLaptop({ w = 860, h = 540 } = {}) {
  const g = new THREE.Group(); const al = phys(0xc9ccd2, { metalness: 0.9, roughness: 0.35, clearcoat: 0.3 });
  const lid = new THREE.Group(); g.add(lid);
  const shell = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + 40, h + 40, 26), { depth: 10, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 3 }), al);
  shell.position.set(0, h / 2 + 20, -13); lid.add(shell);
  const bez = new THREE.Mesh(shapeGeoUV(rrShape(w + 28, h + 28, 20), w, h), new THREE.MeshBasicMaterial({ color: 0x050505 })); bez.position.set(0, h / 2 + 20, 0.5); lid.add(bez);
  const S = canvasTex(Math.round(w * 1.25), Math.round(h * 1.25));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: S.tex, toneMapped: false })); scr.position.set(0, h / 2 + 20, 1); lid.add(scr);
  const base = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + 60, 560, 30), { depth: 18, bevelEnabled: true, bevelThickness: 4, bevelSize: 4, bevelSegments: 3 }), al);
  base.rotation.x = -Math.PI / 2; base.position.set(0, -4, 280); g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w - 60, 230), new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.8 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 19, 170); g.add(kb);
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(300, 180), new THREE.MeshStandardMaterial({ color: 0xb8bbc2, roughness: 0.4, metalness: 0.6 })); tp.rotation.x = -Math.PI / 2; tp.position.set(0, 19, 430); g.add(tp);
  return { g, lid, cv: S.cv, ctx: S.ctx, tex: S.tex, w: S.cv.width, h: S.cv.height };
}
