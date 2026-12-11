// BLOCCO "app_link": due icone 3D che si collegano con un tubo luminoso; all'arrivo esplosione di luce e schegge.
// { "block":"app_link", "at":"WhatsApp#2", "from":"whatsapp", "to":"excel", "grow":"si..ad", "until":"end" }
// grow = parole durante le quali il tubo cresce (default: dalla 2a parola per ~1.6 s). La seconda icona arriva a fine crescita.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, glowSprite, rng } from '../core/util.js';
import { makeIcon3D, iconColor } from '../core/icons.js';

export default {
  name: 'app_link', stage: true, lead: 0, exit: 0.35,
  prepare(c, s, r) {
    const sp = c.span(r.grow, s.at?.i);
    const g0 = sp ? sp[0] : s.t0 + 0.7, g1 = sp ? sp[1] - 0.04 : g0 + 1.6;
    c.sfx('pop', s.t0, 1.0, { f: 500 }); c.sfx('thud', s.t0 + 0.02, 0.6);
    c.sfx('riser', g0 + 0.02, 0.9, { d: g1 - g0 }); c.sfx('impact', g1 + 0.02, 1.0); c.sfx('ding', g1 + 0.06, 0.5, { f: 1760 });
    c.flash(g1 + 0.04, r.flash || '#c8ffdc');
    return { g0, g1, accent: r.accent || '#2DDC82', color: r.color || '#2bff88' };
  },
  build(c, r, d) {
    const { g0, g1 } = d; const rand = rng(7);
    const A3 = makeIcon3D(r.from || 'whatsapp'), B3 = makeIcon3D(r.to || 'excel');
    const ga = c.group(), gb = c.group(); ga.add(A3); gb.add(B3);
    const [ua, va] = r.a || [270, 270], [ub, vb] = r.b || [810, 270];
    const A = c.world(ua, va), B = c.world(ub, vb), lift = 175 * c.S;
    const curve = new THREE.CatmullRomCurve3([A, c.world(ua + (ub - ua) * 0.24, va - lift / c.S, 260), c.world(ua + (ub - ua) * 0.76, vb - lift / c.S, 260), B]);
    const col = new THREE.Color(d.color);
    const tubeGeo = new THREE.TubeGeometry(curve, 200, 13 * c.S, 16, false);
    const tubeMat = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.45), emissive: col, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0 });
    const tube = new THREE.Mesh(tubeGeo, tubeMat); c.root.add(tube);
    const sparks = []; for (let i = 0; i < 9; i++) { const sp = glowSprite(d.color, 90); c.root.add(sp); sparks.push(sp); }
    const head = glowSprite(d.color, 220), burst = glowSprite(d.color, 200); c.root.add(head, burst);
    const shards = []; const shardMat = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.6), emissive: col, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.3 });
    for (let i = 0; i < 22; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(10 + rand() * 12), shardMat); const a = rand() * Math.PI * 2, e = (rand() - 0.5) * 1.4;
      m.userData = { d: new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar(380 + rand() * 320), r: rand() * 6 }; c.root.add(m); shards.push(m);
    }
    const t0 = c.t0;
    return {
      update(t) {
        const out = eio(lin(t, c.tOut, c.t1)); const S = c.S * (1 - out);
        const a = lin(t, t0, t0 + 0.4); ga.visible = a > 0;
        if (a > 0) { c.place(ga, ua, va + Math.sin(t * 2.1) * 10, 0); ga.scale.setScalar(back(a) * S); ga.rotation.set(0.18 + 0.05 * Math.sin(t * 1.7), 0.42 - (1 - eout(a)) * 3.2 + 0.06 * Math.sin(t * 1.3), 0.04); }
        const b = lin(t, g1, g1 + 0.36); gb.visible = b > 0;
        if (b > 0) { c.place(gb, ub, vb + Math.sin(t * 2.1 + 1) * 10, 0); gb.scale.setScalar(elastic(b) * S); gb.rotation.set(0.18 + 0.05 * Math.sin(t * 1.6), -0.42 + (1 - eout(b)) * 4.0, -0.04); }
        const grow = eio(lin(t, g0, g1)); tube.visible = grow > 0.001 && out < 0.98;
        tube.geometry.setDrawRange(0, Math.floor(grow * (1 - out) * tubeGeo.index.count / 3) * 3);
        tubeMat.emissiveIntensity = 1.4 + 0.8 * Math.sin(t * 14) * (grow < 1 ? 1 : 0.4) + (t > g1 + 0.04 ? 2.5 * (1 - lin(t, g1 + 0.04, g1 + 0.4)) : 0);
        head.visible = grow > 0 && grow < 1; if (head.visible) { const pt = curve.getPointAt(grow); head.position.set(pt.x, pt.y, pt.z + 20); head.scale.setScalar((200 + 40 * Math.sin(t * 30)) * c.S); }
        sparks.forEach((s, i) => { const on = t > g1 + 0.1 && out < 0.5; s.visible = on; if (on) { const u = ((t - g1 - 0.1) * 0.55 + i / sparks.length) % 1; const pt = curve.getPointAt(u); s.position.set(pt.x, pt.y, pt.z + 25); s.scale.setScalar((70 + 30 * Math.sin(u * Math.PI)) * c.S); s.material.opacity = Math.sin(u * Math.PI) * lin(t, g1 + 0.1, g1 + 0.3); } });
        const bb = lin(t, g1 + 0.04, g1 + 0.45); burst.visible = bb > 0 && bb < 1;
        if (burst.visible) { burst.position.set(B.x, B.y, 60); burst.scale.setScalar((200 + 1400 * eout(bb)) * c.S); burst.material.opacity = 1 - bb; }
        shards.forEach(m => { m.visible = bb > 0 && bb < 1; if (m.visible) { const e = eout(bb); m.position.set(B.x + m.userData.d.x * e * c.S, B.y + m.userData.d.y * e * c.S, 40 + m.userData.d.z * e); m.rotation.set(t * m.userData.r, t * m.userData.r * 0.7, 0); m.scale.setScalar((1 - bb * 0.9) * c.S); } });
      },
    };
  },
};
