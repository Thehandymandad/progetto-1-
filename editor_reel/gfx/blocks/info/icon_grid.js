// BLOCCO "icon_grid": griglia di 6–16 icone app che saltano dentro a cascata; su una parola una si evidenzia e cresce.
// { "block":"icon_grid", "at":"app", "apps":["gmail","sheets","notion","slack","whatsapp","calendar"], "pick":"notion", "pickAt":"Notion" }
// apps   = icone (6–16; default 12 app comuni)       pick = icona da evidenziare (opzionale)
// pickAt = parola in cui si evidenzia (default 1.4 s dopo l'entrata)   label = nome sotto l'icona scelta (default: nome app)
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, tRef, makeBurst, appName, glowSprite, mix } from './_kit.js';
import { labelPlane } from './_label.js';
import { makeIcon3D, iconColor, iconName } from '../../core/icons.js';

const DEF = ['gmail', 'sheets', 'notion', 'slack', 'whatsapp', 'calendar', 'drive', 'chatgpt', 'claude', 'zapier', 'canva', 'trello'];

export default {
  name: 'icon_grid', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const apps = (r.apps || DEF).slice(0, 16);
    const pi = r.pick != null ? apps.map(iconName).indexOf(iconName(r.pick)) : -1;
    const tp = pi >= 0 ? tRef(c, r.pickAt, s.at?.i, s.t0 + 1.4) : null;
    const cols = apps.length <= 6 ? 3 : apps.length <= 8 ? 4 : apps.length <= 9 ? 3 : 4;
    for (let k = 0; k < 5; k++) c.sfx('pop', s.t0 + 0.05 + k * 0.08, 0.35, { f: 600 + k * 150 });
    if (tp != null) { c.sfx('whoosh', tp - 0.05, 0.5, { d: 0.3 }); c.sfx('ding', tp + 0.2, 0.55, { f: 1568 }); c.sfx('pop', tp, 0.8, { f: 500 }); }
    return { apps, pi, tp, cols, accent: r.accent || (pi >= 0 ? iconColor(apps[pi]) : '#6EA8FF') };
  },
  build(c, r, d) {
    const { apps, pi, tp, cols } = d; const n = apps.length; const rows = Math.ceil(n / cols);
    const cell = Math.min(880 / cols, 800 / rows); const isz = cell * 0.68; const cu = 540, cv = r.pos?.[1] ?? 540;
    const items = apps.map((a, i) => {
      const g = c.group(); const ic = makeIcon3D(a, isz); g.add(ic);
      const mats = []; ic.traverse(o => { if (o.material) mats.push([o.material, o.material.color.clone()]); });
      const row = Math.floor(i / cols), col = i % cols; const inRow = row === rows - 1 ? n - row * cols : cols;
      return { g, mats, u: cu + (col - (inRow - 1) / 2) * cell, v: cv + (row - (rows - 1) / 2) * cell, delay: (row + col) * 0.055 };
    });
    const pick = pi >= 0 ? items[pi] : null; const pcol = pick ? iconColor(apps[pi]) : '#fff';
    const halo = glowSprite(pcol, 600); halo.visible = false; c.root.add(halo);
    const burst = makeBurst(c, pcol, { n: 18, glow: 700 });
    const grow = Math.min(2.1, 330 / isz);
    const lab = pick && r.label !== false ? labelPlane(c, [{ text: r.label || appName(iconName(apps[pi])), size: 88 }], { w: 900 }) : null;
    const tgt = [540, 470];
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        const pk = tp != null ? eout(lin(t, tp, tp + 0.45)) : 0; const pkb = tp != null ? back(lin(t, tp, tp + 0.45)) : 0;
        items.forEach((it, i) => {
          const a = lin(t, c.t0 + it.delay, c.t0 + it.delay + 0.4); it.g.visible = a > 0; if (!a) return;
          const me = it === pick; const yb = Math.sin(t * 2 + i * 0.7) * 6;
          let u = it.u, v = it.v - (1 - eout(a)) * 160 + yb, z = 0, sc = back(a);
          if (pick) {
            if (me) { u = mix(it.u, tgt[0], pk); v = mix(v, tgt[1] + yb, pk); z = 160 * pk; sc *= 1 + (grow - 1) * pkb; }
            else { z = -260 * pk; sc *= 1 - 0.18 * pk; }
            const dim = me ? 1 : 1 - 0.75 * pk; it.mats.forEach(([m, c0]) => m.color.copy(c0).multiplyScalar(dim));
          }
          c.place(it.g, u, v, z); it.g.scale.setScalar(sc * S);
          it.g.rotation.set(0.18 + 0.04 * Math.sin(t * 1.7 + i), (1 - eout(a)) * 2.2 + 0.08 * Math.sin(t * 1.2 + i) + (me ? Math.PI * 2 * eout(pk) : 0), 0);
        });
        if (pick) {
          halo.visible = pk > 0; c.place(halo, tgt[0], tgt[1], 60); halo.scale.setScalar((isz * grow * 1.9 + 40 * Math.sin(t * 3)) * S * pk); halo.material.opacity = 0.4;
          burst.update(t, tp + 0.2, c.world(tgt[0], tgt[1], 160 * c.S));
          if (lab) { const la = lin(t, tp + 0.2, tp + 0.55); lab.visible = la > 0; c.place(lab, tgt[0], tgt[1] + isz * grow / 2 + 85 + (1 - eout(la)) * 40, 200); lab.scale.setScalar(back(la) * S); }
        }
      },
    };
  },
};
