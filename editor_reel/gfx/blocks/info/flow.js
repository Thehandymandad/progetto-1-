// BLOCCO "flow": catena di 2–5 icone 3D collegate da tubi luminosi che si accendono uno dopo l'altro.
// { "block":"flow", "at":"Gmail", "apps":["gmail","ai","sheets","slack"], "on":["Gmail","AI","Sheets","Slack"], "until":"fine" }
// apps   = icone (2–5, nomi di core/icons.js)            on     = parola su cui arriva ogni icona (default: ogni 0.6 s)
// layout = "row" | "zigzag" | "arc" (default row)        labels = true (nome app) | false | ["Mail","AI",…]
// color  = colore dei tubi (default #2bff88)             all'ultima icona: esplosione di luce, schegge e lampo.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, makeBurst, makeTube, appName, canvasTex, glowSprite } from './_kit.js';
import { makeIcon3D } from '../../core/icons.js';
import { fitFont } from '../../core/util.js';

const SIZE = { 2: 270, 3: 230, 4: 190, 5: 158 };

export function flowLayout(n, layout) {
  const m = n <= 2 ? 280 : n === 3 ? 220 : n === 4 ? 185 : 160; const step = (1080 - 2 * m) / Math.max(1, n - 1);
  return [...Array(n)].map((_, i) => {
    const u = n === 1 ? 540 : m + i * step; let v = 500;
    if (layout === 'zigzag') v = i % 2 ? 650 : 360;
    if (layout === 'arc') v = 640 - 270 * Math.sin(Math.PI * (n === 1 ? 0.5 : i / (n - 1)));
    return [u, v];
  });
}

export default {
  name: 'flow', stage: true, lead: 0, exit: 0.35,
  prepare(c, s, r) {
    const apps = (r.apps || ['gmail', 'ai', 'sheets', 'slack']).slice(0, 5); const n = apps.length;
    const T = seq(c, s, r.on, n, s.t0, 0.6); if (!r.on) for (let i = 1; i < n; i++) T[i] = s.t0 + 0.5 + i * 0.6;
    const G = T.map((t, i) => (i ? Math.min(0.6, Math.max(0.22, t - T[i - 1] - 0.28)) : 0));
    T.forEach((t, i) => {
      if (i === 0) { c.sfx('pop', t, 1.0, { f: 500 }); c.sfx('thud', t + 0.02, 0.6); return; }
      c.sfx('swoosh', t - G[i], 0.45, { d: G[i] });
      if (i < n - 1) c.sfx('pop', t, 0.8, { f: 520 + i * 140 });
    });
    const last = T[n - 1]; c.sfx('impact', last + 0.02, 0.9); c.sfx('ding', last + 0.06, 0.5, { f: 1760 }); c.flash(last + 0.04, r.flash || '#c8ffdc');
    return { apps, T, G, accent: r.accent || '#2DDC82', color: r.color || '#2bff88' };
  },
  build(c, r, d) {
    const { apps, T, G } = d; const n = apps.length; const S0 = SIZE[n] || 200;
    const P = r.pos || flowLayout(n, r.layout || 'row');
    const labels = r.labels === false ? null : (Array.isArray(r.labels) ? r.labels : apps.map(appName));
    const icons = apps.map((a, i) => { const g = c.group(); g.add(makeIcon3D(a, S0)); return g; });
    const halos = apps.map(() => { const h = glowSprite(d.color, 300); h.visible = false; c.root.add(h); return h; });
    // etichette: piano 3D sotto ogni icona (si muove con l'icona, non ruota)
    const labs = labels ? labels.map(txt => {
      const T2 = canvasTex(512, 128); const x = T2.ctx; const fs = fitFont(x, txt, 900, 54, 'Montserrat', 490);
      x.font = `900 ${fs}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.strokeText(txt, 256, 66); x.fillStyle = '#fff'; x.fillText(txt, 256, 66); T2.tex.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(512, 128), new THREE.MeshBasicMaterial({ map: T2.tex, transparent: true, toneMapped: false, depthWrite: false }));
      const g = c.group(); g.add(m); return g;
    }) : [];
    // tubi tra icone consecutive (curvi verso la camera, un po' in alto)
    const tubes = []; for (let i = 1; i < n; i++) {
      const [ua, va] = P[i - 1], [ub, vb] = P[i]; const lift = Math.abs(vb - va) > 100 ? 40 : 120;
      tubes.push(makeTube(c, [c.world(ua, va, 0), c.world(ua + (ub - ua) * 0.3, va + (vb - va) * 0.3 - lift, 200 * c.S), c.world(ua + (ub - ua) * 0.7, va + (vb - va) * 0.7 - lift, 200 * c.S), c.world(ub, vb, 0)], d.color, n >= 4 ? 10 : 12));
    }
    // etichetta sopra se l'icona è più alta delle vicine (così i tubi non la attraversano), altrimenti sotto
    const above = P.map(([, v], i) => n > 2 && (i === 0 || P[i - 1][1] > v + 40) && (i === n - 1 || P[i + 1][1] > v + 40));
    const burst = makeBurst(c, d.color, { n: 24 }); const last = T[n - 1];
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        icons.forEach((g, i) => {
          const a = lin(t, T[i], T[i] + (i ? 0.4 : 0.42)); g.visible = a > 0 && out < 1; if (!g.visible) { if (labs[i]) labs[i].visible = false; halos[i].visible = false; return; }
          const [u, v] = P[i]; const yb = Math.sin(t * 2.1 + i * 1.3) * 10; const fin = i === n - 1 ? 1 + 0.08 * eout(lin(t, last, last + 0.4)) : 1;
          c.place(g, u, v + yb, 0); g.scale.setScalar((i ? elastic(a) : back(a)) * S * fin);
          const side = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2);
          g.rotation.set(0.16 + 0.05 * Math.sin(t * 1.7 + i), -side * 0.32 + (1 - eout(a)) * (i % 2 ? -3.4 : 3.4) + 0.06 * Math.sin(t * 1.3 + i), 0.03 * side);
          if (labs[i]) { const la = eout(lin(t, T[i] + 0.12, T[i] + 0.45)); labs[i].visible = la > 0; const up = above[i] ? -1 : 1; c.place(labs[i], u, v + yb + up * (S0 / 2 + 58 + (1 - la) * 30), 40); labs[i].scale.setScalar(back(la) * S * (n >= 5 ? 0.82 : 1)); }
          // alone all'arrivo
          const h = halos[i], ha = lin(t, T[i], T[i] + 0.5); h.visible = i > 0 && ha > 0 && ha < 1; if (h.visible) { const W = c.world(u, v + yb, 30); h.position.copy(W); h.scale.setScalar((S0 * 1.2 + 500 * eout(ha)) * c.S); h.material.opacity = 0.8 * (1 - ha); }
        });
        tubes.forEach((tb, k) => { const i = k + 1; const g = eio(lin(t, T[i] - G[i], T[i])); tb.update(t, g, { flow: t > last + 0.15, hit: T[i], fade: out }); });
        const [ul, vl] = P[n - 1]; burst.update(t, last + 0.04, c.world(ul, vl, 0));
      },
    };
  },
};
