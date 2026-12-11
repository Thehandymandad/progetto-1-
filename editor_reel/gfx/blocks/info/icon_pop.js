// BLOCCO "icon_pop": una sola icona 3D grande al centro del palco con il nome sotto (es. "apri Notion").
// { "block":"icon_pop", "at":"Notion", "icon":"notion", "label":"Notion", "sub":"il tuo secondo cervello" }
// icon = nome icona (default ai)   label = nome sotto (default: nome dell'app; false = niente)   sub = riga piccola sotto
// Entrata elastica con giro, onda di luce e schegge del colore dell'icona; poi fluttua.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, makeBurst, makeRipple, appName, glowSprite } from './_kit.js';
import { labelPlane } from './_label.js';
import { makeIcon3D, iconColor, iconName } from '../../core/icons.js';

export default {
  name: 'icon_pop', stage: true, lead: 0.06, exit: 0.3, dur: 2.2,
  prepare(c, s, r) {
    c.sfx('pop', s.t0 + 0.04, 1.0, { f: 420 }); c.sfx('thud', s.t0 + 0.06, 0.7); c.sfx('ding', s.t0 + 0.32, 0.45, { f: 1318 });
    const icon = r.icon || 'ai'; return { icon, accent: r.accent || iconColor(icon) };
  },
  build(c, r, d) {
    const col = r.color || iconColor(d.icon); const [u0, v0] = r.pos || [540, 420];
    const g = c.group(); g.add(makeIcon3D(d.icon, 400));
    const halo = glowSprite(col, 900); c.root.add(halo);
    const burst = makeBurst(c, col, { n: 24, glow: 1000 }); const rip = makeRipple(c, col);
    const lab = r.label === false ? null : labelPlane(c, [{ text: r.label || appName(iconName(d.icon)), size: 104 }, r.sub ? { text: r.sub, size: 48, weight: 700, font: 'Inter', color: '#cfd8e3' } : null], { w: 1000 });
    const ta = c.t0 + 0.04;
    return {
      update(t) {
        const a = lin(t, ta, ta + 0.45), out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        c.place(g, u0, v0 + Math.sin(t * 2) * 12 + out * 120, 0); g.scale.setScalar(elastic(a) * S);
        g.rotation.set(0.14 + 0.05 * Math.sin(t * 1.6), (1 - eout(a)) * Math.PI * 2 + 0.22 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 1.3));
        c.place(halo, u0, v0, -80); halo.scale.setScalar((1000 + 120 * Math.sin(t * 3)) * S * eout(a)); halo.material.opacity = 0.5;
        const P = c.world(u0, v0, 0); burst.update(t, ta + 0.12, P); rip.update(t, ta + 0.08, P, 520);
        if (lab) { const la = lin(t, ta + 0.18, ta + 0.56); lab.visible = la > 0; c.place(lab, u0, v0 + 300 + lab.userData.h / 2 - 50 + (1 - eout(la)) * 50 + out * 120, 30); lab.scale.setScalar(back(la) * S); }
      },
    };
  },
};
