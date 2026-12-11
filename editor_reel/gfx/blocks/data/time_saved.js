// BLOCCO "time_saved": orologio 3D le cui lancette corrono veloci e si fermano sulla parola "on",
// sotto la scritta grande "−10 ore" e "a settimana" (testo e numeri dai parametri).
// { "block":"time_saved", "at":"risparmio", "amount":10, "unit":"ore", "per":"settimana", "label":"grazie all'automazione", "on":"settimana" }
// Parametri: amount (10), from (0), unit ("ore"), sign ("−"; "" = nessuno), per ("settimana" -> "a settimana"; "" = niente riga),
//   line2 (testo libero al posto di "a <per>"), label (terza riga piccola, opzionale), on (parola dell'arrivo; default 2 s), turns (giri della lancetta lunga, default = amount, max 14), accent.
import { tAt, life, fmtNum, countAt, decOf, countTicks, proj, clipPanel, txt, makeBurst, glow, vivid, col, canvasTex, contactShadow, THREE, lin, eout, eio, back, elastic, mix } from './_kit.js';

function faceTex() {
  const T = canvasTex(512, 512); const x = T.ctx;
  const g = x.createRadialGradient(256, 220, 40, 256, 256, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe5ee'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 256, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2; const big = i % 5 === 0; const r0 = big ? 200 : 214, r1 = 232;
    x.strokeStyle = big ? '#1b2230' : '#8a94a6'; x.lineWidth = big ? 10 : 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); x.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); x.stroke();
  }
  x.fillStyle = '#1b2230'; x.font = '900 58px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [[12, 0], [3, 1], [6, 2], [9, 3]].forEach(([n, q]) => { const a = q * Math.PI / 2; x.fillText(String(n), 256 + Math.sin(a) * 158, 260 - Math.cos(a) * 158); });
  return T.tex;
}

export default {
  name: 'time_saved', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82');
    const a = s.t0 + 0.35; let on = tAt(c, s, r.on, a + 2.0); if (on < a + 0.7) on = a + 0.7;
    c.sfx('pop', s.t0, 0.6, { f: 500 }); c.sfx('riser', a, 0.45, { d: on - a });
    countTicks(c, a, on, eout, 22, 0.3);
    c.sfx('impact', on, 0.8); c.sfx('ding', on + 0.03, 0.6, { f: 1568 }); c.sfx('ding', on + 0.13, 0.4, { f: 2093 }); c.flash(on + 0.02, accent, 0.14);
    return { accent, a, on };
  },
  build(c, r, d) {
    const { accent, a, on } = d; const amount = r.amount ?? 10; const turns = Math.min(14, Math.max(2, r.turns ?? amount));
    const R = 205, CV = 330;
    const g = c.group(); const clock = new THREE.Group(); g.add(clock);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R + 26, R + 34, 70, 72), vivid(accent, { dark: -0.35 })); body.rotation.x = Math.PI / 2; body.position.z = -30; clock.add(body);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(R + 14, 14, 20, 72), vivid(accent, { dark: -0.15, metalness: 0.3 })); bezel.position.z = 8; clock.add(bezel);
    const face = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshBasicMaterial({ map: faceTex(), toneMapped: false })); face.position.z = 6; clock.add(face);
    const handM = vivid('#1b2230', { dark: 0, roughness: 0.3 });
    const mkHand = (len, wdt, z, m) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 6), m); b.position.y = len / 2 - 18; p.add(b); p.position.z = z; clock.add(p); return p; };
    const hH = mkHand(120, 16, 14, handM), hM = mkHand(175, 11, 20, handM), hS = mkHand(185, 5, 26, vivid('#ff4d4f', { dark: -0.1 }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 14, 24), vivid(accent, { dark: -0.2 })); cap.rotation.x = Math.PI / 2; cap.position.z = 30; clock.add(cap);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 1.6, 48, 16, 0, Math.PI * 2, 0, 0.67), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.04, clearcoat: 1, depthWrite: false }));
    glass.rotation.x = Math.PI / 2; glass.position.z = 10 - R * 1.6 * Math.cos(0.67); clock.add(glass);
    const halo = glow(c, accent, 1000); halo.position.z = -100; g.add(halo);
    const sh = contactShadow(560, 150); sh.position.set(0, -R - 70, -80); g.add(sh);
    // scie luminose dietro la lancetta lunga mentre corre
    const trail = glow(c, accent, 260); clock.add(trail);
    const tA = new THREE.Object3D(); tA.position.set(0, -R - 100, 0); g.add(tA);
    const burst = makeBurst(c, accent, 20, 131); const bp = new THREE.Vector3();
    const unit = r.unit ?? 'ore', sign = r.sign ?? '−'; const dec = r.decimals ?? decOf(amount);
    const line2 = r.line2 ?? ((r.per ?? 'settimana') ? 'a ' + (r.per ?? 'settimana') : '');
    return {
      update(t) {
        const L = life(c, t); const pop = Math.sin(Math.PI * lin(t, on, on + 0.4));
        c.place(g, 540, CV + Math.sin(t * 1.8) * 7 + (1 - eout(L.a)) * 150 + L.o * 300, 0);
        g.scale.setScalar(c.S * mix(0.5, 1, back(L.a)) * (1 + 0.05 * pop) * (1 - L.o * 0.5));
        g.rotation.set(0.12 + 0.03 * Math.sin(t * 1.3), -0.22 + 0.08 * Math.sin(t * 0.8) + (1 - eout(L.a)) * 1.5, 0.02 * Math.sin(t));
        g.visible = L.a > 0 && L.o < 1;
        // giro delle lancette: veloce all'inizio, poi rallenta e si ferma con un piccolo rimbalzo
        const p = lin(t, a, on); const sp = eout(p); const settle = t > on ? Math.sin((t - on) * 20) * Math.exp(-(t - on) * 7) * 0.06 : 0;
        const ang = sp * turns * Math.PI * 2 + settle; const base = -Math.PI * 0.2;
        hM.rotation.z = -(ang + base); hH.rotation.z = -(ang / 12 + base * 0.3 + 1.9); hS.rotation.z = -(ang * 3 + t * 0.6 + 0.5);
        const spinning = p > 0 && p < 1; trail.visible = spinning; if (spinning) { const aa = ang + base; trail.position.set(Math.sin(aa) * 120, Math.cos(aa) * 120, 30); trail.material.opacity = 0.7 * (1 - p); trail.scale.setScalar(240); }
        halo.material.opacity = 0.2 + 0.4 * pop + (spinning ? 0.1 * Math.sin(t * 20) : 0);
        bp.copy(c.world(540, CV, 80)); burst.update(t, on, bp, 1.1);
      },
      over(x, t, k) {
        const L = life(c, t); if (L.a <= 0 || L.o >= 1) return; const S = c.S * (1 - L.o * 0.5);
        x.save(); clipPanel(x, c, k);
        const pop = Math.sin(Math.PI * lin(t, on, on + 0.4)); const [X, Y0] = proj(c, tA);
        const v = countAt(t, a, on, r.from ?? 0, amount, dec);
        const main = (sign && v !== 0 ? sign : '') + fmtNum(v, dec) + (unit ? ' ' + unit : '');
        const e = back(lin(t, c.t0 + 0.15, c.t0 + 0.55));
        txt(x, main, X, Y0 + 80 * S, 150 * S, { glow: accent, sc: e * (1 + 0.12 * pop), maxW: 940 * S });
        if (line2) txt(x, line2, X, Y0 + 195 * S, 58 * S, { family: 'Inter', weight: 800, color: '#e6f6ec', sc: e, maxW: 940 * S });
        if (r.label) txt(x, r.label, X, Y0 + 268 * S, 40 * S, { family: 'Inter', weight: 600, color: '#9fb0c4', sc: e, maxW: 940 * S });
        x.restore();
      },
    };
  },
};
