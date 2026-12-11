// BLOCCO "donut": ciambella 3D a spicchi (fette estruse lucide) che si riempie, percentuale grande al centro.
// Una sola percentuale:  { "block":"donut", "at":"clienti", "value":72, "label":"clienti che rispondono", "on":"settantadue" }
// A spicchi:             { "block":"donut", "at":"tempo", "segments":[{"label":"Email","value":40,"at":"email"},{"label":"Riunioni","value":35},{"label":"Lavoro vero","value":25}] }
// Parametri: value (0-100) + on (parola dove arriva) + label; oppure segments [{label, value, color?, at?}] (in proporzione),
//   highlight (indice dello spicchio al centro; default il più grande), center (testo al centro al posto della %), accent.
import { tAt, life, fmtNum, countAt, proj, clipPanel, txt, makeBurst, glow, vivid, phys, col, contactShadow, PALETTE, THREE, lin, eout, eio, back, mix } from './_kit.js';

const TAU = Math.PI * 2;
function sectorGeo(a0, a1, R, r, depth) {
  const s = new THREE.Shape(); const seg = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.05));
  s.absarc(0, 0, R, a0, a1, a1 < a0); s.absarc(0, 0, r, a1, a0, a1 > a0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 4, bevelSize: 3, bevelSegments: 3, curveSegments: seg });
  return g;
}

export default {
  name: 'donut', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82'); const single = !r.segments;
    let segs;
    if (single) {
      const a = s.t0 + 0.4; let on = tAt(c, s, r.on, a + 1.3); if (on < a + 0.5) on = a + 0.5;
      segs = [{ label: r.label ?? '', value: Math.max(0, Math.min(100, r.value ?? 72)), color: accent, t: a, t1: on }];
      c.sfx('riser', a, 0.5, { d: on - a }); c.sfx('impact', on, 0.7); c.sfx('ding', on + 0.03, 0.55, { f: 1760 });
    } else {
      let prev = s.t0 + 0.4 - 0.55; const pal = PALETTE.filter(p => p.toLowerCase() !== accent.toLowerCase());
      segs = r.segments.slice(0, 6).map((sg, i) => { const t = Math.max(s.t0 + 0.35, tAt(c, s, sg.at, prev + 0.55)); prev = t; return { ...sg, color: col(sg.color, i === 0 ? accent : pal[(i - 1) % pal.length]), t, t1: t + 0.5 }; });
      segs.forEach((sg, i) => c.sfx('pop', sg.t, 0.6, { f: 520 + i * 160 }));
    }
    const tot = single ? 100 : segs.reduce((a, b) => a + b.value, 0) || 1;
    let hi = r.highlight ?? (single ? 0 : segs.reduce((m, sg, i) => (sg.value > segs[m].value ? i : m), 0));
    const th = single ? segs[0].t1 : segs[segs.length - 1].t1 + 0.05;
    if (!single) { c.sfx('impact', th, 0.6); c.sfx('ding', th + 0.03, 0.5, { f: 1568 }); }
    c.sfx('thud', s.t0 + 0.02, 0.5);
    return { accent, single, segs, tot, hi, th };
  },
  build(c, r, d) {
    const { accent, single, segs, tot, hi, th } = d;
    const R = 280, r0 = 172, DEP = 64; const CV = single ? 450 : (r.segments.length > 4 ? 360 : 380);
    const g = c.group(); const tilt = new THREE.Group(); g.add(tilt);
    const track = new THREE.Mesh(sectorGeo(0, TAU - 0.0001, R, r0, DEP - 14), vivid('#151b26', { dark: 0, clearcoat: 0.5, roughness: 0.45, envMapIntensity: 0.3 }));
    track.position.z = -4; tilt.add(track);
    const sh = contactShadow(900, 380); sh.position.set(0, -R - 40, -60); g.add(sh);
    let acc = 0;
    const S = segs.map((sg, i) => {
      const a0 = Math.PI / 2 - TAU * acc / tot; acc += sg.value; const a1 = Math.PI / 2 - TAU * acc / tot;
      const mat = vivid(sg.color, { emissiveIntensity: 0.08 }); const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.visible = false;
      const p = new THREE.Group(); p.add(m); tilt.add(p);
      return { ...sg, a0, a1, m, mat, p, cur: -1, mid: (a0 + a1) / 2, i };
    });
    const center = new THREE.Object3D(); center.position.set(0, 0, DEP); tilt.add(center);
    const halo = glow(c, accent, 900); halo.position.z = -100; g.add(halo);
    const burst = makeBurst(c, S[hi].color, 18, 41); const bp = new THREE.Vector3();
    const legendAnchor = new THREE.Object3D(); legendAnchor.position.set(0, -R - 60, 0); g.add(legendAnchor);
    return {
      update(t) {
        const L = life(c, t);
        c.place(g, 540, CV + Math.sin(t * 1.8) * 7 + (1 - eout(L.a)) * 150 + L.o * 280, 0);
        g.scale.setScalar(c.S * mix(0.5, 1, back(L.a)) * (1 - L.o * 0.5));
        tilt.rotation.set(-0.5 + 0.03 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 0.8), (1 - eout(L.a)) * 1.2);
        g.visible = L.a > 0 && L.o < 1;
        const pop = lin(t, th, th + 0.4);
        for (const s of S) {
          const k = eio(lin(t, s.t, s.t1)); const a1 = mix(s.a0, s.a1, k);
          if (k > 0.002 && Math.abs(k - s.cur) > 0.001) { s.m.geometry.dispose(); s.m.geometry = sectorGeo(s.a0, a1, R, r0, DEP); s.cur = k; }
          s.m.visible = k > 0.002;
          const out = s.i === hi ? back(pop) * 26 : 0; s.p.position.set(Math.cos(s.mid) * out, Math.sin(s.mid) * out, s.i === hi ? back(pop) * 12 : 0);
          s.mat.emissiveIntensity = 0.08 + (s.i === hi ? 0.25 * Math.sin(Math.PI * pop) : 0);
        }
        halo.material.opacity = 0.18 + 0.3 * Math.sin(Math.PI * pop);
        center.getWorldPosition(bp); burst.update(t, th, bp, 1.0);
      },
      dispose() { S.forEach(s => s.m.geometry.dispose()); },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const Sc = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        const [cx, cy] = proj(c, center); const hs = S[hi]; const pop = Math.sin(Math.PI * lin(t, th, th + 0.38));
        const kk = lin(t, hs.t, hs.t1);
        const val = countAt(t, hs.t, hs.t1, 0, hs.value / tot * 100, 0);
        const ctext = r.center ?? (fmtNum(val) + '%');
        if (kk > 0) txt(x, ctext, cx, cy + 6 * Sc, 130 * Sc, { glow: hs.color, sc: back(lin(t, hs.t, hs.t + 0.4)) * (1 + 0.12 * pop), maxW: 330 * Sc });
        const [lx, ly] = proj(c, legendAnchor);
        if (single) {
          if (hs.label) txt(x, hs.label, lx, ly + 10 * Sc, 50 * Sc, { family: 'Inter', weight: 800, color: '#e3e9f1', sc: back(lin(t, c.t0 + 0.2, c.t0 + 0.6)), maxW: 940 * Sc });
        } else {
          // legenda: una colonna fino a 3 voci, altrimenti 2 colonne
          const n = S.length; const cols = n <= 3 ? 1 : 2; const cw = (cols === 1 ? 620 : 470) * Sc, rh = 66 * Sc;
          S.forEach((s, i) => {
            const e = back(lin(t, s.t, s.t + 0.35)); if (e <= 0) return;
            const ci = i % cols, ri = Math.floor(i / cols); const X = lx + (ci - (cols - 1) / 2) * cw, Y = ly + 10 * Sc + ri * rh;
            x.save(); x.translate(X - cw / 2 + 30 * Sc, Y); x.scale(e, e); x.fillStyle = s.color; x.beginPath(); x.roundRect(-18 * Sc, -18 * Sc, 36 * Sc, 36 * Sc, 10 * Sc); x.fill(); x.restore();
            txt(x, s.label || '', X - cw / 2 + 68 * Sc, Y + 2 * Sc, 46 * Sc, { family: 'Inter', weight: 700, align: 'left', color: i === hi ? '#fff' : '#c3ccd8', maxW: cw - 220 * Sc, sc: e });
            txt(x, fmtNum(Math.round(s.value / tot * 100)) + '%', X + cw / 2 - 10 * Sc, Y + 2 * Sc, 50 * Sc, { align: 'right', color: i === hi ? s.color : '#e3e9f1', sc: e });
          });
        }
        x.restore();
      },
    };
  },
};
