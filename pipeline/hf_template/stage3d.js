// Mondo 3D (three.js) per HyperFrames, nello stile del video di riferimento.
// Le finestre UI (chat di Claude, schede app, finestre di contorno) stanno FERME in uno spazio 3D scuro;
// è la CAMERA che vola dall'una all'altra: si allontana a metà volo (parallasse tra le finestre),
// scende sul tasto 3D, attraversa il tunnel di cornici al neon. Le app nascono dalla chat di Claude.
// Ogni frame è funzione pura del tempo t (evento hf-seek): nessun clock, nessun random non seminato.
// Legge window.__STAGE (vedi pipeline/build_hf.py → plan()).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CFG = window.__STAGE;
const { W, H } = CFG;
const SHIFT = CFG.viewShift || 0; // px: il centro ottico scende di SHIFT (Reel: metà alta più "bassa")
const FH = H + 2 * SHIFT;
const FONT = '"Inter Display", "Inter", sans-serif';
const SERIF = '"Source Serif 4", "Liberation Serif", serif';
const V3 = THREE.Vector3, Y = new V3(0, 1, 0);

const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(CFG.fov || 34, W / FH, 0.1, 500);
if (SHIFT) camera.setViewOffset(W, FH, 0, 0, W, H);
scene.add(camera);
const TANV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
const PX = (d) => (2 * d * TANV) / FH; // mondo per pixel alla distanza d

scene.add(new THREE.HemisphereLight(0xffe2c4, 0x1a0e08, 0.45));
const key = new THREE.DirectionalLight(0xffe0bf, 2.6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 6;
key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 0.5, far: 120 });
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xffb27a, 1.4);
rim.position.set(-20, 10, -20);
scene.add(rim);

// ------------------------------------------------------------------ utilità pure
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, at, d) => clamp01((t - at) / d);
const spring = (x, damp = 0.42) => {
  if (x <= 0) return 0;
  const w = 13, z = damp, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
};
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeIn = (x) => Math.pow(clamp01(x), 3);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const v3 = (a) => new V3(a[0], a[1], a[2]);

function rrPath(o, x, y, w, h, r) {
  o.moveTo(x + r, y); o.lineTo(x + w - r, y); o.quadraticCurveTo(x + w, y, x + w, y + r);
  o.lineTo(x + w, y + h - r); o.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  o.lineTo(x + r, y + h); o.quadraticCurveTo(x, y + h, x, y + h - r);
  o.lineTo(x, y + r); o.quadraticCurveTo(x, y, x + r, y);
}
const rrShape = (w, h, r) => { const s = new THREE.Shape(); rrPath(s, -w / 2, -h / 2, w, h, r); return s; };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); rrPath(ctx, x, y, w, h, r); ctx.closePath(); }

const GLOW_TEX = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const glowMat = (color, opacity, additive = true) => new THREE.MeshBasicMaterial({ color, map: GLOW_TEX, transparent: true, opacity,
  blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false });
const rbox = (w, h, d, r, m) => { const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };

const NEON = new THREE.Color(CFG.colors.neon || "#FF9A4A");
function roundedPath(points, r) { // spezzata con angoli arrotondati (come le linee neon del riferimento)
  const P = points.map(v3), path = new THREE.CurvePath();
  let cur = P[0].clone();
  for (let i = 1; i < P.length; i++) {
    const c = P[i];
    if (i === P.length - 1) { path.add(new THREE.LineCurve3(cur, c.clone())); break; }
    const d1 = c.clone().sub(P[i - 1]).normalize(), d2 = P[i + 1].clone().sub(c).normalize();
    const rr_ = Math.min(r, c.distanceTo(P[i - 1]) / 2, c.distanceTo(P[i + 1]) / 2);
    const a = c.clone().addScaledVector(d1, -rr_), b = c.clone().addScaledVector(d2, rr_);
    path.add(new THREE.LineCurve3(cur, a)); path.add(new THREE.QuadraticBezierCurve3(a, c.clone(), b)); cur = b;
  }
  return path;
}
function linkTrace(points, thick, color, corner) { // linea neon che si disegna, con testa luminosa e impulsi che viaggiano
  const curve = corner ? roundedPath(points, corner) : new THREE.CatmullRomCurve3(points.map(v3)), SEG = 400, RAD = 6;
  const col = new THREE.Color(color || NEON);
  const layers = [
    [thick, new THREE.MeshBasicMaterial({ color: 0xfff6ea, transparent: true, depthWrite: false })],
    [thick * 3.2, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })],
    [thick * 9, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })],
  ];
  const g = new THREE.Group();
  const meshes = layers.map(([rad, m]) => { const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, rad, RAD, false), m); g.add(mesh); return mesh; });
  const base = layers.map(([, m]) => m.opacity);
  const dots = [0, 1, 2].map(() => {
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new THREE.SphereGeometry(thick * 3, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })));
    d.add(new THREE.Mesh(new THREE.SphereGeometry(thick * 9, 16, 12), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })));
    g.add(d); return d;
  });
  const head = new THREE.Group();
  head.add(new THREE.Mesh(new THREE.SphereGeometry(thick * 2.6, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })));
  head.add(new THREE.Mesh(new THREE.SphereGeometry(thick * 12, 16, 12), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })));
  g.add(head);
  return { group: g, curve, set(p, alpha, flow) {
    g.visible = p > 0.002 && alpha > 0.002;
    head.visible = p > 0.002 && p < 0.999; if (head.visible) head.position.copy(curve.getPointAt(p));
    meshes.forEach((m, i) => { m.geometry.setDrawRange(0, Math.floor(p * SEG) * RAD * 6); m.material.opacity = base[i] * alpha; });
    dots.forEach((d, i) => { const u = flow == null ? -1 : (flow * 0.9 + i / 3) % 1; d.visible = u >= 0 && p >= 1; if (d.visible) d.position.copy(curve.getPointAt(u)); });
  } };
}
function neonTrace(w, h, r, thick) { // contorno al neon che si "disegna" (drawRange)
  const pts = rrShape(w, h, r).getSpacedPoints(260).map((p) => new V3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const SEG = 520, RAD = 6;
  const layers = [
    [thick, new THREE.MeshBasicMaterial({ color: 0xfff1e0, transparent: true, opacity: 1, depthWrite: false })],
    [thick * 3.2, new THREE.MeshBasicMaterial({ color: NEON, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })],
    [thick * 8, new THREE.MeshBasicMaterial({ color: NEON, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false })],
  ];
  const g = new THREE.Group();
  const meshes = layers.map(([rad, m]) => { const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, rad, RAD, true), m); g.add(mesh); return mesh; });
  const base = layers.map(([, m]) => m.opacity);
  return { group: g, set(p, alpha) {
    g.visible = p > 0.002 && alpha > 0.002;
    meshes.forEach((m, i) => { m.geometry.setDrawRange(0, Math.floor(p * SEG) * RAD * 6); m.material.opacity = base[i] * alpha; });
  } };
}

function textPlane(text, { px = 96, weight = 600, color = "#ffffff", shadow = true, font = FONT } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  g.font = `${weight} ${px}px ${font}`;
  const tw = Math.ceil(g.measureText(text).width), pad = Math.ceil(px * 0.35);
  c.width = tw + pad * 2; c.height = Math.ceil(px * 1.45) + pad;
  g.font = `${weight} ${px}px ${font}`; g.textBaseline = "middle"; g.fillStyle = color;
  if (shadow) { g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = px * 0.18; g.shadowOffsetY = px * 0.05; }
  g.fillText(text, pad, c.height / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m), aspect: c.width / c.height, textW: tw / c.height };
}

// ------------------------------------------------------------------ icone app (tessere lucide)
function checkShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.17, 0.0); s.lineTo(-0.06, -0.12); s.lineTo(0.2, 0.16); s.lineTo(0.15, 0.21);
  s.lineTo(-0.06, -0.02); s.lineTo(-0.12, 0.05); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3 });
  g.center(); return g;
}
const CHECK_GEO = checkShape();
const METAL = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.45, metalness: 0.9 });
const GLYPH = {
  calendar(m) {
    const g = new THREE.Group();
    g.add(rbox(2.0, 1.9, 0.42, 0.14, m.paper));
    const head = rbox(2.04, 0.56, 0.5, 0.14, m.accent); head.position.y = 0.7; g.add(head);
    for (const x of [-0.52, 0.52]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 16, 40), METAL);
      ring.position.set(x, 1.0, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
    }
    const days = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const hl = r === 1 && c === 2;
      const d = rbox(0.32, 0.24, 0.08, 0.04, hl ? m.accent : m.muted);
      d.position.set(-0.62 + c * 0.41, 0.12 - r * 0.36, 0.22); g.add(d); if (hl) days.push(d);
    }
    return { group: g, update(lt) { const p = spring((lt - 0.55) / 0.9, 0.35); days[0].position.z = 0.22 + p * 0.22; days[0].scale.setScalar(1 + p * 0.25); } };
  },
  checklist(m) {
    const g = new THREE.Group();
    g.add(rbox(1.7, 2.15, 0.24, 0.12, m.accent2));
    const sheet = rbox(1.42, 1.82, 0.06, 0.04, m.paper); sheet.position.set(0, -0.08, 0.14); g.add(sheet);
    const clip = rbox(0.72, 0.3, 0.22, 0.08, m.ink); clip.position.set(0, 1.02, 0.12); g.add(clip);
    const checks = [];
    for (let i = 0; i < 3; i++) {
      const y = 0.45 - i * 0.5;
      const box = rbox(0.3, 0.3, 0.08, 0.05, m.muted); box.position.set(-0.42, y, 0.2); g.add(box);
      const line = rbox(0.62, 0.11, 0.05, 0.04, m.muted); line.position.set(0.24, y, 0.19); g.add(line);
      const ck = new THREE.Mesh(CHECK_GEO, m.accent); ck.position.set(-0.42, y + 0.02, 0.3); ck.scale.setScalar(1.6); g.add(ck); checks.push(ck);
    }
    return { group: g, update(lt) { checks.forEach((ck, i) => ck.scale.setScalar(Math.max(1e-4, spring((lt - 0.45 - i * 0.28) / 0.8, 0.38) * 1.6))); } };
  },
  timer(m) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.36, 72), m.paper); body.rotation.x = Math.PI / 2; g.add(body);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 24, 96), m.accent));
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 32), m.accent2); btn.position.y = 1.28; g.add(btn);
    const crown = rbox(0.5, 0.14, 0.24, 0.05, m.accent2); crown.position.y = 1.47; g.add(crown);
    for (let i = 0; i < 12; i++) {
      const tk = rbox(0.05, i % 3 ? 0.1 : 0.18, 0.04, 0.01, m.ink);
      const a = (i / 12) * Math.PI * 2; tk.position.set(Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.2); tk.rotation.z = -a; g.add(tk);
    }
    const pivot = new THREE.Group(); pivot.position.z = 0.24; g.add(pivot);
    const hand = rbox(0.07, 0.68, 0.05, 0.02, m.accent); hand.position.y = 0.3; pivot.add(hand);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 24), m.ink); cap.rotation.x = Math.PI / 2; cap.position.z = 0.26; g.add(cap);
    return { group: g, update(lt) { pivot.rotation.z = -lt * 2.4; } };
  },
  chart(m) {
    const g = new THREE.Group();
    const base = rbox(2.3, 0.14, 1.0, 0.06, m.ink); base.position.y = -0.9; g.add(base);
    const mk = (mm, x) => { const p = new THREE.Group(); p.position.set(x, -0.83, 0); const b = rbox(0.68, 1, 0.68, 0.1, mm); b.position.y = 0.5; p.add(b); g.add(p); return p; };
    const b1 = mk(m.muted, -0.5), b2 = mk(m.accent, 0.5);
    const arrow = new THREE.Group();
    arrow.add(rbox(0.12, 0.5, 0.12, 0.05, m.accent2));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 32), m.accent2); tip.position.y = 0.38; arrow.add(tip);
    g.add(arrow);
    return { group: g, update(lt) {
      b1.scale.y = Math.max(1e-3, 0.85 * spring(lt / 0.7, 0.6));
      const p = spring((lt - 0.35) / 0.9, 0.4); b2.scale.y = Math.max(1e-3, 0.85 + 0.95 * p);
      arrow.position.set(0.5, -0.83 + 1.8 * p + 0.45, 0); arrow.scale.setScalar(Math.max(1e-3, clamp01(p)));
    } };
  },
};
GLYPH.whatsapp = (m) => { // fumetto bianco con cornetta
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.15, 24, 96), m.paper); g.add(ring);
  const tail = rbox(0.42, 0.42, 0.3, 0.08, m.paper); tail.position.set(-0.72, -0.72, 0); tail.rotation.z = 0.5; g.add(tail);
  const hs = new THREE.Group(); hs.rotation.z = -0.75; g.add(hs);
  const grip = rbox(0.2, 0.62, 0.2, 0.09, m.paper); hs.add(grip);
  for (const sgn of [-1, 1]) { const ear = rbox(0.34, 0.24, 0.22, 0.09, m.paper); ear.position.set(0.12, sgn * 0.36, 0); hs.add(ear); }
  return { group: g, update(lt) { hs.rotation.z = -0.75 + Math.sin(lt * 7) * 0.12 * Math.exp(-lt * 0.8); } };
};
GLYPH.claude = (m) => { // scintilla di Claude: raggi in rilievo
  const g = new THREE.Group(), rays = new THREE.Group(); g.add(rays);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (hash(i + 5) - 0.5) * 0.15, len = 0.75 + hash(i + 9) * 0.25;
    const r = rbox(0.2, len, 0.18, 0.09, m.paper); r.position.set(Math.sin(a) * (0.12 + len / 2), Math.cos(a) * (0.12 + len / 2), 0); r.rotation.z = -a; rays.add(r);
  }
  return { group: g, update(lt) { rays.rotation.z = -lt * 0.5; } };
};
GLYPH.excel = (m) => { // foglio con griglia + piastra con la X
  const g = new THREE.Group();
  const sheet = rbox(1.5, 1.8, 0.12, 0.08, m.paper); sheet.position.set(0.32, 0, 0); g.add(sheet);
  for (let i = 0; i < 4; i++) { const l = rbox(1.1, 0.06, 0.04, 0.02, m.muted); l.position.set(0.42, 0.6 - i * 0.4, 0.08); g.add(l); }
  const vl = rbox(0.06, 1.5, 0.04, 0.02, m.muted); vl.position.set(0.62, 0, 0.08); g.add(vl);
  const plate = new THREE.Group(); plate.position.set(-0.42, 0, 0.18); g.add(plate);
  plate.add(rbox(1.15, 1.15, 0.22, 0.14, m.ink));
  for (const sgn of [-1, 1]) { const b = rbox(0.18, 0.86, 0.12, 0.06, m.paper); b.position.z = 0.14; b.rotation.z = sgn * 0.6; plate.add(b); }
  return { group: g, update(lt) { plate.position.z = 0.18 + Math.max(0, Math.sin(lt * 2.2)) * 0.12; } };
};
const TILE = Object.assign({ calendar: "#22C55E", checklist: "#8B5CF6", timer: "#EF4444", chart: "#3B82F6",
  whatsapp: "#25D366", claude: "#D97757", excel: "#107C41" }, CFG.tiles || {});
const WHITE = new THREE.Color(0xffffff);
function glyphMats(base) {
  const dark = base.clone().multiplyScalar(0.5);
  return {
    paper: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 }),
    accent: new THREE.MeshPhysicalMaterial({ color: dark, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }),
    accent2: new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: 0.3, clearcoat: 1 }),
    ink: new THREE.MeshPhysicalMaterial({ color: dark.clone().multiplyScalar(0.6), roughness: 0.4, clearcoat: 0.6 }),
    muted: new THREE.MeshStandardMaterial({ color: base.clone().lerp(WHITE, 0.55), roughness: 0.5 }),
  };
}
// riflesso di luce che passa sulle icone (come nel riferimento): banda diagonale su maschera arrotondata
function sweepTextures() {
  const mk = (fn) => { const c = document.createElement("canvas"); c.width = c.height = 256; fn(c.getContext("2d")); const tx = new THREE.CanvasTexture(c); return tx; };
  const mask = mk((g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff"; rr(g, 0, 0, 256, 256, 52); g.fill(); });
  const band = mk((g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
    const gr = g.createLinearGradient(70, 0, 186, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.translate(128, 128); g.rotate(-0.45); g.translate(-128, -128); g.fillStyle = gr; g.fillRect(70, -80, 116, 420); g.restore();
  });
  band.wrapS = band.wrapT = THREE.ClampToEdgeWrapping;
  return { mask, band };
}
let SWEEP = null;

// ---- icone app in stile Apple: squircle spesso e smussato, faccia dipinta con gradiente, simbolo bianco in rilievo
const APP = {
  whatsapp: { top: "#67F286", bot: "#1DB954", edge: "#139A43" },
  claude: { top: "#F0A07F", bot: "#C9603D", edge: "#A94C2E" },
  excel: { top: "#2DB36E", bot: "#0E6B37", edge: "#0A5A2D" },
};
function squirclePts(size, n = 5, N = 96) { // superellisse |x|^n + |y|^n = r^n (la forma delle icone iOS)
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
  const S = 1024, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), A = APP[type];
  squircleCtx(g, 0, 0, S); g.save(); g.clip();
  const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, A.top); bg.addColorStop(1, A.bot); g.fillStyle = bg; g.fillRect(0, 0, S, S);
  const gl = g.createRadialGradient(S * 0.5, -S * 0.1, S * 0.1, S * 0.5, -S * 0.1, S * 0.95); // luce morbida dall'alto
  gl.addColorStop(0, "rgba(255,255,255,0.38)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, S, S);
  const vg = g.createLinearGradient(0, S * 0.6, 0, S); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.18)"); g.fillStyle = vg; g.fillRect(0, 0, S, S);
  // simbolo bianco con ombra (rilievo)
  g.shadowColor = "rgba(0,0,0,0.32)"; g.shadowBlur = 36; g.shadowOffsetY = 18;
  const W_ = "#ffffff"; g.fillStyle = W_; g.strokeStyle = W_; g.lineCap = "round"; g.lineJoin = "round";
  const cx = S / 2, cy = S / 2;
  if (type === "whatsapp") {
    g.lineWidth = S * 0.06; // fumetto con codina in basso a sinistra
    g.beginPath(); g.arc(cx, cy - S * 0.01, S * 0.285, Math.PI * 0.74, Math.PI * 2.6);
    g.lineTo(cx - S * 0.31, cy + S * 0.3); g.closePath(); g.stroke();
    // cornetta piena (sagoma classica del telefono, viewBox 24×24), centrata nel fumetto
    const PH = new Path2D("M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z");
    g.save(); const k = S * 0.0135; g.translate(cx - 12 * k, cy - S * 0.01 - 12 * k); g.scale(k, k); g.fill(PH); g.restore();
  } else if (type === "claude") {
    g.lineWidth = S * 0.07; g.beginPath(); // scintilla: un unico tracciato (una sola ombra, niente grigi sovrapposti)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13, len = S * (i % 3 === 0 ? 0.31 : i % 3 === 1 ? 0.27 : 0.24);
      g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    }
    g.stroke();
  } else if (type === "excel") {
    rr(g, S * 0.40, S * 0.2, S * 0.4, S * 0.6, S * 0.05); g.fill(); // foglio
    g.shadowColor = "transparent"; g.strokeStyle = "#1E8E52"; g.lineWidth = S * 0.012;
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(S * 0.42, S * 0.2 + i * S * 0.12); g.lineTo(S * 0.78, S * 0.2 + i * S * 0.12); g.stroke(); }
    g.beginPath(); g.moveTo(S * 0.6, S * 0.22); g.lineTo(S * 0.6, S * 0.78); g.stroke();
    g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
    rr(g, S * 0.18, S * 0.3, S * 0.4, S * 0.4, S * 0.06); const xg = g.createLinearGradient(0, S * 0.3, 0, S * 0.7);
    xg.addColorStop(0, "#1A9A57"); xg.addColorStop(1, "#0B5A2E"); g.fillStyle = xg; g.fill();
    g.shadowColor = "transparent"; g.strokeStyle = "#ffffff"; g.lineWidth = S * 0.055;
    g.beginPath(); g.moveTo(S * 0.27, S * 0.39); g.lineTo(S * 0.49, S * 0.61); g.moveTo(S * 0.49, S * 0.39); g.lineTo(S * 0.27, S * 0.61); g.stroke();
  }
  g.restore();
  // bordo interno: luce in alto, ombra in basso
  g.lineWidth = S * 0.012; const eg = g.createLinearGradient(0, 0, 0, S);
  eg.addColorStop(0, "rgba(255,255,255,0.55)"); eg.addColorStop(0.5, "rgba(255,255,255,0.05)"); eg.addColorStop(1, "rgba(0,0,0,0.25)");
  squircleCtx(g, S * 0.006, S * 0.006, S * 0.988); g.strokeStyle = eg; g.stroke();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function shapeUV(geo) { // ShapeGeometry: uv normalizzati sul riquadro
  geo.computeBoundingBox(); const b = geo.boundingBox, pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - b.min.x) / (b.max.x - b.min.x), (pos.getY(i) - b.min.y) / (b.max.y - b.min.y));
  uv.needsUpdate = true; return geo;
}
function buildAppIcon(type, withTrace) {
  const A = APP[type], SZ = 2.6, D = 0.42, BEV = 0.16;
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(squircleShape(SZ - BEV * 2), { depth: D, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 10, curveSegments: 96 });
  geo.translate(0, 0, -D / 2);
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(A.edge), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04,
    envMapIntensity: 1.2, toneMapped: false }));
  body.castShadow = true; g.add(body);
  const fz = D / 2 + BEV + 0.004;
  const face = new THREE.Mesh(shapeUV(new THREE.ShapeGeometry(squircleShape(SZ - 0.06), 96)), new THREE.MeshBasicMaterial({ map: paintAppFace(type), toneMapped: false }));
  face.position.z = fz; g.add(face);
  // ombra: alone scuro dietro (come le icone iOS) + ombra a terra
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), glowMat(0x000000, 0.6, false)); back.position.set(0, -0.35, -0.5); g.add(back);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.2), glowMat(0x000000, 0.6, false)); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.75, 0.1); g.add(shadow);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), glowMat(new THREE.Color(A.bot), 0.22)); halo.position.z = -0.7; g.add(halo);
  // riflesso di luce che attraversa la faccia
  if (!SWEEP) SWEEP = sweepTextures();
  const band = SWEEP.band.clone(); band.needsUpdate = true;
  const sheenM = new THREE.Mesh(shapeUV(new THREE.ShapeGeometry(squircleShape(SZ - 0.06), 96)), new THREE.MeshBasicMaterial({ map: band, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sheenM.position.z = fz + 0.003; g.add(sheenM);
  let trace = null;
  if (withTrace) { trace = neonTrace(3.15, 3.15, 1.15, 0.022); trace.group.position.z = 0.0; g.add(trace.group); }
  const seed = hash(type.length * 7 + 3);
  return { group: g, halo, trace, update(lt) {
    const u = ((lt + 0.25 + seed * 0.6) % 2.4) / 1.0;
    band.offset.x = lerp(0.85, -0.85, clamp01(u)); sheenM.visible = u <= 1;
  } };
}
function buildTileMesh(type, withTrace) {
  if (APP[type]) return buildAppIcon(type, withTrace); // tessera alta 2.6 unità: piena, lucida, con ombra e riflesso
  const base = new THREE.Color(TILE[type] || "#F27A1A");
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: base.clone().multiplyScalar(0.82), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, toneMapped: false });
  g.add(rbox(2.6, 2.6, 0.62, 0.56, bodyMat));
  const face = rbox(2.3, 2.3, 0.08, 0.46, new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, emissive: base, emissiveIntensity: 0.06, toneMapped: false }));
  face.position.z = 0.29; g.add(face);
  const glyph = GLYPH[type](glyphMats(base));
  glyph.group.traverse((m) => { if (m.material) m.material.toneMapped = false; });
  glyph.group.scale.setScalar(0.56); glyph.group.position.z = 0.42; g.add(glyph.group);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), glowMat(base, 0.16)); halo.position.z = -0.6; g.add(halo);
  // ombra morbida sotto l'icona
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), glowMat(0x000000, 0.55, false)); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.75, 0.1); g.add(shadow);
  // riflesso
  if (!SWEEP) SWEEP = sweepTextures();
  const band = SWEEP.band.clone(); band.needsUpdate = true;
  const sheenM = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: band, alphaMap: SWEEP.mask, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sheenM.position.z = 0.75; g.add(sheenM);
  let trace = null;
  if (withTrace) { trace = neonTrace(3.25, 3.25, 0.85, 0.022); trace.group.position.z = 0.1; g.add(trace.group); }
  const seed = hash(type.length * 7 + 3);
  return { group: g, halo, trace, update(lt) {
    glyph.update(lt);
    const u = ((lt + 0.25 + seed * 0.6) % 2.4) / 1.0; // un passaggio ogni 2,4 s, il primo appena entra
    band.offset.x = lerp(0.85, -0.85, clamp01(u)); sheenM.visible = u <= 1;
  } };
}

// ------------------------------------------------------------------ disegno delle UI su canvas
const PALE = "#EAF6CF", PALE_TXT = "#10261A";
const lighten = (hex, k) => "#" + new THREE.Color(hex).lerp(WHITE, k).getHexString();
const darken = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(1 - k).getHexString();
function hexA(hex, a) { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
function withXform(g, cx, cy, scale, rot, alpha, fn) {
  if (!(alpha > 0.003) || !(scale > 0.003)) return;
  g.save(); g.globalAlpha *= clamp01(alpha); g.translate(cx, cy); g.rotate(rot || 0); g.scale(scale, scale); g.translate(-cx, -cy); fn(); g.restore();
}
function drawCheck(g, cx, cy, s, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = s * 0.22; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(cx - s * 0.45, cy); g.lineTo(cx - s * 0.12, cy + s * 0.32); g.lineTo(cx + s * 0.48, cy - s * 0.35); g.stroke(); g.restore();
}
function drawCross(g, cx, cy, s, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = s * 0.2; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx - s * 0.35, cy - s * 0.35); g.lineTo(cx + s * 0.35, cy + s * 0.35); g.moveTo(cx + s * 0.35, cy - s * 0.35); g.lineTo(cx - s * 0.35, cy + s * 0.35); g.stroke(); g.restore();
}
function sheen(g, w, h, t, seed, r) {
  g.save(); rr(g, 0, 0, w, h, r); g.clip();
  const sx = ((t * 0.22 + seed) % 1.8 - 0.4) * w;
  const sh = g.createLinearGradient(sx - 260, 0, sx + 260, h * 0.6);
  sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,0.09)"); sh.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sh; g.fillRect(0, 0, w, h); g.restore();
}

// --- scheda app (come nel riferimento) ---
const CW = 1300, CH = 850, PAD = 70, GAP = 22, CHK = 94;
const ROW_H = { label: 76, title: 130, seg: 140, chips: 116, button: 136 };
const rowH = (r) => (r.type === "checks" ? CHK * r.items.length : ROW_H[r.type]);
function layoutPage(page) {
  let y = PAD; const iw = CW - PAD * 2;
  return page.rows.map((r) => {
    const h = rowH(r), L = { y, h, items: [] };
    if (r.type === "seg" || r.type === "chips") {
      const n = r.items.length, gp = r.type === "seg" ? 16 : 18, bw = (iw - gp * (n - 1)) / n;
      r.items.forEach((_, i) => L.items.push({ x: PAD + i * (bw + gp), y, w: bw, h: h - (r.type === "seg" ? 20 : 18) }));
    } else if (r.type === "checks") r.items.forEach((_, i) => L.items.push({ x: PAD, y: y + i * CHK, w: iw, h: CHK - 12 }));
    else L.items.push({ x: PAD, y, w: iw, h: h - 10 });
    y += h + GAP; return L;
  });
}
function drawCard(g, page, L, t, seed) {
  const col = page.color, R = 58;
  g.clearRect(0, 0, CW, CH);
  rr(g, 0, 0, CW, CH, R);
  const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, lighten(col, 0.1)); bg.addColorStop(1, darken(col, 0.18));
  g.fillStyle = bg; g.fill();
  sheen(g, CW, CH, t, seed, R);
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.14)"; rr(g, 1.5, 1.5, CW - 3, CH - 3, R); g.stroke();
  page.rows.forEach((r, ri) => {
    const Lr = L[ri], it0 = Lr.items[0];
    if (r.type === "label") {
      const chrome = r.chrome != null ? spring((t - r.chrome) / 0.5, 0.5) : 0;
      const a = easeOut(prog(t, r.at, 0.35)), dx = (1 - a) * -30 + chrome * 120;
      if (chrome > 0) ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => withXform(g, PAD + 18 + i * 36, Lr.y + 38, spring((t - r.chrome - i * 0.06) / 0.5, 0.45), 0, chrome, () => {
        g.beginPath(); g.arc(PAD + 18 + i * 36, Lr.y + 38, 13, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      }));
      g.save(); g.globalAlpha = a;
      g.beginPath(); g.arc(PAD + 24 + dx, Lr.y + 38, 24, 0, Math.PI * 2); g.fillStyle = PALE; g.fill();
      g.fillStyle = r.dot || "#E8506A"; rr(g, PAD + 11 + dx, Lr.y + 32, 26, 12, 6); g.fill();
      g.font = `600 48px ${FONT}`; g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.fillText(r.text, PAD + 66 + dx, Lr.y + 40);
      g.restore();
    } else if (r.type === "title" && r.words) { // titolo che si scrive a tempo di parlato, parola per parola
      g.font = `800 102px ${FONT}`;
      const full = g.measureText(r.words.map((w) => w.text).join(" ")).width, fs = Math.min(102, 102 * (CW - PAD * 2) / full);
      g.font = `800 ${fs.toFixed(1)}px ${FONT}`; g.textBaseline = "middle";
      let x = PAD;
      for (const w of r.words) {
        const ww = g.measureText(w.text).width, s = spring((t - w.at + 0.05) / 0.5, 0.45);
        if (s > 0.01) withXform(g, x + ww / 2, Lr.y + 64, 0.6 + 0.4 * s, 0, clamp01(s * 2), () => { g.fillStyle = "#ffffff"; g.fillText(w.text, x, Lr.y + 64 + (1 - s) * 20); });
        x += ww + g.measureText(" ").width;
      }
    } else if (r.type === "title") {
      const a = prog(t, r.at, 0.5);
      if (a > 0) { g.save(); g.globalAlpha = easeOut(a); g.filter = a < 1 ? `blur(${((1 - easeOut(a)) * 16).toFixed(1)}px)` : "none";
        g.font = `800 102px ${FONT}`; g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.fillText(r.text, PAD, Lr.y + 64 + (1 - easeOut(a)) * 14); g.restore(); }
    } else if (r.type === "seg") {
      r.items.forEach((txt, i) => {
        const b = Lr.items[i], s = spring((t - r.at - i * 0.09) / 0.6, 0.55), act = i === r.active ? easeOut(prog(t, r.active_at, 0.25)) : 0;
        withXform(g, b.x + b.w / 2, b.y + b.h / 2, 1, 0, clamp01(s * 1.6), () => {
          const dx = (1 - s) * -70;
          rr(g, b.x + dx, b.y, b.w, b.h, 22);
          g.fillStyle = act > 0 ? hexA(PALE, 0.16 + act * 0.84) : "rgba(0,0,0,0.20)"; g.fill();
          g.font = `800 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
          g.fillStyle = act > 0.5 ? PALE_TXT : "#ffffff"; g.fillText(txt, b.x + dx + b.w / 2, b.y + b.h / 2 + 2); g.textAlign = "left";
        });
      });
    } else if (r.type === "chips") {
      r.items.forEach((c, i) => {
        const b = Lr.items[i], s = spring((t - r.ats[i]) / 0.55, 0.45);
        withXform(g, b.x + b.w / 2, b.y + b.h / 2, 0.6 + 0.4 * s, 0, clamp01(s * 2), () => {
          rr(g, b.x, b.y, b.w, b.h, 22); g.fillStyle = PALE; g.fill();
          rr(g, b.x + 18, b.y + b.h / 2 - 28, 56, 56, 14); g.fillStyle = PALE_TXT; g.fill();
          g.font = `800 38px ${FONT}`; g.fillStyle = PALE; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(c.text[0].toUpperCase(), b.x + 46, b.y + b.h / 2 + 2);
          g.textAlign = "left"; g.font = `700 50px ${FONT}`; g.fillStyle = PALE_TXT; g.fillText(c.text, b.x + 92, b.y + b.h / 2 + 2);
          g.beginPath(); g.arc(b.x + b.w - 48, b.y + b.h / 2, 26, 0, Math.PI * 2); g.fillStyle = c.off ? "#C9324E" : PALE_TXT; g.fill();
          (c.off ? drawCross : drawCheck)(g, b.x + b.w - 48, b.y + b.h / 2, 26, "#ffffff");
        });
      });
    } else if (r.type === "checks") {
      r.items.forEach((txt, i) => {
        const b = Lr.items[i], s = spring((t - r.ats[i]) / 0.6, 0.5), ck = spring((t - r.checks[i]) / 0.5, 0.4);
        withXform(g, b.x, b.y + b.h / 2, 1, 0, clamp01(s * 1.8), () => {
          const dx = (1 - s) * -60;
          rr(g, b.x + dx, b.y, b.w, b.h, 20); g.fillStyle = "rgba(0,0,0,0.18)"; g.fill();
          rr(g, b.x + dx + 18, b.y + (b.h - 56) / 2, 56, 56, 14); g.fillStyle = ck > 0.02 ? hexA(PALE, clamp01(ck)) : "rgba(255,255,255,0)"; g.fill();
          g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,0.75)"; g.stroke();
          if (ck > 0.02) withXform(g, b.x + dx + 46, b.y + b.h / 2, ck, 0, 1, () => drawCheck(g, b.x + dx + 46, b.y + b.h / 2 + 2, 28, PALE_TXT));
          g.font = `700 54px ${FONT}`; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.fillText(txt, b.x + dx + 100, b.y + b.h / 2 + 2);
        });
      });
    } else if (r.type === "button") {
      const s = spring((t - r.at) / 0.7, 0.42);
      withXform(g, it0.x + it0.w / 2, it0.y + it0.h / 2, 1.14 - 0.14 * s, (1 - s) * -0.07, clamp01(s * 3), () => {
        g.save(); g.translate(0, (1 - s) * -50);
        g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
        rr(g, it0.x, it0.y, it0.w, it0.h, 26);
        const bgc = r.color || "#E8506A", grad = g.createLinearGradient(0, it0.y, 0, it0.y + it0.h);
        grad.addColorStop(0, lighten(bgc, 0.12)); grad.addColorStop(1, darken(bgc, 0.08)); g.fillStyle = grad; g.fill();
        g.shadowColor = "transparent";
        g.font = `800 68px ${FONT}`; g.fillStyle = r.text_color || "#3A0B16"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(r.text, it0.x + it0.w / 2, it0.y + it0.h / 2 + 3); g.textAlign = "left"; g.restore();
      });
    }
  });
}

// --- chat di Claude (interfaccia scura, logo a raggiera arancio, risposta in serif) ---
const QW = 1600, QH = 1000, CLAUDE = "#D97757";
function drawSpark(g, cx, cy, r, rot, color = CLAUDE) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.strokeStyle = color; g.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + (hash(i + 5) - 0.5) * 0.18, len = r * (0.78 + hash(i + 9) * 0.22);
    g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12); g.lineTo(Math.cos(a) * len, Math.sin(a) * len); g.stroke();
  }
  g.restore();
}
function wrapWords(g, words, maxW) { // posizioni di parole con a capo
  const out = []; let x = 0, y = 0, lh = 0;
  const sp = g.measureText(" ").width;
  for (const w of words) {
    const ww = g.measureText(w.text).width;
    if (x > 0 && x + ww > maxW) { x = 0; y += 1; }
    out.push({ ...w, x, line: y, ww }); x += ww + sp;
  }
  return out;
}
function drawChat(g, P, t) {
  const R = 44;
  g.clearRect(0, 0, QW, QH);
  rr(g, 0, 0, QW, QH, R); g.fillStyle = "#262624"; g.fill();
  sheen(g, QW, QH, t, 0.7, R);
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.08)"; rr(g, 1.5, 1.5, QW - 3, QH - 3, R); g.stroke();
  // barra della finestra
  ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => { g.beginPath(); g.arc(54 + i * 38, 50, 13, 0, Math.PI * 2); g.fillStyle = c; g.fill(); });
  drawSpark(g, QW / 2 - 70, 50, 18, 0); g.font = `600 36px ${FONT}`; g.fillStyle = "#C2C0B6"; g.textBaseline = "middle"; g.fillText("Claude", QW / 2 - 40, 52);
  g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, 98, QW, 2);
  const X0 = 190, CWID = QW - X0 * 2;
  // --- messaggio dell'utente: le parole compaiono nel campo di input, poi il messaggio sale nella bolla ---
  const send = P.send, sent = easeInOut(prog(t, send, 0.55));
  g.font = `500 44px ${FONT}`;
  const pw = wrapWords(g, P.prompt, CWID - 120);
  const nLines = pw.length ? pw[pw.length - 1].line + 1 : 1;
  // bolla in alto a destra
  if (sent > 0) {
    let maxX = 0; for (const w of pw) maxX = Math.max(maxX, w.x + w.ww);
    const bw = Math.min(CWID * 0.8, maxX + 70), bh = nLines * 58 + 44, bx = X0 + CWID - bw, by0 = 140;
    const by = lerp(780, by0, sent);
    withXform(g, bx + bw / 2, by + bh / 2, lerp(0.92, 1, sent), 0, sent, () => {
      rr(g, bx, by, bw, bh, 30); g.fillStyle = "#3A3935"; g.fill();
      g.font = `500 44px ${FONT}`; g.fillStyle = "#F0EEE6"; g.textBaseline = "middle";
      const lines = []; for (const w of pw) { (lines[w.line] = lines[w.line] || []).push(w.text); }
      lines.forEach((ln, i) => g.fillText(ln.join(" "), bx + 35, by + 50 + i * 58));
    });
  }
  // risposta di Claude: raggiera che "pensa", poi testo serif parola per parola
  const replyY = 140 + nLines * 58 + 44 + 60;
  if (t >= send + 0.2) {
    const thinking = t < P.reply[0].at;
    const sr = 30 * (thinking ? 1 + 0.12 * Math.sin(t * 9) : 1);
    withXform(g, X0 + 30, replyY + 30, spring((t - send - 0.2) / 0.5, 0.5), 0, 1, () => drawSpark(g, X0 + 30, replyY + 30, sr, thinking ? t * 2.2 : P.reply[0].at * 2.2));
    let y = replyY + 32;
    P.reply.forEach((ln, li) => {
      g.font = `${li === 0 ? 500 : 600} ${li === 0 ? 46 : 48}px ${SERIF}`;
      const ws = ln.text.split(" ");
      let x = X0 + 90;
      ws.forEach((w, wi) => {
        const a = easeOut(prog(t, ln.at + wi * 0.07, 0.3));
        if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = li === 0 ? "#E8E6DC" : "#FFFFFF"; g.textBaseline = "middle"; g.fillText(w, x, y + (1 - a) * 10); g.restore(); }
        x += g.measureText(w + " ").width;
      });
      if (ln.dot) { const a = easeOut(prog(t, ln.at, 0.3)); if (a > 0) { g.save(); g.globalAlpha = a; rr(g, X0 + 54, y - 15, 26, 30, 8); g.fillStyle = ln.dot; g.fill(); g.restore(); } }
      y += li === 0 ? 76 : 66;
    });
  }
  // campo di input in basso
  const ix = X0 - 30, iy = 760, iw = CWID + 60, ih = 190;
  rr(g, ix, iy, iw, ih, 34); g.fillStyle = "#30302E"; g.fill();
  g.lineWidth = 3; g.strokeStyle = "#45443F"; g.stroke();
  const typed = P.prompt.some((w) => t >= w.at - 0.05);
  g.font = `500 44px ${FONT}`; g.textBaseline = "middle";
  if (!typed || sent >= 1) { g.fillStyle = "#8F8C84"; g.fillText("Rispondi a Claude…", ix + 40, iy + 60); }
  if (sent < 1) for (const w of pw) {
    const s = spring((t - w.at + 0.05) / 0.45, 0.45);
    if (s <= 0.01 || w.line > 1) continue;
    const wx = ix + 40 + w.x, wy = iy + 60 + w.line * 56;
    withXform(g, wx + w.ww / 2, wy, 0.6 + 0.4 * s, 0, clamp01(s * 2) * (1 - sent), () => { g.fillStyle = "#F0EEE6"; g.fillText(w.text, wx, wy + (1 - s) * 12); });
  }
  // riga strumenti: "+", modello, pulsante invio arancio che pulsa all'invio
  g.lineWidth = 3; g.strokeStyle = "#6B6A64"; g.beginPath(); g.arc(ix + 62, iy + 145, 22, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(ix + 52, iy + 145); g.lineTo(ix + 72, iy + 145); g.moveTo(ix + 62, iy + 135); g.lineTo(ix + 62, iy + 155); g.stroke();
  g.font = `500 34px ${FONT}`; g.fillStyle = "#A6A39B"; g.fillText("Claude", ix + iw - 260, iy + 147);
  const pulse = t >= send - 0.1 ? Math.exp(-(t - send + 0.1) * 6) * Math.sin(Math.min(Math.PI, (t - send + 0.1) * 12)) : 0;
  withXform(g, ix + iw - 62, iy + 145, 1 - pulse * 0.2, 0, 1, () => {
    rr(g, ix + iw - 96, iy + 111, 68, 68, 18); g.fillStyle = typed ? CLAUDE : "#5A4A42"; g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath();
    g.moveTo(ix + iw - 62, iy + 162); g.lineTo(ix + iw - 62, iy + 128); g.moveTo(ix + iw - 76, iy + 142); g.lineTo(ix + iw - 62, iy + 128); g.lineTo(ix + iw - 48, iy + 142); g.stroke();
  });
}

// --- chat WhatsApp (tema scuro) ---
const WAW = 1300, WAH = 960;
function typedWords(g, words, t, x0, y0, maxW, fade, color) { // parole che "poppano" nel campo di input
  const pw = wrapWords(g, words, maxW);
  for (const w of pw) {
    const s = spring((t - w.at + 0.05) / 0.45, 0.45);
    if (s <= 0.01 || w.line > 1) continue;
    const wx = x0 + w.x, wy = y0 + w.line * 56;
    withXform(g, wx + w.ww / 2, wy, 0.6 + 0.4 * s, 0, clamp01(s * 2) * fade, () => { g.fillStyle = color; g.fillText(w.text, wx, wy + (1 - s) * 12); });
  }
  return pw;
}
function drawTicks(g, x, y, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
  for (const dx of [0, 13]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + 7, y + 8); g.lineTo(x + dx + 22, y - 9); g.stroke(); }
  g.restore();
}
function drawWA(g, P, t) {
  const R = 44;
  g.clearRect(0, 0, WAW, WAH);
  g.save(); rr(g, 0, 0, WAW, WAH, R); g.clip();
  g.fillStyle = "#0B141A"; g.fillRect(0, 0, WAW, WAH);
  g.fillStyle = "rgba(255,255,255,0.035)"; // trama dello sfondo
  for (let i = 0; i < 90; i++) { const x = hash(i * 3) * WAW, y = 140 + hash(i * 3 + 1) * (WAH - 280), r = 6 + hash(i * 3 + 2) * 14; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  // intestazione
  g.fillStyle = "#202C33"; g.fillRect(0, 0, WAW, 130);
  g.beginPath(); g.arc(110, 65, 42, 0, Math.PI * 2); g.fillStyle = P.avatar || "#25D366"; g.fill();
  g.font = `700 40px ${FONT}`; g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.textAlign = "center"; g.fillText((P.contact || "A")[0], 110, 67); g.textAlign = "left";
  g.font = `600 40px ${FONT}`; g.fillStyle = "#E9EDEF"; g.fillText(P.contact || "Assistente", 175, 50);
  g.font = `400 30px ${FONT}`; g.fillStyle = "#8696A0"; g.fillText(t >= P.send && t < (P.read ?? 1e9) + 0.6 ? "sta scrivendo…" : "online", 175, 92);
  g.font = `400 30px ${FONT}`; g.fillStyle = "#8696A0"; g.fillText("WhatsApp", WAW - 200, 65);
  // messaggio inviato: dal campo di input sale nella bolla verde
  const send = P.send, sent = easeInOut(prog(t, send, 0.5));
  g.font = `500 46px ${FONT}`;
  const pw = wrapWords(g, P.prompt, WAW - 520);
  let maxX = 0; for (const w of pw) maxX = Math.max(maxX, w.x + w.ww);
  const nL = pw.length ? pw[pw.length - 1].line + 1 : 1;
  if (sent > 0) {
    const bw = maxX + 250, bh = nL * 60 + 50, bx = WAW - 50 - bw, by = lerp(WAH - 230, 190, sent);
    withXform(g, bx + bw / 2, by + bh / 2, lerp(0.9, 1, sent), 0, sent, () => {
      rr(g, bx, by, bw, bh, 26); g.fillStyle = "#005C4B"; g.fill();
      g.font = `500 46px ${FONT}`; g.fillStyle = "#E9EDEF"; g.textBaseline = "middle";
      const lines = []; for (const w of pw) (lines[w.line] = lines[w.line] || []).push(w.text);
      lines.forEach((ln, i) => g.fillText(ln.join(" "), bx + 30, by + 52 + i * 60));
      g.font = `400 26px ${FONT}`; g.fillStyle = "rgba(233,237,239,0.6)"; g.fillText(P.time || "09:41", bx + bw - 160, by + bh - 28);
      const read = P.read != null && t >= P.read;
      drawTicks(g, bx + bw - 72, by + bh - 28, read ? "#53BDEB" : "rgba(233,237,239,0.6)");
    });
  }
  // messaggi in arrivo
  let iy = 190 + nL * 60 + 90;
  for (const m of P.incoming || []) {
    const s = spring((t - m.at) / 0.6, 0.5); if (s <= 0.01) continue;
    g.font = `500 44px ${FONT}`;
    const tw = g.measureText(m.text).width, bw = tw + 80, bh = 104;
    withXform(g, 50, iy + bh, s, 0, clamp01(s * 2), () => {
      rr(g, 50, iy, bw, bh, 26); g.fillStyle = "#202C33"; g.fill();
      g.fillStyle = "#E9EDEF"; g.textBaseline = "middle"; g.fillText(m.text, 90, iy + bh / 2);
    });
    iy += bh + 24;
  }
  // campo di input
  const ix = 30, iyy = WAH - 140, iw = WAW - 190, ih = 104;
  rr(g, ix, iyy, iw, ih, 52); g.fillStyle = "#2A3942"; g.fill();
  const typed = P.prompt.some((w) => t >= w.at - 0.05);
  g.font = `500 46px ${FONT}`; g.textBaseline = "middle";
  if (!typed || sent >= 1) { g.fillStyle = "#8696A0"; g.fillText("Messaggio", ix + 50, iyy + ih / 2); }
  if (sent < 1) typedWords(g, P.prompt, t, ix + 50, iyy + ih / 2, iw - 100, 1 - sent, "#E9EDEF");
  const pulse = t >= send - 0.1 ? Math.exp(-(t - send + 0.1) * 6) * Math.sin(Math.min(Math.PI, (t - send + 0.1) * 12)) : 0;
  const bxc = WAW - 82, byc = iyy + ih / 2;
  withXform(g, bxc, byc, 1 - pulse * 0.22, 0, 1, () => {
    g.beginPath(); g.arc(bxc, byc, 52, 0, Math.PI * 2); g.fillStyle = "#00A884"; g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(bxc - 22, byc - 24); g.lineTo(bxc + 28, byc); g.lineTo(bxc - 22, byc + 24); g.lineTo(bxc - 14, byc); g.closePath(); g.fill();
  });
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.08)"; rr(g, 1.5, 1.5, WAW - 3, WAH - 3, R); g.stroke();
}

// --- foglio Excel ---
const SW = 1400, SH = 1000;
function drawSheet(g, P, t) {
  const R = 36, GREEN = "#107C41";
  g.clearRect(0, 0, SW, SH);
  g.save(); rr(g, 0, 0, SW, SH, R); g.clip();
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, SW, SH);
  g.fillStyle = GREEN; g.fillRect(0, 0, SW, 100);
  rr(g, 40, 22, 56, 56, 10); g.fillStyle = "#ffffff"; g.fill();
  g.strokeStyle = GREEN; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(56, 38); g.lineTo(80, 62); g.moveTo(80, 38); g.lineTo(56, 62); g.stroke();
  g.font = `600 38px ${FONT}`; g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.fillText(P.title || "Contatti.xlsx", 120, 52);
  g.font = `500 30px ${FONT}`; g.fillStyle = "rgba(255,255,255,0.8)"; g.fillText("Excel", SW - 140, 52);
  g.fillStyle = "#F3F2F1"; g.fillRect(0, 100, SW, 70);
  for (let i = 0; i < 7; i++) { rr(g, 40 + i * 150, 122, 110, 26, 13); g.fillStyle = "#DCDAD8"; g.fill(); }
  // dati e cella attiva
  const cols = [70, 280, 520, 290, 240], rowsY = 300, RH = 86;
  const xs = []; let acc = 0; for (const c of cols) { xs.push(acc); acc += c; }
  const all = [{ cells: P.header, at: -1, head: true }].concat(P.rows || []);
  let active = null, fx = "";
  all.forEach((r, ri) => r.cells.forEach((c, ci) => { const at = r.at + ci * 0.14; if (!r.head && t >= at) { active = [ri, ci]; fx = c; } }));
  // barra della formula
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 170, SW, 66); g.fillStyle = "#E1DFDD"; g.fillRect(0, 236, SW, 2);
  g.font = `italic 600 30px ${SERIF}`; g.fillStyle = "#605E5C"; g.fillText("fx", 40, 204);
  g.font = `500 32px ${FONT}`; g.fillStyle = "#201F1E"; g.fillText(fx, 110, 204);
  // intestazioni di colonna/riga
  g.fillStyle = "#F5F5F5"; g.fillRect(0, 238, SW, 62); g.fillRect(0, 238, cols[0], SH);
  g.font = `600 28px ${FONT}`; g.fillStyle = "#605E5C"; g.textAlign = "center";
  "ABCD".split("").forEach((L, i) => g.fillText(L, xs[i + 1] + cols[i + 1] / 2, 270));
  for (let r = 0; r < 8; r++) g.fillText(String(r + 1), cols[0] / 2, rowsY + r * RH + RH / 2);
  g.textAlign = "left";
  g.strokeStyle = "#E1DFDD"; g.lineWidth = 2;
  for (let r = 0; r <= 8; r++) { g.beginPath(); g.moveTo(0, rowsY + r * RH); g.lineTo(SW, rowsY + r * RH); g.stroke(); }
  for (const x of xs.concat([acc])) { g.beginPath(); g.moveTo(x, 238); g.lineTo(x, SH); g.stroke(); }
  all.forEach((r, ri) => {
    const y = rowsY + ri * RH;
    if (!r.head && r.flash != null) { const f = Math.exp(-Math.max(0, t - r.flash) * 1.4) * (t >= r.flash ? 1 : 0); if (f > 0.01) { g.fillStyle = `rgba(16,124,65,${0.22 * f})`; g.fillRect(cols[0], y, acc - cols[0], RH); } }
    r.cells.forEach((c, ci) => {
      const at = r.at + ci * 0.14, a = r.head ? 1 : easeOut(prog(t, at, 0.25));
      if (a <= 0) return;
      g.save(); g.globalAlpha = a; g.font = `${r.head ? 700 : 500} 34px ${FONT}`; g.fillStyle = r.head ? "#201F1E" : "#323130"; g.textBaseline = "middle";
      g.beginPath(); g.rect(xs[ci + 1] + 4, y, cols[ci + 1] - 8, RH); g.clip();
      g.fillText(c, xs[ci + 1] + 22, y + RH / 2 + (1 - a) * 14); g.restore();
    });
  });
  if (active) {
    const [ri, ci] = active, x = xs[ci + 1], y = rowsY + ri * RH;
    g.strokeStyle = GREEN; g.lineWidth = 6; g.strokeRect(x + 1, y + 1, cols[ci + 1] - 2, RH - 2);
    g.fillStyle = GREEN; g.fillRect(x + cols[ci + 1] - 9, y + RH - 9, 14, 14);
  }
  g.restore();
}

// --- finestre di contorno (grigie, come nel riferimento) ---
const FW = 1300, FH2 = 850;
function drawFiller(g, style, seed) {
  g.clearRect(0, 0, FW, FH2);
  rr(g, 0, 0, FW, FH2, 50); g.fillStyle = "#2A2827"; g.fill();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.07)"; rr(g, 1.5, 1.5, FW - 3, FH2 - 3, 50); g.stroke();
  ["#4a4744", "#4a4744", "#4a4744"].forEach((c, i) => { g.beginPath(); g.arc(56 + i * 36, 52, 12, 0, Math.PI * 2); g.fillStyle = c; g.fill(); });
  g.fillStyle = "#3a3836";
  if (style === "lines") for (let i = 0; i < 9; i++) { rr(g, 70, 130 + i * 74, 400 + hash(seed + i) * 740, 30, 15); g.fill(); }
  else if (style === "grid") for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { rr(g, 70 + c * 195, 130 + r * 170, 170, 145, 22); g.fill(); }
  else for (let i = 0; i < 7; i++) { const h = 120 + hash(seed + i) * 480; rr(g, 90 + i * 165, 760 - h, 120, h, 18); g.fill(); }
}

// ------------------------------------------------------------------ pannelli nel mondo
const panels = {};
const FLOOR_Y = CFG.floorY != null ? CFG.floorY : -4.5;
function slabPanel(P, cw, ch, depthK = 0.03) {
  const w = P.w, h = w * ch / cw, d = w * depthK, r = w * (50 / cw);
  const sideMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(P.side || "#151413"), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
  const geo = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: d * 0.35, bevelSize: d * 0.35, bevelSegments: 4, curveSegments: 14 });
  geo.translate(0, 0, -d / 2);
  const slab = new THREE.Mesh(geo, sideMat); slab.castShadow = true;
  const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
  const ctx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  face.position.z = d / 2 + d * 0.35 + 0.003;
  const trace = neonTrace(w + d * 1.6, h + d * 1.6, r + d * 0.8, w * 0.0026); trace.group.position.z = face.position.z;
  return { w, h, d, slab, face, ctx, tex, sideMat, trace };
}
function addPanel(P) {
  const root = new THREE.Group(); root.position.copy(v3(P.pos)); root.rotation.set(...(P.rot || [0, 0, 0]));
  const inner = new THREE.Group(); root.add(inner);
  const o = { P, root, inner, seed: hash(Object.keys(panels).length + 1), restPos: v3(P.pos), restRot: new THREE.Euler(...(P.rot || [0, 0, 0])) };
  if (P.kind === "link") {
    o.link = linkTrace(P.points, P.thick || 0.05, P.color, P.corner); scene.add(o.link.group); o.link.set(0, 0);
    o.root.visible = false; panels[P.id] = o; return o;
  }
  if (["card", "chat", "filler", "wachat", "sheet"].includes(P.kind)) {
    const [cw, ch] = { chat: [QW, QH], card: [CW, CH], filler: [FW, FH2], wachat: [WAW, WAH], sheet: [SW, SH] }[P.kind];
    const s = slabPanel(P, cw, ch);
    Object.assign(o, s); inner.add(s.slab, s.face, s.trace.group);
    if (P.kind === "card") {
      o.pages = (P.pages || [{ at: -1e9, page: P.page }]).map((pg) => ({ at: pg.at, page: pg.page, layout: layoutPage(pg.page) }));
      o.layout = o.pages[0].layout; s.sideMat.color.set(darken(o.pages[0].page.color, 0.35));
    }
    if (P.kind === "filler") { drawFiller(s.ctx, P.style, o.seed * 10); s.tex.needsUpdate = true; }
    if (P.kind === "chat" || P.kind === "wachat") { P.prompt.forEach((w) => { w.at = +w.at; }); }
    if (P.kind === "wachat") s.sideMat.color.set("#0B141A");
    if (P.kind === "sheet") s.sideMat.color.set("#0E5A30");
  } else if (P.kind === "tile") {
    const tm = buildTileMesh(P.type, P.trace != null); const k = P.w / 2.6; tm.group.scale.setScalar(k);
    inner.add(tm.group); Object.assign(o, { tm, w: P.w, h: P.w });
    if (P.label) {
      const tp = textPlane(P.label, { px: 220, weight: 800 }); const lh = P.w * 0.62;
      tp.mesh.scale.set(lh * tp.aspect, lh, 1); tp.mesh.position.set(P.w * 0.62 + lh * tp.aspect * 0.42, 0, 0.3); inner.add(tp.mesh);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(lh * tp.aspect * 1.6, lh * 1.8), glowMat(NEON, 0.3)); gl.position.copy(tp.mesh.position); gl.position.z = 0.1; inner.add(gl);
      o.label = tp; o.labelGlow = gl;
    }
  } else if (P.kind === "tunnel") {
    const asp = W / H, fh = P.size, fw = fh * asp;
    o.rings = [];
    for (let i = 0; i < P.n; i++) { const tr = neonTrace(fw, fh, fh * 0.14, fh * 0.006); tr.group.position.z = -i * P.gap; tr.set(1, 1); inner.add(tr.group); o.rings.push(tr); }
    Object.assign(o, { w: fw, h: fh });
  } else if (P.kind === "keycap") {
    buildKeycap(o, P);
  }
  // ombra morbida e pozza di luce calda sul "pavimento" sotto il pannello
  if (P.kind !== "tunnel" && P.floor !== false) {
    const fw = (o.w || P.w) * 1.3;
    o.blob = new THREE.Mesh(new THREE.PlaneGeometry(fw, fw * 0.4), glowMat(0x000000, 0.7, false)); o.blob.rotation.x = -Math.PI / 2;
    o.pool = new THREE.Mesh(new THREE.PlaneGeometry(fw * 1.3, fw * 0.5), glowMat(P.pool || 0xff7a2a, 0.3)); o.pool.rotation.x = -Math.PI / 2;
    o.blob.position.set(o.restPos.x, FLOOR_Y, o.restPos.z); o.pool.position.set(o.restPos.x, FLOOR_Y + 0.01, o.restPos.z);
    scene.add(o.blob, o.pool);
  }
  root.visible = false; scene.add(root);
  panels[P.id] = o;
  return o;
}

function cursorMesh() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0, -1.0); s.lineTo(0.27, -0.76); s.lineTo(0.45, -1.13); s.lineTo(0.6, -1.06); s.lineTo(0.43, -0.7); s.lineTo(0.78, -0.7); s.closePath();
  const g = new THREE.Group();
  const white = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 }));
  const out = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.09, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.6 }));
  out.position.z = -0.05; white.castShadow = true; g.add(out, white); return g;
}
function keycapMesh(text, w, light) {
  const h = w * 0.3, d = h * 0.34, r = h * 0.32;
  const geo = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: d * 0.4, bevelSize: d * 0.4, bevelSegments: 5, curveSegments: 14 });
  geo.translate(0, 0, -d / 2);
  const mat = new THREE.MeshPhysicalMaterial({ color: light ? 0xf2efe9 : 0x2b2a28, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const g = new THREE.Group(); const cap = new THREE.Mesh(geo, mat); cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
  const lab = textPlane(text, { px: 150, weight: 800, color: light ? "#111111" : "#6d6a66", shadow: false });
  const lh = h * 0.6; lab.mesh.scale.set(lh * lab.aspect, lh, 1); lab.mesh.position.z = d / 2 + d * 0.4 + 0.004; g.add(lab.mesh);
  return { g, mat, h, d, r, labelZ: lab.mesh.position.z };
}
function buildKeycap(o, P) { // tasto 3D appoggiato su una lastra scura, con un tasto spento accanto (profondità)
  const w = P.w;
  const plate = rbox(w * 2.6, w * 1.3, w * 0.08, w * 0.06, new THREE.MeshStandardMaterial({ color: 0x0d0c0b, roughness: 0.85 }));
  plate.position.z = -w * 0.12; o.inner.add(plate);
  const main = keycapMesh(P.text, w, true); o.inner.add(main.g);
  const side = keycapMesh(P.side_text || "Annulla", w * 0.85, false); side.g.position.set(-w * 1.05, -w * 0.02, -0.02); o.inner.add(side.g);
  const trace = neonTrace(w + main.d * 1.2, main.h + main.d * 1.2, main.r + main.d * 0.6, w * 0.004); trace.group.position.z = main.labelZ; main.g.add(trace.group);
  const cur = cursorMesh(); o.inner.add(cur);
  Object.assign(o, { main, cur, trace, w: w * 2.6, h: w * 1.3, kw: w });
}

// ------------------------------------------------------------------ animazione dei pannelli
function panelState(o, t) {
  const { P } = o;
  const born = P.born ?? -1;
  if (t < born || (P.end != null && t >= P.end)) return null;
  const lt = t - born;
  let pos = o.restPos.clone(), sc = 1, rx = 0, ry = 0, rz = 0;
  const enter = P.enter || "rise";
  if (enter === "rise") { // sale dal basso inclinato e si raddrizza con una molla
    const s = spring(lt / 1.0, 0.55); pos.y -= (1 - s) * (o.h || P.w) * 1.4; rx = (1 - s) * -0.9; sc = 0.7 + 0.3 * clamp01(s * 1.3);
  } else if (enter === "fly") { // esce dalla chat di Claude e vola al suo posto nello spazio
    const u = easeInOut(lt / (P.fly_dur || 1.1)), from = v3(P.from);
    pos = from.clone().lerp(o.restPos, u); pos.y += Math.sin(u * Math.PI) * (P.arc || 2.5);
    sc = lerp(0.25, 1, easeOut(lt / 0.7)); ry = (1 - u) * Math.PI * 2; rx = (1 - u) * -0.3;
  } else if (enter === "pop") {
    sc = spring(lt / 0.8, 0.45);
  }
  if (P.exit != null && t >= P.exit) { const e = easeIn((t - P.exit) / (P.exit_dur || 0.5)); sc *= 1 - e; }
  for (const [at, d] of P.spins || []) ry += Math.PI * 2 * easeInOut((t - at) / d); // giro 360° che mostra lo spessore
  // galleggia sempre un poco: mai fermo
  pos.y += Math.sin(t * 1.1 + o.seed * 9) * 0.05 * (o.h || 1) * 0.3;
  ry += Math.sin(t * 0.5 + o.seed * 7) * 0.03; rx += Math.sin(t * 0.7 + o.seed * 3) * 0.02;
  return { pos, sc, rx, ry, rz, lt };
}
function updatePanel(o, t) {
  const P = o.P;
  if (P.kind === "link") {
    const p = easeInOut((t - P.at) / (P.dur || 0.8)), a = P.end != null ? 1 - clamp01((t - P.end) / 0.3) : 1;
    o.link.set(t >= P.at ? p : 0, a, t >= P.at + (P.dur || 0.8) ? t - P.at : null); return;
  }
  const st = panelState(o, t);
  const vis = !!st && st.sc > 0.002;
  o.root.visible = vis;
  if (o.blob) { o.blob.visible = o.pool.visible = vis; }
  if (!vis) return;
  o.root.position.copy(st.pos); o.inner.rotation.set(st.rx, st.ry, st.rz); o.inner.scale.setScalar(st.sc);
  if (o.blob) { const k = clamp01(st.sc) * clamp01(1 - (o.restPos.y - st.pos.y) / 6); o.blob.material.opacity = 0.65 * k; o.pool.material.opacity = 0.28 * k; }
  if (P.kind === "card") {
    let pg = o.pages[0]; for (const q of o.pages) if (t >= q.at) pg = q;
    if (o.cur !== pg) { o.cur = pg; o.layout = pg.layout; o.sideMat.color.set(darken(pg.page.color, 0.35)); }
    drawCard(o.ctx, pg.page, pg.layout, t, o.seed); o.tex.needsUpdate = true;
  }
  if (P.kind === "chat") { drawChat(o.ctx, P, t); o.tex.needsUpdate = true; }
  if (P.kind === "wachat") { drawWA(o.ctx, P, t); o.tex.needsUpdate = true; }
  if (P.kind === "sheet") { drawSheet(o.ctx, P, t); o.tex.needsUpdate = true; }
  if (o.trace && P.kind !== "keycap") {
    let tp = 0, ta = 0;
    for (const tr of P.traces || []) if (t >= tr && t < tr + 2.6) { tp = easeInOut((t - tr) / 0.8); ta = 1 - clamp01((t - tr - 2.1) / 0.5); }
    o.trace.set(tp, ta);
  }
  if (P.kind === "tile") {
    o.tm.update(st.lt);
    for (const pt of P.pulses || []) if (t >= pt && t < pt + 1) o.inner.scale.multiplyScalar(1 + 0.25 * Math.exp(-(t - pt) * 5) * Math.sin((t - pt) * 16));
    if (o.tm.trace && P.trace != null) o.tm.trace.set(easeInOut((t - P.trace) / 0.8), 1);
    if (o.label) { const s = spring((t - P.label_at) / 0.7, 0.4); o.label.mesh.visible = o.labelGlow.visible = s > 0.01;
      o.label.mesh.scale.setScalar(1); const lh = P.w * 0.62; o.label.mesh.scale.set(lh * o.label.aspect * Math.max(1e-3, s), lh * Math.max(1e-3, s), 1); o.labelGlow.material.opacity = 0.3 * clamp01(s); }
  }
  if (P.kind === "keycap") {
    const { main, cur, kw } = o;
    const press = t >= P.click ? Math.exp(-(t - P.click) * 9) * Math.sin(Math.min(Math.PI, (t - P.click) * 14)) : 0;
    main.g.position.z = -press * main.d * 0.9;
    main.mat.emissive.set(NEON); main.mat.emissiveIntensity = press * 0.5;
    const a = easeInOut((t - (P.click - 0.8)) / 0.7);
    cur.visible = t >= P.click - 0.8;
    const s = kw * 0.17 * (1 - press * 0.25); cur.scale.setScalar(s);
    cur.position.set(lerp(kw * 1.3, kw * 0.4, a), lerp(kw * 0.9, -main.h * 0.1, a), main.d * 2.2);
    o.trace.set(easeInOut((t - P.click - 0.05) / 0.7), 1);
  }
}

// ------------------------------------------------------------------ camera: inquadrature e voli
function shotPose(sh) {
  if (sh.pos) return { pos: v3(sh.pos), look: v3(sh.look) };
  const o = panels[sh.target];
  const c = o.restPos.clone();
  const q = new THREE.Quaternion().setFromEuler(o.restRot);
  const n = new V3(0, 0, 1).applyQuaternion(q);
  const ax = new V3(1, 0, 0).applyQuaternion(q), ay = new V3(0, 1, 0).applyQuaternion(q);
  n.applyAxisAngle(Y, sh.yaw || 0);
  const right = new V3().crossVectors(Y, n).normalize();
  n.applyAxisAngle(right, -(sh.pitch || 0));
  const fit = sh.fit || 0.7;
  const unit = (2 * TANV) / FH; // mondo/pixel a distanza 1
  const cy = FH / 2, heff = 2 * Math.min(cy, H - cy);
  const w = o.w || o.P.w, h = o.h || w;
  const d = Math.max(w / (fit * W * unit), h / (fit * heff * unit));
  const look = c.clone().addScaledVector(ax, (sh.ox || 0) * w).addScaledVector(ay, (sh.oy || 0) * h);
  return { pos: look.clone().addScaledVector(n, d), look };
}
const SHOTS = (CFG.shots || []).slice().sort((a, b) => a.t - b.t);
let POSES = [];
function held(i, t) { // inquadratura tenuta: dolly-in lento e piccola orbita (mai ferma)
  const sh = SHOTS[i], P0 = POSES[i];
  const lt = Math.max(0, t - (sh.t + (sh.dur || 0)));
  const off = P0.pos.clone().sub(P0.look);
  off.applyAxisAngle(Y, (sh.orbit ?? 0.05) * Math.sin(lt * 0.45 + i));
  off.multiplyScalar(1 - (sh.push ?? 0.07) * easeOut(lt / 4));
  const pos = P0.look.clone().add(off); pos.y += Math.sin(lt * 0.7 + i) * off.length() * 0.008;
  return { pos, look: P0.look.clone(), off: [sh.sx || 0, sh.sy || 0] };
}
function cameraAt(t) {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (SHOTS[k].t <= t) i = k;
  const sh = SHOTS[i];
  if (i > 0 && !sh.cut && t < sh.t + (sh.dur || 0)) {
    const A = held(i - 1, sh.t), B = POSES[i];
    const u = easeInOut((t - sh.t) / sh.dur);
    const pos = A.pos.clone().lerp(B.pos, u), look = A.look.clone().lerp(B.look, u);
    // a metà volo la camera si allontana: si vedono le altre finestre scorrere in parallasse
    const back = A.pos.clone().sub(A.look).normalize().add(B.pos.clone().sub(B.look).normalize()).normalize();
    const dist = lerp(A.pos.distanceTo(A.look), B.pos.distanceTo(B.look), u);
    pos.addScaledVector(back, Math.sin(u * Math.PI) * dist * (sh.arc ?? 0.45));
    pos.y += Math.sin(u * Math.PI) * (sh.lift || 0);
    // il centro ottico scivola verso la metà libera dello schermo (YouTube: grafica a sx/dx/sotto)
    const off = [lerp(A.off[0], sh.sx || 0, u), lerp(A.off[1], sh.sy || 0, u)];
    return { pos, look, off };
  }
  return held(i, t);
}

// ------------------------------------------------------------------ HUD: didascalie e icone agganciate alla camera
const HUD_D = 10;
const hud = new THREE.Group(); hud.position.z = 0; camera.add(hud);
const hudPos = (px, py, z = HUD_D) => new V3(((px / W) * 2 - 1) * z * TANV * (W / FH), -((py / FH) * 2 - 1) * z * TANV, -z);
const hudWords = [], hudTiles = [];
function buildWords(it) {
  const hh = it.px * 1.45 * PX(HUD_D);
  const words = it.words.map((w, i) => {
    const tp = textPlane(w.text, { px: 96, weight: 600 });
    tp.mesh.scale.set(hh * tp.aspect, hh, 1); tp.mesh.visible = false; hud.add(tp.mesh);
    return Object.assign({}, w, tp, { wW: hh * tp.textW, seed: hash(i + it.start * 7) });
  });
  const space = it.px * 0.28 * PX(HUD_D);
  const total = words.reduce((s, w) => s + w.wW, 0) + space * (words.length - 1);
  const c = hudPos(it.x, it.y);
  let x = c.x - total / 2;
  for (const w of words) { w.home = new V3(x + w.wW / 2, c.y, c.z); x += w.wW + space; }
  hudWords.push({ it, words, hh });
}
function cardPointWorld(id, row, item) {
  const o = panels[id], b = o.layout[row].items[item];
  const v = new V3((b.x + b.w / 2) / CW * o.w - o.w / 2, o.h / 2 - (b.y + b.h / 2) / CH * o.h, 0);
  return o.face.localToWorld(v);
}
function updateWords(wd, t) {
  const { it } = wd;
  for (const w of wd.words) {
    if (t < it.start || t >= it.end || t < w.at - 0.05) { w.mesh.visible = false; continue; }
    const s = spring((t - w.at + 0.05) / 0.55, 0.5), out = 1 - clamp01((t - (it.end - 0.15)) / 0.15);
    const off = (w.seed - 0.5) * wd.hh * 2.2; // le parole arrivano a quote diverse e si allineano
    const p = w.home.clone(); p.y += (1 - s) * off; p.x += (1 - s) * (w.seed - 0.5) * wd.hh;
    let sc = 1, alpha = clamp01((t - w.at + 0.05) / 0.12) * out;
    if (w.fly && panels[w.fly.card] && panels[w.fly.card].root.visible) { // vola dentro la scheda e diventa un chip
      const f = easeInOut((t - w.fly.t) / 0.4);
      if (f > 0) {
        const tgt = camera.worldToLocal(cardPointWorld(w.fly.card, w.fly.row, w.fly.item)).sub(hud.position);
        p.lerp(tgt, f); sc = lerp(1, 0.8, f); alpha *= 1 - clamp01((f - 0.75) / 0.25);
        p.y += Math.sin(f * Math.PI) * wd.hh * 0.9;
      }
    }
    w.mesh.visible = alpha > 0.003;
    w.mesh.position.copy(p); w.mesh.scale.set(wd.hh * w.aspect * sc, wd.hh * sc, 1); w.mesh.material.opacity = alpha;
  }
}
function buildHudTile(it) { // icone dell'hook (Reel): agganciate allo schermo
  const holder = new THREE.Group(); holder.position.copy(hudPos(it.x, it.y));
  const size = it.size * PX(HUD_D);
  let tm;
  if (it.type === "shelf") {
    const w = it.width * PX(HUD_D);
    tm = { group: new THREE.Group(), update() {} };
    tm.group.add(rbox(w, size * 0.12, size * 0.6, size * 0.05, new THREE.MeshPhysicalMaterial({ color: 0xffe2c8, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.3, emissive: 0x8a5a3a, emissiveIntensity: 0.12 })));
    const edge = rbox(w * 0.98, size * 0.02, size * 0.02, size * 0.008, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }));
    edge.position.set(0, size * 0.06, size * 0.3); tm.group.add(edge);
  } else { tm = buildTileMesh(it.type, false); tm.group.scale.setScalar(size / 2.9); }
  const g = new THREE.Group(); g.add(tm.group); holder.add(g); holder.visible = false; hud.add(holder);
  hudTiles.push({ it, holder, g, tm, size, seed: hash(hudTiles.length + 11) });
}
function updateHudTile(T, t) {
  const { it, holder, g, tm, seed, size } = T;
  const t0 = it.start + (it.delay || 0);
  if (t < t0 || t >= it.end) { holder.visible = false; return; }
  holder.visible = true;
  const lt = t - t0, out = 1 - easeIn((t - (it.end - 0.28)) / 0.28);
  if (it.type === "shelf") { const k = Math.max(1e-4, out); g.scale.set(Math.max(1e-4, spring(lt / 0.8, 0.55)) * k, k, k); g.rotation.x = 0.25; return; }
  const s = Math.max(1e-4, spring(lt / 0.95, 0.4) * out);
  let bump = 1;
  for (const pt of it.pulses || []) if (t >= pt && t < pt + 1) bump += 0.3 * Math.exp(-(t - pt) * 5) * Math.sin((t - pt) * 16);
  g.scale.setScalar(s * bump);
  g.position.y = (1 - easeOut(lt / 0.6)) * -size * 0.3 + Math.sin(lt * 1.9 + seed * 6) * size * 0.02;
  g.rotation.y = -0.85 * (1 - easeOut(lt / 1.3)) + Math.sin(lt * 0.9 + seed * 6) * 0.2;
  g.rotation.x = 0.08 + Math.sin(lt * 1.3 + seed) * 0.04;
  tm.update(lt);
}

// ------------------------------------------------------------------ polvere nello spazio (parallasse)
const DUST_N = 700;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST_N * 3);
const B = CFG.bounds || [-20, 60, -8, 10, -45, 30];
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({ color: 0xffcf9e, size: 3, sizeAttenuation: false, transparent: true, opacity: 0.5, depthWrite: false });
scene.add(new THREE.Points(dustGeo, dustMat));

// ------------------------------------------------------------------ costruzione e render
function buildAll() {
  for (const P of CFG.panels || []) addPanel(P);
  POSES = SHOTS.map(shotPose);
  for (const it of CFG.hud || []) { if (it.type === "words") buildWords(it); else buildHudTile(it); }
}
function renderAt(t) {
  for (let i = 0; i < DUST_N; i++) {
    const h = (B[3] - B[2]);
    dustPos[i * 3] = B[0] + hash(i * 3) * (B[1] - B[0]) + Math.sin(t * 0.3 + i) * 0.2;
    dustPos[i * 3 + 1] = B[2] + ((hash(i * 3 + 1) * h + t * (0.15 + hash(i) * 0.2)) % h);
    dustPos[i * 3 + 2] = B[4] + hash(i * 3 + 2) * (B[5] - B[4]);
  }
  dustGeo.attributes.position.needsUpdate = true;
  const cam = cameraAt(t);
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
  const [ox, oy] = cam.off;
  if (SHIFT || ox || oy) camera.setViewOffset(W, FH, -ox, -oy, W, H); else camera.clearViewOffset();
  hud.position.set(-ox * PX(HUD_D), oy * PX(HUD_D), 0); // le didascalie restano dove sono in pixel
  camera.updateMatrixWorld(true);
  key.position.copy(cam.look).add(new V3(8 + Math.sin(t * 0.6) * 4, 14, 10)); key.target.position.copy(cam.look);
  for (const id in panels) updatePanel(panels[id], t);
  scene.updateMatrixWorld(true);
  for (const wd of hudWords) updateWords(wd, t);
  for (const T of hudTiles) updateHudTile(T, t);
  renderer.render(scene, camera);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
// i testi sono disegnati su canvas: prima si caricano i font, poi si costruisce la scena
const FONTS = [600, 700, 800].map((w) => `${w} 64px ${FONT}`).concat([`500 46px ${SERIF}`, `600 48px ${SERIF}`]);
Promise.all(FONTS.map((f) => document.fonts.load(f))).catch(() => {}).finally(() => {
  buildAll();
  renderer.compileAsync(scene, camera).then(() => { renderAt(0); window.__stageReady && window.__stageReady(); });
});
