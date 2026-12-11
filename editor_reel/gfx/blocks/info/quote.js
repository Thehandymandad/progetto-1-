// BLOCCO "quote": card citazione / recensione con avatar, nome, stelle 3D che si accendono, testo che si scrive.
// { "block":"quote", "at":"cliente", "name":"Giulia R.", "role":"Titolare, Studio Bianchi", "text":"Mi fa risparmiare due ore al giorno.", "stars":5 }
// name, role   = autore (role opzionale)       text  = citazione (si scrive durante "type" o da sola)
// stars        = stelle accese su 5 (default 5; 0 = niente stelle)    starsAt = parola su cui si accendono
// type         = intervallo di parole durante cui si scrive il testo (es. "mi..giorno")
// avatar       = iniziali (default dalle iniziali del nome)   avatarColor   theme = "light" (default) | "dark"
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, tRef, makeSlab, starShape, extrude, rgba, shade, mix } from './_kit.js';
import { wrapLines, typed } from '../../core/util.js';
import { avatar } from '../../core/ui.js';

export default {
  name: 'quote', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const text = r.text || 'Da quando lo uso risparmio due ore al giorno.'; const ns = r.stars ?? 5;
    const sa = tRef(c, r.starsAt, s.at?.i, s.t0 + 0.55);
    const sp = c.span(r.type, s.at?.i); const ta = sp ? sp[0] : sa + 0.25 + ns * 0.11, tb = sp ? sp[1] : ta + Math.min(2.4, text.length * 0.035);
    c.sfx('pop', s.t0 + 0.05, 0.7, { f: 520 }); c.sfx('thud', s.t0 + 0.07, 0.5);
    for (let i = 0; i < ns; i++) c.sfx('pop', sa + i * 0.11, 0.45, { f: 900 + i * 160 });
    if (ns) c.sfx('ding', sa + ns * 0.11 + 0.05, 0.4, { f: 2093 });
    for (let t = ta; t < tb; t += 0.09) c.sfx('type', t, 0.25);
    return { text, ns, sa, ta, tb, accent: r.accent || '#FFC53D' };
  },
  build(c, r, d) {
    const dark = r.theme === 'dark'; const W = 920; const acc = d.accent;
    const meas = document.createElement('canvas').getContext('2d'); meas.font = '500 50px Lora';
    const lines = wrapLines(meas, '“' + d.text + '”', W - 120).slice(0, 5); const H = 250 + (d.ns ? 70 : 0) + lines.length * 66 + 50;
    const slab = makeSlab({ w: W, h: H, r: 40, color: dark ? '#2a2f38' : '#e9e4da', depth: 26, res: 1.3 });
    const g = c.group(); g.add(slab.g);
    const name = r.name || 'Giulia R.'; const ini = r.avatar || name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    // stelle 3D (figlie della card: si muovono con lei)
    const stars = []; const starY = H / 2 - 220;
    for (let i = 0; i < 5; i++) {
      const m = extrude(starShape(38, 16), 14, 0xd0d5dd, 4, { roughness: 0.3 }); m.position.set(-W / 2 + 96 + i * 88, starY, 28); slab.g.add(m); stars.push(m);
    }
    const gold = new THREE.Color(acc), grey = new THREE.Color(dark ? 0x4a505c : 0xd0d5dd);
    const draw = t => {
      const x = slab.ctx; x.save(); x.scale(slab.res, slab.res); x.clearRect(0, 0, W, H);
      x.fillStyle = dark ? '#1b1f26' : '#FFFFFF'; x.beginPath(); x.roundRect(0, 0, W, H, 40); x.fill();
      avatar(x, 110, 112, 58, r.avatarColor || '#D97757', ini);
      x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = dark ? '#fff' : '#111318'; x.font = '800 50px Inter'; x.fillText(name, 196, r.role ? 92 : 112);
      if (r.role) { x.fillStyle = dark ? '#9aa3af' : '#667085'; x.font = '500 34px Inter'; x.fillText(r.role, 196, 140); }
      x.fillStyle = rgba(acc, 0.18); x.font = '500 260px Lora'; x.textAlign = 'right'; x.fillText('”', W - 30, 150);
      const full = lines.join(' '); const shown = typed(full, d.ta, d.tb, t); let left = shown.length;
      x.textAlign = 'left'; x.font = '500 50px Lora'; x.fillStyle = dark ? '#eef0f3' : '#1c1d21'; const y0 = 250 + (d.ns ? 70 : 0);
      lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; if (part) x.fillText(part, 60, y0 + i * 66); });
      if (t >= d.ta && t < d.tb + 0.4 && Math.floor(t * 4) % 2 === 0) { // cursore di scrittura
        let li = 0, rem = shown.length; for (; li < lines.length - 1 && rem > lines[li].length; li++) rem -= lines[li].length + 1;
        const cx = 60 + x.measureText(lines[li].slice(0, rem)).width + 4; x.fillStyle = acc; x.fillRect(cx, y0 + li * 66 - 28, 4, 56);
      }
      x.restore(); slab.tex.needsUpdate = true;
    };
    return {
      update(t) {
        draw(t);
        const a = lin(t, c.t0 + 0.05, c.t0 + 0.47), out = eio(lin(t, c.tOut, c.t1));
        c.place(g, 540, 540 + Math.sin(t * 1.8) * 8 + (1 - eout(a)) * 260 + out * 800, 0);
        g.scale.setScalar(c.S * mix(0.6, 1, back(a))); g.rotation.set(-0.06 + (1 - eout(a)) * 0.5, 0.05 * Math.sin(t * 0.8), (1 - eout(a)) * -0.08);
        stars.forEach((m, i) => {
          if (!d.ns) { m.visible = false; return; }
          const k = lin(t, d.sa + i * 0.11, d.sa + i * 0.11 + 0.35); const lit = i < d.ns && k > 0;
          m.material.color.copy(lit ? grey.clone().lerp(gold, Math.min(1, k * 3)) : grey);
          m.material.emissive = m.material.emissive || new THREE.Color(); m.material.emissive.copy(gold).multiplyScalar(lit ? 0.35 * Math.min(1, k * 3) : 0);
          const sc = lit ? 1 + 0.5 * Math.sin(Math.PI * k) : 1; m.scale.setScalar(sc); m.rotation.y = lit ? (1 - eout(k)) * Math.PI * 2 : 0;
        });
      },
    };
  },
};
