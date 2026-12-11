// BLOCCO "lower_third" (sopra il video, stage:false): barra nome/ruolo che entra scorrendo di lato, senza coprire il volto.
// { "block":"lower_third", "at":"sono", "name":"Luca Bianchi", "role":"Automazioni con l'AI", "icon":"flow", "dur":3.5 }
// name = riga grande   role = riga sotto (opzionale)   icon = icona a sinistra (opzionale)   color = colore della barra
// Reel: a sinistra, sopra la zona dei sottotitoli (si alza con lo split). YouTube: in basso a sinistra; con lo split aperto
// si sposta nella zona del video, a destra del pannello.
import { lin, eout, eio, back, mix, rgba, shade } from './_kit.js';
import { drawIcon } from '../../core/icons.js';
import { ellipsis } from '../../core/util.js';

export default {
  name: 'lower_third', stage: false, lead: 0.05, exit: 0.3, dur: 3.5, outLead: 0.08,
  prepare(c, s, r) { c.sfx('swoosh', s.t0, 0.55, { d: 0.35 }); c.sfx('pop', s.t0 + 0.2, 0.35, { f: 880 }); },
  build(c, r) {
    const col = r.color || '#FFD24D'; const name = r.name || 'Il tuo nome'; const role = r.role || '';
    const yt = c.L.name === 'youtube';
    return {
      over(x, t, k) {
        const a = lin(t, c.t0, c.t0 + 0.45), o = eio(lin(t, c.tOut, c.t1)); if (a <= 0 || o >= 1) return;
        // ancoraggio (angolo in basso a sinistra della barra) e larghezza massima
        const X = yt ? mix(70, 1135, k) : 48, Ybot = yt ? 870 : mix(1370, 820, k), maxW = yt ? mix(640, 700, k) : 700;
        const nfs = yt ? 58 : 60, rfs = 40, ic = r.icon ? 96 : 0; const H = role ? 150 : 104;
        x.save(); x.font = `900 ${nfs}px Montserrat`; let nw = x.measureText(name).width; x.font = `600 ${rfs}px Inter`; const rw = role ? x.measureText(role).width : 0;
        const W = Math.min(maxW, Math.max(nw, rw) + 64 + ic + 26); const Y = Ybot - H;
        // 1) barra colorata che cade dall'alto, 2) pannello che si apre verso destra, 3) testo che scivola
        // uscita: il pannello si richiude nella barra (niente scorrimento sopra il pannello o il volto)
        const bar = back(lin(t, c.t0, c.t0 + 0.3)) * (1 - eio(lin(t, c.tOut + 0.15, c.t1))); const open = eout(lin(t, c.t0 + 0.12, c.t0 + 0.5)) * (1 - o); const tx = eout(lin(t, c.t0 + 0.22, c.t0 + 0.6)) * (1 - o);
        x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 30; x.shadowOffsetY = 10;
        x.save(); x.beginPath(); x.rect(X, Y - 20, (W + 20) * open, H + 40); x.clip();
        const gr = x.createLinearGradient(X, Y, X, Y + H); gr.addColorStop(0, 'rgba(22,26,34,0.94)'); gr.addColorStop(1, 'rgba(10,12,16,0.94)'); x.fillStyle = gr; x.beginPath(); x.roundRect(X, Y, W, H, [8, 26, 26, 8]); x.fill();
        x.shadowColor = 'transparent'; x.strokeStyle = rgba(col, 0.35); x.lineWidth = 2; x.stroke();
        x.translate((1 - tx) * -60, 0);
        if (ic) drawIcon(x, r.icon, X + 32 + ic / 2, Y + H / 2, ic * 0.78);
        x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `900 ${nfs}px Montserrat`;
        x.fillText(ellipsis(x, name, W - 64 - ic - 20), X + 32 + ic + (ic ? 14 : 0), Y + (role ? 52 : H / 2 + 2));
        if (role) { x.fillStyle = col; x.font = `600 ${rfs}px Inter`; x.fillText(ellipsis(x, role, W - 64 - ic - 20), X + 32 + ic + (ic ? 14 : 0), Y + 110); }
        x.restore();
        x.shadowColor = 'transparent'; x.fillStyle = col; x.beginPath(); x.roundRect(X - 2, Y + (1 - bar) * -H * 0.6, 14, H * Math.max(0.05, Math.min(1.05, bar)), 7); x.fill();
        x.restore();
      },
    };
  },
};
