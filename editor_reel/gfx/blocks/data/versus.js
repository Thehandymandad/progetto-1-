// BLOCCO "versus": confronto A contro B. Due card 3D (icona, titolo, valore opzionale, 3 punti), "VS" al centro,
// sulla parola "win" il vincitore si illumina (sale, bagliore, spunte verdi) e l'altro si spegne.
// { "block":"versus", "at":"mano", "a":{"title":"A mano","icon":"user","points":["3 ore al giorno","Errori di battitura","Stress"]},
//   "b":{"title":"Con l'AI","icon":"robot","points":["5 minuti","Zero errori","Gira da sola"],"at":"AI"}, "win":"vince" }
// Parametri: a / b = { title, icon, value?, points[] (stringhe), at? (parola di entrata), color? }, vs (parola del VS),
//   winner ("a" | "b", default "b"), win (parola in cui vince; default 1.2 s dopo la seconda card), accent.
import { makeCard } from '../../core/devices.js';
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, glassFace, checkMark, makeBurst, glow, vivid, col, hexInt, canvasTex, wrapLines, checkBadge3D, contactShadow, THREE, lin, eout, eio, back, elastic, mix } from './_kit.js';

const DA = { title: 'A mano', icon: 'user', points: ['3 ore al giorno', 'Errori di battitura', 'Sempre di corsa'] };
const DB = { title: "Con l'AI", icon: 'robot', points: ['5 minuti', 'Zero errori', 'Lavora da sola'] };

export default {
  name: 'versus', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82');
    const A = { ...DA, ...(r.a || {}) }, B = { ...DB, ...(r.b || {}) };
    A.t = Math.max(s.t0, tAt(c, s, A.at, s.t0)); B.t = Math.max(A.t + 0.3, tAt(c, s, B.at, A.t + 0.6));
    const tv = Math.max(B.t + 0.15, tAt(c, s, r.vs, B.t + 0.3));
    let tw = tAt(c, s, r.win, tv + 1.2); if (tw < tv + 0.4) tw = tv + 0.4;
    c.sfx('whoosh', A.t, 0.5, { d: 0.3 }); c.sfx('thud', A.t + 0.1, 0.5);
    c.sfx('whoosh', B.t, 0.5, { d: 0.3 }); c.sfx('thud', B.t + 0.1, 0.5);
    c.sfx('impact', tv + 0.05, 0.8); c.sfx('pop', tv + 0.05, 0.6, { f: 300 });
    c.sfx('ding', tw, 0.6, { f: 1568 }); c.sfx('ding', tw + 0.1, 0.4, { f: 2093 }); c.flash(tw + 0.02, accent, 0.14);
    return { accent, A, B, tv, tw, win: r.winner === 'a' ? 0 : 1 };
  },
  build(c, r, d) {
    const { accent, A, B, tv, tw, win } = d;
    const CW = 410, CH = 640, CR = 38, res = 1.1, V = 580;
    const sides = [A, B].map((P, i) => {
      const color = col(P.color, i === win ? accent : '#8792a6');
      const card = makeCard({ w: CW, h: CH, r: CR, color: hexInt(color), res, depth: 22 });
      card.back.material.emissive = new THREE.Color(color); card.back.material.emissiveIntensity = 0;
      const g = c.group(); g.add(card.g);
      const ic = makeIcon3D(P.icon || 'ai', 150); const ig = new THREE.Group(); ig.add(ic); ig.position.set(0, CH / 2 + 6, 60); g.add(ig);
      const halo = glow(c, color, 900); halo.position.z = -60; g.add(halo);
      const sh = contactShadow(560, 160); sh.position.set(0, -CH / 2 - 50, -60); g.add(sh);
      return { P, i, color, card, g, ig, halo, U: i ? 795 : 285, isWin: i === win };
    });
    // emblema VS: disco metallico con scritta
    const vsT = canvasTex(256, 256); const vx = vsT.ctx;
    const vg = vx.createLinearGradient(0, 0, 0, 256); vg.addColorStop(0, '#ffe08a'); vg.addColorStop(1, '#f59e0b'); vx.fillStyle = vg; vx.beginPath(); vx.arc(128, 128, 128, 0, Math.PI * 2); vx.fill();
    vx.fillStyle = '#3b2300'; vx.font = '900 118px Montserrat'; vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.fillText('VS', 128, 136);
    const vs = new THREE.Group(); const R = 72;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R + 8, R + 8, 34, 48), vivid('#F5B92E', { dark: -0.3, metalness: 0.6, roughness: 0.25 })); rim.rotation.x = Math.PI / 2; vs.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: vsT.tex, toneMapped: false })); face.position.z = 17.5; vs.add(face);
    const vsG = c.group(); vsG.add(vs);
    const badge = checkBadge3D(accent, 'check', 62); const bG = c.group(); bG.add(badge);
    const burstV = makeBurst(c, '#FFC83D', 14, 61, 0.7), burstW = makeBurst(c, accent, 20, 62);
    const bp = new THREE.Vector3();
    const draw = (sd, t) => {
      const { card, P, color, isWin } = sd; const x = card.ctx, w = card.w, h = card.h; const k = res;
      const wk = lin(t, tw, tw + 0.3);
      glassFace(x, w, h, CR * k, color, { border: isWin ? 0.4 + 0.5 * wk : 0.4 });
      let y = 118 * k;
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = 60 * k; x.font = `900 ${fs}px Montserrat`; while (x.measureText(P.title).width > w - 50 * k && fs > 40 * k) { fs -= 2; x.font = `900 ${fs}px Montserrat`; }
      x.fillText(P.title, w / 2, y); y += 50 * k;
      if (P.value) { y += 40 * k; let vf = 84 * k; x.font = `900 ${vf}px Montserrat`; while (x.measureText(P.value).width > w - 50 * k && vf > 40 * k) { vf -= 2; x.font = `900 ${vf}px Montserrat`; }
        x.save(); x.shadowColor = color; x.shadowBlur = 24; x.fillStyle = isWin ? '#fff' : '#d5dbe4'; x.fillText(P.value, w / 2, y); x.restore(); y += 60 * k; }
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(40 * k, y, w - 80 * k, 2 * k); y += 34 * k;
      const pts = (P.points || []).slice(0, 4); const pt0 = P.t + 0.35;
      pts.forEach((p, j) => {
        const e = lin(t, pt0 + j * 0.16, pt0 + j * 0.16 + 0.25); if (e <= 0) return;
        x.font = `600 ${40 * k}px Inter`; const lines = wrapLines(x, String(p), w - 110 * k).slice(0, 2);
        const bh = lines.length * 48 * k; const cy = y + bh / 2 - 6 * k;
        x.save(); x.globalAlpha = 1; x.translate(0, (1 - eout(e)) * 30 * k);
        // segno: pallino prima della vittoria, poi spunta (vincitore) o trattino (perdente)
        if (wk > 0 && isWin) { x.fillStyle = accent; x.beginPath(); x.arc(52 * k, cy, 20 * k, 0, Math.PI * 2); x.fill(); checkMark(x, 52 * k, cy + 1 * k, 26 * k, '#06210f', 0.24); }
        else { x.fillStyle = wk > 0 ? '#5d6675' : color; x.beginPath(); x.arc(52 * k, cy, 9 * k, 0, Math.PI * 2); x.fill(); }
        x.fillStyle = wk > 0 && !isWin ? '#8a93a2' : '#e9eef5'; x.textAlign = 'left';
        lines.forEach((ln, li) => x.fillText(ln, 86 * k, y + li * 48 * k + 14 * k)); x.restore();
        y += bh + 26 * k;
      });
      if (!isWin && wk > 0) { x.fillStyle = `rgba(5,8,12,${0.35 * wk})`; x.beginPath(); x.roundRect(0, 0, w, h, CR * k); x.fill(); }
      card.tex.needsUpdate = true;
    };
    return {
      update(t) {
        const L = life(c, t); const wk = eout(lin(t, tw, tw + 0.4)); const wp = Math.sin(Math.PI * lin(t, tw, tw + 0.4));
        for (const sd of sides) {
          draw(sd, t); const a = lin(t, sd.P.t, sd.P.t + 0.42); sd.g.visible = a > 0 && L.o < 1;
          const dir = sd.i ? 1 : -1;
          const sc = sd.isWin ? 1 + 0.05 * wk + 0.03 * wp : 1 - 0.06 * wk;
          c.place(sd.g, sd.U + dir * (1 - eout(a)) * 120, V + Math.sin(t * 1.8 + sd.i) * 7 - (sd.isWin ? 18 * wk : -10 * wk) + L.o * 300, sd.isWin ? 60 * wk : -40 * wk);
          sd.g.scale.setScalar(c.S * mix(0.5, 1, back(a)) * sc * (1 - L.o * 0.5));
          sd.g.rotation.set(-0.06 + 0.02 * Math.sin(t * 1.3 + sd.i), -dir * (0.12 - 0.08 * (sd.isWin ? wk : 0)) + (1 - eout(a)) * dir * 0.8, 0);
          sd.card.back.material.emissiveIntensity = sd.isWin ? 0.5 * wk + 0.6 * wp : 0;
          sd.halo.material.opacity = sd.isWin ? 0.35 * wk + 0.05 * Math.sin(t * 3) : 0;
          const ia = lin(t, sd.P.t + 0.1, sd.P.t + 0.5); sd.ig.scale.setScalar(elastic(ia));
          sd.ig.rotation.set(0.2 + 0.05 * Math.sin(t * 1.6), (1 - eout(ia)) * 4 + 0.25 * Math.sin(t * 1.3 + sd.i), 0.04);
        }
        const v = lin(t, tv, tv + 0.42); vsG.visible = v > 0 && L.o < 1;
        c.place(vsG, 540, V - CH / 2 - 10 + Math.sin(t * 2.4) * 8 + L.o * 300, 160); vsG.scale.setScalar(c.S * elastic(v) * (1 - L.o) * (1 - 0.15 * wk));
        vsG.rotation.set(0.15 * Math.sin(t * 1.5), (1 - eout(v)) * 6 + 0.25 * Math.sin(t * 1.1), 0.08 * Math.sin(t));
        bp.copy(c.world(540, V - CH / 2 - 10, 160)); burstV.update(t, tv + 0.05, bp, 0.8);
        const W = sides[win]; const b = lin(t, tw, tw + 0.42); bG.visible = b > 0 && L.o < 1;
        c.place(bG, W.U + 150, V - 345 + Math.sin(t * 2) * 6 + L.o * 300, 140); bG.scale.setScalar(c.S * elastic(b) * (1 - L.o));
        bG.rotation.set(0.2, (1 - eout(b)) * 5 + 0.25 * Math.sin(t * 2), 0.1);
        bp.copy(c.world(W.U, V - 80, 80)); burstW.update(t, tw, bp, 1.1);
      },
    };
  },
};
