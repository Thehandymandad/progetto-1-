// BLOCCO "money": pioggia di monete e banconote 3D (instanced) che si ammucchiano sul fondo del palco,
// mentre una cifra gigante sale fino al totale sulla parola "on".
// { "block":"money", "at":"guadagnato", "to":2400, "unit":"€", "label":"in più al mese", "on":"euro" }
// Parametri: from (0), to, unit ("€"), prefix/suffix/decimals/sign come counter, label, on (parola dell'arrivo; default 2 s),
//   kind ("mix" | "coins" | "bills"), count (monete, default 70), bills (banconote, default 22), accent.
import { tAt, life, fmtVal, countAt, decOf, clipPanel, txt, glassFace, makeBurst, glow, gold, col, hexInt, canvasTex, rng, contactShadow, THREE, lin, eout, back, mix } from './_kit.js';
import { makeCard } from '../../core/devices.js';

function billTex() {
  const T = canvasTex(256, 128); const x = T.ctx;
  const g = x.createLinearGradient(0, 0, 256, 128); g.addColorStop(0, '#5fd08a'); g.addColorStop(1, '#1f8a4c'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 5; x.strokeRect(8, 8, 240, 112);
  x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.arc(128, 64, 40, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#ffffff'; x.font = '900 58px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('€', 128, 66);
  x.font = '900 30px Montserrat'; x.fillText('100', 44, 34); x.fillText('100', 212, 96);
  return T.tex;
}

export default {
  name: 'money', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#FFC83D');
    const a = s.t0 + 0.3; let on = tAt(c, s, r.on, a + 2.0); if (on < a + 0.8) on = a + 0.8;
    c.sfx('cash', s.t0 + 0.05, 0.6); c.sfx('riser', a, 0.4, { d: on - a });
    const rand = rng(91); for (let t = a + 0.15; t < on; t += 0.11 + rand() * 0.08) c.sfx('pop', t, 0.18 + rand() * 0.1, { f: 2200 + rand() * 1400 });
    c.sfx('impact', on, 0.9); c.sfx('cash', on + 0.04, 0.8); c.sfx('ding', on + 0.08, 0.5, { f: 2093 }); c.flash(on + 0.02, accent, 0.16);
    return { accent, a, on };
  },
  build(c, r, d) {
    const { accent, a, on } = d; const from = r.from ?? 0, to = r.to ?? 2400; const dec = r.decimals ?? decOf(to);
    const kind = r.kind || 'mix'; const NC = kind === 'bills' ? 0 : (r.count ?? 70), NB = kind === 'coins' ? 0 : (r.bills ?? 22);
    const rand = rng(17); const rainEnd = on + 0.6;
    // monete: cilindro dorato con bordo
    const coinGeo = new THREE.CylinderGeometry(34, 34, 9, 36);
    const coins = new THREE.InstancedMesh(coinGeo, gold({ toneMapped: false, color: 0xD99A1E }), Math.max(1, NC)); coins.count = NC; coins.frustumCulled = false; c.root.add(coins);
    const billGeo = new THREE.BoxGeometry(150, 76, 1.5);
    const bills = new THREE.InstancedMesh(billGeo, new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.6, metalness: 0, toneMapped: false }), Math.max(1, NB)); bills.count = NB; bills.frustumCulled = false; c.root.add(bills);
    const C = []; for (let i = 0; i < NC; i++) C.push({ ts: a + (rainEnd - a) * (i / NC) + rand() * 0.1, u: 130 + rand() * 820, z: -220 + rand() * 360, yl: 875 + rand() * 75, sp: (rand() - 0.5) * 18, rx: rand() * 6, tilt: (rand() - 0.5) * 0.5, dx: (rand() - 0.5) * 70 });
    const Bl = []; for (let i = 0; i < NB; i++) Bl.push({ ts: a + (rainEnd - a) * (i / NB) + rand() * 0.15, u: 210 + rand() * 660, z: -260 + rand() * 300, yl: 870 + rand() * 70, ph: rand() * 6, sw: 20 + rand() * 25, rz: (rand() - 0.5) * 0.8, vel: 520 + rand() * 260 });
    // targa scura dietro la cifra (leggibilità)
    const W = 900, H = 360; const card = makeCard({ w: W, h: H, r: 44, color: hexInt(accent), res: 1, depth: 26 }); glassFace(card.ctx, card.w, card.h, 44, accent); card.tex.needsUpdate = true;
    const g = c.group(); g.add(card.g); const halo = glow(c, accent, 1300); halo.position.z = -90; g.add(halo);
    const pile = contactShadow(1000, 200); pile.rotation.x = -Math.PI / 2; const pg = c.group(); pg.add(pile);
    const burst = makeBurst(c, accent, 22, 93, 1.1); const bp = new THREE.Vector3();
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sv = new THREE.Vector3();
    const V = 420;
    return {
      update(t) {
        const L = life(c, t); const pop = Math.sin(Math.PI * lin(t, on, on + 0.38));
        c.place(g, 540, V + Math.sin(t * 1.8) * 6 + (1 - eout(L.a)) * 140 + L.o * 300, 0);
        g.scale.setScalar(c.S * mix(0.5, 1, back(L.a)) * (1 + 0.04 * pop) * (1 - L.o * 0.5)); g.visible = L.a > 0 && L.o < 1;
        g.rotation.set(-0.08 + 0.02 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 0.8), 0);
        halo.material.opacity = 0.22 + 0.4 * pop;
        c.place(pg, 540, 945 + L.o * 300, -40); pg.scale.setScalar(c.S * lin(t, a + 0.5, on + 0.6) * (1 - L.o));
        const drop = L.o * 300, shrink = 1 - L.o;
        for (let i = 0; i < NC; i++) {
          const q = C[i]; const dt = t - q.ts; let v, sc;
          if (dt < 0) { sc = 0; v = 60; }
          else {
            sc = back(Math.min(1, dt / 0.18)) * shrink; const fall = 60 + 0.5 * 2900 * dt * dt;
            if (fall < q.yl) { v = fall; E.set(q.rx + dt * q.sp, dt * q.sp * 0.6, q.tilt); }
            else { const tl = Math.sqrt(2 * (q.yl - 60) / 2900); const ab = dt - tl; v = q.yl - Math.abs(Math.sin(ab * 14)) * 40 * Math.exp(-ab * 9); E.set(0.32 + q.tilt * 0.3, q.rx, q.tilt * 0.4); }
          }
          const ww = c.world(q.u + (dt > 0 ? q.dx * Math.min(1, dt) : 0), v + drop, q.z); P.copy(ww); Q.setFromEuler(E); Sv.setScalar(sc * c.S);
          M.compose(P, Q, Sv); coins.setMatrixAt(i, M);
        }
        coins.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < NB; i++) {
          const q = Bl[i]; const dt = t - q.ts; let v, sc, uu = q.u;
          if (dt < 0) { sc = 0; v = 60; E.set(0, 0, 0); }
          else {
            sc = back(Math.min(1, dt / 0.22)) * shrink; const fall = 60 + q.vel * dt;
            if (fall < q.yl) { v = fall; uu += Math.sin(dt * 3 + q.ph) * q.sw; E.set(0.9 + Math.sin(dt * 4 + q.ph) * 0.7, Math.sin(dt * 2.6 + q.ph) * 0.9, q.rz + Math.sin(dt * 3 + q.ph) * 0.4); }
            else { const tl = (q.yl - 60) / q.vel; v = q.yl; uu += Math.sin(tl * 3 + q.ph) * q.sw; E.set(1.05, 0, q.rz); }
          }
          P.copy(c.world(uu, v + drop, q.z)); Q.setFromEuler(E); Sv.setScalar(sc * c.S); M.compose(P, Q, Sv); bills.setMatrixAt(i, M);
        }
        bills.instanceMatrix.needsUpdate = true;
        bp.copy(c.world(540, V, 80)); burst.update(t, on, bp, 1.2);
      },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const S = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        const pop = Math.sin(Math.PI * lin(t, on, on + 0.38)); const [X, Y] = c.L.toFrame(540, V - 22 + Math.sin(t * 1.8) * 6 + (1 - eout(L.a)) * 140 + L.o * 300);
        const val = countAt(t, a, on, from, to, dec);
        txt(x, fmtVal(val, r, dec), X, Y, 190 * S, { glow: accent, sc: back(L.a) * (1 + 0.12 * pop), maxW: 820 * S });
        const lab = r.label ?? 'risparmiati'; if (lab) txt(x, lab, X, Y + 125 * S, 52 * S, { family: 'Inter', weight: 700, color: '#f3e6c4', sc: back(L.a), maxW: 820 * S });
        x.restore();
      },
    };
  },
};
