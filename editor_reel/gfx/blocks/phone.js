// BLOCCO "phone": telefono 3D che sale nel palco con un'app sullo schermo.
// scenes.json:
//   { "block":"phone", "app":"whatsapp", "at":"WhatsApp", "keyboard":"scrivi", "type":"io..luca",
//     "text":"Io sono Luca", "reply":"…", "contact":"Assistente Excel", "until":"poi" }
// app = uno schermo in screens/ (whatsapp, claude, …). "type" = parole durante le quali si vede digitare.
// zoom = parola (o "a..b", o {t}) in cui la camera si avvicina al messaggio: il telefono si raddrizza e cresce fino
//        alla misura massima che lo tiene intero nel pannello (>= 40 px di margine), e lo schermo ingrandisce la zona
//        del testo (campo di scrittura, poi bolla inviata) finché il messaggio è alto zoomText px (default 38) sul
//        fotogramma. zoomOut = parola/{t} in cui torna indietro (default: 0.5 s prima dell'uscita).
//        focus = [fx,fy] 0..1 per un punto fisso (default: la zona indicata dallo schermo), zoomScale = ingrandimento
//        massimo dello schermo (default: calcolato da zoomText), zoomPhone = scala del telefono durante lo zoom.
//        Schermi con testo grande (textScale: whatsapp, e home quando apre whatsapp): niente ritaglio, la schermata
//        si ridisegna più grande (st.ts da 1 a zoomScale). zoomOut: "end" (o false) = resta zoomato fino alla fine.
import { lin, eout, eio, back, mix, clamp } from '../core/util.js';
import { makePhone, PHONE } from '../core/devices.js';
import { SCREENS } from '../screens/index.js';

let count = 0;
// direzione d'entrata ±1: solo un "dir" numerico conta (una stringa, es. la cartella del terminale, si ignora)
const entryDir = (v, n) => (typeof v === 'number' && v !== 0 ? Math.sign(v) : n % 2 ? -1 : 1);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export default {
  name: 'phone', stage: true, lead: 0.1, exit: 0.3,
  prepare(c, s, r) {
    const scr = SCREENS[r.app] || SCREENS.whatsapp;
    const st = { ...r, clock: r.clock || '18:43' };
    const sp = c.span(r.type, s.at?.i);
    if (sp) {
      st.typeA = sp[0]; st.typeB = sp[1] - 0.02;
      if (!st.text) st.text = cap(c.WORDS.slice(sp[2], sp[3] + 1).map(w => w[2]).join(' '));
      if (r.quote !== false) c.quote(sp[2], sp[3]);
    } else if (r.text) { st.typeA = s.t0 + 0.9; st.typeB = st.typeA + clamp(r.text.length * 0.06, 0.5, 2.5); }
    if (st.typeA != null) {
      st.send = st.typeB + (r.sendDelay ?? 0.05);
      const kb = c.span(r.keyboard, s.at?.i); st.kbIn = kb ? kb[0] - 0.05 : Math.max(s.t0 + 0.45, st.typeA - 0.6);
      const n = (st.text || '').length; for (let i = 0; i < n; i++) c.sfx('click', st.typeA + i * (st.typeB - st.typeA) / n, 0.8);
      c.sfx('pop', st.send, 0.9, { f: r.app === 'claude' ? 1000 : 1100 });
      if (st.reply) { st.replyA = st.send + (r.replyDelay ?? 0.27); st.replyB = st.replyA + (r.replyDur ?? clamp(st.reply.length * 0.0075, 0.45, 2.5)); }
    }
    st.t0 = s.t0; st.tOut = s.tOut; st.at = (ref, dflt) => { const sp = c.span(ref, s.at?.i); return sp ? sp[0] : dflt; };
    scr.prepare?.(c, s, r, st);
    // zoom sul messaggio: "zoom":"parola" (fino a zoomOut o a fine scena) oppure "zoom":"a..b"
    if (r.zoom != null) {
      const zs = c.span(r.zoom, s.at?.i);
      if (zs) {
        st.zA = zs[0] - 0.1;
        const out = r.zoomOut === 'end' || r.zoomOut === false ? Infinity : r.zoomOut != null ? st.at(r.zoomOut, null) : null;
        st.zB = out ?? (typeof r.zoom === 'string' && r.zoom.includes('..') ? zs[1] : s.tOut - 0.5);
        st.zB = Math.max(st.zB, st.zA + 0.8);
        c.sfx('swoosh', st.zA, 0.45);
      }
    }
    c.sfx('thud', s.t0 + 0.32, 0.8);
    return { st, scr, dir: entryDir(r.dir, count++), accent: r.accent || scr.accent };
  },
  build(c, r, d) {
    const zoomed = d.st.zA != null;
    const P = makePhone({ res: zoomed ? 2 : 1 }); const g = c.group(); g.add(P.g); const { st, scr, dir } = d;
    const [u0, v0] = r.pos || [540, 525]; const sc = r.scale ?? 0.87;
    // scala che tiene il telefono intero nel pannello (40 px di margine + aria per deriva della camera e rimbalzo)
    const Lst = c.L.stage, hu = (Lst.w / 2 - 40) / c.S, hv = (Lst.h / 2 - 40) / c.S;
    const fit = Math.min((hu - 12) / (PHONE.W / 2 + 32), (hv - 12) / (PHONE.H / 2 + 10)) / 1.01;
    const scZ = r.zoomPhone ?? Math.max(sc, fit);
    const pxPerCanvas = (P.SW / P.w) * scZ * c.S;                           // px del fotogramma per px dello schermo
    const Zmax = r.zoomScale ?? Math.max(1, (r.zoomText ?? 38) / ((st.focusFont ?? 30) * pxPerCanvas));
    const zkAt = t => (zoomed ? eio(lin(t, st.zA, st.zA + 0.55)) * (1 - eio(lin(t, st.zB, st.zB + 0.5))) : 0);
    // testo grande: se lo schermo lo sa fare (textScale), invece di ritagliare lo ridisegna più grande (st.ts),
    // così nessun elemento è tagliato ai lati; ts è calcolato perché il testo del campo (31 px) arrivi a zoomText px
    const bigText = !Array.isArray(r.focus) && (scr.textScale || scr.textScaleOf?.(st));
    const TS = r.zoomScale ?? Math.max(1, (r.zoomText ?? 38) / (31 * pxPerCanvas));
    return {
      update(t) {
        const zk = zkAt(t), fl = 1 - zk * 0.88;
        const x = P.ctx;
        if (bigText) { st.ts = mix(1, TS, zk); scr.draw(x, P.w, P.h, t, st); }
        else if (zk > 0.001) {
          // 1° passaggio: lo schermo dice dove sta il messaggio (st.focusRect), 2° passaggio: ingrandito lì
          st.focusRect = null; scr.draw(x, P.w, P.h, t, st);
          let Z = Zmax, cx = P.w / 2, cy = P.h * 0.8; const R = Array.isArray(r.focus) ? null : st.focusRect;
          if (R) { const m = 10; Z = Math.min(Zmax, P.w / (R[2] + 2 * m), P.h / (R[3] + 2 * m)); cx = R[0] + R[2] / 2; cy = R[1] + R[3] / 2; }
          else if (Array.isArray(r.focus)) { cx = r.focus[0] * P.w; cy = r.focus[1] * P.h; }
          Z = mix(1, Math.max(1, Z), zk);
          const vl = clamp(cx - P.w / (2 * Z), 0, P.w - P.w / Z), vt = clamp(cy - P.h / (2 * Z), 0, P.h - P.h / Z);
          x.save(); x.scale(Z, Z); x.translate(-vl, -vt); scr.draw(x, P.w, P.h, t, st); x.restore();
        } else scr.draw(x, P.w, P.h, t, st);
        P.tex.needsUpdate = true;
        const inn = eout(lin(t, c.t0, c.t0 + 0.42)), out = eio(lin(t, c.tOut, c.tOut + 0.30));
        const u = mix(u0, 540, zk), v = mix(v0, 520, zk);
        c.place(g, u + dir * out * 135, mix(v + 1095, v, inn) + out * 1300, 0);
        g.rotation.set((mix(-0.9, -0.2, inn) + 0.02 * Math.sin(t * 2)) * fl - out * 0.35,
          dir * ((mix(1.2, 0.36, inn) + 0.06 * Math.sin(t * 1.2)) * fl + out * 1.35),
          dir * (mix(0.5, -0.04, inn) * fl + out * 0.35));
        // rimbalzo all'invio (ridotto a 1/3 quando è zoomato, così il telefono resta nel margine)
        const bump = st.send != null ? 0.03 * (1 - 0.67 * zk) * back(lin(t, st.send, st.send + 0.16)) * (1 - lin(t, st.send + 0.16, st.send + 0.31)) : 0;
        g.scale.setScalar((0.98 + bump) / 0.98 * mix(sc, scZ, zk) * c.S);
      },
    };
  },
};
