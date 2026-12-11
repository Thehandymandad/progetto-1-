// BLOCCO "timeline": linea del tempo orizzontale. Un tubo luminoso avanza da una tappa all'altra; ogni tappa
// (icona 3D da core/icons.js + etichetta) si accende sulla sua parola.
// { "block":"timeline", "at":"arriva", "title":"Come funziona",
//   "steps":[{"icon":"whatsapp","label":"Messaggio","at":"messaggio"},{"icon":"robot","label":"L'AI legge","at":"legge"},{"icon":"excel","label":"Salva","at":"salva"}] }
// Parametri: steps [{icon, label, sub?, at?}] (2-5 tappe; senza "at" una ogni 0.5 s), title, accent.
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, proj, clipPanel, txt, wrapLines, makeBurst, glow, vivid, col, THREE, lin, eout, eio, back, elastic, mix } from './_kit.js';

const DEF = [{ icon: 'whatsapp', label: 'Messaggio' }, { icon: 'robot', label: "L'AI legge" }, { icon: 'excel', label: 'Salva su Excel' }, { icon: 'check', label: 'Fatto' }];

export default {
  name: 'timeline', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82');
    let prev = s.t0 + 0.4 - 0.5;
    const steps = (r.steps || DEF).slice(0, 5).map((st, i) => { const S = { ...st }; S.t = Math.max(s.t0 + 0.35, tAt(c, s, S.at, prev + 0.5)); if (S.t < prev + 0.3) S.t = prev + 0.3; prev = S.t; return S; });
    steps.forEach((S, i) => { c.sfx('pop', S.t, 0.6, { f: 520 + i * 140 }); if (i) c.sfx('whoosh', S.t - 0.25, 0.25, { d: 0.25 }); });
    const last = steps[steps.length - 1].t; c.sfx('ding', last + 0.15, 0.55, { f: 1976 }); c.sfx('thud', s.t0 + 0.02, 0.4);
    return { accent, steps };
  },
  build(c, r, d) {
    const { accent, steps } = d; const n = steps.length;
    const X0 = 140, X1 = 940, VL = r.title ? 590 : 560; const step = n > 1 ? (X1 - X0) / (n - 1) : 0;
    const isz = n >= 5 ? 130 : 150;
    const g = c.group();
    const P = i => (n > 1 ? X0 + step * i : 540) - 540;
    // binario spento + tubo acceso che cresce
    const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, X1 - X0, 16), vivid('#2a3446', { dark: -0.3 })); base.rotation.z = Math.PI / 2; g.add(base);
    const fillM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(accent), emissive: new THREE.Color(accent), emissiveIntensity: 0.9, roughness: 0.2, toneMapped: false });
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 1, 20), fillM); fill.rotation.z = Math.PI / 2; g.add(fill);
    const head = glow(c, accent, 170); g.add(head);
    const nodes = steps.map((S, i) => {
      const nd = new THREE.Mesh(new THREE.SphereGeometry(26, 28, 18), vivid('#3a4558', { dark: -0.2 })); nd.position.set(P(i), 0, 0); g.add(nd);
      const ng = glow(c, accent, 200); ng.position.set(P(i), 0, 30); g.add(ng);
      const ig = new THREE.Group(); ig.add(makeIcon3D(S.icon || 'ai', isz)); ig.position.set(P(i), 150, 40); g.add(ig);
      const la = new THREE.Object3D(); la.position.set(P(i), -70, 0); g.add(la);
      return { S, nd, ng, ig, la, on: false };
    });
    const tAnchor = new THREE.Object3D(); tAnchor.position.set(0, 420, 0); g.add(tAnchor);
    const burst = makeBurst(c, accent, 14, 111, 0.7); const bp = new THREE.Vector3();
    const cA = new THREE.Color('#3a4558'), cB = new THREE.Color(accent);
    return {
      update(t) {
        const L = life(c, t);
        c.place(g, 540, VL + Math.sin(t * 1.7) * 6 + (1 - eout(L.a)) * 140 + L.o * 300, 0);
        g.scale.setScalar(c.S * mix(0.5, 1, back(L.a)) * (1 - L.o * 0.5));
        g.rotation.set(0.1 + 0.02 * Math.sin(t * 1.2), 0.05 * Math.sin(t * 0.8), 0); g.visible = L.a > 0 && L.o < 1;
        // il tubo acceso arriva a ogni tappa poco prima della sua parola
        let xe = P(0) - 1;
        nodes.forEach((N, i) => { const k = eio(lin(t, N.S.t - 0.28, N.S.t)); if (k > 0) xe = i === 0 ? mix(P(0) - 40, P(0), k) : mix(P(i - 1), P(i), k); });
        const x0 = P(0) - 40; fill.visible = xe > x0 + 1; fill.scale.set(1, Math.max(0.001, xe - x0), 1); fill.position.set((x0 + xe) / 2, 0, 0);
        const moving = nodes.some(N => t > N.S.t - 0.28 && t < N.S.t); head.visible = moving; head.position.set(xe, 0, 30); head.material.opacity = 0.9; head.scale.setScalar(160 + 30 * Math.sin(t * 30));
        nodes.forEach((N, i) => {
          const k = lin(t, N.S.t, N.S.t + 0.42); N.nd.material.color.copy(cA).lerp(cB, lin(t, N.S.t, N.S.t + 0.15)).multiplyScalar(k > 0 ? 0.7 : 1);
          N.nd.material.emissive.copy(cB); N.nd.material.emissiveIntensity = k > 0 ? 0.35 : 0; N.nd.scale.setScalar(1 + 0.35 * Math.sin(Math.PI * k));
          N.ng.visible = k > 0; N.ng.material.opacity = 0.5 + 0.2 * Math.sin(t * 4 + i); N.ng.scale.setScalar(190 + 30 * Math.sin(t * 4 + i));
          N.ig.visible = k > 0; N.ig.scale.setScalar(elastic(k)); N.ig.position.y = 150 + Math.sin(t * 2.2 + i) * 8;
          N.ig.rotation.set(0.2 + 0.05 * Math.sin(t * 1.6 + i), (1 - eout(k)) * 4 + 0.25 * Math.sin(t * 1.2 + i), 0.04);
        });
        const lastN = nodes[n - 1]; lastN.nd.getWorldPosition(bp); burst.update(t, lastN.S.t + 0.05, bp, 0.8);
      },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const S = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        if (r.title) { const [tx, ty] = proj(c, tAnchor); txt(x, r.title, tx, ty, 64 * S, { sc: back(L.a), maxW: 940 * S, box: c }); }
        const colW = (n > 1 ? Math.min(step, 300) : 600) * S - 12 * S;
        nodes.forEach((N, i) => {
          const e = lin(t, N.S.t, N.S.t + 0.35); if (e <= 0) return; const [lx, ly] = proj(c, N.la);
          x.font = `800 ${42 * S}px Inter`; const lines = wrapLines(x, String(N.S.label || ''), colW).slice(0, 2);
          lines.forEach((ln, li) => txt(x, ln, lx, ly + li * 48 * S, 42 * S, { family: 'Inter', weight: 800, sc: back(e), maxW: colW, box: c }));
          if (N.S.sub) txt(x, N.S.sub, lx, ly + lines.length * 48 * S + 4 * S, 34 * S, { family: 'Inter', weight: 600, color: '#9fb0c4', sc: back(e), maxW: colW, box: c });
        });
        x.restore();
      },
    };
  },
};
