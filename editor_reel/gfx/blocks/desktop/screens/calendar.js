// Calendario (stile Calendario chiaro): vista settimana Lun–Ven, ore 9–17, eventi esistenti, linea dell'ora attuale.
// Un nuovo evento si crea trascinando (cresce dall'ora di inizio), il titolo si scrive dentro, poi "Invito inviato".
// st: { month, days:[…], dates:[…], today (indice), events:[{d,s,e,t,c}], event:{d,s,e}, text (titolo), guests }
// tempi: create (parola)   target: event
import { rr, lin, eout, F, text, typedText, typing, caretAt, glyph, pop, scaleAt, toast, initials, wrapLines } from '../kit.js';

const HD = 84, DH = 84, TC = 92, H0 = 9, H1 = 17;
export default {
  name: 'calendar', dark: false, accent: '#FF3B30', tb: 56, title: 'Calendario', sendSfx: 'ding', sendF: 1568, afterType: 1.3,
  defaults: {
    month: 'Dicembre 2026', days: ['LUN', 'MAR', 'MER', 'GIO', 'VEN'], dates: [14, 15, 16, 17, 18], today: 3,
    events: [{ d: 0, s: 9, e: 10, t: 'Standup', c: '#0A84FF' }, { d: 1, s: 11, e: 12.5, t: 'Revisione sito', c: '#AF52DE' }, { d: 2, s: 13, e: 14, t: 'Pranzo team', c: '#34C759' },
      { d: 4, s: 10, e: 11, t: 'Report mensile', c: '#FF9500' }, { d: 3, s: 9.5, e: 10.5, t: 'Call fornitore', c: '#5AC8FA' }, { d: 0, s: 15, e: 16, t: 'Palestra', c: '#34C759' }, { d: 4, s: 14, e: 16, t: 'Workshop AI', c: '#AF52DE' }],
    event: { d: 3, s: 13.5, e: 16 }, text: 'Call con cliente', guests: 3,
  },
  typeDelay: 1.3, focus: 'event', zoomScale: 1.5,
  prepare(c, s, r, st) { st.cT = st.at(r.create, s.t0 + 0.6); c.sfx('pop', st.cT + 0.05, 0.5, { f: 800 }); },
  targets(w, h, st, t) { const g = geo(w, h); const E = st.event; const k = eout(lin(t, st.cT, st.cT + 0.45)); return { event: [g.dx(E.d) + g.dw * 0.72, g.hy(E.s + (E.e - E.s) * k) - 8] }; },
  click: st => ({ to: 'event', t: st.cT }),
  draw(x, w, h, t, st) {
    const g = geo(w, h); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    // intestazione
    text(x, st.month.split(' ')[0], 32, HD / 2 + 2, 38, '#1d1d1f', { weight: 800 }); x.font = F(38, 800);
    text(x, st.month.split(' ')[1] || '', 40 + x.measureText(st.month.split(' ')[0]).width, HD / 2 + 2, 38, '#8e8e93', { weight: 400 });
    const sx = w - 470; x.fillStyle = '#ececef'; rr(x, sx, HD / 2 - 24, 330, 48, 12); x.fill(); x.fillStyle = '#fff'; rr(x, sx + 112, HD / 2 - 20, 116, 40, 9); x.fill();
    ['Giorno', 'Settimana', 'Mese'].forEach((s, i) => text(x, s, sx + 56 + i * 112, HD / 2 + 1, 21, '#1d1d1f', { weight: i === 1 ? 700 : 500, align: 'center' }));
    glyph(x, 'back', w - 112, HD / 2, 22, '#6e6e73', 3.5); x.strokeStyle = '#d1d1d6'; x.lineWidth = 2; rr(x, w - 92, HD / 2 - 20, 70, 40, 9); x.stroke(); text(x, 'Oggi', w - 57, HD / 2 + 1, 20, '#1d1d1f', { weight: 600, align: 'center' });
    // giorni
    st.days.forEach((d, i) => {
      const X = g.dx(i) + g.dw / 2; const on = i === st.today;
      text(x, d, X, HD + 22, 20, on ? '#FF3B30' : '#8e8e93', { weight: 600, align: 'center' });
      if (on) { x.fillStyle = '#FF3B30'; x.beginPath(); x.arc(X, HD + 58, 25, 0, 7); x.fill(); }
      text(x, String(st.dates[i]), X, HD + 59, 32, on ? '#fff' : '#1d1d1f', { weight: on ? 700 : 500, align: 'center' });
    });
    x.fillStyle = '#d1d1d6'; x.fillRect(0, HD + DH, w, 1.5);
    // griglia ore
    for (let hh = H0; hh <= H1; hh++) { const Y = g.hy(hh); x.fillStyle = '#ececef'; x.fillRect(TC, Y, w - TC, 1.5); if (hh < H1) text(x, hh + ':00', TC - 14, Y + 2, 20, '#8e8e93', { weight: 500, align: 'right' }); }
    st.days.forEach((_, i) => { x.fillStyle = '#ececef'; x.fillRect(g.dx(i), HD + DH, 1.5, h); });
    // eventi
    st.events.forEach(E => evBlock(x, g, E.d, E.s, E.e, E.t, E.c, false));
    // ora attuale
    const nowY = g.hy(11.33); x.fillStyle = '#FF3B30'; x.fillRect(g.dx(st.today), nowY - 1.5, g.dw, 3); x.beginPath(); x.arc(g.dx(st.today), nowY, 7, 0, 7); x.fill();
    // nuovo evento
    const E = st.event; const k = eout(lin(t, st.cT, st.cT + 0.45));
    if (k > 0) {
      const e = E.s + (E.e - E.s) * k; const X = g.dx(E.d) + 4, Y = g.hy(E.s) + 2, W = g.dw - 8, H = g.hy(e) - Y - 2;
      const sent = st.send != null && t >= st.send; const bk = sent ? pop(t, st.send, 0.3, 1.8) : 1;
      scaleAt(x, X + W / 2, Y + H / 2, 0.96 + 0.04 * bk, () => {
        x.save(); x.shadowColor = 'rgba(255,59,48,0.45)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#FF3B30'; rr(x, X, Y, W, H, 12); x.fill(); x.restore();
        x.save(); x.beginPath(); rr(x, X, Y, W, H, 12); x.clip();
        const s = st.typeA != null && t < st.typeA ? '' : typedText(st, t);
        x.font = F(30, 800); const L = wrapLines(x, s || 'Nuovo evento', W - 28).slice(0, 2);
        L.forEach((l, i) => text(x, l, X + 16, Y + 34 + i * 36, 30, s ? '#fff' : 'rgba(255,255,255,0.65)', { weight: 800 }));
        if (typing(st, t) && s) { x.font = F(30, 800); caretAt(x, X + 18 + x.measureText(L[L.length - 1]).width, Y + 34 + (L.length - 1) * 36, 34, '#fff', t); }
        const fmt = v => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`;
        text(x, `${fmt(E.s)} – ${fmt(e)}`, X + 16, Y + 34 + L.length * 36, 22, 'rgba(255,255,255,0.9)', { weight: 600 });
        if (sent) for (let i = 0; i < (st.guests || 0); i++) { const gk = pop(t, st.send + 0.1 + i * 0.08, 0.3, 1.8); scaleAt(x, X + 34 + i * 30, Y + 60 + L.length * 36, gk, () => initials(x, X + 34 + i * 30, Y + 60 + L.length * 36, 16, ['#0A84FF', '#AF52DE', '#34C759', '#FF9500'][i % 4], 'MGS'[i % 3])); }
        x.restore();
      });
    }
    if (st.send != null) toast(x, w, h, `Invito inviato a ${st.guests} persone`, lin(t, st.send + 0.2, st.send + 0.55), { y: h - 56, size: 28 });
  },
};
function geo(w, h) {
  const dw = (w - TC - 16) / 5; const top = HD + DH + 14, ph = (h - top - 10) / (H1 - H0);
  return { dw, dx: i => TC + i * dw, hy: v => top + (v - H0) * ph };
}
function evBlock(x, g, d, s, e, title, col) {
  const X = g.dx(d) + 4, Y = g.hy(s) + 2, W = g.dw - 8, H = g.hy(e) - Y - 2;
  x.fillStyle = col + '2e'; rr(x, X, Y, W, H, 10); x.fill(); x.fillStyle = col; rr(x, X, Y, 6, H, 3); x.fill();
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); text(x, title, X + 16, Y + 24, 22, shadeDark(col), { weight: 700, maxW: W - 24 }); x.restore();
}
function shadeDark(h) { const n = parseInt(h.slice(1), 16); const f = v => Math.round(v * 0.62); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
