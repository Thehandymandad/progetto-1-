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
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.5; rr(c, 1, 1, iw - 2, ih - 2, ir); c.stroke();
  }, 1), transparent: true, depthWrite: false, toneMapped: false }));
  gloss.position.z = depth / 2 + 1.2; g.add(gloss);
  // velo scuro (per la finestra parcheggiata)
  const dimM = new THREE.MeshBasicMaterial({ color: 0x0a0604, transparent: true, opacity: 0, depthWrite: false });
  const dim = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(w + 1, h + 1, r), 32), dimM); dim.position.z = depth / 2 + 3; g.add(dim);
  // ombra morbida dietro + pozza di luce calda (la luce arancio dal basso che "stacca" la finestra dal fondo)
  const warm = glowSprite(new THREE.Color("#C2551C"), Math.max(w, h) * 2.0, 0.32); warm.scale.set(1.15, 0.75, 1); warm.position.set(0, -h * 0.28, -160); g.add(warm);
  const sh = shadowTex(w, h, r, 34);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + sh.pad * 2, h + sh.pad * 2), new THREE.MeshBasicMaterial({ map: sh.tex, transparent: true, opacity: 0.85, depthWrite: false }));
  shadow.position.set(0, -24, -60); g.add(shadow);
  return { group: g, w, h, inset, depth, repaint, get info() { return info; }, set dim(v) { dimM.opacity = v; }, shadow, warm,
    // px della UI (dall'angolo in alto a sinistra della faccia) → coordinate locali del gruppo
    local: (x, y, z = 0) => new THREE.Vector3(x + inset - w / 2, h / 2 - y - inset, depth / 2 + z) };
}
// colloca un oggetto in modo che il suo centro stia a (x, y) px del riquadro
export function place(obj, x, y, z = 0) { obj.position.copy(P(x, y, z)); }

// ---------------------------------------------------------------- icone app 3D (squircle iOS)
const APP = {
  whatsapp: { top: "#5FEA7E", bot: "#1FB955", edge: "#159B45" },
  claude: { top: "#EB9878", bot: "#C9603D", edge: "#A94C2E" },
  excel: { top: "#21A366", bot: "#0E6B37", edge: "#0A5A2D" },
};
function squirclePts(size, n = 5, N = 128) {
  const r = size / 2, pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s_ = Math.sin(a);
    pts.push([Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * r, Math.sign(s_) * Math.pow(Math.abs(s_), 2 / n) * r]);
  }
  return pts;
}
function squircleCtx(g, x, y, S) { const p = squirclePts(S); g.beginPath(); p.forEach(([px, py], i) => (i ? g.lineTo : g.moveTo).call(g, x + S / 2 + px, y + S / 2 + py)); g.closePath(); }
function squircleShape(size) { const sh = new THREE.Shape(); squirclePts(size).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); return sh; }
function paintAppFace(type) {
  const S = 1024, A = APP[type];
  return canvasTex(S, S, (g) => {
    squircleCtx(g, 0, 0, S); g.save(); g.clip();
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, A.top); bg.addColorStop(1, A.bot); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    const gl = g.createRadialGradient(S * 0.5, -S * 0.15, S * 0.1, S * 0.5, -S * 0.15, S * 1.0);
    gl.addColorStop(0, "rgba(255,255,255,0.40)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, S, S);
    const vg = g.createLinearGradient(0, S * 0.6, 0, S); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.16)"); g.fillStyle = vg; g.fillRect(0, 0, S, S);
    g.shadowColor = "rgba(0,0,0,0.30)"; g.shadowBlur = 34; g.shadowOffsetY = 16;
    g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineJoin = "round";
    const cx = S / 2, cy = S / 2;
    if (type === "whatsapp") {
      // fumetto con codina in basso a sinistra + cornetta piena (il logo di WhatsApp)
      const R = S * 0.3, cyb = cy - S * 0.01;
      g.beginPath(); g.arc(cx, cyb, R, Math.PI * 0.72, Math.PI * 2.64);
      g.lineTo(cx - S * 0.315, cyb + S * 0.315); g.closePath();
      g.lineWidth = S * 0.058; g.stroke();
      const PH = new Path2D("M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z");
      g.save(); const k = S * 0.0128; g.translate(cx - 12 * k + S * 0.005, cyb - 12 * k); g.scale(k, k); g.fill(PH); g.restore();
    } else if (type === "claude") {
      drawSpark(g, cx, cy, S * 0.3, "#FFFFFF");
    } else if (type === "excel") {
      // foglio bianco a destra con griglia, piastra verde scura con la X a sinistra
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
    g.lineWidth = S * 0.012; const eg = g.createLinearGradient(0, 0, 0, S);
    eg.addColorStop(0, "rgba(255,255,255,0.6)"); eg.addColorStop(0.5, "rgba(255,255,255,0.05)"); eg.addColorStop(1, "rgba(0,0,0,0.22)");
    squircleCtx(g, S * 0.006, S * 0.006, S * 0.988); g.strokeStyle = eg; g.stroke();
  }, 1);
}
const SWEEP = canvasTex(256, 256, (g) => {
  const gr = g.createLinearGradient(70, 0, 186, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.translate(128, 128); g.rotate(-0.45); g.translate(-128, -128); g.fillStyle = gr; g.fillRect(70, -80, 116, 420);
}, 1);
// icona alta `px` pixel; sweep = posizione del riflesso (-1..1, null = nascosto)
export function makeAppIcon(type, px) {
  const A = APP[type], SZ = 2.6, D = 0.46, BEV = 0.17;
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(px / SZ);
  const geo = new THREE.ExtrudeGeometry(squircleShape(SZ - BEV * 2), { depth: D, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 10, curveSegments: 128 });
  geo.translate(0, 0, -D / 2);
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(A.edge), roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 }));
  inner.add(body);
  const fz = D / 2 + BEV + 0.004;
  const faceGeo = shapeUV(new THREE.ShapeGeometry(squircleShape(SZ - 0.05), 128));
  const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: paintAppFace(type), toneMapped: false })); face.position.z = fz; inner.add(face);
  const band = SWEEP.clone(); band.needsUpdate = true;
  const sheen = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: band, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sheen.position.z = fz + 0.003; inner.add(sheen); sheen.visible = false;
  // ombra morbida sotto + alone del colore dell'app
  const back = glowSprite(0x000000, 4.6, 0.7, false); back.position.set(0, -0.45, -0.6); inner.add(back);
  const halo = glowSprite(new THREE.Color(A.bot), 5.6, 0.28); halo.position.z = -0.8; inner.add(halo);
  return { group: g, sweep(u) { sheen.visible = u != null; if (u != null) band.offset.x = u * 0.85; } };
}

// ---------------------------------------------------------------- scintilla di Claude (oggetto che viaggia)
const SPARK_TEX = canvasTex(256, 256, (g) => drawSpark(g, 128, 128, 112, C.clOrange), 2);
export function makeSpark(px, glow = 1) { // glow < 1 quando sta sopra una UI chiara
  const g = new THREE.Group();
  const halo = glowSprite(new THREE.Color("#FF9A4A"), px * 3.4, 0.55 * glow); g.add(halo);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(px, px), new THREE.MeshBasicMaterial({ map: SPARK_TEX, transparent: true, depthWrite: false, toneMapped: false }));
  s.position.z = 1; g.add(s);
  return { group: g, spark: s };
}

// ---------------------------------------------------------------- filo al neon (dritto, verticale)
export function makeWire(len, thick = 6) {
  const W = 160;
  const tex = canvasTex(W, len, (g) => {
    const x = W / 2;
    g.strokeStyle = C.neon; g.lineCap = "round";
    g.shadowColor = C.neon; g.shadowBlur = 34; g.lineWidth = thick; g.beginPath(); g.moveTo(x, 6); g.lineTo(x, len - 6); g.stroke();
    g.shadowBlur = 12; g.stroke();
    g.shadowBlur = 0; g.strokeStyle = "#FFF0DE"; g.lineWidth = thick * 0.4; g.stroke();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, len), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.NormalBlending }));
  return m;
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
