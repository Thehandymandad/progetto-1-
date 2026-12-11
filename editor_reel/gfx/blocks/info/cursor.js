// BLOCCO "cursor": puntatore del mouse 3D che va su un bottone e lo clicca: onda, il bottone diventa verde con la spunta.
// { "block":"cursor", "at":"basta", "button":"Attiva automazione", "click":"attivi", "done":"Automazione attiva", "icon":"flow" }
// button = testo del bottone          done  = testo dopo il click (default "Fatto")      click = parola del click (default 1.1 s dopo)
// icon   = icona nel bottone (opzionale)   color = colore del bottone prima (default blu)   title = riga sopra il bottone (opzionale)
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, tRef, makeSlab, makeCursor, makeRipple, makeBurst, shade, mix } from './_kit.js';
import { labelPlane } from './_label.js';
import { drawIcon } from '../../core/icons.js';
import { fitFont } from '../../core/util.js';

// disegna la faccia di un bottone (gradiente, icona, testo, spunta)
export function drawButton(s, { text, color, icon = null, check = false, fs = 56, textColor = '#fff' }) {
  const x = s.ctx, W = s.w, H = s.h; x.save(); x.setTransform(s.res, 0, 0, s.res, 0, 0); x.clearRect(0, 0, W, H);
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shade(color, 0.18)); gr.addColorStop(1, shade(color, -0.08));
  x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, W, H, H / 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.roundRect(10, 6, W - 20, H * 0.42, [H / 2, H / 2, 20, 20]); x.fill();
  const lead = check ? 70 : icon ? 84 : 0; x.font = `800 ${fs}px Inter`; const tw = x.measureText(text).width; const x0 = W / 2 - (tw + lead) / 2;
  if (check) { x.strokeStyle = textColor; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0 + 4, H / 2 + 2); x.lineTo(x0 + 22, H / 2 + 20); x.lineTo(x0 + 52, H / 2 - 16); x.stroke(); }
  else if (icon) drawIcon(x, icon, x0 + 32, H / 2, 64);
  x.fillStyle = textColor; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(text, x0 + lead, H / 2 + 3);
  x.restore(); s.tex.needsUpdate = true;
}

export default {
  name: 'cursor', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const tc = tRef(c, r.click, s.at?.i, s.t0 + 1.15);
    c.sfx('pop', s.t0 + 0.05, 0.6, { f: 520 }); c.sfx('swoosh', Math.max(s.t0 + 0.3, tc - 0.6), 0.35, { d: 0.5 });
    c.sfx('click', tc, 1.0); c.sfx('pop', tc + 0.06, 0.6, { f: 880 }); c.sfx('ding', tc + 0.14, 0.55, { f: 1760 });
    return { tc, accent: r.accent || '#22C55E' };
  },
  build(c, r, d) {
    const { tc } = d; const text = r.button || 'Attiva automazione', done = r.done || 'Fatto'; const col0 = r.color || '#2563EB', col1 = '#16A34A';
    const meas = document.createElement('canvas').getContext('2d'); const fs = Math.max(44, Math.min(58, fitFont(meas, text.length > done.length ? text : done, 800, 58, 'Inter', 700)));
    meas.font = `800 ${fs}px Inter`; const W = Math.min(900, Math.max(560, Math.max(meas.measureText(text).width, meas.measureText(done).width) + 220)), H = 150;
    const btn = makeSlab({ w: W, h: H, color: shade(col0, -0.3), depth: 36, res: 1.4 }); const bg = c.group(); bg.add(btn.g);
    const sideOff = new THREE.Color(shade(col0, -0.3)), sideOn = new THREE.Color(shade(col1, -0.3));
    const cur = makeCursor(2.8); const cg = c.group(); cg.add(cur);
    const rip = makeRipple(c, '#ffffff'), rip2 = makeRipple(c, '#7CFFB0'); const burst = makeBurst(c, '#3BE38A', { n: 16, glow: 700 });
    const title = r.title ? labelPlane(c, [{ text: r.title, size: 64 }], { w: 980 }) : null;
    const [bu, bv] = r.pos || [540, 560]; let state = null;
    const tgt = [bu + W * 0.18, bv + 22], start = [800, 780];
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        const on = t >= tc + 0.04; if (state !== on) { drawButton(btn, on ? { text: done, color: col1, check: true, fs } : { text, color: col0, icon: r.icon, fs }); btn.mat.color.copy(on ? sideOn : sideOff); state = on; }
        const a = lin(t, c.t0 + 0.05, c.t0 + 0.47); const press = t >= tc ? Math.sin(Math.PI * lin(t, tc, tc + 0.18)) : 0; const pop = on ? Math.sin(Math.PI * lin(t, tc + 0.05, tc + 0.4)) : 0;
        c.place(bg, bu, bv + Math.sin(t * 1.8) * 6 + out * 500, -press * 30); bg.scale.setScalar(S * back(a) * (1 - 0.06 * press + 0.08 * pop));
        bg.rotation.set(0.1 + (1 - eout(a)) * -0.8, 0.06 * Math.sin(t * 0.9), 0);
        // cursore: entra dal basso a destra, arriva sul bottone poco prima del click (curva morbida)
        const ca = lin(t, c.t0 + 0.2, c.t0 + 0.5); const m = eio(lin(t, Math.max(c.t0 + 0.3, tc - 0.75), tc - 0.06));
        const u = mix(start[0], tgt[0], m) + Math.sin(Math.PI * m) * 60, v = mix(start[1], tgt[1], m) - Math.sin(Math.PI * m) * 50;
        cg.visible = ca > 0; c.place(cg, u + (t > tc + 0.3 ? Math.sin((t - tc) * 2) * 8 : 0), v + out * 500, 150);
        cg.scale.setScalar(S * back(ca) * (1 - 0.16 * press)); cg.rotation.set(0.25, -0.35 + 0.05 * Math.sin(t * 2), 0.12);
        const P = c.world(tgt[0], tgt[1] - 22, 60); rip.update(t, tc, P, 300, 0.8); rip2.update(t, tc + 0.12, c.world(bu, bv, 60), W * 0.62, 0.5);
        burst.update(t, tc + 0.08, c.world(bu, bv, 30));
        if (title) { const b = lin(t, c.t0 + 0.15, c.t0 + 0.55); title.visible = b > 0; c.place(title, bu, bv - H / 2 - 120 + (1 - eout(b)) * 40 + out * 500, 20); title.scale.setScalar(S * back(b)); }
      },
    };
  },
};
