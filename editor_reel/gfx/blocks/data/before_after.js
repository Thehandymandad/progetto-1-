// BLOCCO "before_after": due lastre 3D una sopra l'altra, "Prima" (rossa, si spegne e il valore viene barrato)
// e "Dopo" (verde, si accende), collegate da una freccia 3D che scende sulla parola "after".
// { "block":"before_after", "at":"prima", "before":{"value":"10 ore","sub":"a settimana, a mano"},
//   "after":{"value":"20 min","sub":"con l'automazione"}, "afterAt":"adesso" }
// Parametri: before / after = { label ("Prima" / "Dopo"), value, sub, icon (icona 3D a destra; false = nessuna), color },
//   afterAt (parola in cui arriva "Dopo"; default 1.4 s dopo l'entrata), accent (colore di "Dopo").
import { makeCard } from '../../core/devices.js';
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, glassFace, makeBurst, glow, vivid, col, hexInt, rgba, checkBadge3D, contactShadow, THREE, lin, eout, back, elastic, mix } from './_kit.js';

export default {
  name: 'before_after', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent || r.after?.color, '#2DDC82');
    let ta = tAt(c, s, r.afterAt, s.t0 + 1.5); if (ta < s.t0 + 0.6) ta = s.t0 + 0.6;
    c.sfx('whoosh', s.t0, 0.5, { d: 0.3 }); c.sfx('thud', s.t0 + 0.08, 0.5); c.sfx('error', s.t0 + 0.3, 0.25);
    c.sfx('swoosh', ta - 0.2, 0.6); c.sfx('impact', ta + 0.1, 0.7); c.sfx('ding', ta + 0.14, 0.6, { f: 1760 });
    c.flash(ta + 0.12, accent, 0.14);
    return { accent, ta };
  },
  build(c, r, d) {
    const { accent, ta } = d;
    const BF = { label: 'Prima', value: '10 ore', sub: 'a settimana, a mano', icon: 'hourglass', ...(r.before || {}) };
    const AF = { label: 'Dopo', value: '20 min', sub: "con l'automazione", icon: 'rocket', ...(r.after || {}) };
    const red = col(BF.color, '#FF5A5F');
    const CW = 940, CH = 330, CR = 40, res = 1.1;
    const mk = (P, color, t1, U, V, isAfter) => {
      const card = makeCard({ w: CW, h: CH, r: CR, color: hexInt(color), res, depth: 24 });
      card.back.material.emissive = new THREE.Color(color); card.back.material.emissiveIntensity = 0;
      const g = c.group(); g.add(card.g);
      const ic = P.icon ? makeIcon3D(P.icon, 170) : null; const ig = new THREE.Group(); if (ic) ig.add(ic); ig.position.set(CW / 2 - 140, 0, 70); g.add(ig);
      const halo = glow(c, color, 1100); halo.position.z = -70; g.add(halo);
      const sh = contactShadow(1000, 140); sh.position.set(0, -CH / 2 - 40, -60); g.add(sh);
      return { P, color, card, g, ig, ic, halo, t1, U, V, isAfter };
    };
    const B = mk(BF, red, c.t0, 540, 245, false), A = mk(AF, accent, ta, 540, 795, true);
    // freccia 3D verso il basso
    const sh = new THREE.Shape(); sh.moveTo(-34, 60); sh.lineTo(34, 60); sh.lineTo(34, 0); sh.lineTo(78, 0); sh.lineTo(0, -72); sh.lineTo(-78, 0); sh.lineTo(-34, 0); sh.closePath();
    const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 34, bevelEnabled: true, bevelThickness: 8, bevelSize: 6, bevelSegments: 4 }), vivid(accent, { emissiveIntensity: 0.15 }));
    arrow.position.z = -17; const arG = c.group(); arG.add(arrow);
    const badge = checkBadge3D(accent, 'check', 58); const bG = c.group(); bG.add(badge);
    const burst = makeBurst(c, accent, 20, 71); const bp = new THREE.Vector3();
    const draw = (S, t) => {
      const { card, P, color, isAfter } = S; const x = card.ctx, w = card.w, h = card.h, k = res;
      const off = !isAfter ? lin(t, ta, ta + 0.35) : 0; const on = isAfter ? lin(t, ta + 0.1, ta + 0.45) : 0;
      glassFace(x, w, h, CR * k, color, { border: isAfter ? 0.5 + 0.4 * on : 0.55 - 0.25 * off, top: isAfter ? '#14261d' : '#261a1d', bot: '#0b1016' });
      const tx = 56 * k; const maxW = (P.icon ? w - 330 * k : w - 110 * k);
      // etichetta a pillola
      x.font = `800 ${34 * k}px Inter`; const lab = String(P.label).toUpperCase(); const lw = x.measureText(lab).width + 44 * k;
      x.fillStyle = rgba(color, isAfter ? 1 : 0.9 - 0.4 * off); x.beginPath(); x.roundRect(tx, 34 * k, lw, 54 * k, 27 * k); x.fill();
      x.fillStyle = isAfter ? '#06210f' : '#2a0b0c'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(lab, tx + 22 * k, 62 * k);
      // valore grande
      let fs = 128 * k; x.font = `900 ${fs}px Montserrat`; while (x.measureText(P.value).width > maxW && fs > 50 * k) { fs -= 3; x.font = `900 ${fs}px Montserrat`; }
      const vy = 178 * k; x.save(); if (isAfter) { x.shadowColor = color; x.shadowBlur = 20 + 40 * Math.sin(Math.PI * on); }
      x.fillStyle = isAfter ? '#ffffff' : (off > 0 ? '#9aa1ad' : '#f1f3f6'); x.fillText(P.value, tx - 4 * k, vy); x.restore();
      // barra rossa sul valore di "Prima"
      if (!isAfter && off > 0) { const vw = x.measureText(P.value).width; x.strokeStyle = red; x.lineWidth = 12 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(tx - 10 * k, vy + 4 * k); x.lineTo(tx - 10 * k + (vw + 20 * k) * eout(off), vy - 6 * k); x.stroke(); }
      if (P.sub) { let ss = 44 * k; x.font = `600 ${ss}px Inter`; while (x.measureText(P.sub).width > maxW && ss > 30 * k) { ss -= 2; x.font = `600 ${ss}px Inter`; } x.fillStyle = isAfter ? '#d8f5e4' : '#b6bcc6'; x.fillText(P.sub, tx, 272 * k); }
      if (!isAfter && off > 0) { x.fillStyle = `rgba(5,8,12,${0.3 * off})`; x.beginPath(); x.roundRect(0, 0, w, h, CR * k); x.fill(); }
      card.tex.needsUpdate = true;
    };
    return {
      update(t) {
        const L = life(c, t);
        for (const S of [B, A]) {
          draw(S, t); const a = lin(t, S.t1, S.t1 + 0.42); S.g.visible = a > 0 && L.o < 1;
          const off = !S.isAfter ? eout(lin(t, ta, ta + 0.4)) : 0; const pop = S.isAfter ? Math.sin(Math.PI * lin(t, ta + 0.1, ta + 0.5)) : 0;
          c.place(S.g, S.U, S.V + Math.sin(t * 1.8 + (S.isAfter ? 1 : 0)) * 6 + (1 - eout(a)) * 140 + L.o * 300, S.isAfter ? 30 : -30 * off);
          S.g.scale.setScalar(c.S * mix(0.5, 1, back(a)) * (1 - 0.06 * off) * (1 + 0.03 * pop) * (1 - L.o * 0.5));
          S.g.rotation.set(-0.08 + 0.02 * Math.sin(t * 1.2), 0.06 * Math.sin(t * 0.8 + (S.isAfter ? 2 : 0)), 0);
          S.card.back.material.emissiveIntensity = S.isAfter ? 0.25 + 0.6 * pop : 0;
          S.halo.material.opacity = S.isAfter ? 0.28 * lin(t, ta, ta + 0.4) : 0.12 * (1 - off);
          if (S.ic) { const ia = lin(t, S.t1 + 0.1, S.t1 + 0.5); S.ig.scale.setScalar(elastic(ia) * (1 - 0.15 * off)); S.ig.rotation.set(0.2 + 0.05 * Math.sin(t * 1.6), (1 - eout(ia)) * 4 + 0.3 * Math.sin(t * 1.2), 0.04); }
        }
        const ar = lin(t, ta - 0.25, ta + 0.15); arG.visible = ar > 0 && L.o < 1;
        c.place(arG, 540, 520 - (1 - eout(ar)) * 70 + Math.sin(t * 4) * 6 + L.o * 300, 120);
        arG.scale.setScalar(c.S * elastic(ar) * (1 - L.o)); arG.rotation.set(0.2, 0.4 * Math.sin(t * 1.5), 0);
        const b = lin(t, ta + 0.25, ta + 0.65); bG.visible = b > 0 && L.o < 1;
        c.place(bG, 540 + CW / 2 - 70, 795 - CH / 2 + 30 + L.o * 300, 120); bG.scale.setScalar(c.S * elastic(b) * (1 - L.o)); bG.rotation.set(0.2, (1 - eout(b)) * 5 + 0.25 * Math.sin(t * 2), 0.1);
        bp.copy(c.world(400, 795, 80)); burst.update(t, ta + 0.1, bp, 1.1);
      },
    };
  },
};
