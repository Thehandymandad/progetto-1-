// BLOCCO "emoji" (sopra il video, stage:false): emoji / reazioni che volano su a lato del volto, mai sopra.
// { "block":"emoji", "at":"pazzesco", "items":["🔥","😮","❤️"], "count":8, "side":"right" }
// items = emoji da usare (a giro)   count = quante (default 8)   side = "right" (default) | "left" (nel reel; su YouTube con lo split aperto sempre a destra)
// every = intervallo tra un'emoji e l'altra (default 0.14 s)   size = grandezza (default 120)
// Usa il font emoji di sistema (Noto Color Emoji / Apple / Segoe).
import { lin, eout, eio, back, rng, mix } from './_kit.js';

export default {
  name: 'emoji', stage: false, lead: 0.05, exit: 0.3, dur: 2.0,
  prepare(c, s, r) {
    const n = r.count ?? 8, ev = r.every ?? 0.14; for (let i = 0; i < n; i++) c.sfx('pop', s.t0 + i * ev, 0.28, { f: 600 + (i % 5) * 140 });
  },
  build(c, r) {
    const items = r.items || ['🔥', '😮', '❤️', '👍', '🚀']; const n = r.count ?? 8, ev = r.every ?? 0.14; const rand = rng(r.seed ?? 11);
    const yt = c.L.name === 'youtube'; const size = r.size ?? (yt ? 110 : 120); const life = 1.7;
    const E = [...Array(n)].map((_, i) => ({ ch: items[i % items.length], t: c.t0 + i * ev, dx: (rand() - 0.5) * 110, ph: rand() * 6, sz: size * (0.8 + rand() * 0.45), rot: (rand() - 0.5) * 0.5, sp: 0.85 + rand() * 0.3 }));
    const FONT = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
    return {
      over(x, t, k) {
        // colonna a lato del volto: reel x 935 (o 145), youtube x 1500 senza split, 1830 con split
        const right = r.side !== 'left';
        const cx = yt ? (right ? mix(1590, 1830, k) : mix(330, 1830, k)) : (right ? 935 : 145);
        const y0 = yt ? 960 : mix(1380, 840, k), y1 = yt ? 140 : mix(320, 90, k);
        const fadeAll = 1 - eio(lin(t, c.tOut, c.t1));
        x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
        for (const e of E) {
          const p = (t - e.t) / (life * e.sp); if (p <= 0 || p >= 1) continue;
          const y = mix(y0, y1, eout(p) * 0.6 + p * 0.4); const xx = cx + e.dx * (yt && k > 0.5 ? 0.45 : 1) + Math.sin(t * 3 + e.ph) * 26;
          const sc = back(lin(p, 0, 0.18)) * (1 - 0.25 * p); const al = Math.min(1, (1 - p) / 0.25) * fadeAll;
          x.save(); x.globalAlpha = al; x.translate(xx, y); x.rotate(e.rot + Math.sin(t * 4 + e.ph) * 0.12); x.scale(sc, sc);
          x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 18; x.shadowOffsetY = 8; x.font = `${Math.round(e.sz)}px ${FONT}`; x.fillText(e.ch, 0, 0); x.restore();
        }
        x.restore();
      },
    };
  },
};
