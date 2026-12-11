// BLOCCO "phone": telefono 3D che sale nel palco con un'app sullo schermo.
// scenes.json:
//   { "block":"phone", "app":"whatsapp", "at":"WhatsApp", "keyboard":"scrivi", "type":"io..luca",
//     "text":"Io sono Luca", "reply":"…", "contact":"Assistente Excel", "until":"poi" }
// app = uno schermo in screens/ (whatsapp, claude, …). "type" = parole durante le quali si vede digitare.
import { lin, eout, eio, back, mix, clamp } from '../core/util.js';
import { makePhone } from '../core/devices.js';
import { SCREENS } from '../screens/index.js';

let count = 0;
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
    c.sfx('thud', s.t0 + 0.32, 0.8);
    return { st, scr, dir: r.dir ?? (count++ % 2 ? -1 : 1), accent: r.accent || scr.accent };
  },
  build(c, r, d) {
    const P = makePhone(); const g = c.group(); g.add(P.g); const { st, scr, dir } = d;
    const [u0, v0] = r.pos || [540, 525]; const sc = r.scale ?? 0.87;
    return {
      update(t) {
        const inn = eout(lin(t, c.t0, c.t0 + 0.42)), out = eio(lin(t, c.tOut, c.tOut + 0.30));
        scr.draw(P.ctx, P.w, P.h, t, st); P.tex.needsUpdate = true;
        c.place(g, u0 + dir * out * 135, mix(v0 + 1095, v0, inn) + out * 1300, 0);
        g.rotation.set(mix(-0.9, -0.2, inn) + 0.02 * Math.sin(t * 2) - out * 0.35,
          dir * (mix(1.2, 0.36, inn) + 0.06 * Math.sin(t * 1.2) + out * 1.35),
          dir * (mix(0.5, -0.04, inn) + out * 0.35));
        const bump = st.send != null ? 0.03 * back(lin(t, st.send, st.send + 0.16)) * (1 - lin(t, st.send + 0.16, st.send + 0.31)) : 0;
        g.scale.setScalar((0.98 + bump) / 0.98 * sc * c.S);
      },
    };
  },
};
