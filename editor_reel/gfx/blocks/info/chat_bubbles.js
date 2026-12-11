// BLOCCO "chat_bubbles": dialogo tra due persone a bolle 3D (senza telefono). "Sta scrivendo…" prima di ogni bolla.
// { "block":"chat_bubbles", "at":"cliente", "names":["Cliente","Tu"], "msgs":[{"from":"a","text":"Quanto costa la consegna?","at":"costa"},
//   {"from":"b","text":"È gratis sopra i 50 €","at":"gratis"}] }
// msgs  = messaggi {from:"a"|"b", text, at}; a = sinistra (grigio), b = destra (colore). Al massimo ~4 visibili, i vecchi salgono.
// names = iniziali degli avatar (default ["Cliente","Tu"])   colorB = colore delle bolle di destra (default verde #005C4B)
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, seq, makeSlab, canvasTex, mix } from './_kit.js';
import { wrapLines } from '../../core/util.js';
import { typingDots } from '../../core/ui.js';

const DEF = [{ from: 'a', text: 'Ciao! Quanto costa la consegna?' }, { from: 'b', text: 'È gratis sopra i 50 €' }, { from: 'a', text: 'Perfetto, ordino subito 🙌' }];

function avatarDisk(c, label, bg) {
  const g = c.group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 16, 48), new THREE.MeshPhysicalMaterial({ color: bg, roughness: 0.3, clearcoat: 1 })); d.rotation.x = Math.PI / 2; g.add(d);
  const T = canvasTex(128, 128); T.ctx.fillStyle = '#fff'; T.ctx.font = '800 56px Inter'; T.ctx.textAlign = 'center'; T.ctx.textBaseline = 'middle'; T.ctx.fillText(label, 64, 68); T.tex.needsUpdate = true;
  const f = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshBasicMaterial({ map: T.tex, transparent: true, toneMapped: false })); f.position.z = 9; g.add(f); return g;
}

export default {
  name: 'chat_bubbles', stage: true, lead: 0.05, exit: 0.3,
  prepare(c, s, r) {
    const msgs = (r.msgs || DEF).slice(0, 10);
    const T = seq(c, s, msgs.map(m => m.at ?? null), msgs.length, s.t0 + 0.5, 1.0);
    if (!msgs.some(m => m.at)) msgs.forEach((_, i) => { T[i] = s.t0 + 0.5 + i * 1.0; });
    T.forEach((t, i) => c.sfx('pop', t, 0.6, { f: msgs[i].from === 'b' ? 980 : 720 }));
    return { msgs, T, accent: r.accent || '#25D366' };
  },
  build(c, r, d) {
    const { msgs, T } = d; const colB = r.colorB || '#005C4B', colA = r.colorA || '#2A3038'; const names = r.names || ['Cliente', 'Tu'];
    const ini = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const meas = document.createElement('canvas').getContext('2d'); meas.font = '500 46px Inter';
    const B = msgs.map(m => {
      const lines = wrapLines(meas, m.text, 620).slice(0, 3); const tw = Math.max(...lines.map(l => meas.measureText(l).width));
      const w = Math.max(160, tw + 64), h = 40 + lines.length * 58; const right = m.from === 'b';
      const s = makeSlab({ w, h, r: 34, color: right ? colB : '#20252c', depth: 16, res: 1.4 }); const x = s.ctx; x.scale(s.res, s.res);
      x.fillStyle = right ? colB : colA; x.beginPath(); x.roundRect(0, 0, w, h, [34, 34, right ? 8 : 34, right ? 34 : 8]); x.fill();
      x.fillStyle = '#fff'; x.font = '500 46px "Inter","Noto Color Emoji"'; x.textBaseline = 'middle'; x.textAlign = 'left'; lines.forEach((l, i) => x.fillText(l, 32, 20 + 29 + i * 58));
      s.tex.needsUpdate = true; const g = c.group(); g.add(s.g);
      const av = avatarDisk(c, ini(right ? names[1] : names[0]), right ? 0x2563EB : 0xD97757);
      return { g, av, w, h, right };
    });
    // indicatore "sta scrivendo" (uno per lato, ridisegnato)
    const typing = ['a', 'b'].map(side => { const s = makeSlab({ w: 150, h: 84, r: 34, color: side === 'b' ? colB : '#20252c', depth: 14, res: 1.4 }); const g = c.group(); g.add(s.g); return { s, g, side }; });
    const bottom = 900, gap = 26, topLim = 150;
    // spinta verso l'alto data dai messaggi successivi: prima la bolla "sta scrivendo", poi la bolla vera
    const place = (i, t) => { let off = 0; for (let j = i + 1; j < B.length; j++) off += t < T[j] ? (84 + gap) * eout(lin(t, T[j] - 0.55, T[j] - 0.35)) : mix(84 + gap, B[j].h + gap, back(lin(t, T[j], T[j] + 0.4))); return off; };
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S;
        let tyIdx = -1; T.forEach((tt, i) => { if (t >= tt - 0.55 && t < tt) tyIdx = i; });
        B.forEach((b, i) => {
          const a = lin(t, T[i], T[i] + 0.4); const vis = a > 0; b.g.visible = b.av.visible = vis; if (!vis) return;
          const lift = place(i, t);
          const vb = bottom - lift; const vc = vb - b.h / 2; const gone = lin(topLim - (vb - b.h), 0, 120);
          const u = b.right ? 880 - b.w / 2 : 200 + b.w / 2; const sc = back(a) * (1 - gone);
          b.g.visible = b.av.visible = sc > 0.01;
          c.place(b.g, u + (b.right ? 1 : -1) * (1 - eout(a)) * 80, vc + Math.sin(t * 1.8 + i) * 3 + out * 800, 0); b.g.scale.setScalar(S * sc); b.g.rotation.set(-0.05, (b.right ? -1 : 1) * 0.08, 0);
          c.place(b.av, b.right ? 952 : 128, vb - 40 + out * 800, 10); b.av.scale.setScalar(S * elastic(a) * (1 - gone)); b.av.rotation.set(0.1, (1 - eout(a)) * 3, 0);
        });
        typing.forEach(ty => {
          const on = tyIdx >= 0 && (B[tyIdx].right ? 'b' : 'a') === ty.side; const k = on ? back(lin(t, T[tyIdx] - 0.55, T[tyIdx] - 0.35)) * (1 - lin(t, T[tyIdx] - 0.05, T[tyIdx])) : 0;
          ty.g.visible = k > 0.01; if (!ty.g.visible) return;
          const x = ty.s.ctx; x.save(); x.setTransform(ty.s.res, 0, 0, ty.s.res, 0, 0); x.clearRect(0, 0, 150, 84); x.fillStyle = ty.side === 'b' ? colB : colA; x.beginPath(); x.roundRect(0, 0, 150, 84, 34); x.fill(); typingDots(x, 75, 44, t, '#c9d1d9', 9); x.restore(); ty.s.tex.needsUpdate = true;
          c.place(ty.g, ty.side === 'b' ? 880 - 75 : 200 + 75, bottom - 42 + out * 800, 0); ty.g.scale.setScalar(S * k);
        });
      },
    };
  },
};
