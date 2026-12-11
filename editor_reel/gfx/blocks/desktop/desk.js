// Nucleo comune dei blocchi desktop ("window", "laptop"): tempi (digitazione, invio, risposta, zoom, cursore)
// e pittura dello schermo (barra titolo + contenuto + zoom interno + puntatore).
//
// Campi in st (oltre a quelli della scena e ai "defaults" dello schermo):
//   text, typeA, typeB, send        digitazione (come nel blocco phone) e momento dell'invio/Invio/click
//   reply, replyA, replyB           risposta che si scrive (schermi chat/AI)
//   zA, zB, zS, focus               zoom interno sul punto "focus" (nome di un target dello schermo o [fx,fy] 0..1)
//   cursor: [{t, to, move}]         clic del puntatore; to = nome target o [fx,fy] 0..1
//   at(ref, dflt), span(ref)        tempi delle parole
import { lin, eio, eout, clamp, mix, rr } from '../../core/util.js';
import { cursorArrow, clickRing, pulse } from './kit.js';
import { DESK_SCREENS } from './screens/index.js';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export function prepDesk(c, s, r) {
  const scr = DESK_SCREENS[r.app] || DESK_SCREENS.browser;
  if (!DESK_SCREENS[r.app]) console.warn('schermo desktop sconosciuto: ' + r.app + ' (uso browser)');
  const st = { ...(scr.defaults ? structuredClone(scr.defaults) : {}), ...r };
  st.t0 = s.t0; st.tOut = s.tOut;
  st.at = (ref, dflt) => { if (ref == null) return dflt; const sp = c.span(ref, s.at?.i); return sp ? sp[0] : dflt; };
  st.span = ref => c.span(ref, s.at?.i);
  st.clicks = [];
  scr.init?.(st, r);   // lo schermo può completare i dati prima della digitazione (es. formula di default)

  // --- digitazione (stessa logica del blocco phone) ---
  const sp = r.type ? c.span(r.type, s.at?.i) : null;
  if (sp) {
    st.typeA = sp[0]; st.typeB = sp[1] - 0.02;
    if (!r.text && !(scr.keepText && st.text)) st.text = cap(c.WORDS.slice(sp[2], sp[3] + 1).map(w => w[2]).join(' '));
    if (r.quote !== false) c.quote(sp[2], sp[3]);
  } else if (st.text && r.type !== false && scr.autoType !== false) {
    const dl = typeof scr.typeDelay === 'function' ? scr.typeDelay(st) : (scr.typeDelay ?? 0.9);
    st.typeA = s.t0 + (r.typeDelay ?? dl);
    const room = Math.max(0.45, s.tOut - (scr.afterType ?? 1.1) - st.typeA);
    st.typeB = st.typeA + Math.min(clamp(st.text.length * (r.typeRate ?? scr.typeRate ?? 0.05), 0.5, scr.typeMax ?? 2.4), room);
  }
  if (st.typeA != null) {
    st.send = r.send != null ? st.at(r.send, st.typeB + 0.12) : st.typeB + (r.sendDelay ?? scr.sendDelay ?? 0.14);
    if (r.send == null && st.send > s.tOut - 0.6) st.send = Math.max(st.typeB + 0.02, s.tOut - 0.6);   // l'invio si deve vedere
    const n = st.text.length; let last = -1;   // un clic per carattere (al massimo uno ogni 35 ms)
    for (let i = 0; i < n; i++) { const tt = st.typeA + i * (st.typeB - st.typeA) / n; if (tt - last >= 0.035 && st.text[i] !== ' ') { c.sfx('click', tt, 0.7); last = tt; } }
    if (scr.sendSfx !== false) c.sfx(scr.sendSfx || 'pop', st.send, 0.9, { f: scr.sendF || 1050 });
    if (st.reply) { st.replyA = st.send + (r.replyDelay ?? 0.55); st.replyB = st.replyA + (r.replyDur ?? clamp(st.reply.length * 0.011, 0.6, 2.6)); }
  }
  scr.prepare?.(c, s, r, st);

  // --- zoom: "zoom":"parola" (fino a zoomOut o alla fine) oppure "zoom":"a..b" ---
  if (r.zoom != null) {
    const zs = c.span(r.zoom, s.at?.i);
    if (zs) {
      st.zA = zs[0] - 0.1;
      const out = r.zoomOut != null ? st.at(r.zoomOut, null) : null;
      st.zB = out ?? (typeof r.zoom === 'string' && r.zoom.includes('..') ? zs[1] : s.tOut - 0.5);
      st.zB = Math.max(st.zB, st.zA + 0.8); st.zS = r.zoomScale ?? scr.zoomScale ?? 1.6;
      st.focus = r.focus ?? scr.focus ?? [0.5, 0.5];
      c.sfx('swoosh', st.zA, 0.45);
    }
  }
  // --- cursore: true (clic sull'azione dello schermo) | {at,to} | [{at,to}, …] ---
  if (r.cursor) {
    const dflt = scr.click?.(st) || { to: [0.5, 0.5], t: s.t0 + 1.2 };
    const list = r.cursor === true ? [{}] : Array.isArray(r.cursor) ? r.cursor : [r.cursor];
    let prev = s.t0 + 0.35;
    st.cursor = list.map(k => {
      const t = k.at != null ? st.at(k.at, dflt.t) : (k.t ?? dflt.t);
      const o = { t, to: k.to ?? dflt.to, move: clamp(Math.min(0.6, t - prev - 0.08), 0.25, 0.6) }; prev = t; return o;
    }).sort((a, b) => a.t - b.t);
    st.cursor.forEach(k => { c.sfx('click', k.t, 1.0); st.clicks.push(k.t); });
  }
  return { st, scr, accent: r.accent || scr.accent };
}

// pressione di un bottone vicino a un clic o all'invio: 0..1
export const pressK = (st, t, tc = st.send) => (tc == null ? 0 : pulse(t, tc - 0.06, 0.2));

function resolveTo(to, tg, W, H) {
  if (Array.isArray(to)) return [to[0] * W, to[1] * H];
  return tg?.[to] || [W / 2, H / 2];
}

// disegna lo schermo completo nel canvas P (ctx, w, h). opt: { radius, bar:false, top }
export function paintDesk(P, scr, st, t, opt = {}) {
  const x = P.ctx, W = P.w, H = P.h; const R = opt.radius ?? 32; const top = opt.top ?? 0;
  x.clearRect(0, 0, W, H); x.save(); rr(x, 0, 0, W, H, R); x.clip();
  if (opt.under) opt.under(x, W, H, t);
  const TB = opt.bar === false ? 0 : (scr.tb ?? 60);
  const y0 = top + TB, CH = H - y0;
  // contenuto (con zoom interno)
  x.save(); x.beginPath(); x.rect(0, y0, W, CH); x.clip(); x.translate(0, y0);
  const tg = scr.targets ? scr.targets(W, CH, st, t) : null;
  let zk = 0;
  if (st.zA != null) zk = eio(lin(t, st.zA, st.zA + 0.55)) * (1 - eio(lin(t, st.zB, st.zB + 0.45)));
  st._view = { Z: 1, vl: 0, vt: 0, y0, W, H };   // per chi deve proiettare un punto del contenuto (es. voice_command)
  if (zk > 0) {
    const Z = mix(1, st.zS, zk); const [fx, fy] = resolveTo(st.focus, tg, W, CH);
    const vl = clamp(fx - W / (2 * Z), 0, W - W / Z), vt = clamp(fy - CH / (2 * Z), 0, CH - CH / Z);
    x.scale(Z, Z); x.translate(-vl, -vt); st._view = { Z, vl, vt, y0, W, H };
  }
  x.fillStyle = scr.dark ? '#1e1e1e' : '#ffffff'; x.fillRect(0, 0, W, CH);
  scr.draw(x, W, CH, t, st);
  if (st.cursor) drawCursor(x, W, CH, t, st, tg, opt.accent || scr.accent);
  x.restore();
  // barra titolo (fissa durante lo zoom)
  if (TB) { x.save(); x.translate(0, top); if (scr.bar) scr.bar(x, W, TB, t, st); else defaultBar(x, W, TB, scr, st); x.restore(); }
  x.restore();
  // filo di luce sul bordo (vetro)
  x.save(); x.strokeStyle = scr.dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.18)'; x.lineWidth = 2; rr(x, 1, 1, W - 2, H - 2, R); x.stroke(); x.restore();
  return zk;
}

import { titleBar } from './kit.js';
import { drawIcon } from '../../core/icons.js';
function defaultBar(x, W, TB, scr, st) {
  const title = st.title_bar || (typeof scr.title === 'function' ? scr.title(st) : scr.title) || '';
  titleBar(x, W, TB, { dark: scr.dark, title, bg: scr.barBg, fg: scr.barFg, icon: scr.icon, drawIconFn: drawIcon });
}

function drawCursor(x, W, H, t, st, tg, col) {
  let p = [W * 0.86, H + 70], press = 0;
  for (const k of st.cursor) {
    const q = resolveTo(k.to, tg, W, H); const m0 = k.t - 0.06 - k.move;
    if (t < m0) break;
    const e = eio(lin(t, m0, k.t - 0.06)); p = [mix(p[0], q[0], e), mix(p[1], q[1], e)];
    press = Math.max(press, pulse(t, k.t - 0.03, 0.18));
    if (e < 1) break;
  }
  for (const k of st.cursor) { const q = resolveTo(k.to, tg, W, H); clickRing(x, q[0], q[1], lin(t, k.t, k.t + 0.42), col || '#3b82f6'); }
  cursorArrow(x, p[0], p[1], 1.45, press);
}
