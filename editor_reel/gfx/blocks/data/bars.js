// BLOCCO "bars": grafico a barre 3D (parallelepipedi lucidi su una base) che crescono una alla volta sulle parole.
// { "block":"bars", "at":"gennaio", "title":"Fatturato", "unit":"€",
//   "items":[{"label":"Gen","value":1200,"at":"gennaio"},{"label":"Feb","value":1800,"at":"febbraio"},{"label":"Apr","value":4100,"at":"aprile","hi":true}] }
// Parametri: items [{label, value, at?, hi?}] (oppure "labels" + "values"), unit, decimals, title, subtitle,
//   highlight (indice della barra evidenziata; default quella con "hi", altrimenti la più alta), every (0.35 s se manca "at"),
//   unitAll (true = unità su tutti i valori, default solo sulla barra evidenziata), accent, color (barre normali).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tAt, life, fmtVal, countAt, decOf, proj, clipPanel, txt, makeBurst, glow, contactShadow, phys, col, shade, THREE, lin, eout, back, elastic, mix } from './_kit.js';

const DEF = [{ label: 'Gen', value: 1200 }, { label: 'Feb', value: 1850 }, { label: 'Mar', value: 2600 }, { label: 'Apr', value: 4100 }];

export default {
  name: 'bars', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82');
    let items = r.items || (r.values ? r.values.map((v, i) => ({ value: v, label: r.labels?.[i] ?? '' })) : DEF);
    items = items.map(it => (typeof it === 'number' ? { value: it, label: '' } : { ...it })).slice(0, 7);
    let hi = r.highlight ?? items.findIndex(it => it.hi); if (hi < 0) hi = items.reduce((m, it, i) => (it.value > items[m].value ? i : m), 0);
    let prev = s.t0 + 0.3;
    items.forEach((it, i) => {
      const fb = i === 0 ? s.t0 + 0.35 : prev + (r.every ?? 0.35);
      it.t = Math.max(tAt(c, s, it.at, fb), s.t0 + 0.3); prev = it.t;
      c.sfx('pop', it.t, 0.55, { f: 600 + i * 110 }); c.sfx('whoosh', it.t, 0.25, { d: 0.25 });
    });
    const th = items[hi].t + 0.42;
    c.sfx('impact', th, 0.6); c.sfx('ding', th + 0.02, 0.5, { f: 1760 });
    c.sfx('thud', s.t0 + 0.02, 0.5);
    return { accent, items, hi, th };
  },
  build(c, r, d) {
    const { accent, items, hi, th } = d; const n = items.length;
    const max = Math.max(...items.map(it => it.value), 1); const dec = r.decimals ?? Math.max(...items.map(it => decOf(it.value)));
    const hasTitle = !!r.title;
    const X0 = 120, X1 = 960, BASE = 800, HMAX = hasTitle ? 480 : 560;
    const slot = (X1 - X0) / n, bw = Math.min(150, slot * 0.58), bd = bw * 0.75;
    const g = c.group();
    // base: lastra scura con bordo nel colore
    const plate = new THREE.Mesh(new RoundedBoxGeometry(X1 - X0 + 60, 34, 220, 4, 12), phys(0x0e131b, { metalness: 0.0, roughness: 0.55, envMapIntensity: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.4 }));
    plate.position.set(0, -17, 0); g.add(plate);
    // filo luminoso sul bordo anteriore della base
    const lip = new THREE.Mesh(new RoundedBoxGeometry(X1 - X0 + 64, 8, 8, 2, 3), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(accent), emissive: new THREE.Color(accent), emissiveIntensity: 1.2, roughness: 0.3 }));
    lip.position.set(0, -2, 112); g.add(lip);
    const sh = contactShadow(X1 - X0 + 260, 260); sh.rotation.x = -Math.PI / 2; sh.position.set(0, -36, 0); g.add(sh);
    const base = new THREE.Color(r.color || '#3b475c');
    const bars = items.map((it, i) => {
      const isHi = i === hi; const h = Math.max(8, HMAX * it.value / max);
      const geo = new RoundedBoxGeometry(bw, h, bd, 4, Math.min(14, bw * 0.12)); geo.translate(0, h / 2, 0);
      const mat = phys(isHi ? new THREE.Color(shade(accent, -0.42)) : base, { metalness: 0.05, roughness: 0.3, clearcoat: 0.7, envMapIntensity: isHi ? 0.3 : 0.55, emissive: new THREE.Color(isHi ? accent : '#000000'), emissiveIntensity: 0, toneMapped: !isHi });
      const m = new THREE.Mesh(geo, mat); const p = new THREE.Group(); p.add(m); p.position.set(X0 + slot * (i + 0.5) - 540, 0, 0); g.add(p);
      const top = new THREE.Object3D(); top.position.set(0, h, bd / 2); p.add(top);
      const foot = new THREE.Object3D(); foot.position.set(0, -34, 110); p.add(foot);
      return { it, p, m, mat, h, top, foot, isHi };
    });
    const hb = bars[hi]; const halo = glow(c, accent, 420); g.add(halo);
    const burst = makeBurst(c, accent, 16, 21, 0.8); const bp = new THREE.Vector3();
    return {
      update(t) {
        const L = life(c, t);
        c.place(g, 540, BASE + Math.sin(t * 1.7) * 6 + (1 - eout(L.a)) * 140 + L.o * 300, 0);
        g.scale.setScalar(c.S * mix(0.6, 1, back(L.a)) * (1 - L.o * 0.5));
        g.rotation.set(0.24 + 0.02 * Math.sin(t * 1.2), 0.04 * Math.sin(t * 0.8), 0);
        g.visible = L.a > 0 && L.o < 1;
        for (const b of bars) {
          const k = lin(t, b.it.t, b.it.t + 0.42); b.p.visible = k > 0;
          b.p.scale.set(1, Math.max(0.001, back(k)), 1);
          if (b.isHi) { const e = lin(t, th, th + 0.3); b.mat.emissiveIntensity = 0.08 * e + 0.3 * Math.sin(Math.PI * lin(t, th, th + 0.45)); }
        }
        const e = lin(t, th, th + 0.4); halo.visible = e > 0; halo.position.set(hb.p.position.x, hb.h * back(lin(t, hb.it.t, hb.it.t + 0.42)) + 20, bd / 2);
        halo.material.opacity = 0.4 * e + 0.06 * Math.sin(t * 4); halo.scale.setScalar(420 * (1 + 0.06 * Math.sin(t * 3)));
        hb.top.getWorldPosition(bp); burst.update(t, th, bp, 0.9);
      },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const S = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        if (hasTitle) {
          const [tx, ty] = c.L.toFrame(80, 150); const sc = back(lin(t, c.t0 + 0.05, c.t0 + 0.45)) * (1 - L.o);
          if (sc > 0.01) { txt(x, r.title, tx, ty, 64 * c.S, { align: 'left', sc, maxW: 920 * c.S }); if (r.subtitle) txt(x, r.subtitle, tx, ty + 62 * c.S, 38 * c.S, { align: 'left', weight: 600, family: 'Inter', color: '#aeb8c6', sc }); }
        }
        for (let i = 0; i < n; i++) {
          const b = bars[i]; const kk = lin(t, b.it.t, b.it.t + 0.42); if (kk <= 0) continue;
          const [fx, fy] = proj(c, b.foot);
          if (b.it.label) txt(x, String(b.it.label), fx, fy + 30 * S, 40 * S, { family: 'Inter', weight: 700, color: b.isHi ? '#ffffff' : '#b9c3d2', maxW: slot * 1.0 * S, sc: back(kk) });
          const v = countAt(t, b.it.t, b.it.t + 0.42, 0, b.it.value, dec);
          const s = (b.isHi || r.unitAll) ? fmtVal(v, r, dec) : fmtVal(v, { ...r, unit: '', prefix: '', suffix: '' }, dec);
          const [vx, vy] = proj(c, b.top);
          const pop = Math.sin(Math.PI * lin(t, th, th + 0.38));
          if (b.isHi) txt(x, s, vx, vy - 58 * S, 84 * S, { glow: accent, box: c, sc: back(kk) * (1 + 0.15 * pop), maxW: Math.max(slot * 1.6, 300) * S });
          else txt(x, s, vx, vy - 40 * S, 50 * S, { color: '#e6ebf2', sc: back(kk), maxW: slot * 0.96 * S });
        }
        x.restore();
      },
    };
  },
};
