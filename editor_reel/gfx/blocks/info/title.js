// BLOCCO "title": titolo / capitolo grande su una lastra 3D spessa, parola chiave colorata, sottotitolo.
// { "block":"title", "at":"capitolo", "kicker":"CAPITOLO 2", "text":"Collega *Gmail* a Sheets", "sub":"in 5 minuti, senza codice", "icon":"gmail" }
// text   = titolo; le parole tra *asterischi* prendono il colore accent   kicker = etichetta piccola sopra (opzionale)
// sub    = sottotitolo (opzionale)    icon = icona 3D appoggiata sull'angolo (opzionale)    accent = colore
// La lastra si ribalta in avanti, le parole del titolo entrano una dopo l'altra.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, makeSlab, makeBurst, shade, rgba, plain, mix } from './_kit.js';
import { makeIcon3D } from '../../core/icons.js';
import { wrapLines } from '../../core/util.js';

export default {
  name: 'title', stage: true, lead: 0.08, exit: 0.3, dur: 2.6,
  prepare(c, s, r) {
    c.sfx('whoosh', s.t0, 0.6, { d: 0.35 }); c.sfx('thud', s.t0 + 0.3, 0.8); c.sfx('ding', s.t0 + 0.75, 0.35, { f: 1318 });
    return { accent: r.accent || '#FFD24D' };
  },
  build(c, r, d) {
    const acc = r.accent || d.accent; const W = 940;
    const text = r.text || 'Il *titolo* del capitolo';
    // misura: righe del titolo a 100 px (scende fino a 76 se lungo)
    const meas = document.createElement('canvas').getContext('2d');
    let fs = 104, lines; for (; fs >= 72; fs -= 4) { meas.font = `900 ${fs}px Montserrat`; lines = wrapLines(meas, plain(text).toUpperCase(), W - 110); if (lines.length <= 3 && lines.every(l => meas.measureText(l).width <= W - 110)) break; }
    // ricostruisce le parole con lo stato "chiave" (tra asterischi)
    const words = []; String(text).split('*').forEach((p, i) => p.split(/\s+/).filter(Boolean).forEach(w => words.push({ w: w.toUpperCase(), key: i % 2 === 1 })));
    meas.font = `900 ${fs}px Montserrat`; const rowsW = []; { let cur = [], cw = 0; for (const wd of words) { const ww = meas.measureText(wd.w + ' ').width; if (cur.length && cw + ww > W - 100) { rowsW.push(cur); cur = []; cw = 0; } cur.push(wd); cw += ww; } rowsW.push(cur); }
    const kH = r.kicker ? 76 : 0, sH = r.sub ? 74 : 0; const H = 70 + kH + rowsW.length * fs * 1.06 + sH + 40;
    const slab = makeSlab({ w: W, h: H, r: 46, color: shade(acc, -0.25), depth: 44, res: 1.3 });
    const piv = c.group(); slab.g.position.y = H / 2; piv.add(slab.g);
    const icon = r.icon ? makeIcon3D(r.icon, 170) : null; const ig = c.group(); if (icon) ig.add(icon);
    const burst = makeBurst(c, acc, { n: 16, glow: 900, spread: 1.2 });
    const t0 = c.t0 + 0.08; let last = -1;
    const draw = t => {
      const x = slab.ctx; x.save(); x.scale(slab.res, slab.res); x.clearRect(0, 0, W, H);
      const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d2430'); gr.addColorStop(1, '#0d1117'); x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, W, H, 46); x.fill();
      const rg = x.createRadialGradient(W * 0.2, 0, 10, W * 0.2, 0, W * 0.8); rg.addColorStop(0, rgba(acc, 0.22)); rg.addColorStop(1, rgba(acc, 0)); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      x.lineWidth = 4; x.strokeStyle = rgba(acc, 0.7); x.beginPath(); x.roundRect(2, 2, W - 4, H - 4, 44); x.stroke();
      let y = 52;
      if (r.kicker) {
        x.font = '800 40px Inter'; const kw = x.measureText(r.kicker).width + 48; x.fillStyle = acc; x.beginPath(); x.roundRect(W / 2 - kw / 2, y, kw, 58, 29); x.fill();
        x.fillStyle = '#0d1117'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.kicker, W / 2, y + 31); y += kH;
      }
      x.font = `900 ${fs}px Montserrat`; x.textBaseline = 'middle'; x.textAlign = 'left'; let wi = 0;
      rowsW.forEach(row => {
        const rw = row.reduce((a, wd) => a + x.measureText(wd.w).width, 0) + x.measureText(' ').width * (row.length - 1); let cx = W / 2 - rw / 2; const cy = y + fs * 0.56;
        row.forEach(wd => {
          // molla con il rimbalzo limitato: la parola non supera mai il suo spazio (niente "ILSOFTWARE" mentre entra)
          const ww = x.measureText(wd.w).width; const k = lin(t, t0 + 0.25 + wi * 0.07, t0 + 0.45 + wi * 0.07); wi++;
          if (k > 0) { x.save(); x.translate(cx + ww / 2, cy + (1 - eout(k)) * 30); const sc = mix(eout(k), back(k), Math.min(1, 6 * x.measureText(' ').width / ww)); x.scale(sc, sc); x.fillStyle = wd.key ? acc : '#ffffff'; if (wd.key) { x.shadowColor = acc; x.shadowBlur = 24; } x.fillText(wd.w, -ww / 2, 0); x.restore(); }
          cx += ww + x.measureText(' ').width;
        });
        y += fs * 1.06;
      });
      if (r.sub) { const k = lin(t, t0 + 0.55 + wi * 0.07, t0 + 0.85 + wi * 0.07); x.globalAlpha = k; x.font = '600 46px Inter'; x.textAlign = 'center'; x.fillStyle = '#c9d1dc'; x.fillText(r.sub, W / 2, y + 40 + (1 - eout(k)) * 16); x.globalAlpha = 1; }
      x.restore(); slab.tex.needsUpdate = true;
    };
    const tEnd = t0 + 1.2 + words.length * 0.07;
    return {
      update(t) {
        if (t < tEnd || last < tEnd) { draw(t); last = t; }
        const a = lin(t, t0, t0 + 0.45), out = eio(lin(t, c.tOut, c.t1));
        const base = 520 + H / 2 + 40;   // perno sul bordo basso della lastra
        c.place(piv, 540, base + Math.sin(t * 1.7) * 6 + out * 1150, 0);
        piv.rotation.set(mix(-Math.PI / 2, -0.08, back(a)) - out * 0.6, Math.sin(t * 0.9) * 0.04, 0); piv.scale.setScalar(c.S * mix(0.7, 1, eout(a)));
        if (icon) { const b = lin(t, t0 + 0.4, t0 + 0.8); ig.visible = b > 0; c.place(ig, 540 - W / 2 + 40, 560 - H / 2 + 10 + Math.sin(t * 2) * 8 + out * 1150, 90); ig.scale.setScalar(c.S * elastic(b)); ig.rotation.set(0.2, -0.5 + (1 - eout(b)) * 4 + 0.1 * Math.sin(t * 1.4), 0.12); }
        
      },
    };
  },
};
