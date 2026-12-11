// BLOCCO "progress": barra di avanzamento 3D (tubo di vetro con dentro un riempimento luminoso a strisce)
// con percentuale grande e stato: "Caricamento…" mentre si riempie, "Fatto" con spunta 3D all'arrivo.
// { "block":"progress", "at":"parte", "title":"Invio 240 fatture", "label":"Invio in corso…", "done":"Fatto", "on":"finito" }
// Parametri: title (sopra), label (stato durante), done (stato finale), from (0), to (100), on (parola della fine;
//   default 2.2 s dopo l'entrata), icon (icona 3D accanto alla percentuale, opzionale), accent (colore durante), doneColor.
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, fmtNum, countTicks, proj, clipPanel, txt, checkMark, makeBurst, glow, vivid, phys, col, canvasTex, checkBadge3D, contactShadow, THREE, lin, eout, eio, back, elastic, mix } from './_kit.js';

export default {
  name: 'progress', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#4DA3FF'), doneColor = col(r.doneColor, '#2DDC82');
    const a = s.t0 + 0.4; let on = tAt(c, s, r.on, a + 2.0); if (on < a + 0.6) on = a + 0.6;
    c.sfx('click', s.t0 + 0.05, 0.6); c.sfx('riser', a, 0.45, { d: on - a });
    countTicks(c, a, on, eio, 10, 0.22);
    c.sfx('impact', on, 0.7); c.sfx('ding', on + 0.02, 0.6, { f: 1568 }); c.sfx('notify', on + 0.12, 0.4);
    c.flash(on + 0.02, doneColor, 0.14);
    return { accent: r.accent ? accent : doneColor, fill: accent, doneColor, a, on };
  },
  build(c, r, d) {
    const { fill, doneColor, a: ta, on } = d; const from = r.from ?? 0, to = r.to ?? 100;
    const LEN = 760, RT = 62, RF = 46;
    const g = c.group();
    // riempimento: semisfera + cilindro (allungato) + semisfera, con texture a strisce che scorre
    const st = canvasTex(256, 64); const sx = st.ctx;
    for (let i = -2; i < 12; i++) { sx.fillStyle = i % 2 ? '#ffffff' : '#c9d6e6'; sx.beginPath(); sx.moveTo(i * 32, 64); sx.lineTo(i * 32 + 32, 64); sx.lineTo(i * 32 + 64, 0); sx.lineTo(i * 32 + 32, 0); sx.fill(); }
    st.tex.wrapS = st.tex.wrapT = THREE.RepeatWrapping; st.tex.repeat.set(6, 1);
    const fm = vivid(fill, { dark: -0.15, map: st.tex, emissiveIntensity: 0.25 });
    const capGeo = new THREE.SphereGeometry(RF, 32, 20);
    const c0 = new THREE.Mesh(capGeo, fm), c1 = new THREE.Mesh(capGeo, fm);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(RF, RF, 1, 32, 1, true), fm); cyl.rotation.z = Math.PI / 2;
    const fillG = new THREE.Group(); fillG.add(c0, c1, cyl); g.add(fillG);
    // tubo di vetro attorno
    const glass = new THREE.Mesh(new THREE.CapsuleGeometry(RT, LEN, 12, 40), new THREE.MeshPhysicalMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false }));
    glass.rotation.z = Math.PI / 2; glass.renderOrder = 2; g.add(glass);
    const back3 = new THREE.Mesh(new THREE.CapsuleGeometry(RT - 4, LEN, 8, 32), phys(0x0c1118, { roughness: 0.6, envMapIntensity: 0.2, side: THREE.BackSide })); back3.rotation.z = Math.PI / 2; g.add(back3);
    const sh = contactShadow(LEN + 300, 140); sh.position.set(0, -RT - 50, -40); g.add(sh);
    const tip = glow(c, fill, 200); g.add(tip);
    const badge = checkBadge3D(doneColor, 'check', 70); const bg = c.group(); bg.add(badge);
    const icon = r.icon ? makeIcon3D(r.icon, 150) : null; const ig = c.group(); if (icon) ig.add(icon);
    const burst = makeBurst(c, doneColor, 18, 51); const bp = new THREE.Vector3();
    const endA = new THREE.Object3D(); endA.position.set(LEN / 2, 0, 0); g.add(endA);
    const pctA = new THREE.Object3D(); pctA.position.set(icon ? 90 : 0, 200, 0); g.add(pctA);
    const stA = new THREE.Object3D(); stA.position.set(0, -160, 0); g.add(stA);
    const titA = new THREE.Object3D(); titA.position.set(0, 400, 0); g.add(titA);
    const cF = new THREE.Color(fill), cD = new THREE.Color(doneColor), tmp = new THREE.Color();
    const V = 560;
    return {
      update(t) {
        const L = life(c, t);
        c.place(g, 540, V + Math.sin(t * 1.8) * 6 + (1 - eout(L.a)) * 150 + L.o * 280, 0);
        g.scale.setScalar(c.S * mix(0.5, 1, back(L.a)) * (1 - L.o * 0.5));
        g.rotation.set(0.12 + 0.03 * Math.sin(t * 1.3), -0.12 + 0.06 * Math.sin(t * 0.8), 0);
        g.visible = L.a > 0 && L.o < 1;
        const p = eio(lin(t, ta, on)); const done = lin(t, on, on + 0.3);
        const x0 = -LEN / 2, xl = x0 + LEN * p;
        fillG.visible = p > 0.001; c0.position.set(x0, 0, 0); c1.position.set(xl, 0, 0); cyl.position.set((x0 + xl) / 2, 0, 0); cyl.scale.set(1, Math.max(0.001, xl - x0), 1);
        st.tex.offset.x = -t * 1.6;
        tmp.copy(cF).lerp(cD, done); fm.emissive.copy(tmp); fm.color.copy(tmp).multiplyScalar(0.62); fm.emissiveIntensity = 0.25 + 0.6 * Math.sin(Math.PI * done);
        tip.visible = p > 0.01 && p < 0.999; tip.position.set(xl, 0, 50); tip.material.opacity = 0.9; tip.scale.setScalar(180 + 40 * Math.sin(t * 25));
        // spunta: rimbalza all'estremità destra quando finisce
        const b = lin(t, on, on + 0.42); bg.visible = b > 0 && L.o < 1; endA.getWorldPosition(bp);
        if (bg.visible) { bg.position.set(bp.x + 6 * c.S, bp.y, bp.z + 110); bg.scale.setScalar(c.S * elastic(b) * (1 - L.o)); bg.rotation.set(0.2, (1 - eout(b)) * 5 + 0.25 * Math.sin(t * 2), 0.1); }
        burst.update(t, on, bp, 0.9);
        if (icon) { const e = lin(t, c.t0 + 0.12, c.t0 + 0.52); ig.visible = e > 0 && L.o < 1; c.place(ig, 270, V - 190 + Math.sin(t * 2.2) * 9 + L.o * 280, 60);
          ig.scale.setScalar(c.S * elastic(e) * (1 - L.o)); ig.rotation.set(0.2, (1 - eout(e)) * 4 + 0.3 * Math.sin(t * 1.4), 0.05); }
      },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const S = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        const sc = back(L.a); const p = eio(lin(t, ta, on)); const done = lin(t, on, on + 0.3); const pop = Math.sin(Math.PI * lin(t, on, on + 0.38));
        const [px, py] = proj(c, pctA); const val = Math.round(from + (to - from) * p);
        txt(x, fmtNum(val) + '%', px, py, 150 * S, { glow: done > 0 ? doneColor : fill, sc: sc * (1 + 0.12 * pop) });
        if (r.title) { const [tx, ty] = proj(c, titA); txt(x, r.title, tx, ty, 62 * S, { sc, maxW: 940 * S, box: c }); }
        const [sx2, sy] = proj(c, stA);
        if (t < on) {
          const dots = '.'.repeat(1 + Math.floor(t * 3) % 3); let lab = r.label ?? 'Caricamento…'; if (lab.endsWith('…')) lab = lab.slice(0, -1) + dots.padEnd(3, ' ');
          txt(x, lab, sx2, sy, 50 * S, { family: 'Inter', weight: 700, color: '#c9d3e0', sc, maxW: 900 * S });
        } else {
          const e = back(lin(t, on, on + 0.35)); const lab = r.done ?? 'Fatto';
          x.font = `800 ${58 * S}px Inter`; const w = x.measureText(lab).width + 80 * S;
          txt(x, lab, sx2 - 34 * S, sy, 58 * S, { family: 'Inter', weight: 800, color: doneColor, sc: e, glow: doneColor });
          x.save(); x.translate(sx2 + w / 2 - 20 * S, sy); x.scale(e, e); checkMark(x, 0, 0, 52 * S, doneColor, 0.22); x.restore();
        }
        x.restore();
      },
    };
  },
};
