// BLOCCO "impatto": una parola (o una frase corta) enorme nel colore d'accento, con un lieve glitch all'entrata e un
// bagliore che respira. Entrata secca, uscita in dissolvenza. Momento speciale: pochi per video, 1-1,5 s.
// { "block":"impatto", "at":"agisce", "text":"AGISCE.", "sub":"non risponde e basta" }
// Parametri: text (default la parola di "at", in maiuscolo), sub (riga piccola mono sotto), size (corpo massimo, 300),
//   glitch (true; false = solo bagliore), accent (#FF5A36), captions (default false: nasconde i sottotitoli, la parola è
//   già a schermo; true = li lascia), dur (default 1.3 s se non c'è until).
import { P, F, withStage, rise, fit, textW, label, rgba, rng, eout, eio, lin } from './_kit.js';

export default {
  name: 'impatto', stage: true, lead: 0.04, exit: 0.28, dur: 1.3,
  prepare(c, s, r) {
    const accent = r.accent || P.accent;
    c.sfx('impact', s.t0 + 0.02, 0.8); c.sfx('click', s.t0 + 0.04, 0.4); c.flash(s.t0 + 0.02, accent, 0.10, 0.25);
    if (r.captions !== true) c.hideCaptions(s.t0 - 0.05, s.t1);
    const word = s.at?.i != null ? c.WORDS[s.at.i][2] : 'AGISCE';
    return { accent, text: r.text ?? (word.toUpperCase() + '.') };
  },
  build(c, r, d) {
    const { accent, text } = d; const S = c.S;
    const fs = fit(text, 900, r.size ?? 300, 'sans', 960, 60); const tw = textW(text, F.sans(900, fs), -fs * 0.03);
    // la parola, disegnata una volta su un canvas a risoluzione di fotogramma (bagliore incluso)
    const pad = fs * 0.5, cw = Math.ceil((tw + pad * 2) * S), ch = Math.ceil(fs * 1.6 * S);
    const off = document.createElement('canvas'); off.width = cw; off.height = ch; const o = off.getContext('2d');
    o.scale(S, S); o.font = F.sans(900, fs); if ('letterSpacing' in o) o.letterSpacing = (-fs * 0.03) + 'px'; o.textAlign = 'center'; o.textBaseline = 'alphabetic';
    const bx = (tw + pad * 2) / 2, by = fs * 0.8 + fs * 0.36;
    o.shadowColor = rgba(accent, 0.75); o.shadowBlur = fs * 0.28; o.fillStyle = accent; o.fillText(text, bx, by);
    o.shadowBlur = 0; o.fillText(text, bx, by);
    // copia "fantasma" chiara per l'aberrazione del glitch
    const ghost = document.createElement('canvas'); ghost.width = cw; ghost.height = ch; const gx = ghost.getContext('2d');
    gx.scale(S, S); gx.font = o.font; if ('letterSpacing' in gx) gx.letterSpacing = o.letterSpacing; gx.textAlign = 'center'; gx.fillStyle = '#FFE9DF'; gx.fillText(text, bx, by);
    const W0 = cw / S, H0 = ch / S, CX = 540, CY = r.sub ? 470 : 520;
    return {
      update() { },
      over(x, t, k) {
        if (t < c.t0) return; const out = eio(lin(t, c.tOut, c.t1)); if (out >= 1) return;
        const e = lin(t, c.t0, c.t0 + 0.32); const sc = 1.07 - 0.07 * eout(lin(t, c.t0, c.t0 + 0.34));
        const breath = 1 + 0.04 * Math.sin((t - c.t0) * 5);
        withStage(x, c, k, x => {
          // alone caldo dietro la parola
          const gr = x.createRadialGradient(CX, CY, 10, CX, CY, Math.max(W0, 600) * 0.7);
          gr.addColorStop(0, rgba(accent, 0.20 * breath * (1 - out))); gr.addColorStop(1, rgba(accent, 0)); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1040);
          x.save(); x.globalAlpha = 1 - out; x.translate(CX, CY); x.scale(sc, sc);
          const L = -W0 / 2, T = -H0 / 2;
          if (r.glitch !== false && e < 1) {
            // glitch: bande orizzontali spostate + aberrazione cromatica, che si smorzano in 0,32 s
            const rand = rng(1 + Math.floor(t * 30)); const amp = (1 - e) * 34; const n = 7;
            x.save(); x.globalAlpha = (1 - out) * 0.55 * (1 - e); x.globalCompositeOperation = 'lighter';
            x.drawImage(ghost, L - amp * 0.4, T, W0, H0); x.restore();
            for (let i = 0; i < n; i++) {
              const sy = (i / n) * ch, sh = ch / n + 1; const dx = (rand() - 0.5) * 2 * amp * (rand() < 0.6 ? 1 : 0.2);
              x.drawImage(off, 0, sy, cw, sh, L + dx, T + sy / S, W0, sh / S);
            }
          } else x.drawImage(off, L, T, W0, H0);
          x.restore();
          if (r.sub) { const rs = rise(t, c.t0 + 0.25, 0.4, 10); label(x, r.sub, CX, CY + fs * 0.62 + rs.dy, { font: F.mono(700, 40), color: P.soft, align: 'center', alpha: rs.a * (1 - out), ls: 2, maxW: 940 }); }
        });
      },
    };
  },
};
