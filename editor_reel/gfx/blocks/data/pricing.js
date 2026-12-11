// BLOCCO "pricing": card prezzo 3D (piano, prezzo grande, vantaggi che si spuntano uno alla volta, bottone 3D che si preme).
// { "block":"pricing", "at":"piano", "plan":"Pro", "price":29, "period":"/mese",
//   "features":["Automazioni illimitate",{"text":"WhatsApp + Excel","at":"WhatsApp"},"Assistenza 24/7"], "cta":"Inizia ora", "ctaAt":"inizia" }
// Parametri: plan, price (numero o testo), currency ("€"), period ("/mese"), oldPrice (barrato, es. "49 €"), badge ("Più scelto"; false = niente),
//   features [stringa | {text, at}] (max 5), priceAt (parola del prezzo), cta (testo bottone), ctaAt (parola: il bottone si preme), accent.
import { makeCard } from '../../core/devices.js';
import { tAt, life, fmtNum, glassFace, checkMark, makeBurst, glow, vivid, col, hexInt, rgba, canvasTex, rrShape, shapeGeoUV, contactShadow, shade, THREE, lin, eout, back, elastic, mix } from './_kit.js';

export default {
  name: 'pricing', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const accent = col(r.accent, '#A78BFA');
    const tp = Math.max(s.t0 + 0.3, tAt(c, s, r.priceAt, s.t0 + 0.45));
    let prev = tp + 0.2;
    const feats = (r.features || ['Automazioni illimitate', 'WhatsApp + Excel', 'Assistenza 24/7', 'Disdici quando vuoi']).slice(0, 5).map((f, i) => {
      const F = typeof f === 'string' ? { text: f } : { ...f }; F.t = Math.max(tp + 0.15, tAt(c, s, F.at, prev + 0.35)); prev = F.t; return F;
    });
    feats.forEach((F, i) => { c.sfx('pop', F.t, 0.5, { f: 900 + i * 180 }); });
    const tc = tAt(c, s, r.ctaAt, prev + 0.6);
    c.sfx('whoosh', s.t0, 0.5, { d: 0.3 }); c.sfx('impact', tp + 0.02, 0.6); c.sfx('cash', tp + 0.05, 0.5);
    c.sfx('click', tc, 0.9); c.sfx('ding', tc + 0.1, 0.55, { f: 1760 }); c.flash(tc + 0.08, accent, 0.12);
    return { accent, tp, feats, tc };
  },
  build(c, r, d) {
    const { accent, tp, feats, tc } = d;
    const W = 640, H = 880, R = 46, res = 1.1;
    const card = makeCard({ w: W, h: H, r: R, color: hexInt(accent), res, depth: 28 });
    card.back.material.emissive = new THREE.Color(accent); card.back.material.emissiveIntensity = 0.15;
    const g = c.group(); g.add(card.g);
    const halo = glow(c, accent, 1400); halo.position.z = -90; g.add(halo);
    const sh = contactShadow(760, 180); sh.position.set(0, -H / 2 - 50, -80); g.add(sh);
    // bottone 3D: pillola estrusa con la scritta su una faccia
    const BW = 470, BH = 112; const btn = new THREE.Group();
    const bb = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(BW, BH, BH / 2), { depth: 22, bevelEnabled: true, bevelThickness: 6, bevelSize: 5, bevelSegments: 4, curveSegments: 20 }), vivid(accent, { dark: -0.25 }));
    bb.position.z = -22; btn.add(bb);
    const bt = canvasTex(Math.round(BW * 1.2), Math.round(BH * 1.2));
    const bf = new THREE.Mesh(shapeGeoUV(rrShape(BW, BH, BH / 2), BW, BH), new THREE.MeshBasicMaterial({ map: bt.tex, transparent: true, toneMapped: false })); bf.position.z = 6.5; btn.add(bf);
    btn.position.set(0, -H / 2 + 100, 40); g.add(btn);
    const burst = makeBurst(c, accent, 16, 101, 0.8); const bp = new THREE.Vector3();
    const x = card.ctx, w = card.w, h = card.h, k = res; const cur = r.currency ?? '€'; const priceNum = typeof r.price === 'number' ? r.price : (r.price == null ? 29 : null);
    let lastKey = '';
    const draw = t => {
      const pk = lin(t, tp, tp + 0.45); const fk = feats.map(F => lin(t, F.t, F.t + 0.3));
      const key = pk.toFixed(3) + fk.map(v => v.toFixed(2)).join(','); if (key === lastKey) return; lastKey = key;
      glassFace(x, w, h, R * k, accent, { border: 0.6 });
      x.textAlign = 'center'; x.textBaseline = 'middle';
      let y = 64 * k;
      if (r.badge !== false) {
        const bl = String(r.badge ?? 'Più scelto').toUpperCase(); x.font = `800 ${30 * k}px Inter`; const bw2 = x.measureText(bl).width + 48 * k;
        x.fillStyle = accent; x.beginPath(); x.roundRect(w / 2 - bw2 / 2, y - 26 * k, bw2, 52 * k, 26 * k); x.fill(); x.fillStyle = '#120a24'; x.fillText(bl, w / 2, y + 1 * k); y += 74 * k;
      } else y += 20 * k;
      x.fillStyle = '#fff'; x.font = `900 ${64 * k}px Montserrat`; x.fillText(r.plan ?? 'Pro', w / 2, y); y += 128 * k;
      // prezzo
      const ps = priceNum != null ? fmtNum(Math.round(mix(0, priceNum, eout(pk)))) : String(r.price);
      const sc = pk > 0 ? 0.6 + 0.4 * back(pk) : 0;
      if (sc > 0) {
        x.save(); x.translate(w / 2, y); x.scale(sc, sc);
        x.font = `900 ${170 * k}px Montserrat`; const pw = x.measureText(ps).width; x.font = `900 ${70 * k}px Montserrat`; const cw = x.measureText(cur).width;
        const tot = pw + cw + 10 * k; const x0 = -tot / 2;
        x.shadowColor = accent; x.shadowBlur = 30; x.fillStyle = '#fff'; x.textAlign = 'left';
        x.font = `900 ${170 * k}px Montserrat`; x.fillText(ps, x0, 0); x.font = `900 ${70 * k}px Montserrat`; x.fillText(cur, x0 + pw + 10 * k, -38 * k);
        x.restore();
      }
      y += 96 * k;
      x.font = `600 ${42 * k}px Inter`; x.fillStyle = '#c9c3dd'; x.textAlign = 'center';
      const per = r.period ?? '/mese';
      if (r.oldPrice) {
        const ow = x.measureText(r.oldPrice).width; const pw2 = x.measureText(per).width; const gap = 28 * k; const x0 = w / 2 - (ow + gap + pw2) / 2;
        x.textAlign = 'left'; x.fillStyle = '#8a8499'; x.fillText(r.oldPrice, x0, y); x.strokeStyle = '#FF5A5F'; x.lineWidth = 5 * k; x.beginPath(); x.moveTo(x0 - 4 * k, y + 2 * k); x.lineTo(x0 + ow + 4 * k, y - 4 * k); x.stroke();
        x.fillStyle = '#c9c3dd'; x.fillText(per, x0 + ow + gap, y);
      } else x.fillText(per, w / 2, y);
      y += 44 * k; x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(50 * k, y, w - 100 * k, 2 * k); y += 60 * k;
      // vantaggi
      const room = (h - 175 * k - y) / Math.max(1, feats.length); const fh = Math.max(58 * k, Math.min(80 * k, room));
      feats.forEach((F, i) => {
        const e = fk[i]; const cy = y + i * fh; const cx = 78 * k;
        x.lineWidth = 4 * k; x.strokeStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.arc(cx, cy, 22 * k, 0, Math.PI * 2); x.stroke();
        if (e > 0) { const s2 = back(e); x.save(); x.translate(cx, cy); x.scale(s2, s2); x.fillStyle = accent; x.beginPath(); x.arc(0, 0, 24 * k, 0, Math.PI * 2); x.fill(); checkMark(x, 0, 1 * k, 30 * k, '#120a24', 0.24); x.restore(); }
        let fs = 42 * k; x.font = `600 ${fs}px Inter`; while (x.measureText(F.text).width > w - 160 * k && fs > 30 * k) { fs -= 2; x.font = `600 ${fs}px Inter`; }
        x.fillStyle = e > 0 ? '#ffffff' : '#7f8796'; x.textAlign = 'left'; x.fillText(F.text, 124 * k, cy + 2 * k);
      });
      card.tex.needsUpdate = true;
    };
    const bx = bt.ctx; let bLast = -1;
    const drawBtn = (shine) => {
      const q = Math.round(shine * 60); if (q === bLast) return; bLast = q;
      const bw = bt.cv.width, bh = bt.cv.height; bx.clearRect(0, 0, bw, bh);
      const gr = bx.createLinearGradient(0, 0, 0, bh); gr.addColorStop(0, accent); gr.addColorStop(1, shade(accent, -0.3)); bx.fillStyle = gr; bx.beginPath(); bx.roundRect(0, 0, bw, bh, bh / 2); bx.fill();
      if (shine > 0 && shine < 1) { bx.save(); bx.beginPath(); bx.roundRect(0, 0, bw, bh, bh / 2); bx.clip(); const sx = -120 + (bw + 240) * shine; const sg = bx.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); bx.fillStyle = sg; bx.fillRect(0, 0, bw, bh); bx.restore(); }
      bx.fillStyle = '#fff'; bx.font = `800 ${50 * 1.2}px Inter`; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText(r.cta ?? 'Inizia ora', bw / 2, bh / 2 + 2); bt.tex.needsUpdate = true;
    };
    return {
      update(t) {
        const L = life(c, t); draw(t);
        const press = lin(t, tc - 0.06, tc + 0.3); const pr = press > 0 && press < 1 ? Math.sin(Math.PI * Math.min(1, press * 2.2)) * (1 - press) : 0;
        drawBtn(lin(t, tc + 0.05, tc + 0.6));
        const ba = lin(t, c.t0 + 0.25, c.t0 + 0.65); btn.scale.set(elastic(ba) * (1 - 0.1 * pr), elastic(ba) * (1 - 0.14 * pr), 1); btn.position.z = 40 - 26 * pr;
        c.place(g, 540, 522 + Math.sin(t * 1.7) * 6 + (1 - eout(L.a)) * 160 + L.o * 300, 0);
        g.scale.setScalar(c.S * mix(0.55, 1, back(L.a)) * (1 - L.o * 0.5));
        g.rotation.set(mix(-0.7, -0.05, eout(L.a)) + 0.02 * Math.sin(t * 1.3), (1 - eout(L.a)) * 0.6 + 0.12 * Math.sin(t * 0.7), 0);
        g.visible = L.a > 0 && L.o < 1;
        halo.material.opacity = 0.25 + 0.35 * Math.sin(Math.PI * lin(t, tp, tp + 0.45)) + 0.3 * Math.sin(Math.PI * lin(t, tc, tc + 0.5));
        btn.getWorldPosition(bp); burst.update(t, tc + 0.05, bp, 0.9);
      },
    };
  },
};
