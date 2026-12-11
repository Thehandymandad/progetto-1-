// BLOCCO "counter": numero gigante su una lastra 3D lucida che conta da "from" a "to", con etichetta sotto.
// { "block":"counter", "at":"risparmiato", "to":2400, "unit":"€", "label":"risparmiati in un mese", "on":"euro" }
// Parametri: from (0), to (2400), unit ("€" | "%" | "h" | "x" | "ore" | ""), prefix/suffix (sostituiscono unit),
//   sign ("+" davanti ai positivi), decimals (auto da "to"), label, on (parola dell'arrivo; default 1.6 s dopo l'entrata),
//   icon (icona 3D sopra la lastra; default dall'unità, false = nessuna), accent, pos [u,v].
// Suoni: pop all'entrata, tick durante il conteggio, impact + ding (+ cash se "€") all'arrivo.
import { makeCard } from '../../core/devices.js';
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, countTicks, fmtVal, countAt, decOf, glassFace, makeBurst, glow, contactShadow, hexInt, col, THREE, lin, eout, back, elastic, mix } from './_kit.js';

const ICON_BY_UNIT = { '€': 'euro', '$': 'dollar', '%': 'percent', h: 'clock', ore: 'clock', x: 'rocket', min: 'timer' };

export default {
  name: 'counter', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, r.unit === '€' || r.unit === '$' ? '#FFC83D' : '#2DDC82');
    const a = s.t0 + 0.38; let on = tAt(c, s, r.on, s.t0 + 1.9); if (on < a + 0.5) on = a + 0.5;
    c.sfx('pop', s.t0, 0.8, { f: 520 }); c.sfx('thud', s.t0 + 0.03, 0.5);
    countTicks(c, a, on, eout, 18, 0.26);
    c.sfx('impact', on, 0.9); c.sfx('ding', on + 0.03, 0.55, { f: 1568 }); if (r.unit === '€' || r.unit === '$') c.sfx('cash', on + 0.05, 0.6);
    c.flash(on + 0.02, accent, 0.18);
    return { accent, a, on };
  },
  build(c, r, d) {
    const { accent, a: ca, on } = d; const from = r.from ?? 0, to = r.to ?? 2400; const dec = r.decimals ?? decOf(to);
    const W = 920, H = 500, R = 44;
    const card = makeCard({ w: W, h: H, r: R, color: hexInt(accent), res: 1.1, depth: 34 });
    card.back.material.metalness = 0.35; card.back.material.roughness = 0.22;
    const g = c.group(); g.add(card.g);
    const halo = glow(c, accent, 1300); halo.position.z = -80; g.add(halo);
    const sh = contactShadow(900, 180); sh.position.set(0, -H / 2 - 70, -120); sh.rotation.x = -1.2; g.add(sh);
    const iconName = r.icon === false ? null : (r.icon || ICON_BY_UNIT[r.unit] || null);
    const ig = c.group(); if (iconName) ig.add(makeIcon3D(iconName, 190));
    const burst = makeBurst(c, accent, 20, 11);
    const x = card.ctx, w = card.w, h = card.h, k = card.w / W;
    let last = '';
    const draw = (t, val, pop) => {
      const key = val + '|' + pop.toFixed(3); if (key === last) return; last = key;
      glassFace(x, w, h, R * k, accent);
      const s = fmtVal(val, r, dec);
      const cy = iconName ? h * 0.47 : h * 0.43;
      // numero: Montserrat 900, grande, con bagliore nel colore
      x.save(); x.translate(w / 2, cy); x.scale(1 + pop * 0.12, 1 + pop * 0.12);
      let fs = 250 * k; x.font = `900 ${fs}px Montserrat`; while (x.measureText(s).width > w - 110 * k) { fs -= 4; x.font = `900 ${fs}px Montserrat`; }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = accent; x.shadowBlur = 30 + pop * 50; x.fillStyle = '#ffffff'; x.fillText(s, 0, fs * 0.04);
      x.shadowColor = 'rgba(0,0,0,0)'; x.fillText(s, 0, fs * 0.04); x.restore();
      // barra di avanzamento del conteggio
      const p = to === from ? 1 : (val - from) / (to - from); const bw = w * 0.56, bx = (w - bw) / 2, by = h * 0.69;
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.beginPath(); x.roundRect(bx, by, bw, 10 * k, 5 * k); x.fill();
      x.fillStyle = accent; x.beginPath(); x.roundRect(bx, by, Math.max(10 * k, bw * Math.min(1, Math.max(0, p))), 10 * k, 5 * k); x.fill();
      if (r.label !== '' && r.label !== false) {
        let ls = 54 * k; x.font = `700 ${ls}px Inter`; const L = String(r.label ?? 'risparmiati');
        while (x.measureText(L).width > w - 90 * k && ls > 30) { ls -= 2; x.font = `700 ${ls}px Inter`; }
        x.fillStyle = '#d7dee8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L, w / 2, h * 0.84);
      }
      card.tex.needsUpdate = true;
    };
    const [U, V] = r.pos || [540, iconName ? 590 : 540];
    const bp = new THREE.Vector3();
    return {
      update(t) {
        const L = life(c, t); const val = countAt(t, ca, on, from, to, dec);
        const pop = Math.sin(Math.PI * lin(t, on, on + 0.38));
        draw(t, val, pop);
        const fl = Math.sin(t * 1.9) * 8;
        c.place(g, U, V + fl + (1 - eout(L.a)) * 160 + L.o * 260, 0);
        g.scale.setScalar(c.S * mix(0.55, 1, back(L.a)) * (1 - L.o * 0.5) * (1 + 0.04 * pop));
        g.rotation.set(mix(-0.9, -0.1, eout(L.a)) + 0.03 * Math.sin(t * 1.3), 0.1 * Math.sin(t * 0.7 + 0.6), 0.012 * Math.sin(t * 1.1));
        g.visible = L.a > 0 && L.o < 1;
        halo.material.opacity = 0.22 + 0.4 * pop + 0.05 * Math.sin(t * 3);
        // icona: arriva poco dopo la lastra, gira e rimbalza
        if (iconName) {
          const b = lin(t, c.t0 + 0.12, c.t0 + 0.52); ig.visible = b > 0 && L.o < 1;
          c.place(ig, U, V - H / 2 - 30 + Math.sin(t * 2.2 + 1) * 10 + L.o * 260, 90);
          ig.scale.setScalar(c.S * elastic(b) * (1 - L.o) * (1 + 0.1 * pop));
          ig.rotation.set(0.22 + 0.05 * Math.sin(t * 1.7), (1 - eout(b)) * 4 + 0.3 * Math.sin(t * 1.2) + pop * 0.6, 0.05);
        }
        bp.copy(c.world(U, V - 20, 60)); burst.update(t, on, bp, 1.1);
      },
    };
  },
};
