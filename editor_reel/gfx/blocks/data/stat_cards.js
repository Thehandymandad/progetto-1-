// BLOCCO "stat_cards": da 2 a 4 card KPI che entrano a cascata; ognuna ha un'icona 3D, un numero che conta
// e una pillola con freccia su (verde) o giù (rossa).
// { "block":"stat_cards", "at":"risultati", "cards":[
//    {"icon":"users","value":1240,"label":"nuovi contatti","delta":"+32%","at":"contatti"},
//    {"icon":"clock","value":18,"unit":"h","label":"risparmiate a settimana","delta":"+18 h"},
//    {"icon":"cross","value":3,"label":"errori al mese","delta":"−85%","up":false,"good":true}] }
// Parametri card: icon, value, from (0), unit/prefix/suffix/decimals, label, delta (testo della pillola), up (freccia su; default true
//   o dal segno di delta), good (colore verde anche se scende), at (parola; default cascata ogni 0.3 s). Scena: every, accent.
import { makeCard } from '../../core/devices.js';
import { makeIcon3D } from '../../core/icons.js';
import { tAt, life, fmtVal, countAt, decOf, glassFace, arrowMark, makeBurst, glow, col, hexInt, rgba, contactShadow, THREE, lin, eout, back, elastic, mix } from './_kit.js';

const DEF = [
  { icon: 'users', value: 1240, label: 'nuovi contatti', delta: '+32%' },
  { icon: 'clock', value: 18, unit: 'h', label: 'risparmiate a settimana', delta: '+18 h' },
  { icon: 'euro', value: 2400, unit: '€', label: 'fatturato in più', delta: '+21%' },
];

export default {
  name: 'stat_cards', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#4DA3FF');
    let prev = s.t0 - (r.every ?? 0.3);
    const cards = (r.cards || DEF).slice(0, 4).map(cd => { const C = { ...cd }; C.t = Math.max(s.t0, tAt(c, s, C.at, prev + (r.every ?? 0.3))); prev = C.t; return C; });
    cards.forEach((C, i) => { c.sfx('whoosh', C.t, 0.35, { d: 0.25 }); c.sfx('pop', C.t + 0.08, 0.5, { f: 600 + i * 150 }); c.sfx('ding', C.t + 1.0, 0.3, { f: 1568 + i * 200 }); });
    return { accent, cards };
  },
  build(c, r, d) {
    const { accent, cards } = d; const n = cards.length; const grid = n === 4;
    const CW = grid ? 460 : 940, CH = grid ? 430 : (n === 1 ? 420 : n === 2 ? 380 : 270), GAP = grid ? 30 : 28, res = 1.1;
    const pos = cards.map((_, i) => grid ? [540 + (i % 2 ? 1 : -1) * (CW + GAP) / 2, 520 + (i < 2 ? -1 : 1) * (CH + GAP) / 2] : [540, 520 + (i - (n - 1) / 2) * (CH + GAP)]);
    const items = cards.map((C, i) => {
      const up = C.up ?? !/^[−-]/.test(String(C.delta || '+'));
      const good = C.good ?? up; const pc = good ? '#2DDC82' : '#FF5A5F';
      const card = makeCard({ w: CW, h: CH, r: 34, color: hexInt(accent), res, depth: 20 });
      const g = c.group(); g.add(card.g);
      const isz = grid ? 130 : Math.min(170, CH * 0.58); const ig = new THREE.Group(); ig.add(makeIcon3D(C.icon || 'chart', isz));
      ig.position.set(grid ? -CW / 2 + 100 : -CW / 2 + 40 + isz / 2 + 10, grid ? CH / 2 - 100 : 0, 50); g.add(ig);
      const halo = glow(c, pc, 500); halo.position.set(CW / 2 - 120, CH / 2 - 60, 30); g.add(halo);
      const sh = contactShadow(CW + 120, 120); sh.position.set(0, -CH / 2 - 30, -50); g.add(sh);
      return { C, i, up, pc, card, g, ig, halo, isz, U: pos[i][0], V: pos[i][1], dec: C.decimals ?? decOf(C.value ?? 0), last: '' };
    });
    const burst = makeBurst(c, accent, 12, 121, 0.6); const bp = new THREE.Vector3();
    const draw = (it, t) => {
      const { C, card, pc, up } = it; const x = card.ctx, w = card.w, h = card.h, k = res;
      const ct0 = C.t + 0.3, ct1 = C.t + 1.0; const v = countAt(t, ct0, ct1, C.from ?? 0, C.value ?? 0, it.dec);
      const de = lin(t, ct1 - 0.05, ct1 + 0.3); const key = v + '|' + de.toFixed(2); if (key === it.last) return; it.last = key;
      glassFace(x, w, h, 34 * k, accent, { border: 0.45 });
      const s = fmtVal(v, C, it.dec);
      x.textBaseline = 'middle';
      if (grid) {
        const tx = 40 * k; let fs = 104 * k; x.font = `900 ${fs}px Montserrat`; while (x.measureText(s).width > w - 80 * k && fs > 50 * k) { fs -= 3; x.font = `900 ${fs}px Montserrat`; }
        x.fillStyle = '#fff'; x.textAlign = 'left'; x.save(); x.shadowColor = accent; x.shadowBlur = 18; x.fillText(s, tx, h * 0.62); x.restore();
        let ls = 38 * k; x.font = `600 ${ls}px Inter`; while (x.measureText(C.label || '').width > w - 80 * k && ls > 28 * k) { ls -= 2; x.font = `600 ${ls}px Inter`; }
        x.fillStyle = '#b8c3d2'; x.fillText(C.label || '', tx, h * 0.84);
      } else {
        x.font = `800 ${38 * k}px Inter`; const pw = C.delta ? x.measureText(C.delta).width + 92 * k : 0;
        const tx = (40 + it.isz + 50) * k; const maxW = w - tx - pw - 70 * k; let fs = (CH > 300 ? 124 : 108) * k; x.font = `900 ${fs}px Montserrat`;
        while (x.measureText(s).width > maxW && fs > 50 * k) { fs -= 3; x.font = `900 ${fs}px Montserrat`; }
        x.fillStyle = '#fff'; x.textAlign = 'left'; x.save(); x.shadowColor = accent; x.shadowBlur = 18; x.fillText(s, tx, h * 0.42); x.restore();
        let ls = 40 * k; x.font = `600 ${ls}px Inter`; while (x.measureText(C.label || '').width > w - tx - 40 * k && ls > 28 * k) { ls -= 2; x.font = `600 ${ls}px Inter`; }
        x.fillStyle = '#b8c3d2'; x.fillText(C.label || '', tx, h * 0.76);
      }
      // pillola variazione in alto a destra
      if (C.delta && de > 0) {
        const sc = back(de); x.font = `800 ${38 * k}px Inter`; const dw = x.measureText(C.delta).width + 92 * k, dh = 62 * k;
        const cx = w - 30 * k - dw / 2, cy = grid ? 70 * k : h * 0.42;
        x.save(); x.translate(cx, cy); x.scale(sc, sc);
        x.fillStyle = rgba(pc, 0.18); x.strokeStyle = pc; x.lineWidth = 3 * k; x.beginPath(); x.roundRect(-dw / 2, -dh / 2, dw, dh, dh / 2); x.fill(); x.stroke();
        arrowMark(x, -dw / 2 + 34 * k, 0, 30 * k, up, pc);
        x.fillStyle = pc; x.textAlign = 'left'; x.fillText(C.delta, -dw / 2 + 60 * k, 2 * k); x.restore();
      }
      card.tex.needsUpdate = true;
    };
    return {
      update(t) {
        const L = life(c, t);
        for (const it of items) {
          draw(it, t); const a = lin(t, it.C.t, it.C.t + 0.42); it.g.visible = a > 0 && L.o < 1;
          c.place(it.g, it.U, it.V + (1 - eout(a)) * 90 + Math.sin(t * 1.8 + it.i) * 5 + L.o * 300, 0);
          it.g.scale.setScalar(c.S * mix(0.5, 1, back(a)) * (1 - L.o * 0.5));
          it.g.rotation.set(-0.05 + 0.02 * Math.sin(t * 1.3 + it.i), (1 - eout(a)) * -0.5 + 0.05 * Math.sin(t * 0.8 + it.i), 0);
          const ia = lin(t, it.C.t + 0.1, it.C.t + 0.5); it.ig.scale.setScalar(elastic(ia));
          it.ig.rotation.set(0.2 + 0.05 * Math.sin(t * 1.6 + it.i), (1 - eout(ia)) * 4 + 0.25 * Math.sin(t * 1.2 + it.i), 0.04);
          const de = lin(t, it.C.t + 0.95, it.C.t + 1.3); it.halo.material.opacity = 0.3 * Math.sin(Math.PI * de);
        }
        const lastI = items[n - 1]; bp.copy(c.world(lastI.U + CW / 2 - 120, lastI.V - CH / 2 + 60, 60)); burst.update(t, lastI.C.t + 1.0, bp, 0.6);
      },
    };
  },
};
