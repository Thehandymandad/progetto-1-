// Icone 3D procedurali (three.js) per HyperFrames.
// Ogni frame è funzione pura del tempo t (evento hf-seek): nessun clock, nessun random non seminato.
// Legge window.__ICONS = { W, H, colors:{...}, items:[{type,start,end,x,y,size,delay}] }
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CFG = window.__ICONS;
const { W, H } = CFG;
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
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // riflessi morbidi da "studio"
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
camera.position.set(0, 2.0, 14);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();

// Luci: key calda con ombra morbida, rim fredda, fill emisferica bassa
scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x20160c, 0.35));
const key = new THREE.DirectionalLight(0xffe0bf, 3.0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 7;
key.shadow.bias = -0.0004;
const sc = key.shadow.camera;
sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 0.5; sc.far = 60;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x7cc8ff, 2.4);
rim.position.set(-7, 4, -6);
scene.add(rim);

// --- materiali ---
const mat = {
  paper: new THREE.MeshPhysicalMaterial({ color: C.paper, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
  accent: new THREE.MeshPhysicalMaterial({ color: C.accent, roughness: 0.33, clearcoat: 1, clearcoatRoughness: 0.2, emissive: C.accent, emissiveIntensity: 0.08 }),
  accent2: new THREE.MeshPhysicalMaterial({ color: C.accent2, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.22 }),
  ink: new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.5, clearcoat: 0.4 }),
  muted: new THREE.MeshStandardMaterial({ color: C.muted, roughness: 0.6 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.45, metalness: 0.9 }),
};
const rbox = (w, h, d, r, m) => {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
  mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
};

// --- easing / molle (funzioni pure) ---
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const spring = (x, damp = 0.42) => { // molla sottosmorzata: 0 -> 1 con rimbalzo naturale
  if (x <= 0) return 0;
  const w = 13, z = damp;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
};
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInCubic = (x) => Math.pow(clamp01(x), 3);

// --- costruttori di icone: ritornano {group, update(lt)} ---
function checkShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.17, 0.0); s.lineTo(-0.06, -0.12); s.lineTo(0.2, 0.16); s.lineTo(0.15, 0.21);
  s.lineTo(-0.06, -0.02); s.lineTo(-0.12, 0.05); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3 });
  g.center(); return g;
}
const CHECK_GEO = checkShape();

const BUILD = {
  calendar() {
    const g = new THREE.Group();
    g.add(rbox(2.0, 1.9, 0.42, 0.14, mat.paper));
    const head = rbox(2.04, 0.56, 0.5, 0.14, mat.accent); head.position.y = 0.7; g.add(head);
    for (const x of [-0.52, 0.52]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 16, 40), mat.metal);
      ring.position.set(x, 1.0, 0); ring.rotation.y = Math.PI / 2; ring.castShadow = true; g.add(ring);
    }
    const days = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const hl = r === 1 && c === 2;
      const d = rbox(0.32, 0.24, 0.08, 0.04, hl ? mat.accent : mat.muted);
      d.position.set(-0.62 + c * 0.41, 0.12 - r * 0.36, 0.22); g.add(d); if (hl) days.push(d);
    }
    return { group: g, update(lt) { // il giorno evidenziato "salta fuori" dal calendario
      const p = spring((lt - 0.55) / 0.9, 0.35);
      days[0].position.z = 0.22 + p * 0.22; days[0].scale.setScalar(1 + p * 0.25);
    } };
  },
  checklist() {
    const g = new THREE.Group();
    g.add(rbox(1.7, 2.15, 0.24, 0.12, mat.accent2));
    const sheet = rbox(1.42, 1.82, 0.06, 0.04, mat.paper); sheet.position.set(0, -0.08, 0.14); g.add(sheet);
    const clip = rbox(0.72, 0.3, 0.22, 0.08, mat.ink); clip.position.set(0, 1.02, 0.12); g.add(clip);
    const checks = [];
    for (let i = 0; i < 3; i++) {
      const y = 0.45 - i * 0.5;
      const box = rbox(0.3, 0.3, 0.08, 0.05, mat.muted); box.position.set(-0.42, y, 0.2); g.add(box);
      const line = rbox(0.62, 0.11, 0.05, 0.04, mat.muted); line.position.set(0.24, y, 0.19); g.add(line);
      const ck = new THREE.Mesh(CHECK_GEO, mat.accent); ck.castShadow = true;
      ck.position.set(-0.42, y + 0.02, 0.3); ck.scale.setScalar(1.6); g.add(ck); checks.push(ck);
    }
    return { group: g, update(lt) { // le spunte arrivano una dopo l'altra
      checks.forEach((ck, i) => { const p = spring((lt - 0.45 - i * 0.28) / 0.8, 0.38); ck.scale.setScalar(Math.max(1e-4, p * 1.6)); });
    } };
  },
  timer() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.36, 72), mat.paper);
    body.rotation.x = Math.PI / 2; body.castShadow = true; g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 24, 96), mat.accent); ring.castShadow = true; g.add(ring);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 32), mat.accent2);
    btn.position.y = 1.28; btn.castShadow = true; g.add(btn);
    const crown = rbox(0.5, 0.14, 0.24, 0.05, mat.accent2); crown.position.y = 1.47; g.add(crown);
    for (let i = 0; i < 12; i++) {
      const tk = rbox(0.05, i % 3 ? 0.1 : 0.18, 0.04, 0.01, mat.ink);
      const a = (i / 12) * Math.PI * 2; tk.position.set(Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.2); tk.rotation.z = -a; g.add(tk);
    }
    const pivot = new THREE.Group(); pivot.position.z = 0.24; g.add(pivot);
    const hand = rbox(0.07, 0.68, 0.05, 0.02, mat.accent); hand.position.y = 0.3; pivot.add(hand);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 24), mat.ink);
    cap.rotation.x = Math.PI / 2; cap.position.z = 0.26; g.add(cap);
    return { group: g, update(lt) { pivot.rotation.z = -lt * 2.4; btn.position.y = 1.28 - Math.max(0, Math.sin(lt * 9)) * (lt < 0.7 ? 0.06 : 0); } };
  },
  chart() {
    const g = new THREE.Group();
    const base = rbox(2.3, 0.14, 1.0, 0.06, mat.ink); base.position.y = -0.9; g.add(base);
    const mk = (m, x) => { const p = new THREE.Group(); p.position.set(x, -0.83, 0); const b = rbox(0.68, 1, 0.68, 0.1, m); b.position.y = 0.5; p.add(b); g.add(p); return p; };
    const b1 = mk(mat.muted, -0.5), b2 = mk(mat.accent, 0.5);
    const arrow = new THREE.Group();
    const shaft = rbox(0.12, 0.5, 0.12, 0.05, mat.accent2); arrow.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 32), mat.accent2); tip.position.y = 0.38; tip.castShadow = true; arrow.add(tip);
    g.add(arrow);
    return { group: g, update(lt) { // la seconda barra raddoppia
      b1.scale.y = Math.max(1e-3, 0.85 * spring(lt / 0.7, 0.6));
      const p = spring((lt - 0.35) / 0.9, 0.4); b2.scale.y = Math.max(1e-3, 0.85 + 0.95 * p);
      arrow.position.set(0.5, -0.83 + 1.8 * p + 0.45, 0); arrow.scale.setScalar(Math.max(1e-3, clamp01(p)));
    } };
  },
};

// --- posizionamento: px dello schermo -> mondo (piano z=0) ---
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
function worldAt(px, py) {
  ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, -(py / H) * 2 + 1), camera);
  const v = new THREE.Vector3(); ray.ray.intersectPlane(plane, v); return v;
}
function worldPerPx(py) { return (worldAt(W / 2 + 50, py).x - worldAt(W / 2 - 50, py).x) / 100; }

const ICONS = CFG.items.map((it, idx) => {
  const built = BUILD[it.type]();
  const holder = new THREE.Group(); // posizione + ombra; "built.group" rimbalza dentro
  const center = worldAt(it.x, it.y);
  holder.position.copy(center);
  const unit = (it.size * worldPerPx(it.y)) / 2.2; // 2.2 = ingombro dell'icona in unità
  holder.scale.setScalar(unit);
  holder.add(built.group);
  // Catcher d'ombra DIETRO l'icona (rivolto alla camera): la luce key proietta una drop shadow
  // reale e morbida sul girato o sullo sfondo, valida in qualsiasi punto dello schermo.
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.3, transparent: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), shadowMat);
  floor.position.z = -0.75; floor.receiveShadow = true;
  if (it.floor !== false) holder.add(floor);
  holder.visible = false; scene.add(holder);
  const seed = ((idx * 2654435761) % 1000) / 1000; // fase seminata per indice
  return { it, built, holder, floor, shadowMat, seed };
});

function renderAt(t) {
  key.position.set(6 + Math.sin(t * 0.6) * 3.5, 9, 8); // la luce scorre: riflessi che si muovono sul clearcoat
  key.target.position.set(0, 0, 0);
  for (const I of ICONS) {
    const { it, built, holder, shadowMat, seed } = I;
    const t0 = it.start + (it.delay || 0);
    if (t < t0 || t >= it.end) { holder.visible = false; continue; }
    holder.visible = true;
    const lt = t - t0;
    const out = 1 - easeInCubic((t - (it.end - 0.28)) / 0.28); // uscita più rapida dell'entrata
    const s = Math.max(1e-4, spring(lt / 0.95, 0.4) * out);
    const g = built.group;
    g.scale.setScalar(s);
    g.position.y = (1 - easeOutCubic(lt / 0.6)) * -0.9 + Math.sin(lt * 1.9 + seed * 6) * 0.05;
    g.rotation.y = -0.95 * (1 - easeOutCubic(lt / 1.3)) + Math.sin(lt * 0.9 + seed * 6) * 0.22 + (it.yaw || 0);
    g.rotation.x = 0.1 + Math.sin(lt * 1.3 + seed) * 0.04;
    g.rotation.z = (1 - spring(lt / 0.9, 0.35)) * 0.35;
    shadowMat.opacity = 0.3 * clamp01(s);
    built.update(lt);
  }
  renderer.render(scene, camera);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
renderer.compileAsync(scene, camera).then(() => { renderAt(0); window.__iconsReady && window.__iconsReady(); });
