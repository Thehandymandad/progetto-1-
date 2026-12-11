// BLOCCO "window": finestra desktop stile macOS (lastra scura spessa, barra con semafori, ombra) con un'app animata.
// scenes.json:
//   { "block":"window", "app":"terminal", "at":"terminale", "type":"npm..automazione", "text":"npm run automazione",
//     "zoom":"fatto", "focus":"done", "cursor":true, "enter":"rise", "until":"poi" }
// app    = schermo desktop in blocks/desktop/screens/ (browser, sheet, doc, code, terminal, mail, chat, notion, kanban,
//          dashboard, calendar, files, automation, ai_desktop, video_editor, crm, funnel, invoice)
// type   = parole durante le quali si digita "text" (senza type: digitazione automatica se lo schermo ha un testo)
// send   = parola dell'invio/Invio (default: subito dopo la digitazione)
// zoom   = parola (o "a..b") in cui la finestra si raddrizza e il contenuto ingrandisce sulla zona "focus"
//          (nome di un punto dello schermo, es. "send", oppure [fx,fy] 0..1). zoomScale (default 1.6), zoomOut.
// cursor = true (clic sull'azione principale) | {"at":"parola","to":"nome"|[fx,fy]} | lista di clic
// enter  = "rise" (dal basso con rotazione 3D, default) | "scale" (molla di scala) | "none" (già in scena: continua
//          la finestra della scena prima, senza entrata). w,h = misura (default 920x600)
// pos [u,v] e scale come gli altri blocchi. La finestra resta sempre intera con >= 40 u di margine.
import * as THREE from 'three';
import { lin, eio, eout, mix, back, clamp } from '../../core/util.js';
import { makeWindow } from '../../core/devices.js';
import { prepDesk, paintDesk } from './desk.js';
import { spring } from './kit.js';

let count = 0;
// ultima finestra preparata (per i blocchi che la continuano, es. voice_command)
export const LAST = { dir: 1, r: null };
// direzione d'entrata ±1: solo un "dir" numerico conta (una stringa, es. la cartella del terminale, si ignora)
const entryDir = (v, n) => (typeof v === 'number' && v !== 0 ? Math.sign(v) : n % 2 ? -1 : 1);
let _shadow = null;
// ombra morbida condivisa (rettangolo arrotondato sfocato)
export function shadowTex(THREE_) {
  if (_shadow) return _shadow;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const x = cv.getContext('2d');
  x.filter = 'blur(26px)'; x.fillStyle = 'rgba(0,0,0,1)'; x.beginPath(); x.roundRect(70, 70, 372, 220, 40); x.fill();
  const t = new THREE_.CanvasTexture(cv); t.userData.shared = true; return (_shadow = t);
}

export default {
  name: 'window', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const d = prepDesk(c, s, r);
    if (r.enter !== 'none') c.sfx('thud', s.t0 + 0.34, 0.7);
    const dir = entryDir(r.dir, count++); if (!r._inner) { LAST.dir = dir; LAST.r = r; }
    return { ...d, dir };
  },
  build(c, r, d) {
    const { st, scr, dir } = d;
    const ww = r.w ?? 920, wh = r.h ?? 600;
    const Wn = makeWindow({ w: ww, h: wh, r: 26, frame: scr.dark ? 0x15181e : 0x22262e, res: 1.25 });
    const g = c.group(); g.add(Wn.g);
    // ombra sotto la lastra
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(ww * 1.45, wh * 1.5), new THREE.MeshBasicMaterial({ map: shadowTex(THREE), transparent: true, opacity: 0.55, depthWrite: false }));
    sh.position.set(0, -34, -46); Wn.g.add(sh);
    // riflesso lucido sul vetro
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, roughness: 0.06, metalness: 0, clearcoat: 1 }));
    sheen.position.z = 1.6; Wn.g.add(sheen);
    const [u0, v0] = r.pos || [540, 520]; const sc = r.scale ?? 1.0;
    // scala massima che tiene la finestra intera (u 40..1040, v 40..1000) con 30 u di aria in più
    const fit = Math.min(1, (1000 - 60) / (ww + 34) / sc, (960 - 60) / (wh + 34) / sc);
    const mode = r.enter || 'rise';
    return {
      Wn, g,
      update(t) {
        const zk = paintDesk(Wn, scr, st, t, { accent: d.accent }); Wn.tex.needsUpdate = true;
        const k = mode === 'none' ? 1 : lin(t, c.t0, c.t0 + 0.45), out = eio(lin(t, c.tOut, c.tOut + 0.3));
        const fl = 1 - zk * 0.9;                       // durante lo zoom la finestra si raddrizza
        let u = mix(u0, 540, zk), v = mix(v0, 520, zk), s = sc * mix(fit, 1, 1 - zk), rx, ry, rz;
        if (mode === 'scale') {
          s *= mix(0.55, 1, spring(k, 1.4)) * (1 - 0.45 * out);
          rx = mix(-0.35, -0.08, eout(k)); ry = dir * mix(0.45, 0.1, eout(k)); rz = 0;
          v += out * 160;
        } else {
          v = mix(v + 1000, v, spring(k, 0.9)) + out * 1150; u += dir * out * 120;
          rx = mix(-0.85, -0.08, eout(k)) - out * 0.35; ry = dir * (mix(0.8, 0.1, eout(k)) + out * 0.5); rz = dir * mix(0.22, -0.015, eout(k));
        }
        u += Math.sin(t * 1.3) * 5 * fl; v += Math.sin(t * 2) * 8 * fl;
        c.place(g, u, v, 0);
        g.rotation.set((rx + 0.018 * Math.sin(t * 2)) * fl, (ry + 0.03 * Math.sin(t * 1.2)) * fl, rz * fl);
        const bump = st.send != null ? 0.022 * back(lin(t, st.send, st.send + 0.16)) * (1 - lin(t, st.send + 0.16, st.send + 0.32)) : 0;
        g.scale.setScalar(s * (1 + bump * fl) * c.S);
      },
    };
  },
};
