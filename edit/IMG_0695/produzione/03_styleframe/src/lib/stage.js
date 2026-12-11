// Palco 3D (three.js) del riquadro grafico 1080×960 del Reel.
// Unità del mondo = px del riquadro: un oggetto a z=0 con la camera "neutra" appare alla sua misura in px.
// Le coordinate dello storyboard (x da sinistra, y dall'alto) si passano così come sono: P(x, y).
// Icone squircle portate da pipeline/hf_template/stage3d.js (buildAppIcon/paintAppFace), con le facce ridisegnate.
import * as THREE from "three";
import { RoomEnvironment } from "/pipeline/vendor/addons/RoomEnvironment.js";
import { rr, drawSpark, C } from "./ui.js";

export const GW = 1080, GH = 960, FOV = 24;
export const DIST = GH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
export const P = (x, y, z = 0) => new THREE.Vector3(x - GW / 2, GH / 2 - y, z);
const SS = 2; // super-campionamento del canvas WebGL e delle texture UI

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(SS); renderer.setSize(GW, GH, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(FOV, GW / GH, 10, 20000);
  camera.position.set(0, 0, DIST);
  // luci: chiave calda dall'alto a sinistra, riempimento tenue, luce arancio dal basso (come nel riferimento)
  scene.add(new THREE.HemisphereLight(0xffe6cc, 0x2a1208, 0.5));
  const key = new THREE.DirectionalLight(0xfff0e0, 2.2); key.position.set(-600, 900, 1400); scene.add(key);
  const under = new THREE.DirectionalLight(0xff8a3a, 2.4); under.position.set(100, -1200, 500); scene.add(under);
  const rim = new THREE.DirectionalLight(0xffc89a, 0.8); rim.position.set(900, 300, -400); scene.add(rim);
  // camera: centro inquadrato (px del riquadro) e zoom
  function setCamera(cx = GW / 2, cy = GH / 2, zoom = 1) {
    const c = P(cx, cy); camera.position.set(c.x, c.y, DIST / zoom); camera.lookAt(c.x, c.y, 0);
  }
  return { renderer, scene, camera, setCamera, render: () => renderer.render(scene, camera) };
}

// ---------------------------------------------------------------- texture di servizio
function canvasTex(w, h, fn, ss = SS) {
  const c = document.createElement("canvas"); c.width = Math.ceil(w * ss); c.height = Math.ceil(h * ss);
  const g = c.getContext("2d"); g.scale(ss, ss); fn(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const GLOW = canvasTex(256, 256, (g) => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.42)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
}, 1);
export function glowSprite(color, size, opacity, additive = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color, map: GLOW, transparent: true, opacity,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false }));
  return m;
}
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
function shapeUV(geo) {
  geo.computeBoundingBox(); const b = geo.boundingBox, pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - b.min.x) / (b.max.x - b.min.x), (pos.getY(i) - b.min.y) / (b.max.y - b.min.y));
  uv.needsUpdate = true; return geo;
}
// ombra morbida (rettangolo arrotondato sfocato) da mettere dietro gli oggetti
function shadowTex(w, h, r, blur) {
  const pad = blur * 2.5;
  return { tex: canvasTex(w + pad * 2, h + pad * 2, (g) => { g.filter = `blur(${blur}px)`; g.fillStyle = "#000"; rr(g, pad, pad, w, h, r); g.fill(); }, 0.5), pad };
}

// ---------------------------------------------------------------- finestra spessa e lucida
// paint(g, w, h, state) disegna la UI; la finestra ha un corpo estruso (spessore visibile), faccia UI,
// velo lucido, ombra morbida, e un livello "sopra" per neon e dettagli.
export function makeWindow({ w, h, r = 48, depth = 26, inset = 10, body = "#EEE8E1", paint, state = {} }) {
  const g = new THREE.Group();
  const bev = inset - 1; // bordo smussato e lucido tutto attorno: è lo "spessore" che si vede di fronte
  const geo = new THREE.ExtrudeGeometry(rrShape(w - bev * 2, h - bev * 2, r - bev), { depth: depth - bev * 2, bevelEnabled: true, bevelThickness: bev,
    bevelSize: bev, bevelSegments: 8, curveSegments: 32 });
  geo.translate(0, 0, -depth / 2 + bev);
  const bodyM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(body), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
  const slab = new THREE.Mesh(geo, bodyM); g.add(slab);
  // faccia UI (dentro il bordo)
  const iw = w - inset * 2, ih = h - inset * 2, ir = r - inset;
  const faceGeo = shapeUV(new THREE.ShapeGeometry(rrShape(iw, ih, ir), 32));
  let tex = null;
  const faceM = new THREE.MeshBasicMaterial({ toneMapped: false });
  const face = new THREE.Mesh(faceGeo, faceM); face.position.z = depth / 2 + 0.6; g.add(face);
  let info = {};
  function repaint(st) {
    Object.assign(state, st || {});
    tex?.dispose();
    tex = canvasTex(iw, ih, (c) => { info = paint(c, iw, ih, state) || {}; });
    faceM.map = tex; faceM.needsUpdate = true;
  }
  repaint();
  // velo lucido: luce morbida dall'alto a sinistra
  const gloss = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: canvasTex(iw, ih, (c) => {
    const lg = c.createLinearGradient(0, 0, iw * 0.55, ih); lg.addColorStop(0, "rgba(255,255,255,0.16)"); lg.addColorStop(0.4, "rgba(255,255,255,0.0)");
    c.fillStyle = lg; c.fillRect(0, 0, iw, ih);
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 1; rr(c, 0.5, 0.5, iw - 1, ih - 1, ir); c.stroke(); // stacco cornice/faccia
  }, 1), transparent: true, depthWrite: false, toneMapped: false }));
  gloss.position.z = depth / 2 + 1.2; g.add(gloss);
  // spigolo alto: filo di luce speculare 2 px, bianco al 90%, che sfuma verso gli angoli
  const spec = new THREE.Mesh(new THREE.PlaneGeometry(w, 8), new THREE.MeshBasicMaterial({ map: canvasTex(w, 8, (c) => {
    const lg = c.createLinearGradient(r, 0, w - r, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,0.9)"); lg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = lg; c.fillRect(r * 0.6, 3, w - r * 1.2, 2);
  }), transparent: true, depthWrite: false, toneMapped: false }));
  spec.position.set(0, h / 2 - 4, depth / 2 + 1.6); g.add(spec);
  // fianco inferiore visibile (finta estrusione vista dal basso): 11 px, da #E9DFD3 a #B98A66, filo arancio sullo spigolo
  const SIDE = 11;
  const sideM = new THREE.MeshBasicMaterial({ map: canvasTex(w, h, (c) => {
    const lg = c.createLinearGradient(0, h - SIDE - 30, 0, h); lg.addColorStop(0, "#E9DFD3"); lg.addColorStop(0.55, "#D8C3AE"); lg.addColorStop(1, "#B98A66");
    c.fillStyle = lg; rr(c, 0, 0, w, h, r); c.fill();
    c.save(); c.beginPath(); c.rect(0, h - r, w, r); c.clip();
    c.strokeStyle = "rgba(255,154,74,0.35)"; c.lineWidth = 4; rr(c, 1, 1, w - 2, h - 2, r - 1); c.stroke(); c.restore();
  }), toneMapped: false });
  const side = new THREE.Mesh(shapeUV(new THREE.ShapeGeometry(rrShape(w, h, r), 32)), sideM);
  side.position.set(0, -SIDE, -depth / 2 + 2); g.add(side);
  // velo scuro (per la finestra parcheggiata)
  const dimM = new THREE.MeshBasicMaterial({ color: 0x0a0604, transparent: true, opacity: 0, depthWrite: false });
  const dim = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(w + 1, h + 1, r), 32), dimM); dim.position.z = depth / 2 + 3; g.add(dim);
  // ombra morbida dietro + pozza di luce calda (la luce arancio dal basso che "stacca" la finestra dal fondo)
  const warm = glowSprite(new THREE.Color("#C2551C"), Math.max(w, h) * 2.0, 0.32); warm.scale.set(1.15, 0.75, 1); warm.position.set(0, -h * 0.28, -160); g.add(warm);
  const sh = shadowTex(w, h, r, 34);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + sh.pad * 2, h + sh.pad * 2), new THREE.MeshBasicMaterial({ map: sh.tex, transparent: true, opacity: 0.85, depthWrite: false }));
  shadow.position.set(0, -24, -60); g.add(shadow);
  // ombra di contatto: ellisse nera al 55%, larga il 90% della finestra, sfocata 50 px, 30 px più in basso
  const cw = w * 0.9, ch = 46, cp = 110;
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(cw + cp * 2, ch + cp * 2), new THREE.MeshBasicMaterial({ map: canvasTex(cw + cp * 2, ch + cp * 2, (c) => {
    c.filter = "blur(50px)"; c.fillStyle = "rgba(0,0,0,0.55)"; c.beginPath(); c.ellipse(cw / 2 + cp, ch / 2 + cp, cw / 2, ch / 2, 0, 0, Math.PI * 2); c.fill();
  }, 0.5), transparent: true, depthWrite: false }));
  contact.position.set(0, -h / 2 - 30 + ch / 2 - 8, -depth / 2 - 6); g.add(contact);
  return { group: g, w, h, inset, depth, repaint, get info() { return info; }, set dim(v) { dimM.opacity = v; sideM.color.setScalar(1 - v); }, shadow, warm,
    // px della UI (dall'angolo in alto a sinistra della faccia) → coordinate locali del gruppo
    local: (x, y, z = 0) => new THREE.Vector3(x + inset - w / 2, h / 2 - y - inset, depth / 2 + z) };
}
// colloca un oggetto in modo che il suo centro stia a (x, y) px del riquadro
export function place(obj, x, y, z = 0) { obj.position.copy(P(x, y, z)); }

// ---------------------------------------------------------------- icone app 3D (squircle iOS)
// face: gradiente della faccia; side/sideDark: fianco smussato (colore pieno, mai grigio)
const APP = {
  whatsapp: { top: "#5FEA7E", bot: "#1FB955", side: "#0E7A3E", sideDark: "#0A5C2F" },
  claude: { top: "#EB9878", bot: "#C9603D", side: "#A9502F", sideDark: "#7A3820" },
  excel: { top: "#21A366", bot: "#0E6B37", side: "#0F6A38", sideDark: "#0B5A2F" },
};
function squirclePts(size, n = 5, N = 160) {
  const r = size / 2, pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s_ = Math.sin(a);
    pts.push([Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * r, Math.sign(s_) * Math.pow(Math.abs(s_), 2 / n) * r]);
  }
  return pts;
}
function squircleCtx(g, x, y, S) { const p = squirclePts(S); g.beginPath(); p.forEach(([px, py], i) => (i ? g.lineTo : g.moveTo).call(g, x + S / 2 + px, y + S / 2 + py)); g.closePath(); }
function squircleShape(size) { const sh = new THREE.Shape(); squirclePts(size).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); return sh; }
// logo di WhatsApp: anello + codina a cuneo corto (base sull'anello tra 115° e 145°, punta a (−0,95 R, +1,0 R)), cornetta piena
export function drawWALogo(g, cx, cy, R, color = "#fff") {
  const lw = R * 0.2, D = Math.PI / 180;
  const ox = cx - R * 0.012; // glifo intero (anello + codina) centrato
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw; g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.arc(ox, cy, R, 145 * D, (115 + 360) * D); g.lineTo(ox - 0.95 * R, cy + 1.0 * R); g.closePath(); g.stroke();
  const PH = new Path2D("M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z");
  const k = R * 0.056; g.translate(ox - 12.2 * k, cy - 11.6 * k); g.scale(k, k); g.fill(PH);
  g.restore();
}
function paintAppFace(type) {
  const S = 1024, A = APP[type];
  return canvasTex(S, S, (g) => {
    squircleCtx(g, 0, 0, S); g.save(); g.clip();
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, A.top); bg.addColorStop(1, A.bot); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    // lucentezza morbida sul bordo alto (a riposo)
    const gl = g.createRadialGradient(S * 0.5, -S * 0.25, S * 0.1, S * 0.5, -S * 0.25, S * 0.95);
    gl.addColorStop(0, "rgba(255,255,255,0.26)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, S, S);
    const vg = g.createLinearGradient(0, S * 0.6, 0, S); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = vg; g.fillRect(0, 0, S, S);
    g.shadowColor = "rgba(0,0,0,0.28)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
    const cx = S / 2, cy = S / 2;
    if (type === "whatsapp") drawWALogo(g, cx, cy, S * 0.285);
    else if (type === "claude") drawSpark(g, cx, cy, S * 0.275, "#FFFFFF"); // 55% del lato
    else if (type === "excel") {
      g.fillStyle = "#fff"; rr(g, S * 0.38, S * 0.22, S * 0.42, S * 0.56, S * 0.05); g.fill();
      g.shadowColor = "transparent"; g.strokeStyle = "#21A366"; g.lineWidth = S * 0.014;
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(S * 0.5, S * 0.22 + i * S * 0.14); g.lineTo(S * 0.8, S * 0.22 + i * S * 0.14); g.stroke(); }
      g.beginPath(); g.moveTo(S * 0.64, S * 0.22); g.lineTo(S * 0.64, S * 0.78); g.stroke();
      g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
      const xg = g.createLinearGradient(0, S * 0.28, 0, S * 0.72); xg.addColorStop(0, "#14814A"); xg.addColorStop(1, "#0A532B");
      g.fillStyle = xg; rr(g, S * 0.17, S * 0.28, S * 0.44, S * 0.44, S * 0.07); g.fill();
      g.shadowColor = "transparent"; g.strokeStyle = "#fff"; g.lineWidth = S * 0.06; g.lineCap = "round";
      g.beginPath(); g.moveTo(S * 0.29, S * 0.4); g.lineTo(S * 0.49, S * 0.6); g.moveTo(S * 0.49, S * 0.4); g.lineTo(S * 0.29, S * 0.6); g.stroke();
    }
    g.restore();
    // un solo contorno: filo di luce sul bordo alto, niente scuro in basso
    g.lineWidth = S * 0.01; const eg = g.createLinearGradient(0, 0, 0, S * 0.5);
    eg.addColorStop(0, "rgba(255,255,255,0.5)"); eg.addColorStop(1, "rgba(255,255,255,0)");
    squircleCtx(g, S * 0.005, S * 0.005, S * 0.99); g.strokeStyle = eg; g.stroke();
  }, 1);
}
// riflesso che passa: banda larga il 18% dell'icona, sfumata, al massimo ~55% di bianco (mai bruciato)
const SWEEP = canvasTex(256, 256, (g) => {
  const gr = g.createLinearGradient(105, 0, 151, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.translate(128, 128); g.rotate(-0.45); g.translate(-128, -128); g.fillStyle = gr; g.fillRect(105, -80, 46, 420);
}, 1);
const ICON_SHADOW = canvasTex(256, 256, (g) => { g.filter = "blur(16px)"; g.fillStyle = "rgba(0,0,0,0.55)"; squircleCtx(g, 48, 48, 160); g.fill(); }, 1);
// icona alta `px` pixel; sweep(u): posizione del riflesso (-1..1; null = a riposo)
export function makeAppIcon(type, px, { pool: withPool = true } = {}) {
  const A = APP[type], SZ = 2.6, D = 0.46, BEV = 0.17;
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(px / SZ);
  const geo = new THREE.ExtrudeGeometry(squircleShape(SZ - BEV * 2), { depth: D, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 12, curveSegments: 160 });
  geo.translate(0, 0, -D / 2);
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(A.side), emissive: new THREE.Color(A.sideDark), emissiveIntensity: 1.0,
    roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.14, envMapIntensity: 0.35 }));
  inner.add(body);
  const fz = D / 2 + BEV + 0.004;
  const faceGeo = shapeUV(new THREE.ShapeGeometry(squircleShape(SZ - 0.06), 160));
  const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: paintAppFace(type), toneMapped: false })); face.position.z = fz; inner.add(face);
  const band = SWEEP.clone(); band.needsUpdate = true;
  const sheen = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: band, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
  sheen.position.z = fz + 0.003; inner.add(sheen); sheen.visible = false;
  // ombra morbida sotto (55%, sfocata, 14 px più in basso su 300 px) + pozza di luce arancio calda + alone del colore dell'app
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(SZ * 1.6, SZ * 1.6), new THREE.MeshBasicMaterial({ map: ICON_SHADOW, transparent: true, depthWrite: false }));
  sh.position.set(0, -SZ * 0.047, -D / 2 - BEV - 0.05); inner.add(sh);
  const pool = glowSprite(new THREE.Color("#E0691F"), SZ * 3.0, 0.75); pool.scale.set(1.15, 0.5, 1); pool.position.set(0, -SZ * 0.55, -1.2); if (withPool) inner.add(pool);
  const halo = glowSprite(new THREE.Color(A.bot), SZ * 2.0, 0.16); halo.position.z = -1.0; if (withPool) inner.add(halo);
  return { group: g, sweep(u) { sheen.visible = u != null; if (u != null) band.offset.x = u * 0.85; } };
}

// ---------------------------------------------------------------- scintilla di Claude (oggetto che viaggia)
// raggi #D97757 con centro caldo #FFB27A; bagliore #FF9A4A radiale (raggio glowR px, opacità glowA)
const SPARK_TEX = canvasTex(256, 256, (g) => drawSpark(g, 128, 128, 120, C.clOrange, 0, "#FFB27A"), 2);
export function makeSpark(px, { glowR = px, glowA = 0.5 } = {}) {
  const g = new THREE.Group();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(glowR * 2, glowR * 2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c) => {
    const rg = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, "rgba(255,154,74,1)"); rg.addColorStop(0.35, "rgba(255,154,74,0.55)"); rg.addColorStop(1, "rgba(255,154,74,0)");
    c.fillStyle = rg; c.fillRect(0, 0, 256, 256);
  }, 1), transparent: true, opacity: glowA, depthWrite: false, toneMapped: false }));
  g.add(glow);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(px * 256 / 240, px * 256 / 240), new THREE.MeshBasicMaterial({ map: SPARK_TEX, transparent: true, depthWrite: false, toneMapped: false }));
  s.position.z = 2; g.add(s);
  g.renderOrder = 10; glow.renderOrder = 10; s.renderOrder = 11;
  return { group: g, spark: s };
}

// ---------------------------------------------------------------- filo al neon (dritto, verticale)
// gap: distanza dall'alto del punto in cui il filo si interrompe (sotto la scintilla), gapR = raggio dell'interruzione
export function makeWire(len, { thick = 6, gap = null, gapR = 20 } = {}) {
  const W = 160;
  const tex = canvasTex(W, len, (g) => {
    const x = W / 2, segs = gap == null ? [[6, len - 6]] : [[6, gap - gapR], [gap + gapR, len - 6]];
    const line = () => { g.beginPath(); segs.forEach(([a, b]) => { g.moveTo(x, a); g.lineTo(x, b); }); };
    g.lineCap = "round"; g.strokeStyle = C.neon;
    line(); g.shadowColor = C.neon; g.shadowBlur = 34; g.lineWidth = thick; g.stroke();
    g.shadowBlur = 12; g.stroke();
    g.shadowBlur = 0; g.strokeStyle = "#FFF0DE"; g.lineWidth = thick * 0.4; line(); g.stroke();
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(W, len), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
}

// ---------------------------------------------------------------- polvere luminosa (rada, seminata)
export function makeDust(n = 26, seed = 1) {
  const g = new THREE.Group();
  const h = (i) => { const s = Math.sin(i * 91.7 + seed * 13.1) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < n; i++) {
    const z = -1600 + h(i + 3) * 1350, size = 4 + h(i + 7) * 7 + (z < -800 ? 10 : 0);
    const d = glowSprite(new THREE.Color(h(i + 11) > 0.5 ? "#FFB070" : "#FFD9B0"), size, 0.35 + h(i + 13) * 0.4);
    const p = P(h(i + 1) * GW, h(i + 2) * 820, z); const k = (DIST - z) / DIST; d.position.set(p.x * k, p.y * k, z);
    g.add(d);
  }
  return g;
}
