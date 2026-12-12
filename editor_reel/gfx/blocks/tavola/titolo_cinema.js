// BLOCCO "titolo_cinema": il nome di un prodotto o di un concetto in grande, con bagliore morbido, un passaggio di luce
// e un sottotitolo in corsivo serif. Momento speciale (pochi per video).
// { "block":"titolo_cinema", "at":"Claude", "text":"Claude Code", "sub":"_Comandalo con la voce._", "icon":"claude" }
// Parametri: text, sub (corsivo serif Lora; gli _underscore_ sono facoltativi), subAt (parola del sottotitolo, default
//   0,6 s dopo l'entrata), kicker (occhiello mono sopra), icon (icona 3D della libreria sopra il nome, facoltativa),
//   size (corpo massimo del nome, 150), accent (#FF5A36), captions (default nascosti: il titolo ripete le parole;
//   true = li lascia), dur (2.6 s).
import { makeIcon3D } from '../../core/icons.js';
import { P, F, withStage, rise, seqRef, fit, textW, label, rgba, eout, eio, back, lin, mix } from './_kit.js';

export default {
  name: 'titolo_cinema', stage: true, lead: 0.06, exit: 0.35, dur: 2.6,
  prepare(c, s, r) {
    const accent = r.accent || P.accent; const R = seqRef(c, s);
    const tSub = Math.max(R(r.subAt, s.t0 + 0.6), s.t0 + 0.3);
    c.sfx('whoosh', s.t0, 0.35, { d: 0.5 }); c.sfx('thud', s.t0 + 0.08, 0.45); c.sfx('ding', tSub, 0.22, { f: 1046 });
    if (r.captions !== true) c.hideCaptions(s.t0 - 0.05, s.t1);
    return { accent, tSub };
  },
  build(c, r, d) {
    const { accent, tSub } = d; const text = r.text ?? 'Claude Code'; const sub = String(r.sub ?? '').replace(/_/g, '');
    const fs = fit(text, 900, r.size ?? 150, 'sans', 940, 60);
    const subFs = 60; const hasK = !!r.kicker; const iconS = 150;
    // pila verticale centrata: [icona] [occhiello] nome [sottotitolo]
    const H = (r.icon ? iconS + 56 : 0) + (hasK ? 56 : 0) + fs * 0.78 + (sub ? 40 + subFs : 0);
    let y = 520 - H / 2; const vIcon = y + iconS / 2; if (r.icon) y += iconS + 56;
    const vK = y + 30; if (hasK) y += 56; const vName = y + fs * 0.74; y += fs * 0.78; const vSub = y + 40 + subFs * 0.78;
    let ig = null; if (r.icon) { ig = c.group(); ig.add(makeIcon3D(r.icon, iconS)); }
    // nome su canvas a risoluzione di fotogramma, ridisegnato finché la spaziatura si stringe e la luce passa
    const S = c.S; const OW = 1400; const cw = Math.ceil(OW * S), ch = Math.ceil(fs * 1.7 * S);
    const off = document.createElement('canvas'); off.width = cw; off.height = ch; const o = off.getContext('2d');
    const tA = c.t0, tSweep = c.t0 + 0.55; let lastKey = '';
    const draw = t => {
      const tr = eout(lin(t, tA, tA + 1.1)); const sw = lin(t, tSweep, tSweep + 0.9);
      const key = tr.toFixed(4) + '|' + sw.toFixed(4); if (key === lastKey) return; lastKey = key;
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cw, ch); o.scale(S, S);
      const ls = mix(fs * 0.10, -fs * 0.025, tr); o.font = F.sans(900, fs); if ('letterSpacing' in o) o.letterSpacing = ls + 'px';
      o.textAlign = 'center'; o.textBaseline = 'alphabetic'; const bx = OW / 2, by = fs * 1.05;
      o.shadowColor = rgba(accent, 0.55); o.shadowBlur = fs * 0.45; o.fillStyle = P.ink; o.fillText(text, bx, by);
      o.shadowBlur = 0; o.fillText(text, bx, by);
      if (sw > 0 && sw < 1) {   // passaggio di luce, una volta sola
        o.save(); o.globalCompositeOperation = 'source-atop'; const tw = textW(text, F.sans(900, fs)); const sx = OW / 2 - tw / 2 - 200 + (tw + 400) * eio(sw);
        const g = o.createLinearGradient(sx - 140, 0, sx + 140, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        o.fillStyle = g; o.fillRect(0, 0, OW, fs * 1.7); o.restore();
      }
    };
    return {
      update(t) {
        if (!ig) return; const a = lin(t, c.t0 + 0.05, c.t0 + 0.5); const out = eio(lin(t, c.tOut, c.t1));
        ig.visible = a > 0 && out < 1; c.place(ig, 540, vIcon + Math.sin(t * 1.8) * 6 + (1 - eout(a)) * 40, 40);
        ig.scale.setScalar(S * back(a) * (1 - out)); ig.rotation.set(0.12 + 0.04 * Math.sin(t * 1.3), 0.18 * Math.sin(t * 0.9) + (1 - eout(a)) * 1.2, 0);
      },
      over(x, t, k) {
        if (t < c.t0) return; const out = eio(lin(t, c.tOut, c.t1)); if (out >= 1) return; draw(t);
        const al = eout(lin(t, c.t0, c.t0 + 0.6)) * (1 - out);
        withStage(x, c, k, x => {
          const gr = x.createRadialGradient(540, vName - fs * 0.3, 10, 540, vName - fs * 0.3, 460);
          gr.addColorStop(0, rgba(accent, 0.22 * al)); gr.addColorStop(1, rgba(accent, 0)); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1040);
          if (hasK) { const rk = rise(t, c.t0 + 0.1, 0.4, 10); label(x, r.kicker, 540, vK + rk.dy, { font: F.mono(700, 32), color: P.grey, align: 'center', alpha: rk.a * (1 - out), ls: 4, upper: true }); }
          const sc = mix(0.97, 1, eout(lin(t, c.t0, c.t0 + 1.0)));
          x.save(); x.globalAlpha = al; x.translate(540, vName); x.scale(sc, sc); x.drawImage(off, -OW / 2, -fs * 1.05, OW, ch / S); x.restore();
          if (sub) { const rs = rise(t, tSub, 0.5, 14); label(x, sub, 540, vSub + rs.dy, { font: F.serif(subFs), color: P.soft, align: 'center', alpha: rs.a * (1 - out), maxW: 940 }); }
        });
      },
    };
  },
};
