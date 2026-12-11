// BLOCCO "badge": distintivo 3D che rimbalza sopra il volto, in alto a lato (spunta, croce, o qualsiasi icona).
// { "block":"badge", "at":"fatto", "kind":"check" }   kind: check | cross | <nome icona>   pos: [x,y] nel fotogramma
import * as THREE from 'three';
import { lin, eout, eio, back, phys } from '../core/util.js';
import { makeIcon3D } from '../core/icons.js';

function glyphBadge(kind) {
  const g = new THREE.Group(); const col = kind === 'cross' ? 0xef4444 : 0x22c55e;
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(110, 110, 40, 64), phys(col, { metalness: 0.2, roughness: 0.25 }));
  disk.rotation.x = Math.PI / 2; g.add(disk);
  const sh = new THREE.Shape();
  if (kind === 'cross') { const a = 18, b = 70; sh.moveTo(-b, -b + a); sh.lineTo(-b + a, -b); sh.lineTo(0, -a); sh.lineTo(b - a, -b); sh.lineTo(b, -b + a); sh.lineTo(a, 0); sh.lineTo(b, b - a); sh.lineTo(b - a, b); sh.lineTo(0, a); sh.lineTo(-b + a, b); sh.lineTo(-b, b - a); sh.lineTo(-a, 0); sh.closePath(); }
  else { sh.moveTo(-62, 4); sh.lineTo(-20, -40); sh.lineTo(66, 48); sh.lineTo(48, 66); sh.lineTo(-20, -4); sh.lineTo(-44, 22); sh.closePath(); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 26, bevelEnabled: true, bevelThickness: 6, bevelSize: 5, bevelSegments: 4 }), phys(0xffffff, { roughness: 0.2 }));
  m.position.z = 14; g.add(m); return g;
}
export default {
  name: 'badge', stage: false, lead: 0.02, dur: 0.56, exit: 0.18,
  prepare(c, s, r) { c.sfx('pop', s.t0, 0.8, { f: 700 }); c.sfx('ding', s.t0 + 0.06, 0.55, { f: r.kind === 'cross' ? 392 : 1568 }); },
  build(c, r) {
    const kind = r.kind || 'check';
    const obj = (kind === 'check' || kind === 'cross') ? glyphBadge(kind) : makeIcon3D(kind, 200);
    const g = c.group(); g.add(obj);
    const [X, Y] = r.pos || c.overlay();
    return {
      update(t) {
        const a = lin(t, c.t0, c.t0 + 0.32), o = lin(t, c.tOut, c.t1);
        c.placeFrame(g, X, Y, 0); g.scale.setScalar(back(a) * (1 - eio(o)) * 0.95 * (r.scale ?? 1));
        g.rotation.set(0.25, (1 - eout(a)) * Math.PI * 2 + 0.35 * Math.sin(t * 3), 0.12);
      },
    };
  },
};
