// BLOCCO "toasts": notifiche stile sistema che entrano impilate sulle parole; sotto, l'icona dell'app con il badge rosso che sale.
// { "block":"toasts", "at":"arrivano", "items":[{"app":"gmail","title":"Nuovo ordine","text":"Mario ha pagato 49 €","at":"ordine"},
//   {"app":"slack","title":"#vendite","text":"Ordine registrato ✓","at":"Slack"}], "countTo":128 }
// items    = notifiche {app, title, text, at, time}; la più nuova va in cima (al massimo 3 visibili)
// badge    = true (default) | false: icona 3D con contatore rosso      badgeApp = icona del contatore (default app della 1a notifica)
// countFrom = numero di partenza (default 0)   countTo = dove arriva il contatore all'ultima notifica (default: numero notifiche)
// theme    = "light" (default) | "dark"
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, makeSlab, appName, canvasTex, mix } from './_kit.js';
import { drawIcon, makeIcon3D, iconColor } from '../../core/icons.js';
import { ellipsis } from '../../core/util.js';

const DEF = [
  { app: 'gmail', title: 'Nuovo ordine #1042', text: 'Mario Rossi ha pagato 49,00 €' },
  { app: 'sheets', title: 'Riga aggiunta', text: 'Ordini 2025 · riga 318' },
  { app: 'slack', title: '#vendite', text: 'Bot: ordine registrato e fattura inviata' },
];

export default {
  name: 'toasts', stage: true, lead: 0.04, exit: 0.3,
  prepare(c, s, r) {
    const items = (r.items || DEF).slice(0, 8);
    const T = seq(c, s, items.map(it => it.at ?? null), items.length, s.t0 + 0.1, 0.65);
    if (!items.some(it => it.at)) items.forEach((_, i) => { T[i] = s.t0 + 0.1 + i * 0.65; });
    const c0 = r.countFrom ?? 0, c1 = r.countTo ?? c0 + items.length;
    T.forEach((t, i) => { c.sfx('notify', t + 0.05, 0.7); if (r.badge !== false) c.sfx('pop', t + 0.3, 0.45, { f: 900 + i * 90 }); });
    const ramp = c1 - c0 > items.length; const tl = T[T.length - 1];
    if (ramp && r.badge !== false) for (let k = 0; k < 8; k++) c.sfx('tick', tl + 0.35 + k * 0.08, 0.35);
    return { items, T, c0, c1, ramp, accent: r.accent || '#6EA8FF' };
  },
  build(c, r, d) {
    const { items, T } = d; const dark = r.theme === 'dark'; const W = 900, H = 200; const badge = r.badge !== false;
    const cards = items.map(it => {
      const s = makeSlab({ w: W, h: H, r: 44, color: dark ? '#2b3039' : '#c9ced6', depth: 14, res: 1.3 });
      const x = s.ctx; x.scale(s.res, s.res);
      x.fillStyle = dark ? 'rgba(38,42,50,0.97)' : 'rgba(248,248,250,0.98)'; x.beginPath(); x.roundRect(0, 0, W, H, 44); x.fill();
      drawIcon(x, it.app || 'bell', 70, 64, 64);
      x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = dark ? '#a3aab5' : '#6b7280'; x.font = '600 30px Inter'; x.fillText((it.appName || appName(it.app || 'app')).toUpperCase(), 118, 64);
      x.textAlign = 'right'; x.fillText(it.time || 'ora', W - 40, 64);
      x.textAlign = 'left'; x.fillStyle = dark ? '#fff' : '#0f1115'; x.font = '800 50px Inter'; x.fillText(ellipsis(x, it.title || '', W - 80), 40, 122);
      x.fillStyle = dark ? '#d1d5db' : '#3a3f47'; x.font = '500 44px Inter'; x.fillText(ellipsis(x, it.text || '', W - 80), 40, 170);
      s.tex.needsUpdate = true; const g = c.group(); g.add(s.g); return g;
    });
    // icona con badge
    const bg = c.group(); const bApp = r.badgeApp || items[0].app || 'bell'; if (badge) bg.add(makeIcon3D(bApp, 160));
    const bad = new THREE.Group(); const disk = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 22, 48), new THREE.MeshPhysicalMaterial({ color: 0xFF3B30, roughness: 0.25, clearcoat: 1 })); disk.rotation.x = Math.PI / 2; bad.add(disk);
    const NT = canvasTex(256, 128); const face = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: NT.tex, transparent: true, toneMapped: false })); face.position.z = 12; bad.add(face);
    bad.position.set(72, 72, 40); bg.add(bad); bg.visible = badge;
    let shownN = -1;
    const setN = (n, wide) => {
      if (n === shownN) return; shownN = n; const x = NT.ctx; x.clearRect(0, 0, 256, 128); x.fillStyle = '#fff'; const s = String(n);
      x.font = `800 ${s.length > 2 ? 64 : 78}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 128, 68); NT.tex.needsUpdate = true;
      const w = s.length > 2 ? 1.55 : s.length > 1 ? 1.25 : 1; disk.scale.set(w, 1, 1);
    };
    const maxVis = badge ? 3 : 4; const top = badge ? 150 : 150, step = 212;
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S;
        let n = 0; T.forEach(tt => { if (t >= tt) n++; });
        cards.forEach((g, i) => {
          const a = lin(t, T[i], T[i] + 0.42); g.visible = a > 0; if (!a) return;
          // posizione nella pila: 0 = più recente (in cima). Scorre giù con molla quando ne arriva una nuova
          let pos = 0; for (let j = i + 1; j < T.length; j++) pos += back(lin(t, T[j], T[j] + 0.4));
          const gone = lin(pos, maxVis - 1, maxVis); g.visible = gone < 1;
          const v = top + H / 2 + pos * step - (1 - back(a)) * 240 + Math.sin(t * 1.8 + i) * 4;
          c.place(g, 540, v + out * 900, -pos * 40); g.scale.setScalar(S * (1 - 0.04 * pos) * (1 - 0.3 * gone) * mix(0.8, 1, eout(a)));
          g.rotation.set(-0.06 + (1 - eout(a)) * 0.6, 0.02 * Math.sin(t + i), 0);
        });
        if (badge) {
          const a = lin(t, c.t0, c.t0 + 0.4); c.place(bg, 540, 895 + Math.sin(t * 2) * 8 + out * 400, 0); bg.scale.setScalar(S * back(a) * (1 - out));
          bg.rotation.set(0.2, 0.25 * Math.sin(t * 1.2), 0);
          let val = d.c0 + n; const tl = T[T.length - 1];
          if (d.ramp) { val = n < T.length ? d.c0 + n : Math.round(mix(d.c0 + n, d.c1, eout(lin(t, tl + 0.35, tl + 0.95)))); }
          bad.visible = val > 0; setN(val > 999 ? '999+' : val);
          const lastHit = T.filter(tt => t >= tt + 0.28).pop(); const p = lastHit != null ? 1 - lin(t, lastHit + 0.28, lastHit + 0.6) : 0;
          bad.scale.setScalar(1 + 0.45 * Math.sin(Math.PI * (1 - p)) * (p > 0 ? 1 : 0));
        }
      },
    };
  },
};
