// BLOCCO "list": elenco con spunte o numerato (3–6 voci) che appaiono sulle parole; ogni voce ha un'icona.
// { "block":"list", "at":"servono", "title":"Ti servono", "items":[{"text":"Un account Gmail","icon":"gmail","at":"Gmail"},{"text":"Un foglio Sheets","icon":"sheets","at":"foglio"},"Dieci minuti"] }
// items = stringhe o {text, icon, at}     style = "check" (spunta 3D che rimbalza a destra) | "number" (disco numerato a sinistra)
// on    = in alternativa, parole per ogni voce   title = titolo sopra (opzionale)
// Senza "at" le voci arrivano ogni 0.7 s. La voce più recente è evidenziata, le altre restano più spente.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, glyphDisk, makeSlab, rgba, shade, canvasTex } from './_kit.js';
import { labelPlane } from './_label.js';
import { makeIcon3D, iconColor } from '../../core/icons.js';
import { wrapLines } from '../../core/util.js';

export default {
  name: 'list', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const items = (r.items || ['Primo punto', 'Secondo punto', 'Terzo punto']).slice(0, 6).map(it => (typeof it === 'string' ? { text: it } : it));
    const refs = items.map((it, i) => it.at ?? r.on?.[i] ?? null);
    const T = seq(c, s, refs, items.length, s.t0 + (r.title ? 0.45 : 0.15), 0.7);
    if (!refs.some(Boolean)) items.forEach((_, i) => { T[i] = s.t0 + (r.title ? 0.45 : 0.15) + i * 0.7; });
    const style = r.style || 'check';
    T.forEach((t, i) => { c.sfx('swoosh', t - 0.02, 0.35, { d: 0.25 }); if (style === 'check') { c.sfx('pop', t + 0.22, 0.7, { f: 660 + i * 120 }); c.sfx('ding', t + 0.26, 0.3, { f: 1568 + i * 120 }); } else c.sfx('pop', t + 0.05, 0.7, { f: 600 + i * 120 }); });
    if (r.title) c.sfx('thud', s.t0 + 0.05, 0.5);
    return { items, T, style, accent: r.accent || '#2DDC82' };
  },
  build(c, r, d) {
    const { items, T, style } = d; const n = items.length; const acc = r.accent || d.accent;
    const rowH = Math.min(176, (r.title ? 700 : 800) / n); const blockH = n * rowH + (r.title ? 120 : 0); const top = 545 - blockH / 2 + (r.title ? 120 : 0); const ch = rowH - 22, cw = 900;
    const title = r.title ? labelPlane(c, [{ text: r.title, size: 90 }], { w: 980 }) : null;
    const rows = items.map((it, i) => {
      const g = c.group(); const slab = makeSlab({ w: cw, h: ch, r: 30, color: shade(acc, -0.35), depth: 18, res: 1.4 }); g.add(slab.g);
      const left = 44 + ch * 0.95; // spazio per icona / numero
      const hasIcon = !!it.icon && style === 'check'; const leftPad = style === 'number' || hasIcon ? left : 44; const rightPad = style === 'check' ? ch + 20 : (it.icon ? ch + 10 : 40);
      const draw = (on) => {
        const x = slab.ctx, R = slab.res; x.save(); x.scale(R, R); x.clearRect(0, 0, cw, ch);
        const gr = x.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, on ? '#232b38' : '#1a202a'); gr.addColorStop(1, on ? '#161c25' : '#11151c');
        x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, cw, ch, 30); x.fill();
        x.lineWidth = on ? 5 : 2; x.strokeStyle = on ? acc : 'rgba(255,255,255,0.10)'; x.beginPath(); x.roundRect(2.5, 2.5, cw - 5, ch - 5, 28); x.stroke();
        let fs = 56; x.font = `800 ${fs}px Inter`; const maxW = cw - leftPad - rightPad; let lines = [it.text];
        if (x.measureText(it.text).width > maxW) { fs = 46; x.font = `800 ${fs}px Inter`; lines = wrapLines(x, it.text, maxW).slice(0, 2); }
        x.fillStyle = on ? '#ffffff' : '#c3cad5'; x.textAlign = 'left'; x.textBaseline = 'middle';
        lines.forEach((l, li) => x.fillText(l, leftPad, ch / 2 + (li - (lines.length - 1) / 2) * fs * 1.12 + 2));
        x.restore(); slab.tex.needsUpdate = true;
      };
      draw(false);
      const icon = it.icon ? makeIcon3D(it.icon, ch * 0.7) : null; const ig = c.group(); if (icon) ig.add(icon);
      let mark = null;
      if (style === 'check') mark = glyphDisk('check', ch * 0.32, 0x22c55e);
      else {
        mark = new THREE.Group(); const disk = new THREE.Mesh(new THREE.CylinderGeometry(ch * 0.33, ch * 0.33, ch * 0.16, 48), new THREE.MeshPhysicalMaterial({ color: acc, metalness: 0.2, roughness: 0.25, clearcoat: 1 })); disk.rotation.x = Math.PI / 2; mark.add(disk);
        const tx = canvasTex(128, 128); tx.ctx.fillStyle = '#fff'; tx.ctx.font = '900 84px Montserrat'; tx.ctx.textAlign = 'center'; tx.ctx.textBaseline = 'middle'; tx.ctx.fillText(String(i + 1), 64, 70); tx.tex.needsUpdate = true;
        const f = new THREE.Mesh(new THREE.CircleGeometry(ch * 0.3, 48), new THREE.MeshBasicMaterial({ map: tx.tex, transparent: true, toneMapped: false })); f.position.z = ch * 0.08 + 1; mark.add(f);
      }
      const mg = c.group(); mg.add(mark);
      return { g, draw, ig, icon, mg, on: null, v: top + rowH * (i + 0.5) };
    });
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S;
        if (title) { const a = lin(t, c.t0, c.t0 + 0.4); title.visible = a > 0; c.place(title, 540, top - 80 + (1 - eout(a)) * 40 + out * 700, 0); title.scale.setScalar(back(a) * S); }
        let cur = -1; T.forEach((tt, i) => { if (t >= tt) cur = i; });
        rows.forEach((rw, i) => {
          const a = lin(t, T[i], T[i] + 0.42); const vis = a > 0; rw.g.visible = rw.ig.visible = rw.mg.visible = vis; if (!vis) return;
          const on = i === cur; if (rw.on !== on) { rw.draw(on); rw.on = on; }
          const yb = Math.sin(t * 1.8 + i) * 4 + out * 900; const dx = (1 - back(a)) * 260; const v = rw.v + yb;
          c.place(rw.g, 540 + dx, v, on ? 20 : 0); rw.g.scale.setScalar(S * (on ? 1.02 : 0.97) * (0.7 + 0.3 * eout(a)));
          rw.g.rotation.set(-0.08, (1 - eout(a)) * -0.9 + 0.02 * Math.sin(t * 1.3 + i), 0);
          const ch = rowH - 22; const lu = 90 + 26 + ch * 0.44, ru = 990 - ch * 0.56;
          if (style === 'check') {
            if (rw.icon) { c.place(rw.ig, lu + dx, v, 50); rw.ig.scale.setScalar(S * back(a)); rw.ig.rotation.set(0.15, 0.3 * Math.sin(t * 1.5 + i), 0); }
            const b = lin(t, T[i] + 0.2, T[i] + 0.6); rw.mg.visible = b > 0; c.place(rw.mg, ru + dx, v - (1 - eout(b)) * 0, 60); rw.mg.scale.setScalar(S * elastic(b)); rw.mg.rotation.set(0.2, (1 - eout(b)) * Math.PI * 2 + 0.25 * Math.sin(t * 2.2 + i), 0);
          } else {
            c.place(rw.mg, lu + dx, v, 50); rw.mg.scale.setScalar(S * elastic(lin(t, T[i] + 0.05, T[i] + 0.45))); rw.mg.rotation.set(0.15, 0.3 * Math.sin(t * 1.5 + i), 0);
            if (rw.icon) { c.place(rw.ig, ru + 15 + dx, v, 50); rw.ig.scale.setScalar(S * back(a)); rw.ig.rotation.set(0.15, -0.3 + 0.2 * Math.sin(t * 1.4 + i), 0); }
          }
        });
      },
    };
  },
};
