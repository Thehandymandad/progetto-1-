// BLOCCO "alert": avviso 3D (triangolo di attenzione giallo o disco rosso con croce) con un'etichetta che vibra.
// { "block":"alert", "at":"errore", "kind":"error", "text":"Errore comune", "sub":"non salvare la chiave nel codice", "shake":["mai"] }
// kind  = "warning" (triangolo giallo, default) | "error" (croce rossa)    text = etichetta (default "Attenzione" / "Errore comune")
// sub   = riga sotto (opzionale)    shake = parole su cui vibra di nuovo (opzionale; vibra sempre all'entrata)
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, tRef, makeSlab, triShape, extrude, glyphDisk, makeRipple, glowSprite, makeBurst } from './_kit.js';
import { labelPlane } from './_label.js';
import { fitFont, rrShape } from '../../core/util.js';

export default {
  name: 'alert', stage: true, lead: 0.06, exit: 0.3, dur: 2.2,
  prepare(c, s, r) {
    const kind = r.kind === 'error' ? 'error' : 'warning';
    const shakes = [s.t0 + 0.32]; (Array.isArray(r.shake) ? r.shake : r.shake ? [r.shake] : []).forEach(w => { const t = tRef(c, w, s.at?.i, null); if (t != null) shakes.push(t); });
    c.sfx('thud', s.t0 + 0.06, 0.8); shakes.forEach(t => c.sfx('error', t, 0.8)); c.flash(s.t0 + 0.32, kind === 'error' ? '#ff3b30' : '#ffcc00', 0.16);
    return { kind, shakes, accent: r.accent || (kind === 'error' ? '#FF4D4D' : '#FFC400') };
  },
  build(c, r, d) {
    const err = d.kind === 'error'; const col = err ? '#FF3B30' : '#FFC400';
    const g = c.group(); let sign;
    if (err) sign = glyphDisk('cross', 165, 0xE5484D);
    else {
      sign = new THREE.Group(); const tri = extrude(triShape(400, 56), 70, 0xFFC400, 12, { roughness: 0.22 }); sign.add(tri);
      const bar = extrude(rrShape(46, 150, 23), 20, 0x16181d, 4); bar.position.set(0, 34, 46); sign.add(bar);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(27, 32, 16), new THREE.MeshPhysicalMaterial({ color: 0x16181d, roughness: 0.3, clearcoat: 1 })); dot.scale.z = 0.5; dot.position.set(0, -78, 44); sign.add(dot);
    }
    g.add(sign);
    const halo = glowSprite(col, 800); c.root.add(halo);
    const rips = [0, 1, 2].map(() => makeRipple(c, col));
    const burst = makeBurst(c, col, { n: 14, glow: 450 });
    // etichetta: pillola 3D col testo
    const text = (r.text || (err ? 'Errore comune' : 'Attenzione')).toUpperCase();
    const meas = document.createElement('canvas').getContext('2d'); const fs = fitFont(meas, text, 900, 70, 'Montserrat', 820); const pw = Math.min(900, meas.measureText(text).width + 110);
    const pill = makeSlab({ w: pw, h: 120, color: err ? '#B4232A' : '#C98A00', depth: 26, res: 1.5 });
    { const x = pill.ctx; x.scale(pill.res, pill.res); x.fillStyle = err ? '#E5484D' : '#FFC400'; x.beginPath(); x.roundRect(0, 0, pw, 120, 60); x.fill(); x.font = `900 ${fs}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = err ? '#fff' : '#16181d'; x.fillText(text, pw / 2, 64); pill.tex.needsUpdate = true; }
    const pg = c.group(); pg.add(pill.g);
    const sub = r.sub ? labelPlane(c, [{ text: r.sub, size: 50, font: 'Inter', weight: 800 }], { w: 980 }) : null;
    const ta = c.t0 + 0.06; const v0 = r.sub ? 360 : 400;
    const shk = t => d.shakes.reduce((a, s) => a + (t >= s ? Math.exp(-(t - s) * 7) * Math.sin((t - s) * 70) * (t - s < 0.6 ? 1 : 0) : 0), 0);
    return {
      update(t) {
        const a = lin(t, ta, ta + 0.42), out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out); const k = shk(t);
        c.place(g, 540 + k * 16, v0 + Math.sin(t * 2) * 8 - (1 - eout(a)) * 220, 0); g.scale.setScalar(S * elastic(a));
        g.rotation.set(0.12 + 0.04 * Math.sin(t * 1.6), (1 - eout(a)) * 3 + 0.18 * Math.sin(t * 1.2), k * 0.14);
        c.place(halo, 540, v0, -100); halo.scale.setScalar((700 + 140 * Math.sin(t * 9)) * S * eout(a)); halo.material.opacity = 0.2 + 0.08 * Math.sin(t * 9);
        const P = c.world(540, v0, 0); rips.forEach((rp, i) => rp.update(t, ta + 0.3 + i * 0.6 > c.tOut ? 1e9 : ta + 0.3 + i * 0.6, P, 400, 0.45));
        burst.update(t, ta + 0.3, P);
        const b = lin(t, ta + 0.2, ta + 0.6); pg.visible = b > 0; c.place(pg, 540 - k * 10, v0 + 300 + (1 - eout(b)) * 60, 40); pg.scale.setScalar(S * back(b)); pg.rotation.set(-0.08, 0.04 * Math.sin(t * 1.1), -k * 0.06);
        if (sub) { const e = lin(t, ta + 0.4, ta + 0.8); sub.visible = e > 0; c.place(sub, 540, v0 + 450 + (1 - eout(e)) * 40, 30); sub.scale.setScalar(S * back(e)); }
      },
    };
  },
};
