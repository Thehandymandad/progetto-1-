// BLOCCO "voice_command": comandi a voce. La finestra del terminale della scena prima RESTA in scena (stessa app e
// stessi testi, senza stacco); davanti, in basso a destra, sale un microfono 3D con un'onda sonora che pulsa con la
// voce, e le parole dette volano nel riquadro di Claude Code dove diventano il comando scritto.
//   { "block":"voice_command", "at":"comanderemo", "say":"comanderemo..voce", "text":"costruisci il software del laser",
//     "label":"Con la voce", "until":"siete" }
// say    = parole che volano dal microfono al riquadro (default: le parole della scena)
// text   = comando che si scrive (default: le parole di say)
// window = parametri della finestra (default: quelli dell'ultima finestra "window" del video: app, cwd, title_bar,
//          login, text, output, zoomScale…). Se quella finestra era zoomata, lo zoom continua e si sposta sul riquadro.
// group  = le parole dette con inizi a meno di group s (default 0.45, max 3) volano insieme in una pastiglia; 0 = una
//          pastiglia per parola. Il comando si scrive a pezzi: ogni pezzo dopo l'arrivo della sua pastiglia al cursore.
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
    const raw = []; for (let i = sp[2]; i <= i1; i++) { const [a, b, w] = c.WORDS[i]; raw.push({ a, b, w: String(w).replace(/[.,!?;:]+$/, '') }); }
    // parole vicine (inizi a meno di "group" s, max 3) volano insieme in una pastiglia, come una pagina di sottotitoli:
    // così l'ultima frase arriva prima e il comando completo resta fermo e leggibile prima dell'uscita
    const gap = r.group ?? 0.45, words = [];
    for (const w of raw) { const g = words[words.length - 1]; if (g && gap > 0 && w.a - g.last < gap && g.n < 3) { g.w += ' ' + w.w; g.b = w.b; g.last = w.a; g.n++; } else words.push({ ...w, last: w.a, n: 1 }); }
    words.forEach((g, j) => { g.t = Math.max(g.a, s.t0 + 0.25); g.land = g.t + (j === 0 ? 0.42 : 0.32); c.sfx('swoosh', g.t + 0.04, 0.22); });
    // comando nel riquadro di Claude Code: diviso in pezzi, uno per pastiglia. Ogni pezzo si scrive DOPO che la sua
    // pastiglia è arrivata al cursore (che sta sempre dopo l'ultimo carattere scritto), l'ultimo finisce entro 0,15 s
    const cmd = r.text || words.map(w => w.w).join(' ');
    const zS = wr.zoomScale ?? 1.6; const cw = (wr.w ?? 920) * 1.25;
    st.ask = cmd; st.askIn = s.t0 + 0.12;
    const cw2 = cmd.split(' '), n = Math.max(1, words.length), cuts = [0];
    for (let j = 1; j < n; j++) cuts.push(Math.max(cuts[j - 1], Math.round(j * cw2.length / n)));
    cuts.push(cw2.length);
    const pos = cuts.map(k => k === 0 ? 0 : k >= cw2.length ? cmd.length : cw2.slice(0, k).join(' ').length + 1);
    const seg = [];
    for (let j = 0; j < n; j++) {
      const land = words[j]?.land ?? st.askIn + 0.4, next = words[j + 1]?.land;
      const A = Math.max(st.askIn + 0.3, land - 0.06), len = pos[j + 1] - pos[j];
      const B = next != null ? Math.max(A + 0.15, Math.min(A + len * 0.03, next - 0.14)) : Math.max(A + 0.15, Math.min(A + len * 0.025, land + 0.15));
      seg.push({ A, B, c0: pos[j], c1: pos[j + 1] });
    }
    st.askA = seg[0].A; st.askB = seg[seg.length - 1].B;
    st.askN = t => { let k = 0; for (const g of seg) k = t >= g.B ? g.c1 : t > g.A ? Math.round(mix(g.c0, g.c1, (t - g.A) / (g.B - g.A))) : k; return k; };
    st.askWrap = cw / zS - PAD - 30 - 44 - 40; st.askBoxW = cw / zS - 2 * PAD + 12;   // riquadro intero nella parte inquadrata
    for (const g of seg) for (let i = g.c0; i < g.c1; i++) if (cmd[i] !== ' ') c.sfx('click', g.A + (i - g.c0) * (g.B - g.A) / Math.max(1, g.c1 - g.c0), 0.55);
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
        // uscita: tutto il gruppo scende con la finestra (stesso spostamento e stessa curva), senza rimpicciolirsi
        const a = lin(t, ta, ta + 0.45), out = eio(lin(t, c.tOut, c.tOut + 0.3)), S = c.S, du = (d.wr.dir ?? 1) * out * 120, dv = out * 1150;
        const bob = Math.sin(t * 2) * 8;
        c.place(mic, mu + du, mv + bob + dv, 120); mic.scale.setScalar(elastic(a) * S);
        mic.rotation.set(0.12 + 0.04 * Math.sin(t * 1.6), (1 - eout(a)) * Math.PI * 2 - 0.25 + 0.12 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 1.3));
        const e = env(t);
        c.place(halo, mu + du, mv + bob + dv, 60); halo.scale.setScalar((560 + 160 * e) * S * eout(a)); halo.material.opacity = (0.35 + 0.3 * e) * (1 - out);
        const wa = lin(t, ta + 0.15, ta + 0.5);
        c.place(wave, mu - 250 + du, mv + bob + dv, 120); wave.scale.setScalar(back(wa) * S); wave.visible = wa > 0;
        bars.forEach((m, i) => { const h = 0.12 + e * shape[i] * (0.55 + 0.45 * Math.abs(Math.sin(t * 11 + ph[i]))); m.scale.set(1, 1 + h * 2.6, 1); });
        if (lab) { const la = lin(t, ta + 0.2, ta + 0.58); lab.visible = la > 0; c.place(lab, clamp(mu, 300, 780) + du, mv + 175 + (1 - eout(la)) * 40 + bob + dv, 130); lab.scale.setScalar(back(la) * S); lab.children[0].material.opacity = 1 - out; }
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
          const k = pin * mix(1, 0.35, p) * (1 - lin(t, w.land - 0.08, w.land));
          if (k <= 0.01) continue;
          const fs = 40; x.font = `800 ${fs}px Inter`; const tw = x.measureText(w.w).width + 44;
          // il bersaglio è a DESTRA del cursore (bordo sinistro della pastiglia sul cursore): non copre mai il testo
          const gx = tx + tw * k / 2 + 6;
          // sale prima in verticale (a destra, nella parte vuota del riquadro) e poi scivola in orizzontale fino al cursore:
          // l'ultimo tratto è sulla riga del cursore, quindi non passa sopra le righe già scritte
          // se la parola parte a sinistra del cursore va prima in orizzontale (sotto il testo) e poi sale: non lo copre
          const hFirst = sx < gx;
          const cx = mix(sx, gx, hFirst ? eout(Math.min(1, p * 1.5)) : eio(p));
          const cy = mix(sy, ty, hFirst ? eio(p) : eout(Math.min(1, p * 1.5)));
          x.save(); x.translate(cx, cy); x.scale(k, k);
          x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
          x.fillStyle = col; x.beginPath(); x.roundRect(-tw / 2, -fs * 0.8, tw, fs * 1.6, fs * 0.8); x.fill();
          x.shadowColor = 'transparent'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w.w, 0, 2);
          x.restore();
        }
      },
    };
  },
};
