// Attrezzi comuni del pacchetto INFO: tempi, esplosioni di luce e schegge, tubi luminosi,
// glifi 3D (spunta, croce, stella, avviso), pulsanti 3D con faccia disegnata, cursore 3D, testo 3D estruso.
// Non è un blocco: i blocchi del pacchetto lo importano.
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { lin, eout, eio, back, elastic, clamp, mix, rng, rrShape, shapeGeoUV, canvasTex, glowSprite, phys, hexRgb, rgba, shade } from '../../core/util.js';

// ---------------- font typeface per il testo 3D (caricati una volta all'avvio) ----------------
const FONTS = {};
async function loadFont(n, url) {
  try { const j = await (await fetch(url)).json(); FONTS[n] = new FontLoader().parse(j); FONTS[n].glyphs = j.glyphs; }
  catch (e) { console.warn('font 3D non caricato: ' + url); }
}
await Promise.all([
  loadFont('helv', './node_modules/three/examples/fonts/helvetiker_bold.typeface.json'),
  loadFont('droid', './node_modules/three/examples/fonts/droid/droid_sans_bold.typeface.json'),
]);
// sceglie helvetiker (più "titolo") se ha tutti i caratteri, altrimenti droid (accenti, €)
function pickFont(s) {
  const ok = f => f && [...s].every(ch => ch === ' ' || f.glyphs[ch]);
  return ok(FONTS.helv) ? FONTS.helv : (FONTS.droid || FONTS.helv);
}
export const hasFont3D = () => !!(FONTS.helv || FONTS.droid);

// testo 3D estruso, centrato. Restituisce { g, w, h } (misure prima della scala)
export function text3D(str, { size = 160, depth = 50, color = '#FFD24D', side = null, bevel = 0.06, metal = 0.25, rough = 0.2 } = {}) {
  const font = pickFont(str); const g = new THREE.Group();
  if (!font) return { g, w: 10, h: 10 };
  const geo = new TextGeometry(str, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: size * bevel, bevelSize: size * bevel * 0.6, bevelSegments: 5 });
  geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -depth / 2);
  const front = phys(color, { metalness: metal, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.1 });
  const sideM = phys(side || shade(color, -0.45), { metalness: metal + 0.1, roughness: 0.3 });
  const m = new THREE.Mesh(geo, [front, sideM]); g.add(m);
  return { g, w: bb.max.x - bb.min.x, h: bb.max.y - bb.min.y, mesh: m, front, sideM };
}

// ---------------- tempi ----------------
// tempo d'inizio di un riferimento (o default)
export function tRef(c, ref, after, def) { if (ref == null) return def; const sp = c.span(ref, after); return sp ? sp[0] : def; }
// n momenti in sequenza: refs[i] (parola) se c'è, altrimenti start + i*gap. Sempre crescenti.
export function seq(c, s, refs, n, start, gap) {
  const out = []; let after = s.at?.i, prev = -1e9;
  for (let i = 0; i < n; i++) {
    let t = null; const r = refs ? refs[i] : null;
    if (r != null) { const sp = c.span(r, after); if (sp) { t = sp[0]; after = sp[2]; } }
    if (t == null) t = (i === 0 ? start : Math.max(start + i * gap, prev + gap));
    t = Math.max(t, prev + 0.12); out.push(t); prev = t;
  }
  return out;
}
// entrata/uscita standard della scena: a 0..1 (entrata), o 0..1 (uscita, già con eio)
export const inOut = (c, t, din = 0.4) => ({ a: lin(t, c.t0, c.t0 + din), o: eio(lin(t, c.tOut, c.t1)) });
export const bob = (t, ph = 0, amp = 10) => Math.sin(t * 2 + ph) * amp;

// ---------------- nomi visibili delle app ----------------
const NAMES = { gmail: 'Gmail', ai: 'AI', sheets: 'Sheets', excel: 'Excel', slack: 'Slack', whatsapp: 'WhatsApp', notion: 'Notion', chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini', zapier: 'Zapier', make: 'Make', drive: 'Drive', docs: 'Docs', calendar: 'Calendar', telegram: 'Telegram', instagram: 'Instagram', youtube: 'YouTube', tiktok: 'TikTok', shopify: 'Shopify', stripe: 'Stripe', paypal: 'PayPal', canva: 'Canva', figma: 'Figma', trello: 'Trello', github: 'GitHub', discord: 'Discord', zoom: 'Zoom', teams: 'Teams', linkedin: 'LinkedIn', x: 'X', facebook: 'Facebook', outlook: 'Outlook', word: 'Word', powerpoint: 'PowerPoint', flow: 'Automazione', webhook: 'Webhook', api: 'API', database: 'Database', robot: 'Bot', mail: 'Mail', messages: 'Messaggi', notes: 'Note', spotify: 'Spotify', netflix: 'Netflix', amazon: 'Amazon', airbnb: 'Airbnb', chrome: 'Chrome', safari: 'Safari', appstore: 'App Store', pdf: 'PDF', qr: 'QR' };
export const appName = n => NAMES[String(n).toLowerCase()] || (String(n).charAt(0).toUpperCase() + String(n).slice(1));

// ---------------- esplosione di luce + schegge (come app_link) ----------------
export function makeBurst(c, color = '#2bff88', { n = 22, seed = 7, glow = 1400, spread = 1 } = {}) {
  const rand = rng(seed); const col = new THREE.Color(color);
  const burst = glowSprite(color, 200); burst.visible = false; c.root.add(burst);
  const mat = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.6), emissive: col, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.3 });
  const shards = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(9 + rand() * 12), mat); const a = rand() * Math.PI * 2, e = (rand() - 0.5) * 1.4;
    m.userData = { d: new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar((340 + rand() * 300) * spread), r: rand() * 6 };
    m.visible = false; c.root.add(m); shards.push(m);
  }
  return {
    // tb = momento dell'esplosione, P = Vector3 nel mondo
    update(t, tb, P, dur = 0.45) {
      const bb = lin(t, tb, tb + dur); const on = t >= tb && bb < 1;
      burst.visible = on; if (on) { burst.position.set(P.x, P.y, P.z + 60); burst.scale.setScalar((200 + glow * eout(bb)) * c.S); burst.material.opacity = 1 - bb; }
      shards.forEach(m => { m.visible = on; if (on) { const e = eout(bb); m.position.set(P.x + m.userData.d.x * e * c.S, P.y + m.userData.d.y * e * c.S, P.z + 40 + m.userData.d.z * e); m.rotation.set(t * m.userData.r, t * m.userData.r * 0.7, 0); m.scale.setScalar((1 - bb * 0.9) * c.S); } });
    },
  };
}

// ---------------- tubo luminoso che cresce ----------------
export function makeTube(c, pts, color = '#2bff88', radius = 12) {
  const curve = new THREE.CatmullRomCurve3(pts); const col = new THREE.Color(color);
  const geo = new THREE.TubeGeometry(curve, 160, radius * c.S, 14, false);
  const mat = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.45), emissive: col, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat); mesh.visible = false; c.root.add(mesh);
  const head = glowSprite(color, 200); head.visible = false; c.root.add(head);
  const sparks = []; for (let i = 0; i < 5; i++) { const sp = glowSprite(color, 80); sp.visible = false; c.root.add(sp); sparks.push(sp); }
  return {
    curve, mesh, mat,
    // grow 0..1, flow = se true scorrono scintille lungo il tubo; hit = momento d'arrivo (lampo)
    update(t, grow, { flow = false, hit = null, fade = 0 } = {}) {
      mesh.visible = grow > 0.002 && fade < 0.98;
      geo.setDrawRange(0, Math.floor(grow * (1 - fade) * geo.index.count / 3) * 3);
      mat.emissiveIntensity = 1.4 + 0.8 * Math.sin(t * 14) * (grow < 1 ? 1 : 0.4) + (hit != null && t > hit ? 2.5 * (1 - lin(t, hit, hit + 0.4)) : 0);
      head.visible = grow > 0 && grow < 1; if (head.visible) { const p = curve.getPointAt(grow); head.position.set(p.x, p.y, p.z + 20); head.scale.setScalar((190 + 40 * Math.sin(t * 30)) * c.S); }
      sparks.forEach((s, i) => {
        s.visible = flow && grow >= 1 && fade < 0.5; if (!s.visible) return;
        const u = (t * 0.6 + i / sparks.length) % 1; const p = curve.getPointAt(u);
        s.position.set(p.x, p.y, p.z + 25); s.scale.setScalar((60 + 30 * Math.sin(u * Math.PI)) * c.S); s.material.opacity = Math.sin(u * Math.PI);
      });
    },
  };
}

// ---------------- glifi 3D ----------------
export function checkShape(s = 1) { const sh = new THREE.Shape(); const p = [[-62, 4], [-20, -40], [66, 48], [48, 66], [-20, -4], [-44, 22]]; p.forEach(([x, y], i) => (i ? sh.lineTo(x * s, y * s) : sh.moveTo(x * s, y * s))); sh.closePath(); return sh; }
export function crossShape(s = 1) { const a = 18 * s, b = 70 * s; const sh = new THREE.Shape(); sh.moveTo(-b, -b + a); sh.lineTo(-b + a, -b); sh.lineTo(0, -a); sh.lineTo(b - a, -b); sh.lineTo(b, -b + a); sh.lineTo(a, 0); sh.lineTo(b, b - a); sh.lineTo(b - a, b); sh.lineTo(0, a); sh.lineTo(-b + a, b); sh.lineTo(-b, b - a); sh.lineTo(-a, 0); sh.closePath(); return sh; }
export function starShape(R = 100, r = 44, n = 5) { const sh = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n; const q = i % 2 ? r : R; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * q, Math.sin(a) * q); } sh.closePath(); return sh; }
// triangolo con angoli arrotondati (lato L)
export function triShape(L = 300, rad = 40) {
  const h = L * Math.sqrt(3) / 2; const P = [[0, h * 2 / 3], [L / 2, -h / 3], [-L / 2, -h / 3]]; const sh = new THREE.Shape();
  for (let i = 0; i < 3; i++) {
    const p = P[i], a = P[(i + 2) % 3], b = P[(i + 1) % 3];
    const da = [a[0] - p[0], a[1] - p[1]], db = [b[0] - p[0], b[1] - p[1]]; const la = Math.hypot(...da), lb = Math.hypot(...db);
    const p1 = [p[0] + da[0] / la * rad, p[1] + da[1] / la * rad], p2 = [p[0] + db[0] / lb * rad, p[1] + db[1] / lb * rad];
    if (i === 0) sh.moveTo(...p1); else sh.lineTo(...p1); sh.quadraticCurveTo(p[0], p[1], ...p2);
  }
  sh.closePath(); return sh;
}
const ext = (sh, depth, bev = 6) => new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 4, curveSegments: 16 });
export function extrude(sh, depth, color, bev = 6, o = {}) { const g = ext(sh, depth, bev); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, phys(color, o)); }

// disco con spunta o croce (come badge.js), raggio R
export function glyphDisk(kind = 'check', R = 110, color = null) {
  const g = new THREE.Group(); const col = color ?? (kind === 'cross' ? 0xef4444 : 0x22c55e);
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(R, R, R * 0.36, 64), phys(col, { metalness: 0.2, roughness: 0.25 })); disk.rotation.x = Math.PI / 2; g.add(disk);
  const s = R / 110; const m = extrude(kind === 'cross' ? crossShape(s) : checkShape(s), 26 * s, 0xffffff, 6 * s, { roughness: 0.2 }); m.position.z = R * 0.18 + 13 * s; g.add(m);
  g.userData.disk = disk; return g;
}

// ---------------- pulsante / lastra 3D con faccia disegnata su canvas ----------------
// w,h nel mondo; faccia canvas a "res" volte. r = raggio angoli (default pillola)
export function makeSlab({ w = 560, h = 150, r = null, color = '#FF0033', depth = 34, res = 1.5, face = true } = {}) {
  const R = r ?? h / 2; const g = new THREE.Group();
  const mat = phys(color, { metalness: 0.15, roughness: 0.22, clearcoatRoughness: 0.06 });
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w, h, R), { depth, bevelEnabled: true, bevelThickness: 8, bevelSize: 7, bevelSegments: 5, curveSegments: 24 }), mat);
  body.position.z = -depth - 8; g.add(body);
  let S = null;
  if (face) { S = canvasTex(Math.round(w * res), Math.round(h * res)); const f = new THREE.Mesh(shapeGeoUV(rrShape(w, h, R), w, h), new THREE.MeshBasicMaterial({ map: S.tex, transparent: true, toneMapped: false })); f.position.z = 8.5; g.add(f); }
  return { g, mat, body, cv: S?.cv, ctx: S?.ctx, tex: S?.tex, cw: S?.cv.width, ch: S?.cv.height, res, w, h };
}

// ---------------- cursore del mouse 3D (bianco con bordo nero), punta nell'origine ----------------
export function makeCursor(scale = 2.6) {
  const g = new THREE.Group();
  const pts = [[0, 0], [0, 50], [12, 39], [21, 59], [29, 55], [20, 37], [36, 37]];
  const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x * scale, -y * scale) : sh.moveTo(x * scale, -y * scale))); sh.closePath();
  const black = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: true, bevelThickness: 3, bevelSize: 2.6 * scale, bevelSegments: 3 }), phys(0x0b0c10, { roughness: 0.4 }));
  black.position.z = -16; g.add(black);
  const white = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: true, bevelThickness: 4, bevelSize: 0.4 * scale, bevelSegments: 4 }), phys(0xffffff, { roughness: 0.18 }));
  white.position.z = -2; g.add(white);
  return g;
}
// anello che si espande (onda del click)
export function makeRipple(c, color = '#ffffff') {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 64), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.visible = false; c.root.add(m);
  return { update(t, tc, P, R = 160, op = 0.9) { const k = lin(t, tc, tc + 0.5); m.visible = t >= tc && k < 1; if (m.visible) { m.position.set(P.x, P.y, P.z + 30); m.scale.setScalar((30 + R * eout(k)) * c.S); m.material.opacity = op * (1 - k); } } };
}

// ---------------- 2D ----------------
// testo con contorno e ombra (stile sottotitoli) su canvas del fotogramma
export function strokeText(x, s, X, Y, { size = 80, font = 'Montserrat', weight = 900, color = '#fff', align = 'center', stroke = 0.16, shadow = true, base = 'middle' } = {}) {
  x.save(); x.font = `${weight} ${size}px ${font}`; x.textAlign = align; x.textBaseline = base; x.lineJoin = 'round';
  if (stroke) { x.lineWidth = size * stroke; x.strokeStyle = 'rgba(0,0,0,0.9)'; if (shadow) { x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 22; x.shadowOffsetY = 8; } x.strokeText(s, X, Y); x.shadowColor = 'transparent'; }
  x.fillStyle = color; x.fillText(s, X, Y); x.restore();
}
// disegna un testo con *parole chiave* colorate, centrato in (X,Y). Restituisce la larghezza
export function richLine(x, s, X, Y, size, color, accent, { font = 'Montserrat', weight = 900, align = 'center', alpha = 1 } = {}) {
  const parts = String(s).split('*'); x.save(); x.font = `${weight} ${size}px ${font}`; x.textBaseline = 'middle'; x.textAlign = 'left';
  const W = parts.reduce((a, p) => a + x.measureText(p).width, 0); let cx = align === 'center' ? X - W / 2 : align === 'right' ? X - W : X;
  x.globalAlpha = alpha; parts.forEach((p, i) => { x.fillStyle = i % 2 ? accent : color; x.fillText(p, cx, Y); cx += x.measureText(p).width; }); x.restore(); return W;
}
export const plain = s => String(s).replace(/\*/g, '');
export { lin, eout, eio, back, elastic, clamp, mix, rng, hexRgb, rgba, shade, glowSprite, phys, canvasTex, rrShape, shapeGeoUV };
