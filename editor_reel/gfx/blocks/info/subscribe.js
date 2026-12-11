// BLOCCO "subscribe": finale YouTube. Il cursore clicca "Iscriviti" (rosso → "Iscritto" grigio), la campanella 3D oscilla,
// il pollice "Mi piace" si accende. L'ordine segue i tempi delle parole.
// { "block":"subscribe", "at":"iscriviti", "sub":"iscriviti", "bell":"campanella", "like":"like", "channel":"Luca · Automazioni" }
// sub / bell / like = parole dei tre click (default: iscriviti dopo 0.9 s, campanella +0.6, like +0.6)
// channel = nome del canale sopra i bottoni (opzionale)   likes = contatore sotto il pollice (es. "1,2K", opzionale)
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, tRef, makeSlab, makeCursor, makeRipple, makeBurst, shade, mix, glowSprite } from './_kit.js';
import { labelPlane } from './_label.js';
import { drawButton } from './cursor.js';
import { makeIcon3D } from '../../core/icons.js';
import { avatar } from '../../core/ui.js';

// campanella 3D (tornio), perno in cima
function makeBell() {
  const g = new THREE.Group(); const prof = [[0, 82], [16, 80], [30, 70], [40, 50], [44, 20], [48, -10], [56, -34], [72, -50], [75, -58], [0, -58]].map(([x, y]) => new THREE.Vector2(x * 1.25, y * 1.25));
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f5, metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), mat); body.position.y = -110; g.add(body);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(15, 24, 16), mat); knob.position.y = -6; g.add(knob);
  const clap = new THREE.Mesh(new THREE.SphereGeometry(17, 24, 16), mat); clap.position.y = -190; g.add(clap);
  g.userData.mat = mat; return g;
}
// pollice disegnato (vuoto o pieno)
function thumbPath(x, X, Y, s, fill, col) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.lineJoin = 'round'; x.lineCap = 'round';
  x.beginPath(); x.roundRect(-46, -4, 20, 46, 5);
  x.moveTo(-18, -4); x.lineTo(2, -44); x.quadraticCurveTo(18, -48, 16, -26); x.lineTo(12, -8); x.lineTo(40, -8); x.quadraticCurveTo(52, -6, 48, 8); x.lineTo(40, 36); x.quadraticCurveTo(36, 44, 26, 44); x.lineTo(-18, 44); x.closePath();
  if (fill) { x.fillStyle = col; x.fill(); } else { x.strokeStyle = col; x.lineWidth = 6; x.stroke(); }
  x.restore();
}

export default {
  name: 'subscribe', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const after = s.at?.i;
    const ts = Math.max(s.t0 + 0.75, tRef(c, r.sub, after, s.t0 + 0.9)); const tb = tRef(c, r.bell, after, ts + 0.6); const tl = tRef(c, r.like, after, tb + 0.6);
    c.sfx('pop', s.t0 + 0.05, 0.7, { f: 520 }); c.sfx('thud', s.t0 + 0.07, 0.5);
    c.sfx('click', ts, 1.0); c.sfx('pop', ts + 0.05, 0.6, { f: 700 });
    c.sfx('click', tb, 0.8); c.sfx('ding', tb + 0.08, 0.6, { f: 1568 }); c.sfx('ding', tb + 0.3, 0.4, { f: 1568 });
    c.sfx('click', tl, 0.8); c.sfx('pop', tl + 0.05, 0.8, { f: 980 }); c.sfx('ding', tl + 0.12, 0.35, { f: 2093 });
    return { ts, tb, tl, accent: r.accent || '#FF3B3B' };
  },
  build(c, r, d) {
    const { ts, tb, tl } = d; const top = r.channel ? 70 : 0;
    // bottone iscriviti
    const sub = makeSlab({ w: 640, h: 170, color: '#9e0b16', depth: 34, res: 1.4 }); const sg = c.group(); sg.add(sub.g);
    const side0 = new THREE.Color('#9e0b16'), side1 = new THREE.Color('#1f1f22');
    // like: pillola scura con pollice
    const like = makeSlab({ w: 470, h: 150, color: '#151518', depth: 28, res: 1.4 }); const lg = c.group(); lg.add(like.g);
    const drawLike = on => {
      const x = like.ctx; x.save(); x.setTransform(like.res, 0, 0, like.res, 0, 0); x.clearRect(0, 0, 470, 150);
      x.fillStyle = on ? '#3a3a3f' : '#272729'; x.beginPath(); x.roundRect(0, 0, 470, 150, 75); x.fill();
      thumbPath(x, 104, 72, 1.12, on, on ? '#ffffff' : '#d4d4d8');
      x.fillStyle = '#fff'; x.font = '800 56px Inter'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(r.likes || 'Mi piace', 180, 77);
      x.restore(); like.tex.needsUpdate = true;
    };
    // campanella in un cerchio
    const bell = makeBell(); const bwrap = c.group(); bwrap.add(bell);
    const bdisk = new THREE.Mesh(new THREE.CylinderGeometry(112, 112, 32, 64), new THREE.MeshPhysicalMaterial({ color: 0x272729, roughness: 0.3, clearcoat: 1 })); bdisk.rotation.x = Math.PI / 2;
    const bd = c.group(); bd.add(bdisk);
    const thumb3 = makeIcon3D('thumb', 150); const tg = c.group(); tg.add(thumb3);
    const cur = makeCursor(2.6); const cg = c.group(); cg.add(cur);
    const rip = makeRipple(c, '#ffffff'); const burst = makeBurst(c, '#FF3B3B', { n: 14, glow: 600 }); const burstL = makeBurst(c, '#60A5FA', { n: 14, glow: 600, seed: 3 });
    const waves = [-1, 1].map(sgn => { const m = new THREE.Mesh(new THREE.TorusGeometry(140, 7, 8, 32, 1.0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false })); m.rotation.z = sgn < 0 ? Math.PI - 0.5 : -0.5; const g = c.group(); g.add(m); return g; });
    const chan = r.channel ? (() => {
      const g = labelPlane(c, [{ text: r.channel, size: 60 }], { w: 900 }); return g;
    })() : null;
    const P = { sub: [420, 480 + top], bell: [880, 480 + top], like: [540, 740 + top] };
    const tgt = { sub: [P.sub[0] + 120, P.sub[1] + 26], bell: [P.bell[0] + 30, P.bell[1] + 40], like: [P.like[0] - 60, P.like[1] + 26] };
    const clicks = [['sub', ts], ['bell', tb], ['like', tl]].sort((a, b) => a[1] - b[1]);
    let st = {};
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out); const dy = out * 600;
        const a = lin(t, c.t0 + 0.05, c.t0 + 0.47), a2 = lin(t, c.t0 + 0.15, c.t0 + 0.57), a3 = lin(t, c.t0 + 0.25, c.t0 + 0.67);
        const sOn = t >= ts + 0.03, lOn = t >= tl + 0.03, bOn = t >= tb;
        if (st.s !== sOn) { drawButton(sub, sOn ? { text: 'Iscritto', color: '#3a3a3f', check: true, fs: 66 } : { text: 'Iscriviti', color: '#FF0033', fs: 72 }); sub.mat.color.copy(sOn ? side1 : side0); st.s = sOn; }
        if (st.l !== lOn) { drawLike(lOn); st.l = lOn; }
        const pr = (tc) => (t >= tc ? Math.sin(Math.PI * lin(t, tc, tc + 0.18)) : 0);
        c.place(sg, P.sub[0], P.sub[1] + Math.sin(t * 1.8) * 5 + dy, -pr(ts) * 30); sg.scale.setScalar(S * back(a) * (1 - 0.06 * pr(ts))); sg.rotation.set(0.08 + (1 - eout(a)) * -0.8, 0.12, 0);
        c.place(bd, P.bell[0], P.bell[1] + Math.sin(t * 1.8 + 1) * 5 + dy, -20); bd.scale.setScalar(S * elastic(a2)); bd.rotation.set(0.1, -0.15, 0);
        // campanella: oscilla attorno al perno in cima quando viene cliccata
        const ring = bOn ? Math.exp(-(t - tb) * 2.6) * Math.sin((t - tb) * 22) * 0.55 : 0.04 * Math.sin(t * 2);
        c.place(bwrap, P.bell[0], P.bell[1] - 88 + Math.sin(t * 1.8 + 1) * 5 + dy, 40); bwrap.scale.setScalar(S * elastic(a2) * 0.82 * (1 + 0.1 * pr(tb))); bell.rotation.set(0.15, 0, ring);
        bell.userData.mat.emissive = bell.userData.mat.emissive || new THREE.Color(); bell.userData.mat.emissive.setRGB(1, 0.85, 0.4).multiplyScalar(bOn ? 0.35 * Math.max(0, 1 - (t - tb) * 1.2) : 0);
        waves.forEach((w, i) => { const k = bOn ? lin(t, tb + 0.05 + i * 0.04, tb + 0.9) : 0; w.visible = k > 0 && k < 1; if (w.visible) { c.place(w, P.bell[0], P.bell[1] + dy, 60); w.scale.setScalar(S * (0.75 + 0.5 * eout(k))); w.children[0].material.opacity = Math.sin(Math.PI * k); } });
        c.place(lg, P.like[0], P.like[1] + Math.sin(t * 1.8 + 2) * 5 + dy, -pr(tl) * 30); lg.scale.setScalar(S * back(a3) * (1 + 0.08 * Math.sin(Math.PI * lin(t, tl, tl + 0.35)))); lg.rotation.set(0.08 + (1 - eout(a3)) * -0.8, -0.08, 0);
        // pollice 3D che salta fuori dal like
        const k = lOn ? lin(t, tl, tl + 0.5) : 0; tg.visible = k > 0;
        if (tg.visible) { c.place(tg, P.like[0] + 330, P.like[1] - 20 - 30 * eout(k) + Math.sin(t * 2) * 6 + dy, 120); tg.scale.setScalar(S * elastic(k)); tg.rotation.set(0.2, -0.4 + (1 - eout(k)) * 4, 0.1); }
        burst.update(t, ts + 0.06, c.world(P.sub[0], P.sub[1], 40)); burstL.update(t, tl + 0.06, c.world(P.like[0] + 330, P.like[1] - 40, 80));
        // cursore: da un bersaglio all'altro, arriva 0.06 s prima di ogni click
        const ca = lin(t, c.t0 + 0.25, c.t0 + 0.55); cg.visible = ca > 0;
        let from = [800, 790], u = from[0], v = from[1], prev = c.t0 + 0.3, pc = 0;
        for (const [name, tc] of clicks) { const to = tgt[name]; const m = eio(lin(t, Math.max(prev, tc - 0.6), tc - 0.06)); u = mix(from[0], to[0], m); v = mix(from[1], to[1], m) - Math.sin(Math.PI * m) * 40; if (t < tc) break; from = to; prev = tc + 0.15; }
        for (const [, tc] of clicks) pc = Math.max(pc, pr(tc));
        c.place(cg, u, v + dy, 160); cg.scale.setScalar(S * back(ca) * (1 - 0.15 * pc)); cg.rotation.set(0.25, -0.3, 0.1);
        const last = clicks.filter(([, tc]) => t >= tc).pop(); if (last) { const to = tgt[last[0]]; rip.update(t, last[1], c.world(to[0], to[1] - 26, 80), 160, 0.8); } else rip.update(t, 1e9, c.world(0, 0, 0));
        if (chan) { const b = lin(t, c.t0, c.t0 + 0.4); chan.visible = b > 0; c.place(chan, 540, 250 + (1 - eout(b)) * 30 + dy, 0); chan.scale.setScalar(S * back(b)); }
      },
    };
  },
};
