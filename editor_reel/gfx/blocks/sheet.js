// BLOCCO "sheet": foglio di calcolo 3D che si alza dal fondo del palco e si riempie riga per riga.
// { "block":"sheet", "at":"Excel", "lead":-0.08, "title":"Messaggi WhatsApp.xlsx",
//   "cols":["A · Nome","B · Messaggio","C · Ora"], "rows":[["Luca","Io sono Luca","18:43"], …], "until":"end" }
// Le righe arrivano ogni "every" secondi (default 0.27) dopo "first" (default 0.33). Oppure ogni riga con "at" (parola).
import { lin, eout, back, mix, typed, rr } from '../core/util.js';
import { makeCard } from '../core/devices.js';

export default {
  name: 'sheet', stage: true, lead: 0, exit: 0.3,
  prepare(c, s, r) {
    const rows = (r.rows || []).map((row, i) => {
      const cells = Array.isArray(row) ? row : row.cells;
      const at = (!Array.isArray(row) && row.at) ? c.span(row.at, s.at?.i)[0] : s.t0 + (r.first ?? 0.33) + i * (r.every ?? 0.27);
      c.sfx('pop', at, 0.5, { f: 1300 + i * 200 }); return { cells, at };
    });
    const synced = rows.length ? rows[rows.length - 1].at + 0.33 : s.t0 + 0.5; c.sfx('ding', synced, 0.45, { f: 2093 });
    return { rows, synced, accent: r.accent || '#2DDC82' };
  },
  build(c, r, d) {
    const color = parseInt((r.color || '#1D8A4E').slice(1), 16);
    const card = makeCard({ w: 900, h: 369, color, res: 1024 / 900 }); const piv = c.group(); card.g.position.y = 369 / 2; piv.add(card.g);
    const x = card.ctx, w = card.w, h = card.h; const head = r.color || '#1D8A4E';
    const cols = r.cols || ['A · Nome', 'B · Messaggio', 'C · Ora']; const widths = r.widths || [250, 480, 224];
    const nRows = Math.max(4, d.rows.length);
    const draw = t => {
      x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; rr(x, 0, 0, w, h, 26); x.fill();
      x.fillStyle = head; x.beginPath(); x.roundRect(0, 0, w, 64, [26, 26, 0, 0]); x.fill();
      x.fillStyle = '#fff'; x.font = '700 28px Inter'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(r.title || 'Foglio1.xlsx', 28, 33);
      x.font = '600 22px Inter'; x.textAlign = 'right'; x.fillText(t > d.synced ? '● sincronizzato' : '● in ascolto…', w - 26, 33);
      const xs = [0, 70]; widths.forEach(cw => xs.push(xs[xs.length - 1] + cw));
      const rh = (h - 116) / nRows;
      x.fillStyle = '#f3f6f4'; x.fillRect(0, 64, w, 52); x.font = '700 22px Inter'; x.textAlign = 'left'; x.fillStyle = '#4b5b52'; cols.forEach((cn, i) => x.fillText(cn, xs[i + 1] + 18, 91));
      for (let ri = 0; ri < nRows; ri++) {
        const y = 116 + ri * rh; x.fillStyle = '#8a958f'; x.font = '600 22px Inter'; x.textAlign = 'center'; x.fillText(String(ri + 1), 35, y + rh / 2);
        const row = d.rows[ri]; if (!row) continue; const a = lin(t, row.at, row.at + 0.18); if (a <= 0) continue;
        x.fillStyle = `rgba(37,211,102,${0.25 * (1 - lin(t, row.at + 0.2, row.at + 0.8))})`; x.fillRect(70, y, w - 70, rh);
        x.globalAlpha = a; x.fillStyle = '#16241c'; x.font = '500 26px Inter'; x.textAlign = 'left';
        row.cells.forEach((v, ci) => x.fillText(ci === 1 ? typed(String(v), row.at, row.at + 0.22, t) : String(v), xs[ci + 1] + 18, y + rh / 2)); x.globalAlpha = 1;
      }
      x.strokeStyle = '#dfe6e2'; x.lineWidth = 2; for (let ri = 0; ri <= nRows; ri++) { x.beginPath(); x.moveTo(0, 116 + ri * rh); x.lineTo(w, 116 + ri * rh); x.stroke(); }
      xs.slice(1, -1).forEach(cx => { x.beginPath(); x.moveTo(cx, 64); x.lineTo(cx, h); x.stroke(); });
      let ar = -1; d.rows.forEach((row, i) => { if (t > row.at) ar = i; });
      if (ar >= 0) { x.strokeStyle = head; x.lineWidth = 5; x.strokeRect(xs[2], 116 + ar * rh + 2, widths[1], rh - 4); }
      card.tex.needsUpdate = true;
    };
    return {
      update(t) {
        const a = lin(t, c.t0, c.t0 + 0.4), out = lin(t, c.tOut, c.t1); draw(t);
        const [u, v] = r.pos || [540, 992];
        c.place(piv, u, v + Math.sin(t * 1.8) * 6 + eout(out) * 600, 40);
        piv.rotation.set(mix(-Math.PI / 2, -0.22, back(a)), Math.sin(t * 0.9) * 0.05, 0); piv.scale.setScalar(mix(0.6, 1, eout(a)) * c.S);
      },
    };
  },
};
