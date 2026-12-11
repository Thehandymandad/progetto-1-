// BLOCCO "laptop": portatile 3D in alluminio che sale nel palco chiuso, apre lo schermo sulla cerniera e mostra
// uno schermo desktop a tutto schermo (con barra dei menu in alto). Stessi parametri del blocco "window"
// (app, type, text, send, reply, zoom, focus, cursor…), più:
//   "open": parola in cui si apre lo schermo (default: appena atterrato)   "color": "silver" | "space" (grigio siderale)
// { "block":"laptop", "app":"dashboard", "at":"portatile", "zoom":"fatturato", "until":"poi" }
// La base è corta e il gruppo è scalato (0.86) perché la parte vicina alla camera resti intera nel palco.
import * as THREE from 'three';
import { lin, eio, eout, mix, clamp, rrShape, shapeGeoUV, phys, canvasTex } from '../../core/util.js';
import { prepDesk, paintDesk } from './desk.js';
import { spring, text, F, glyph, rr } from './kit.js';
import { shadowTex } from './window.js';

let count = 0;
// direzione d'entrata ±1: solo un "dir" numerico conta (una stringa, es. la cartella del terminale, si ignora)
const entryDir = (v, n) => (typeof v === 'number' && v !== 0 ? Math.sign(v) : n % 2 ? -1 : 1);
const SW = 860, SH = 540;            // schermo (unità palco)
const LW = SW + 44, LH = SH + 54;     // coperchio
const BW = SW + 64, BD = 400;         // base
const MENU = 36;                      // barra dei menu (px canvas)
const CLOSED = Math.PI / 2 - 0.02, OPEN = -0.16;

function keyboardTex() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const x = cv.getContext('2d');
  x.fillStyle = '#121316'; x.fillRect(0, 0, 1024, 400);
  const rows = [14, 14, 13, 12, 11]; const kw = 1024 / 14.6, kh = 64;
  rows.forEach((n, r) => {
    const tot = n * kw; let X = (1024 - tot) / 2 - (r === 0 ? 0 : 0);
    for (let i = 0; i < n; i++) {
      let w = kw; if (r === 4 && i === 5) w = kw * 4.2;
      x.fillStyle = '#26282c'; x.beginPath(); x.roundRect(X + 4, 14 + r * (kh + 12), w - 8, kh, 9); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(X + 8, 16 + r * (kh + 12), w - 16, 3);
      X += w; if (r === 4 && i === 5) i += 3;
    }
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export default {
  name: 'laptop', stage: true, lead: 0.1, exit: 0.32,
  prepare(c, s, r) {
    const open = c.span(r.open, s.at?.i); const tOpen = open ? open[0] - 0.05 : s.t0 + 0.42;
    // gli eventi dello schermo partono a schermo aperto: sposto t0 per i tempi automatici
    const d = prepDesk(c, { ...s, t0: tOpen + 0.45 }, r);
    c.sfx('thud', s.t0 + 0.34, 0.7); c.sfx('swoosh', tOpen, 0.5); c.sfx('click', tOpen + 0.55, 0.5);
    return { ...d, tOpen, dir: entryDir(r.dir, count++) };
  },
  build(c, r, d) {
    const { st, scr, dir, tOpen } = d;
    const metal = r.color === 'space' ? 0x55585e : 0xb8bcc3;
    const al = phys(metal, { metalness: 0.88, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.25 });
    const root = c.group(); const g = new THREE.Group(); root.add(g);
    // base (si allunga verso la camera, superficie superiore a y = 0)
    const base = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(BW, BD, 26), { depth: 14, bevelEnabled: true, bevelThickness: 4, bevelSize: 4, bevelSegments: 3, curveSegments: 14 }), al);
    base.rotation.x = -Math.PI / 2; base.position.set(0, -18, BD / 2); g.add(base);
    const kb = new THREE.Mesh(new THREE.PlaneGeometry(BW - 110, 190), new THREE.MeshStandardMaterial({ map: keyboardTex(), roughness: 0.7 }));
    kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.6, 26 + 95); g.add(kb);
    const tp = new THREE.Mesh(shapeGeoUV(rrShape(330, 150, 16), 330, 150), phys(metal, { metalness: 0.7, roughness: 0.18 }));
    tp.rotation.x = -Math.PI / 2; tp.position.set(0, 0.8, 26 + 190 + 100); g.add(tp);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.4, BD * 1.6), new THREE.MeshBasicMaterial({ map: shadowTex(THREE), transparent: true, opacity: 0.6, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(0, -26, BD / 2); g.add(sh);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, SW - 60, 20), phys(0x1c1d20, { metalness: 0.6, roughness: 0.4 }));
    hinge.rotation.z = Math.PI / 2; hinge.position.set(0, -4, 2); g.add(hinge);
    // coperchio con perno sulla cerniera
    const lid = new THREE.Group(); lid.position.set(0, -2, 4); g.add(lid);
    const shell = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(LW, LH, 26), { depth: 8, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 3, curveSegments: 14 }), al);
    shell.position.set(0, LH / 2, -11); lid.add(shell);
    const bez = new THREE.Mesh(shapeGeoUV(rrShape(LW - 8, LH - 8, 22), LW, LH), new THREE.MeshBasicMaterial({ color: 0x050506 })); bez.position.set(0, LH / 2, 0.6); lid.add(bez);
    const S = canvasTex(Math.round(SW * 1.25), Math.round(SH * 1.25)); const P = { ctx: S.ctx, w: S.cv.width, h: S.cv.height };
    const scr3 = new THREE.Mesh(shapeGeoUV(rrShape(SW, SH, 12), SW, SH), new THREE.MeshBasicMaterial({ map: S.tex, toneMapped: false })); scr3.position.set(0, LH / 2 + 6, 1.2); lid.add(scr3);
    const cam = new THREE.Mesh(new THREE.CircleGeometry(4, 16), new THREE.MeshBasicMaterial({ color: 0x1a2230 })); cam.position.set(0, LH - 12, 1.3); lid.add(cam);
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, roughness: 0.05, clearcoat: 1 })); sheen.position.set(0, LH / 2 + 6, 1.8); lid.add(sheen);
    const [u0, v0] = r.pos || [540, 650]; const sc = r.scale ?? 0.86;
    const menu = (x, W) => {
      x.fillStyle = scr.dark ? 'rgba(20,20,22,0.96)' : 'rgba(236,236,238,0.97)'; x.fillRect(0, 0, W, MENU);
      const col = scr.dark ? '#e6e6e8' : '#1d1d1f';
      x.fillStyle = col; x.beginPath(); x.arc(26, MENU / 2, 8, 0, 7); x.fill();
      let X = 50; X += text(x, st.menuApp || appName(scr, st), X, MENU / 2 + 1, 20, col, { weight: 700 }) + 26;
      ['File', 'Modifica', 'Vista', 'Finestra', 'Aiuto'].forEach(m => { X += text(x, m, X, MENU / 2 + 1, 20, col, { weight: 500 }) + 24; });
      text(x, st.menuClock || 'gio 11 dic  09:41', W - 22, MENU / 2 + 1, 20, col, { weight: 500, align: 'right' });
      glyph(x, 'search', W - 210, MENU / 2, 18, col, 2.4);
    };
    return {
      update(t) {
        const ok = lin(t, tOpen, tOpen + 0.7); const open = spring(ok, 0.6);
        const zk = paintDesk(P, scr, st, t, { radius: 14, top: MENU, under: (x, W) => menu(x, W), accent: d.accent });
        const lit = clamp((ok - 0.35) / 0.4); if (lit < 1) { const x = P.ctx; x.fillStyle = `rgba(0,0,0,${1 - eout(lit)})`; x.fillRect(0, 0, P.w, P.h); }
        S.tex.needsUpdate = true;
        const k = lin(t, c.t0, c.t0 + 0.45), out = eio(lin(t, c.tOut, c.tOut + 0.32)); const fl = 1 - 0.85 * zk;
        lid.rotation.x = mix(CLOSED, OPEN, open) + out * 0.5;
        const u = u0 + dir * out * 120 + Math.sin(t * 1.3) * 4 * fl, v = mix(v0 + 1000, v0, spring(k, 0.9)) + out * 1150 + Math.sin(t * 2) * 7 * fl;
        c.place(root, u, v, 0);
        g.rotation.set(mix(0.9, 0.3, eout(k)) * mix(1, 0.6, zk) + 0.015 * Math.sin(t * 2) * fl + out * 0.3, dir * (mix(0.7, 0.14, eout(k)) + 0.03 * Math.sin(t * 1.2) + out * 0.4) * fl, dir * mix(0.15, 0, eout(k)) * fl);
        root.scale.setScalar(sc * c.S);
      },
    };
  },
};
function appName(scr, st) {
  const N = { browser: 'Browser', sheet: 'Fogli', doc: 'Documenti', code: 'Editor', terminal: 'Terminale', mail: 'Mail', chat: 'Chat', notion: 'Note', kanban: 'Bacheca', dashboard: 'Analisi', calendar: 'Calendario', files: 'Finder', automation: 'Automazioni', ai_desktop: st.brand || 'Assistente', video_editor: 'Montaggio', crm: 'CRM', funnel: 'Analisi', invoice: 'Fatture' };
  return N[scr.name] || scr.name;
}
