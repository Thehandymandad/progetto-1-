// BLOCCO "voice_command": comandi a voce. La finestra del terminale della scena prima RESTA in scena (stessa app e
// stessi testi, senza stacco); davanti, in basso a destra, sale un microfono 3D con un'onda sonora che pulsa con la
// voce, e le parole dette volano nel riquadro di Claude Code dove diventano il comando scritto.
//   { "block":"voice_command", "at":"comanderemo", "say":"comanderemo..voce", "text":"costruisci il software del laser",
//     "label":"Con la voce", "until":"siete" }
// say    = parole che volano dal microfono al riquadro (default: le parole della scena)
// text   = comando che si scrive (default: le parole di say)
// window = parametri della finestra (default: quelli dell'ultima finestra "window" del video: app, cwd, title_bar,
//          login, text, output, zoomScale…). Se quella finestra era zoomata, lo zoom continua e si sposta sul riquadro.
// enter  = "none" (default se c'è una finestra prima: la continua; mettere "exit":0 sulla scena window) | "rise"
// label  = scritta sotto il microfono (false = niente)   icon = icona del microfono (default mic)   micPos [u,v]
// L'onda segue i tempi delle parole (inizio/fine di ogni parola), quindi pulsa a tempo con la voce.
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, clamp, mix, rng, glowSprite, phys } from '../../core/util.js';
import { makeIcon3D, iconColor } from '../../core/icons.js';
import { labelPlane } from '../info/_label.js';
import win, { LAST } from './window.js';

const KEEP = ['app', 'cwd', 'title_bar', 'login', 'text', 'output', 'w', 'h', 'pos', 'scale', 'zoomScale', 'accent', 'zoom'];
const PAD = 34, FS = 36;   // misure del terminale (screens/terminal.js)

export default {
  name: 'voice_command', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const base = LAST.r || { app: 'terminal' };
    const wr = { app: 'terminal' }; for (const k of KEEP) if (base[k] !== undefined) wr[k] = base[k];
    Object.assign(wr, r.window || {});
    const follows = !!LAST.r && !r.window?.app;
    const enter = r.enter ?? (follows ? 'none' : 'rise');
    Object.assign(wr, { _inner: true, enter, type: false, cursor: false, zoom: null, dir: typeof r.window?.dir === 'number' ? r.window.dir : LAST.dir });
    const quiet = { ...c, sfx() { }, quote() { } };            // la finestra non rifà i suoi suoni
    const wd = win.prepare(quiet, s, wr); const st = wd.st;
    // stato "già fatto": comando eseguito, output tutto in vista
    st.typeA = null; st.send = -1; if (st.outT) st.outT = st.outT.map(() => -1);
    // parole dette che volano
    const sp = c.span(r.say ?? [s.at?.i ?? 0, s.at?.i ?? 0], s.at?.i) || [s.t0, s.t0 + 1, s.at?.i ?? 0, s.at?.i ?? 0];
    let i1 = sp[3]; if (r.say == null) { while (i1 + 1 < c.WORDS.length && c.WORDS[i1 + 1][0] < s.tOut - 0.5) i1++; }
    const words = []; for (let i = sp[2]; i <= i1; i++) { const [a, b, w] = c.WORDS[i]; words.push({ a, b, w: String(w).replace(/[.,!?;:]+$/, '') }); }
    words.forEach(wd2 => { wd2.t = Math.max(wd2.a, s.t0 + 0.25); wd2.land = wd2.t + clamp(s.tOut - 0.1 - wd2.t, 0.3, 0.5);   // volo 0.3-0.5 s, atterra prima dell'uscita
      c.sfx('swoosh', wd2.t + 0.04, 0.22); });
    // comando nel riquadro di Claude Code
    const cmd = r.text || words.map(w => w.w).join(' ');
    const zS = wr.zoomScale ?? 1.6; const cw = (wr.w ?? 920) * 1.25;
    st.ask = cmd; st.askIn = s.t0 + 0.12;
    st.askA = Math.max(st.askIn + 0.3, (words[0]?.land ?? s.t0 + 0.6) - 0.1);
    st.askB = clamp(Math.max(st.askA + 0.6, (words[words.length - 1]?.land ?? st.askA) + 0.1), st.askA + 0.4, Math.max(st.askA + 0.4, s.tOut - 0.2));
    st.askWrap = cw / zS - PAD - 30 - 44 - 40; st.askBoxW = cw / zS - 2 * PAD + 12;   // riquadro intero nella parte inquadrata
    for (let i = 0; i < cmd.length; i++) if (cmd[i] !== ' ') c.sfx('click', st.askA + i * (st.askB - st.askA) / cmd.length, 0.55);
    // zoom: continua quello della finestra prima, oppure entra dopo la comparsa
    st.zS = zS; st.focus = 'ask';
    st.zA = enter === 'none' && base.zoom != null ? s.t0 - 10 : s.t0 + 0.35; st.zB = s.tOut + 10;
    // microfono: pop come icon_pop
    c.sfx('pop', s.t0 + 0.04, 0.9, { f: 420 }); c.sfx('ding', s.t0 + 0.3, 0.4, { f: 1318 });
    if (enter !== 'none') c.sfx('thud', s.t0 + 0.34, 0.7);
    const icon = r.icon || 'mic';
    return { wr, wd, words, icon, accent: r.accent || iconColor(icon) };
  },
  build(c, r, d) {
    const W = win.build(c, d.wr, d.wd); const st = d.wd.st;
    const col = r.color || iconColor(d.icon); const [mu, mv] = r.micPos || [860, 760];
    const mic = c.group(); mic.add(makeIcon3D(d.icon, 230));
    const halo = glowSprite(col, 600); c.root.add(halo);
    // onda: barrette 3D lucide a sinistra del microfono
    const NB = 7, bars = [], bm = phys(col, { metalness: 0.1, roughness: 0.25 });
    const bgeo = new THREE.CapsuleGeometry(10, 22, 6, 12);
    const wave = c.group(); for (let i = 0; i < NB; i++) { const m = new THREE.Mesh(bgeo, bm); m.position.x = (i - (NB - 1) / 2) * 30; wave.add(m); bars.push(m); }
    const lab = r.label === false ? null : labelPlane(c, [{ text: r.label || 'Con la voce', size: 70 }], { w: 520 });
    const R = rng(11); const ph = [...Array(NB)].map(() => R() * 6.28), shape = [...Array(NB)].map((_, i) => 0.45 + 0.55 * Math.sin(Math.PI * (i + 0.5) / NB));
    const env = t => { let e = 0; for (const w of d.words) e = Math.max(e, lin(t, w.a - 0.04, w.a + 0.05) * (1 - lin(t, w.b, w.b + 0.12))); return e; };
    const ta = c.t0 + 0.04; const cam = c.camera; const v3 = new THREE.Vector3();
    const toFrame = p => { p.project(cam); return [(p.x + 1) / 2 * c.W, (1 - p.y) / 2 * c.H]; };
    return {
      update(t) {
        W.update(t);
        const a = lin(t, ta, ta + 0.45), out = eio(lin(t, c.tOut, c.t1)), S = c.S * (1 - out);
        const bob = Math.sin(t * 2) * 8;
        c.place(mic, mu, mv + bob + out * 140, 120); mic.scale.setScalar(elastic(a) * S);
        mic.rotation.set(0.12 + 0.04 * Math.sin(t * 1.6), (1 - eout(a)) * Math.PI * 2 - 0.25 + 0.12 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 1.3));
        const e = env(t);
        c.place(halo, mu, mv + bob, 60); halo.scale.setScalar((560 + 160 * e) * S * eout(a)); halo.material.opacity = 0.35 + 0.3 * e;
        const wa = lin(t, ta + 0.15, ta + 0.5);
        c.place(wave, mu - 250, mv + bob + out * 140, 120); wave.scale.setScalar(back(wa) * S); wave.visible = wa > 0;
        bars.forEach((m, i) => { const h = 0.12 + e * shape[i] * (0.55 + 0.45 * Math.abs(Math.sin(t * 11 + ph[i]))); m.scale.set(1, 1 + h * 2.6, 1); });
        if (lab) { const la = lin(t, ta + 0.2, ta + 0.58); lab.visible = la > 0; c.place(lab, clamp(mu, 300, 780), mv + 175 + (1 - eout(la)) * 40 + bob + out * 140, 130); lab.scale.setScalar(back(la) * S); }
      },
      // parole che volano dal microfono al cursore del riquadro (2D sopra il 3D, dopo il render: camera aggiornata)
      over(x, t) {
        if (!st._askCaret || !st._view || t > c.tOut) return;
        const V = st._view, [px, py] = st._askCaret;
        const X = (px - V.vl) * V.Z, Y = V.y0 + (py - V.vt) * V.Z;
        W.g.updateMatrixWorld(true);
        v3.set((X / V.W - 0.5) * W.Wn.ww, (0.5 - Y / V.H) * W.Wn.wh, 2).applyMatrix4(W.Wn.g.matrixWorld);
        const [tx, ty] = toFrame(v3);
        mic.updateMatrixWorld(true); v3.set(-20, 150, 80).applyMatrix4(mic.matrixWorld); const [sx, sy] = toFrame(v3);
        for (const w of d.words) {
          if (t < w.t || t > w.land + 0.02) continue;
          const pin = back(lin(t, w.t, w.t + 0.2)), p = eio(lin(t, w.t + 0.05, w.land));
          const cx = mix(sx, tx, p), cy = mix(sy, ty, p) - Math.sin(Math.PI * p) * 150;
          const k = pin * mix(1, 0.35, p) * (1 - lin(t, w.land - 0.08, w.land));
          if (k <= 0.01) continue;
          const fs = 40; x.save(); x.translate(cx, cy); x.scale(k, k);
          x.font = `800 ${fs}px Inter`; const tw = x.measureText(w.w).width + 44;
          x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
          x.fillStyle = col; x.beginPath(); x.roundRect(-tw / 2, -fs * 0.8, tw, fs * 1.6, fs * 0.8); x.fill();
          x.shadowColor = 'transparent'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w.w, 0, 2);
          x.restore();
        }
      },
    };
  },
};
