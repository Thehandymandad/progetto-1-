// BLOCCO "line": grafico a linee su una lastra di vetro; la linea è un tubo luminoso che si disegna,
// l'area sotto si riempie, il punto finale pulsa e mostra il valore.
// { "block":"line", "at":"crescita", "title":"Clienti al mese", "values":[12,18,15,26,24,38,52], "grow":"è..salita", "unit":"" }
// Parametri: values (numeri), labels (asse x, opzionale), unit/prefix/suffix/decimals (valore finale), title, subtitle,
//   grow (parole durante cui la linea si disegna; default 1.8 s dopo l'entrata), delta (es. "+340%", pillola accanto al valore),
//   accent, min (fondo scala, default 0).
import { makeCard } from '../../core/devices.js';
import { tAt, tEnd, life, fmtVal, countAt, decOf, proj, clipPanel, txt, glassFace, makeBurst, glow, vivid, col, hexInt, rgba, shade, THREE, lin, eout, eio, back, mix } from './_kit.js';

export default {
  name: 'line', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#2DDC82');
    const sp = r.grow ? c.span(r.grow, s.at?.i) : null;
    let g0 = sp ? sp[0] : s.t0 + 0.45, g1 = sp ? sp[1] : g0 + 1.8; if (g0 < s.t0 + 0.35) g0 = s.t0 + 0.35; if (g1 < g0 + 0.6) g1 = g0 + 0.6;
    const vals = r.values || [12, 18, 15, 26, 24, 38, 52];
    c.sfx('pop', s.t0, 0.7, { f: 480 }); c.sfx('riser', g0, 0.7, { d: g1 - g0 });
    vals.forEach((v, i) => { if (i > 0 && i < vals.length - 1) c.sfx('tick', g0 + (g1 - g0) * i / (vals.length - 1), 0.35); });
    c.sfx('impact', g1, 0.8); c.sfx('ding', g1 + 0.03, 0.55, { f: 1976 }); c.flash(g1 + 0.02, accent, 0.14);
    return { accent, g0, g1, vals };
  },
  build(c, r, d) {
    const { accent, g0, g1, vals } = d; const n = vals.length;
    const W = 940, H = 700, R = 40, res = 1.1;
    const card = makeCard({ w: W, h: H, r: R, color: hexInt(accent), res, depth: 22 });
    const g = c.group(); g.add(card.g);
    const lo = r.min ?? 0, hi = Math.max(...vals) * (r.title ? 1.32 : 1.18); const top = r.title ? 175 : 90, bot = r.labels ? 120 : 70, left = 70, right = 80;
    const P = vals.map((v, i) => new THREE.Vector3(-W / 2 + left + (W - left - right) * i / Math.max(1, n - 1), -H / 2 + bot + (H - top - bot) * (v - lo) / (hi - lo), 26));
    const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const tubeGeo = new THREE.TubeGeometry(curve, 320, 9, 12, false);
    const tubeMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(shade(accent, -0.2)), emissive: new THREE.Color(accent), emissiveIntensity: 0.9, roughness: 0.2, toneMapped: false });
    const tube = new THREE.Mesh(tubeGeo, tubeMat); g.add(tube);
    const head = glow(c, accent, 160); g.add(head);
    const dots = P.map(p => { const m = new THREE.Mesh(new THREE.SphereGeometry(12, 20, 14), vivid('#ffffff', { dark: -0.1 })); m.position.copy(p); g.add(m); return m; });
    // frazione di lunghezza della curva a cui cade ogni punto (per accendere i pallini quando la linea ci passa)
    const UF = P.map(p => { let best = 0, bd = 1e9; for (let j = 0; j <= 400; j++) { const q = curve.getPointAt(j / 400); const dd = q.distanceToSquared(p); if (dd < bd) { bd = dd; best = j / 400; } } return best; });
    const endDot = new THREE.Mesh(new THREE.SphereGeometry(22, 28, 18), vivid(accent, { dark: -0.2, emissiveIntensity: 0.4 })); endDot.position.copy(P[n - 1]); endDot.position.z = 34; g.add(endDot);
    const endGlow = glow(c, accent, 220); endGlow.position.copy(endDot.position); g.add(endGlow);
    const anchor = new THREE.Object3D(); anchor.position.copy(P[n - 1]); g.add(anchor);
    const burst = makeBurst(c, accent, 16, 31, 0.8); const bp = new THREE.Vector3();
    const x = card.ctx, w = card.w, h = card.h; const toC = p => [(p.x + W / 2) * res, (H / 2 - p.y) * res];
    const draw = (u) => {
      glassFace(x, w, h, R * res, accent, { border: 0.4 });
      // griglia orizzontale
      x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 2;
      for (let i = 0; i <= 4; i++) { const yy = (top + (H - top - bot) * i / 4) * res; x.beginPath(); x.moveTo(left * res, yy); x.lineTo((W - right + 30) * res, yy); x.stroke(); }
      if (r.title) {
        x.fillStyle = '#fff'; x.font = `900 ${66 * res}px Montserrat`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(r.title, 48 * res, 98 * res);
        if (r.subtitle) { x.fillStyle = '#aab4c3'; x.font = `600 ${36 * res}px Inter`; x.fillText(r.subtitle, 50 * res, 145 * res); }
      }
      if (r.labels) { x.fillStyle = '#9aa5b5'; x.font = `700 ${36 * res}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle';
        r.labels.forEach((l, i) => { if (i < n) x.fillText(String(l), toC(P[i])[0], (H - bot / 2) * res); }); }
      // area sotto la curva fino al punto disegnato
      if (u > 0.002) {
        const N = 120, pts = []; for (let j = 0; j <= N; j++) pts.push(toC(curve.getPointAt(u * j / N)));
        const yb = (H - bot) * res; const gr = x.createLinearGradient(0, top * res, 0, yb);
        gr.addColorStop(0, rgba(accent, 0.45)); gr.addColorStop(1, rgba(accent, 0));
        x.fillStyle = gr; x.beginPath(); x.moveTo(pts[0][0], yb); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(pts[N][0], yb); x.closePath(); x.fill();
      }
      card.tex.needsUpdate = true;
    };
    const dec = r.decimals ?? decOf(vals[n - 1]);
    return {
      update(t) {
        const L = life(c, t); const u = eio(lin(t, g0, g1)); draw(u);
        c.place(g, 540, 545 + Math.sin(t * 1.8) * 7 + (1 - eout(L.a)) * 150 + L.o * 280, 0);
        g.scale.setScalar(c.S * mix(0.6, 1, back(L.a)) * (1 - L.o * 0.5));
        g.rotation.set(mix(-0.8, -0.06, eout(L.a)) + 0.025 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 0.8), 0);
        g.visible = L.a > 0 && L.o < 1;
        tube.visible = u > 0.002; tube.geometry.setDrawRange(0, Math.floor(u * tubeGeo.index.count / 6) * 6);
        tubeMat.emissiveIntensity = 0.85 + (t > g1 ? 1.2 * (1 - lin(t, g1, g1 + 0.5)) : 0.25 * Math.sin(t * 16));
        head.visible = u > 0.002 && u < 0.999; if (head.visible) { const p = curve.getPointAt(u); head.position.set(p.x, p.y, 40); head.material.opacity = 1; head.scale.setScalar(150 + 30 * Math.sin(t * 30)); }
        dots.forEach((m, i) => { const k = lin(u, UF[i] - 0.004, UF[i] + 0.06); m.visible = k > 0 && i < n - 1; m.scale.setScalar(back(k)); });
        const e = lin(t, g1, g1 + 0.4); endDot.visible = e > 0; endDot.scale.setScalar(back(e) * (1 + 0.12 * Math.sin(t * 6)));
        endGlow.visible = e > 0; endGlow.material.opacity = 0.6 + 0.3 * Math.sin(t * 6); endGlow.scale.setScalar(200 + 60 * Math.sin(t * 6));
        anchor.getWorldPosition(bp); burst.update(t, g1, bp, 0.8);
      },
      over(x2, t, k) {
        const L = life(c, t); const e = lin(t, g1 - 0.05, g1 + 0.4); if (e <= 0 || L.o >= 1) return;
        const S = c.S * (1 - L.o * 0.5); x2.save(); clipPanel(x2, c, k);
        const [px, py] = proj(c, anchor); const v = countAt(t, g0, g1, vals[0], vals[n - 1], dec);
        const s = fmtVal(v, r, dec); const fs = 84 * S;
        // etichetta sopra il punto finale, spinta dentro il palco
        x2.font = `900 ${fs}px Montserrat`; const tw = x2.measureText(s).width; const rx = c.L.toFrame(1000, 0)[0];
        let cx = Math.min(px - 10 * S, rx - tw / 2); const cy = py - 95 * S;
        txt(x2, s, cx, cy, fs, { glow: accent, sc: back(e), box: c });
        if (r.delta) {
          const dk = back(lin(t, g1 + 0.15, g1 + 0.5)); if (dk > 0) {
            x2.font = `800 ${44 * S}px Inter`; const dw = x2.measureText(r.delta).width + 40 * S; const dx = px - dw / 2 - 60 * S, dy = py + 8 * S;
            x2.save(); x2.translate(dx, dy); x2.scale(dk, dk); x2.fillStyle = accent; x2.beginPath(); x2.roundRect(-dw / 2, -32 * S, dw, 64 * S, 32 * S); x2.fill(); x2.restore();
            txt(x2, r.delta, dx, dy + 2 * S, 44 * S, { family: 'Inter', weight: 800, color: '#06130b', shadow: 0, sc: dk });
          }
        }
        x2.restore();
      },
    };
  },
};
