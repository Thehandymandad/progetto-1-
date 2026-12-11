// BLOCCO "orbit": un'icona centrale grande e 4–8 icone che le orbitano attorno su un anello luminoso in 3D.
// { "block":"orbit", "at":"Claude", "center":"claude", "apps":["gmail","sheets","slack","notion","calendar","drive"], "collect":"tutto", "until":"fine" }
// center  = icona al centro (default claude)          apps   = icone in orbita (4–8)
// on      = parole su cui arrivano le icone, una alla volta (default: in fila ogni 0.2 s dopo l'entrata)
// collect = parola: le icone vengono risucchiate nel centro con esplosione (opzionale)
// label   = testo sotto (default: nome dell'app centrale; false = niente)   color = colore dell'anello
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, tRef, makeBurst, appName, canvasTex, glowSprite } from './_kit.js';
import { makeIcon3D, iconColor } from '../../core/icons.js';
import { fitFont } from '../../core/util.js';

export default {
  name: 'orbit', stage: true, lead: 0.05, exit: 0.35,
  prepare(c, s, r) {
    const apps = (r.apps || ['gmail', 'sheets', 'slack', 'notion', 'calendar', 'drive']).slice(0, 8);
    const T = seq(c, s, r.on, apps.length, s.t0 + 0.55, 0.2);
    const tc = tRef(c, r.collect, s.at?.i, null);
    c.sfx('pop', s.t0 + 0.05, 1.0, { f: 440 }); c.sfx('thud', s.t0 + 0.07, 0.6); c.sfx('riser', s.t0 + 0.1, 0.35, { d: 0.5 });
    T.forEach((t, i) => c.sfx('pop', t, 0.5, { f: 700 + i * 110 }));
    if (tc != null) { c.sfx('swoosh', tc, 0.7, { d: 0.45 }); c.sfx('impact', tc + 0.45, 0.9); c.sfx('ding', tc + 0.5, 0.5, { f: 1568 }); c.flash(tc + 0.47, '#ffffff', 0.25); }
    const center = r.center || 'claude';
    return { apps, T, tc, center, accent: r.accent || iconColor(center), color: r.color || '#9be7ff' };
  },
  build(c, r, d) {
    const { apps, T, tc } = d; const n = apps.length;
    const [cu, cv] = r.pos || [540, 470]; const ringV = cv + 50, R = 360, tilt = 0.4, isz = n > 6 ? 128 : 150;
    const cg = c.group(); cg.add(makeIcon3D(d.center, 300));
    const halo = glowSprite(iconColor(d.center), 700); c.root.add(halo);
    const sats = apps.map(a => { const g = c.group(); g.add(makeIcon3D(a, isz)); return g; });
    // anello: toro nel piano orizzontale, inclinato verso la camera
    const ringMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(d.color).lerp(new THREE.Color(0xffffff), 0.4), emissive: new THREE.Color(d.color), emissiveIntensity: 1.5, roughness: 0.2, transparent: true });
    const ringGeo = new THREE.TorusGeometry(R, 5, 12, 200);
    const ring = new THREE.Mesh(ringGeo, ringMat); const rp = c.group(); rp.add(ring); ring.rotation.x = Math.PI / 2;
    const lab = r.label === false ? null : (() => {
      const txt = r.label || appName(d.center); const T2 = canvasTex(1024, 160); const x = T2.ctx; const fs = fitFont(x, txt, 900, 92, 'Montserrat', 980);
      x.font = `900 ${fs}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.strokeText(txt, 512, 84); x.fillStyle = '#fff'; x.fillText(txt, 512, 84); T2.tex.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1024, 160), new THREE.MeshBasicMaterial({ map: T2.tex, transparent: true, toneMapped: false, depthWrite: false })); const g = c.group(); g.add(m); return g;
    })();
    const burst = makeBurst(c, iconColor(d.center), { n: 26 });
    const slot = (i, t) => { const th = -Math.PI / 2 + i * Math.PI * 2 / n + t * 0.55; return [Math.cos(th) * R, Math.sin(th) * Math.sin(tilt) * R, Math.sin(th) * Math.cos(tilt) * R]; };
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        const a = lin(t, c.t0 + 0.05, c.t0 + 0.47); const pul = tc != null ? Math.sin(Math.PI * lin(t, tc + 0.42, tc + 0.8)) : 0;
        c.place(cg, cu, cv + Math.sin(t * 1.9) * 10, 0); cg.scale.setScalar(elastic(a) * S * (1 + 0.14 * pul));
        cg.rotation.set(0.12 + 0.04 * Math.sin(t * 1.5), (1 - eout(a)) * 4 + 0.12 * Math.sin(t * 0.9), 0.02);
        c.place(halo, cu, cv, -60); halo.scale.setScalar((700 + 500 * pul) * S * eout(a)); halo.material.opacity = 0.45 + 0.4 * pul;
        // anello: si disegna in 0.5 s, poi resta; si spegne quando le icone vengono risucchiate
        const rg = eout(lin(t, c.t0 + 0.2, c.t0 + 0.7)); const rgOff = tc != null ? lin(t, tc, tc + 0.45) : 0;
        rp.visible = rg > 0.01; c.place(rp, cu, ringV, 0); rp.rotation.set(tilt, 0, 0); rp.scale.setScalar(c.S * (1 - out) * (1 - 0.35 * eout(rgOff)));
        ringGeo.setDrawRange(0, Math.floor(rg * ringGeo.index.count / 3) * 3); ringMat.opacity = (1 - rgOff) * (0.9 + 0.1 * Math.sin(t * 6)); ringMat.emissiveIntensity = 1.3 + 0.5 * Math.sin(t * 5);
        sats.forEach((g, i) => {
          const b = lin(t, T[i], T[i] + 0.4); g.visible = b > 0; if (!b) return;
          const [x, y, z] = slot(i, t); const fly = 1 + 0.9 * (1 - eout(b));   // arrivano da fuori verso l'anello
          let k = 1; if (tc != null) k = 1 - eio(lin(t, tc + i * 0.03, tc + 0.42));
          const W = c.world(cu + x * fly * k, ringV + y * fly * k, z * k * c.S); g.position.copy(W);
          g.scale.setScalar(back(b) * S * (0.35 + 0.65 * k)); g.visible = k > 0.02;
          g.rotation.set(0.15, -x / R * 0.5 + (1 - eout(b)) * 3 + Math.sin(t * 2 + i) * 0.08, 0);
        });
        if (lab) { const la = lin(t, c.t0 + 0.35, c.t0 + 0.75); lab.visible = la > 0; c.place(lab, cu, 880 + (1 - eout(la)) * 40, 20); lab.scale.setScalar(back(la) * S * 0.86); }
        if (tc != null) burst.update(t, tc + 0.44, c.world(cu, cv, 40));
      },
    };
  },
};
