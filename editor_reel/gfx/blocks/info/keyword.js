// BLOCCO "keyword": una parola 3D estrusa enorme e lucida che entra ruotando, con schegge e lampo (tipo "GRATIS", "10X").
// { "block":"keyword", "at":"gratis", "text":"GRATIS", "color":"#FFD24D", "sub":"per sempre" }
// text  = la parola (default: la parola di "at" in maiuscolo)   color = colore della faccia (default oro)
// sub   = riga sotto (opzionale)   spin = giri d'entrata (default 1)
// Un riflesso di luce passa sulla parola dopo l'arrivo.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, text3D, makeBurst, makeRipple, glowSprite, shade } from './_kit.js';
import { labelPlane } from './_label.js';

export default {
  name: 'keyword', stage: true, lead: 0.12, exit: 0.3, dur: 1.8,
  prepare(c, s, r) {
    c.sfx('whoosh', s.t0, 0.7, { d: 0.3 }); c.sfx('impact', s.t0 + 0.32, 1.0); c.sfx('ding', s.t0 + 0.38, 0.4, { f: 1046 });
    c.flash(s.t0 + 0.34, r.flash || '#fff4c8', 0.3);
    const text = r.text || (s.at?.i != null ? c.WORDS[s.at.i][2] : '10X').toUpperCase();
    return { text, accent: r.accent || r.color || '#FFD24D' };
  },
  build(c, r, d) {
    const col = r.color || '#FFB800';
    const T3 = text3D(d.text, { size: 200, depth: 80, color: col, side: shade(col, -0.6), bevel: 0.05, metal: 0.7, rough: 0.3 });
    const fit = Math.min(1, 900 / T3.w, 340 / T3.h); const g = c.group(); g.add(T3.g);
    const halo = glowSprite(col, 900); c.root.add(halo);
    const burst = makeBurst(c, col, { n: 30, glow: 900, spread: 1.3 }); const rip = makeRipple(c, col);
    // riflesso: luce puntiforme che scorre davanti alla parola
    const shine = new THREE.PointLight(0xffffff, 0, 900 * c.S, 1.4); c.root.add(shine);
    const sub = r.sub ? labelPlane(c, [{ text: r.sub, size: 64 }], { w: 980 }) : null;
    const ta = c.t0 + 0.12, v0 = r.sub ? 470 : 520; const spin = r.spin ?? 1;
    return {
      update(t) {
        const a = lin(t, ta, ta + 0.45), out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out) * fit;
        c.place(g, 540, v0 + Math.sin(t * 2) * 10 + (1 - eout(a)) * -120, (1 - eout(a)) * 300);
        g.scale.setScalar(S * (0.3 + 0.7 * elastic(a)));
        g.rotation.set(0.1 + 0.04 * Math.sin(t * 1.5), (1 - eout(a)) * Math.PI * 2 * spin * -1 + 0.14 * Math.sin(t * 1.2), (1 - eout(a)) * 0.4 + 0.02 * Math.sin(t * 1.7));
        c.place(halo, 540, v0, -150); halo.scale.setScalar((1000 + 80 * Math.sin(t * 4)) * c.S * eout(a) * (1 - out)); halo.material.opacity = 0.3;
        const P = c.world(540, v0, 0); burst.update(t, ta + 0.22, P, 0.55); rip.update(t, ta + 0.2, P, 480, 0.45);
        const sh = lin(t, ta + 0.5, ta + 1.3); const [X] = c.L.toFrame(mix(-100, 1180, eio(sh)), v0); shine.position.set(X - c.L.W / 2, P.y + 60, 260 * c.S); shine.intensity = sh > 0 && sh < 1 ? 4e5 * Math.sin(Math.PI * sh) * c.S : 0;
        if (sub) { const b = lin(t, ta + 0.35, ta + 0.7); sub.visible = b > 0; c.place(sub, 540, v0 + Math.min(340, T3.h * fit) / 2 + 110 + (1 - eout(b)) * 40 + out * 200, 40); sub.scale.setScalar(c.S * back(b) * (1 - out)); }
      },
    };
  },
};
const mix = (a, b, k) => a + (b - a) * k;
