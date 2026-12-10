// Palco 3D (three.js) per HyperFrames, nello stile del video di riferimento:
// schede UI 3D che salgono sul girato e si compongono pezzo per pezzo, parole parlate che volano
// dentro la scheda, rotazioni 3D tra le scene, contorni al neon che si tracciano, tunnel di cornici
// luminose, icone app lucide, tasto 3D con cursore che clicca.
// Ogni frame è funzione pura del tempo t (evento hf-seek): nessun clock, nessun random non seminato.
// Legge window.__STAGE = { W, H, colors, tiles, stages:[[s,e]], items:[...] } (vedi build_hf.py).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CFG = window.__STAGE;
const { W, H } = CFG;
const FONT = '"Inter Display", "Inter", sans-serif';
const C = Object.fromEntries(Object.entries(CFG.colors).map(([k, v]) => [k, new THREE.Color(v)]));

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

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
camera.position.set(0, 2.0, 14);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();

scene.add(new THREE.HemisphereLight(0xffe2c4, 0x1a0e08, 0.4));
const key = new THREE.DirectionalLight(0xffe0bf, 3.0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 7;
key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 60 });
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xffb27a, 1.6);
rim.position.set(-7, 4, -6);
scene.add(rim);
const under = new THREE.PointLight(0xff6a1f, 0, 0, 2); // luce calda dal basso, come nel riferimento
under.position.set(0, -5, 5);
scene.add(under);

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

const ray = new THREE.Raycaster(), zplane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
function worldAt(px, py) {
  ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, -(py / H) * 2 + 1), camera);
  const v = new THREE.Vector3(); ray.ray.intersectPlane(zplane, v); return v;
}
const worldPerPx = (py) => (worldAt(W / 2 + 50, py).x - worldAt(W / 2 - 50, py).x) / 100;

function rrPath(o, x, y, w, h, r) { // rettangolo arrotondato su un CanvasPath o una THREE.Shape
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

// Contorno al neon che si "disegna": tubo lungo un rettangolo arrotondato, rivelato con drawRange
const NEON = new THREE.Color(CFG.colors.neon || "#FF9A4A");
function neonTrace(w, h, r, thick) {
  const pts = rrShape(w, h, r).getSpacedPoints(260).map((p) => new THREE.Vector3(p.x, p.y, 0));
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
  return {
    group: g,
    set(p, alpha) { // p = frazione del perimetro disegnata, alpha = opacità globale
      g.visible = p > 0.002 && alpha > 0.002;
      meshes.forEach((m, i) => { m.geometry.setDrawRange(0, Math.floor(p * SEG) * RAD * 6); m.material.opacity = base[i] * alpha; });
    },
  };
}

// ------------------------------------------------------------------ parole (testo su piano)
function textPlane(text, { px = 96, weight = 600, color = "#ffffff", shadow = true } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  g.font = `${weight} ${px}px ${FONT}`;
  const tw = Math.ceil(g.measureText(text).width), pad = Math.ceil(px * 0.35);
  c.width = tw + pad * 2; c.height = Math.ceil(px * 1.45) + pad;
  g.font = `${weight} ${px}px ${FONT}`; g.textBaseline = "middle"; g.fillStyle = color;
  if (shadow) { g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = px * 0.18; g.shadowOffsetY = px * 0.05; }
  g.fillText(text, pad, c.height / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m), aspect: c.width / c.height, textW: tw / c.height, px, padRatio: pad / c.height };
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
const TILE = Object.assign({ calendar: "#22C55E", checklist: "#8B5CF6", timer: "#EF4444", chart: "#3B82F6" }, CFG.tiles || {});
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
function buildTile(it) {
  const base = new THREE.Color(TILE[it.type] || "#F27A1A");
  const g = new THREE.Group();
  g.add(rbox(2.6, 2.6, 0.62, 0.56, new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, emissive: base, emissiveIntensity: 0.22 })));
  const face = rbox(2.3, 2.3, 0.08, 0.46, new THREE.MeshPhysicalMaterial({ color: base.clone().lerp(WHITE, 0.18), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, emissive: base, emissiveIntensity: 0.15 }));
  face.position.z = 0.29; g.add(face);
  const glyph = GLYPH[it.type](glyphMats(base));
  glyph.group.scale.setScalar(0.56); glyph.group.position.z = 0.42; g.add(glyph.group);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), glowMat(base, 0.42)); halo.position.z = -0.6;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.5), glowMat(base, 0.9)); pool.position.set(0, -1.75, 0.2); pool.rotation.x = -1.1;
  let trace = null;
  if (it.trace != null) { trace = neonTrace(3.25, 3.25, 0.85, 0.022); trace.group.position.z = 0.1; }
  return { group: g, extras: [halo, pool], trace, update: glyph.update };
}
function buildShelf(it) {
  const w = it.width / (it.size / 2.9);
  const g = new THREE.Group();
  g.add(rbox(w, 0.34, 1.9, 0.16, new THREE.MeshPhysicalMaterial({ color: 0xffe2c8, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.3, emissive: 0x8a5a3a, emissiveIntensity: 0.12 })));
  const edge = rbox(w * 0.98, 0.05, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }));
  edge.position.set(0, 0.17, 0.95); g.add(edge);
  return { group: g, extras: [], trace: null, update() {} };
}

// ------------------------------------------------------------------ scheda UI 3D
const CW = 1300, CH = 850, PAD = 70, GAP = 22, CHK = 94;
const ROW_H = { label: 76, title: 130, seg: 140, chips: 116, button: 136 };
const rowH = (r) => (r.type === "checks" ? CHK * r.items.length : ROW_H[r.type]);
function layoutPage(page) { // rettangoli (px del canvas) di ogni riga e di ogni elemento
  let y = PAD; const iw = CW - PAD * 2;
  return page.rows.map((r) => {
    const h = rowH(r), L = { y, h, items: [] };
    if (r.type === "seg") {
      const n = r.items.length, g = 16, bw = (iw - g * (n - 1)) / n;
      r.items.forEach((_, i) => L.items.push({ x: PAD + i * (bw + g), y, w: bw, h: h - 20 }));
    } else if (r.type === "chips") {
      const n = r.items.length, g = 18, bw = (iw - g * (n - 1)) / n;
      r.items.forEach((_, i) => L.items.push({ x: PAD + i * (bw + g), y, w: bw, h: h - 18 }));
    } else if (r.type === "checks") {
      r.items.forEach((_, i) => L.items.push({ x: PAD, y: y + i * CHK, w: iw, h: CHK - 12 }));
    } else L.items.push({ x: PAD, y, w: iw, h: h - 10 });
    y += h + GAP; return L;
  });
}
function hexA(hex, a) { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
const lighten = (hex, k) => "#" + new THREE.Color(hex).lerp(WHITE, k).getHexString();
const darken = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(1 - k).getHexString();
const PALE = "#EAF6CF", PALE_TXT = "#10261A";

function drawCheck(g, cx, cy, s, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = s * 0.22; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(cx - s * 0.45, cy); g.lineTo(cx - s * 0.12, cy + s * 0.32); g.lineTo(cx + s * 0.48, cy - s * 0.35); g.stroke(); g.restore();
}
function drawCross(g, cx, cy, s, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = s * 0.2; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx - s * 0.35, cy - s * 0.35); g.lineTo(cx + s * 0.35, cy + s * 0.35); g.moveTo(cx + s * 0.35, cy - s * 0.35); g.lineTo(cx - s * 0.35, cy + s * 0.35); g.stroke(); g.restore();
}
function withXform(g, cx, cy, scale, rot, alpha, fn) {
  if (alpha <= 0.003 || scale <= 0.003) return;
  g.save(); g.globalAlpha *= clamp01(alpha); g.translate(cx, cy); g.rotate(rot || 0); g.scale(scale, scale); g.translate(-cx, -cy); fn(); g.restore();
}

function drawPage(g, page, L, t, seed) {
  const col = page.color;
  g.clearRect(0, 0, CW, CH);
  // fondo: verde lucido con luce in alto e bordo interno chiaro
  const R = 58;
  rr(g, 0, 0, CW, CH, R);
  const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, lighten(col, 0.1)); bg.addColorStop(1, darken(col, 0.18));
  g.fillStyle = bg; g.fill();
  g.save(); rr(g, 0, 0, CW, CH, R); g.clip();
  const sx = ((t * 0.22 + seed) % 1.8 - 0.4) * CW; // riflesso che scorre sulla superficie
  const sh = g.createLinearGradient(sx - 260, 0, sx + 260, CH * 0.6);
  sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,0.10)"); sh.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH); g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.14)"; rr(g, 1.5, 1.5, CW - 3, CH - 3, R); g.stroke();

  page.rows.forEach((r, ri) => {
    const Lr = L[ri], it0 = Lr.items[0];
    if (r.type === "label") {
      const chrome = r.chrome != null ? spring((t - r.chrome) / 0.5, 0.5) : 0;
      const a = easeOut(prog(t, r.at, 0.35)), dx = (1 - a) * -30 + chrome * 120;
      ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => withXform(g, PAD + 18 + i * 36, Lr.y + 35, spring((t - r.chrome - i * 0.06) / 0.5, 0.45), 0, chrome, () => {
        g.beginPath(); g.arc(PAD + 18 + i * 36, Lr.y + 35, 13, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      }));
      g.save(); g.globalAlpha = a;
      g.beginPath(); g.arc(PAD + 24 + dx, Lr.y + 38, 24, 0, Math.PI * 2); g.fillStyle = PALE; g.fill();
      g.fillStyle = r.dot || "#E8506A"; rr(g, PAD + 11 + dx, Lr.y + 32, 26, 12, 6); g.fill();
      g.font = `600 48px ${FONT}`; g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.fillText(r.text, PAD + 66 + dx, Lr.y + 40);
      g.restore();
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

function buildCard(it) {
  const wpp = worldPerPx(it.y), w = it.width * wpp, h = w * CH / CW, d = w * 0.03, r = w * (58 / CW);
  const root = new THREE.Group(); root.position.copy(worldAt(it.x, it.y));
  const spin = new THREE.Group(); root.add(spin);
  const sideMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(darken(it.pages[0].color, 0.35)), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
  const geo = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: d * 0.35, bevelSize: d * 0.35, bevelSegments: 4, curveSegments: 14 });
  geo.translate(0, 0, -d / 2);
  const slab = new THREE.Mesh(geo, sideMat); slab.castShadow = true; spin.add(slab);
  const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
  const ctx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  face.position.z = d / 2 + d * 0.35 + 0.003; spin.add(face);
  const trace = neonTrace(w + d * 1.6, h + d * 1.6, r + d * 0.8, w * 0.0026); trace.group.position.z = face.position.z; spin.add(trace.group);
  // ombra morbida a terra e pozza di luce calda sotto la scheda
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, w * 0.42), glowMat(0x000000, 0.75, false)); blob.rotation.x = -Math.PI / 2;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, w * 0.5), glowMat(0xff7a2a, 0.35)); pool.rotation.x = -Math.PI / 2;
  scene.add(blob, pool);
  root.visible = false; scene.add(root);
  const layouts = it.pages.map(layoutPage);
  return { it, root, spin, face, ctx, tex, sideMat, trace, blob, pool, layouts, w, h, wpp, base: root.position.clone(),
    pageAt(t) { let k = 0; it.pages.forEach((p, i) => { if (t >= p.from) k = i; }); return k; } };
}

// posizione mondo del centro di un elemento della scheda (bersaglio delle parole che volano)
function cardPoint(cd, pageIdx, row, item) {
  const b = cd.layouts[pageIdx][row].items[item];
  const v = new THREE.Vector3((b.x + b.w / 2) / CW * cd.w - cd.w / 2, cd.h / 2 - (b.y + b.h / 2) / CH * cd.h, 0);
  return cd.face.localToWorld(v);
}

function updateCard(cd, t) {
  const { it } = cd;
  const t0 = it.start, t1 = it.end;
  if (t < t0 || t >= t1) { cd.root.visible = cd.blob.visible = cd.pool.visible = false; return; }
  cd.root.visible = cd.blob.visible = cd.pool.visible = true;
  const lt = t - t0;
  // entrata: sale dal basso inclinata (sopra il girato) e si raddrizza con una molla
  const rise = spring(lt / 1.0, 0.55);
  let y = cd.base.y + (1 - rise) * -cd.h * 2.2 + Math.sin(lt * 1.3) * 0.04;
  let x = cd.base.x, z = 0, sc = 1;
  let rx = (1 - rise) * -0.95 - 0.1 + Math.sin(lt * 0.7) * 0.035, ry = (1 - rise) * 0.35 + Math.sin(lt * 0.45 + 1) * 0.1;
  // rotazioni a 360° tra le pagine
  for (const s of it.spins || []) ry += easeInOut((t - s) / 0.75) * Math.PI * 2;
  // uscita nel tunnel: si rimpicciolisce e si allontana
  let alpha = 1;
  if (it.exit) {
    const e = easeIn((t - it.exit) / 0.75);
    sc = lerp(1, 0.18, e); z = lerp(0, -9, e); alpha = 1 - clamp01((t - it.exit - 0.55) / 0.2);
  }
  cd.root.position.set(x, y, z); cd.root.scale.setScalar(Math.max(1e-4, sc * (alpha > 0 ? 1 : 0)));
  cd.spin.rotation.set(rx, ry, 0);
  // pagina corrente (cambia a metà rotazione, quando la scheda mostra il retro)
  const k = cd.pageAt(t), page = it.pages[k];
  cd.sideMat.color.set(darken(page.color, 0.35));
  drawPage(cd.ctx, page, cd.layouts[k], t, k * 0.37);
  cd.tex.needsUpdate = true;
  // contorni al neon
  let tp = 0, ta = 0;
  for (const tr of it.traces || []) {
    if (t >= tr && t < tr + 2.4) { tp = easeInOut((t - tr) / 0.8); ta = 1 - clamp01((t - tr - 1.9) / 0.5); }
  }
  cd.trace.set(tp, ta * alpha);
  const floorY = cd.base.y - cd.h * 0.5 - 0.5;
  cd.blob.position.set(x, floorY, 0.2); cd.pool.position.set(x, floorY - 0.02, 0.6);
  const vis = rise * alpha * sc;
  cd.blob.material.opacity = 0.7 * vis; cd.pool.material.opacity = 0.35 * vis;
  cd.blob.scale.setScalar(Math.max(1e-4, sc)); cd.pool.scale.setScalar(Math.max(1e-4, sc));
}

// ------------------------------------------------------------------ tunnel di cornici al neon
function buildTunnel(it) {
  const wpp = worldPerPx(H / 2), fw = W * wpp * 0.62, fh = H * wpp * 0.62;
  const g = new THREE.Group(); g.position.copy(worldAt(it.x, it.y)); g.visible = false; scene.add(g);
  const rings = [];
  for (let i = 0; i < 6; i++) { const tr = neonTrace(fw, fh, Math.min(fw, fh) * 0.12, 0.03); tr.set(1, 0); g.add(tr.group); rings.push(tr); }
  return { it, g, rings };
}
function updateTunnel(tn, t) {
  const { it } = tn;
  if (t < it.start || t >= it.end) { tn.g.visible = false; return; }
  tn.g.visible = true;
  const lt = t - it.start, inA = easeOut(lt / 0.4), outA = 1 - clamp01((t - (it.end - 0.4)) / 0.4);
  tn.rings.forEach((r, i) => {
    const z = -30 + ((lt * 11 + i * 7) % 40); // le cornici vengono verso la camera, lungo il suo asse
    const k = z / camera.position.z;
    r.group.position.set(-tn.g.position.x * k, (camera.position.y - tn.g.position.y) * k, z);
    r.group.lookAt(camera.position);
    const fade = clamp01((z + 30) / 8) * (1 - clamp01((z - 2) / 5));
    r.set(1, fade * inA * outA);
  });
}

// ------------------------------------------------------------------ tasto 3D + cursore
function cursorMesh(size) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0, -1.0); s.lineTo(0.27, -0.76); s.lineTo(0.45, -1.13); s.lineTo(0.6, -1.06); s.lineTo(0.43, -0.7); s.lineTo(0.78, -0.7); s.closePath();
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  const white = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 }));
  const out = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.09, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.6 }));
  out.position.z = -0.05; white.castShadow = true;
  g.add(out, white); g.scale.setScalar(size); return g;
}
function buildKeycap(it) {
  const wpp = worldPerPx(it.y), w = it.width * wpp, h = w * 0.3, d = h * 0.32, r = h * 0.32;
  const root = new THREE.Group(); root.position.copy(worldAt(it.x, it.y)); root.visible = false; scene.add(root);
  const tilt = new THREE.Group(); root.add(tilt);
  const geo = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: d * 0.4, bevelSize: d * 0.4, bevelSegments: 5, curveSegments: 14 });
  geo.translate(0, 0, -d / 2);
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0xf2efe9, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const cap = new THREE.Mesh(geo, capMat); cap.castShadow = true; tilt.add(cap);
  const label = textPlane(it.text, { px: 150, weight: 800, color: "#111111", shadow: false });
  const lh = h * 0.62; label.mesh.scale.set(lh * label.aspect, lh, 1); label.mesh.position.z = d / 2 + d * 0.4 + 0.004; tilt.add(label.mesh);
  const trace = neonTrace(w + d * 1.2, h + d * 1.2, r + d * 0.6, w * 0.004); trace.group.position.z = label.mesh.position.z; tilt.add(trace.group);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, h * 2.2), glowMat(0x000000, 0.6, false)); shadow.position.set(0, -h * 0.15, -d * 1.4); tilt.add(shadow);
  const cur = cursorMesh(h * 0.55); root.add(cur);
  return { it, root, tilt, cap, capMat, trace, cur, w, h, d, shadow };
}
function updateKeycap(k, t) {
  const { it } = k;
  if (t < it.start || t >= it.end) { k.root.visible = false; return; }
  k.root.visible = true;
  const lt = t - it.start, s = spring(lt / 0.8, 0.5);
  k.root.scale.setScalar(Math.max(1e-4, s));
  k.tilt.rotation.set(-0.55 + Math.sin(lt * 0.8) * 0.04, 0.22 + Math.sin(lt * 0.5) * 0.06, 0.06);
  const press = t >= it.click ? Math.exp(-(t - it.click) * 9) * Math.sin(Math.min(Math.PI, (t - it.click) * 14)) : 0;
  k.tilt.position.z = -press * k.d * 0.9;
  // il cursore arriva dall'alto a destra e clicca sul bordo destro del tasto
  const a = easeInOut((t - (it.click - 0.75)) / 0.65);
  const tx = k.w * 0.42, ty = -k.h * 0.12;
  k.cur.position.set(lerp(k.w * 1.3, tx, a), lerp(k.h * 2.6, ty, a), k.d * 2.2);
  k.cur.visible = t >= it.click - 0.75;
  k.cur.scale.setScalar(k.h * 0.55 * (1 - press * 0.25));
  k.cur.rotation.set(-0.3, 0.15, 0.1);
  const tp = easeInOut((t - it.click - 0.05) / 0.7);
  k.trace.set(tp, 1);
  k.capMat.emissive.set(NEON); k.capMat.emissiveIntensity = press * 0.6;
}

// ------------------------------------------------------------------ didascalie 3D (parole che arrivano sfalsate)
function buildWords(it) {
  const wpp = worldPerPx(it.y), hh = it.px * 1.45 * wpp;
  const words = it.words.map((w, i) => {
    const tp = textPlane(w.text, { px: 96, weight: 600 });
    tp.mesh.scale.set(hh * tp.aspect, hh, 1); tp.mesh.visible = false; scene.add(tp.mesh);
    return Object.assign({}, w, tp, { wW: hh * tp.textW, seed: hash(i + it.start * 7) });
  });
  const space = it.px * 0.28 * wpp, pad = hh * words[0].padRatio;
  const total = words.reduce((s, w) => s + w.wW, 0) + space * (words.length - 1);
  const c = worldAt(it.x, it.y);
  let x = c.x - total / 2;
  for (const w of words) { w.home = new THREE.Vector3(x + w.wW / 2, c.y, 0.8); x += w.wW + space; }
  return { it, words, hh, pad };
}
function updateWords(wd, t, cards) {
  const { it } = wd;
  for (const w of wd.words) {
    if (t < it.start || t >= it.end || t < w.at - 0.05) { w.mesh.visible = false; continue; }
    const s = spring((t - w.at + 0.05) / 0.55, 0.5), out = 1 - clamp01((t - (it.end - 0.15)) / 0.15);
    const off = (w.seed - 0.5) * wd.hh * 2.2; // le parole arrivano a quote diverse e si allineano
    let p = w.home.clone(); p.y += (1 - s) * off; p.x += (1 - s) * (w.seed - 0.5) * wd.hh;
    let sc = 1, alpha = clamp01((t - w.at + 0.05) / 0.12) * out;
    if (w.fly) { // la parola si stacca e vola dentro la scheda, dove diventa un chip
      const cd = cards[w.fly.card];
      const f = easeInOut((t - w.fly.t) / 0.4);
      if (f > 0) {
        const tgt = cardPoint(cd, w.fly.page, w.fly.row, w.fly.item); tgt.z += 0.3;
        p.lerp(tgt, f); sc = lerp(1, 0.8, f); alpha *= 1 - clamp01((f - 0.75) / 0.25);
        p.y += Math.sin(f * Math.PI) * wd.hh * 0.9;
      }
    }
    w.mesh.visible = alpha > 0.003;
    w.mesh.position.copy(p);
    w.mesh.scale.set(wd.hh * w.aspect * sc, wd.hh * sc, 1);
    w.mesh.material.opacity = alpha;
  }
}

// ------------------------------------------------------------------ testo grande
function buildText(it) {
  const wpp = worldPerPx(it.y), hh = it.px * 1.45 * wpp;
  const tp = textPlane(it.text, { px: 220, weight: 800, color: it.color || "#ffffff" });
  tp.mesh.position.copy(worldAt(it.x, it.y)); tp.mesh.position.z = 0.6; tp.mesh.visible = false; scene.add(tp.mesh);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(hh * tp.aspect * 1.6, hh * 1.8), glowMat(NEON, 0.35));
  glow.position.copy(tp.mesh.position); glow.position.z = 0.2; glow.visible = false; scene.add(glow);
  return { it, tp, hh, glow };
}
function updateText(x, t) {
  const { it, tp, hh, glow } = x;
  const on = t >= it.start && t < it.end;
  tp.mesh.visible = glow.visible = on; if (!on) return;
  const s = spring((t - it.start) / 0.7, 0.4), out = 1 - easeIn((t - (it.end - 0.25)) / 0.25);
  const k = Math.max(1e-4, s * out);
  tp.mesh.scale.set(hh * tp.aspect * k, hh * k, 1);
  tp.mesh.rotation.z = (1 - s) * 0.25;
  glow.scale.setScalar(Math.max(1e-4, k)); glow.material.opacity = 0.35 * clamp01(s) * out;
}

// ------------------------------------------------------------------ polvere nel palco
const DUST_N = 260;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST_N * 3);
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({ color: 0xffcf9e, size: 3, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
const dust = new THREE.Points(dustGeo, dustMat); scene.add(dust);
function stageAlpha(t) {
  let a = 0;
  for (const [s, e] of CFG.stages || []) a = Math.max(a, Math.min(easeOut((t - s) / 0.6), 1 - clamp01((t - (e - 0.5)) / 0.5)));
  return clamp01(a);
}

// ------------------------------------------------------------------ costruzione
const cards = {}, tiles = [], others = [];
function buildAll() {
for (const it of CFG.items) {
  if (it.type === "card") cards[it.id] = buildCard(it);
}
for (const it of CFG.items) {
  if (it.type === "card") continue;
  if (it.type === "tunnel") others.push(["tunnel", buildTunnel(it)]);
  else if (it.type === "keycap") others.push(["keycap", buildKeycap(it)]);
  else if (it.type === "words") others.push(["words", buildWords(it)]);
  else if (it.type === "text") others.push(["text", buildText(it)]);
  else {
    const holder = new THREE.Group();
    const unitAt = (x, y, size) => (size * worldPerPx(y)) / 2.9;
    holder.position.copy(worldAt(it.x, it.y)); holder.scale.setScalar(unitAt(it.x, it.y, it.size));
    const built = it.type === "shelf" ? buildShelf(it) : buildTile(it);
    holder.add(built.group);
    for (const x of built.extras) holder.add(x);
    if (built.trace) holder.add(built.trace.group);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.3, transparent: true });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), shadowMat); floor.position.z = -0.9; floor.receiveShadow = true;
    if (it.floor !== false && it.type !== "shelf") holder.add(floor);
    holder.visible = false; scene.add(holder);
    const from = { p: holder.position.clone(), s: holder.scale.x };
    const to = it.to ? { p: worldAt(it.to.x, it.to.y), s: unitAt(it.to.x, it.to.y, it.to.size) } : null;
    tiles.push({ it, built, holder, shadowMat, from, to, seed: hash(tiles.length + 3), extraOpacity: built.extras.map((x) => x.material.opacity) });
  }
}
  tiles.forEach((T) => { if (T.it.to) T.to.t0 = T.it.to.t; });
}

function updateTile(T, t) {
  const { it, built, holder, shadowMat, seed, extraOpacity, from, to } = T;
  const t0 = it.start + (it.delay || 0);
  if (t < t0 || t >= it.end) { holder.visible = false; return; }
  holder.visible = true;
  const lt = t - t0, out = 1 - easeIn((t - (it.end - 0.28)) / 0.28), g = built.group;
  if (to) { const m = easeInOut((t - to.t0) / 0.7); holder.position.lerpVectors(from.p, to.p, m); holder.scale.setScalar(lerp(from.s, to.s, m)); }
  if (it.type === "shelf") { const k = Math.max(1e-4, out); g.scale.set(Math.max(1e-4, spring(lt / 0.8, 0.55)) * k, k, k); g.rotation.x = 0.18; return; }
  const s = Math.max(1e-4, spring(lt / 0.95, 0.4) * out);
  g.scale.setScalar(s);
  g.position.y = (1 - easeOut(lt / 0.6)) * -0.9 + Math.sin(lt * 1.9 + seed * 6) * 0.05;
  g.rotation.y = -0.85 * (1 - easeOut(lt / 1.3)) + Math.sin(lt * 0.9 + seed * 6) * 0.2 + (it.yaw || 0);
  g.rotation.x = 0.08 + Math.sin(lt * 1.3 + seed) * 0.04;
  g.rotation.z = (1 - spring(lt / 0.9, 0.35)) * 0.3;
  shadowMat.opacity = 0.3 * clamp01(s);
  built.extras.forEach((x, i) => { x.material.opacity = extraOpacity[i] * clamp01(s); });
  if (built.trace) {
    const tp = easeInOut((t - it.trace) / 0.8), ta = 1 - clamp01((t - it.trace - 1.6) / 0.5);
    built.trace.set(tp, ta * clamp01(s)); built.trace.group.scale.setScalar(s); built.trace.group.position.y = g.position.y;
  }
  built.update(lt);
}

function renderAt(t) {
  key.position.set(6 + Math.sin(t * 0.6) * 3.5, 9, 8);
  key.target.position.set(0, 0, 0);
  const sa = stageAlpha(t);
  under.intensity = 60 * sa;
  dustMat.opacity = 0.55 * sa; dust.visible = sa > 0.01;
  if (dust.visible) {
    for (let i = 0; i < DUST_N; i++) {
      const y = ((hash(i * 3 + 1) * 14 + t * (0.12 + hash(i) * 0.15)) % 14) - 7;
      dustPos[i * 3] = (hash(i * 3) - 0.5) * 26 + Math.sin(t * 0.3 + i) * 0.2;
      dustPos[i * 3 + 1] = y; dustPos[i * 3 + 2] = hash(i * 3 + 2) * 12 - 9;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }
  for (const id in cards) updateCard(cards[id], t);
  scene.updateMatrixWorld(true);
  for (const T of tiles) updateTile(T, t);
  for (const [kind, o] of others) {
    if (kind === "tunnel") updateTunnel(o, t);
    else if (kind === "keycap") updateKeycap(o, t);
    else if (kind === "words") updateWords(o, t, cards);
    else if (kind === "text") updateText(o, t);
  }
  renderer.render(scene, camera);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
// i testi vengono disegnati su canvas: prima si caricano i pesi del font, poi si costruisce la scena
Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 64px ${FONT}`))).catch(() => {}).finally(() => {
  buildAll();
  renderer.compileAsync(scene, camera).then(() => { renderAt(0); window.__stageReady && window.__stageReady(); });
});
