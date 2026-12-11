// Calendario, vista giorno (stile iOS, tema chiaro): settimana in alto, griglia delle ore con impegni,
// linea dell'ora attuale. Sulla parola "create" compare lo spazio del nuovo evento (tocco + titolo che
// si scrive), sulla parola "color" l'evento si riempie del suo colore con la spunta.
// st: { event, start:'15:00', end:'16:00', place, color, create (parola), confirm (parola), events:[{title,start,end,color}] }
import { rr, lin, eout, back, typed, clamp, mix, rgba, shade, ellipsis } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { ev, clicks, pop, circle, txt, G, homeBar, tapFx, checkMark } from './_kit.js';

const RED = '#FF3B30';
const H0 = 8, PX = 84, GY = 360; // prima ora della griglia, px per ora, y della griglia
const hm = s => { const [a, b] = String(s).split(/[:.]/).map(Number); return a + (b || 0) / 60; };
const yOf = s => GY + (hm(s) - H0) * PX;
const DEF_EV = [
  { title: 'Stand-up del team', start: '9:00', end: '9:30', color: '#007AFF' },
  { title: 'Revisione progetto', start: '10:30', end: '11:30', color: '#AF52DE', place: 'Sala Verde' },
  { title: 'Pranzo con Sara', start: '13:00', end: '14:00', color: '#34C759' },
];

export default {
  name: 'calendar', dark: false, accent: RED,
  prepare(c, s, r, st) {
    st.event = r.event || 'Riunione con Marco'; st.start = r.start || '15:00'; st.end = r.end || '16:30';
    st.evColor = r.color || '#FF9500'; st.place = r.place ?? 'Videochiamata';
    st.events = r.events || DEF_EV;
    st.tCreate = ev(st, r.create, 0.1); st.tTitleA = st.tCreate + 0.4; st.tTitleB = st.tTitleA + clamp(st.event.length * 0.04, 0.4, 1.1);
    st.tColor = Math.max(st.tTitleB + 0.2, ev(st, r.confirm ?? r.colorAt, 0.6));
    c.sfx('click', st.tCreate, 0.9); c.sfx('pop', st.tCreate + 0.05, 0.6, { f: 900 }); clicks(c, st.event, st.tTitleA, st.tTitleB, 0.6);
    c.sfx('ding', st.tColor, 0.6, { f: 1250 });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); statusBar(x, w, '#000', st.clock);
    G.back(x, 32, 128, 36, RED, 5); txt(x, 'Dicembre', 54, 128, '400 29px Inter', RED);
    G.search(x, w - 128, 128, 40, RED, 3.2); G.plus(x, w - 50, 128, 40, RED, 3.6);
    // settimana
    const days = ['L', 'M', 'M', 'G', 'V', 'S', 'D'], nums = [14, 15, 16, 17, 18, 19, 20], cw = (w - 30) / 7;
    days.forEach((d, i) => {
      const cx = 15 + cw * (i + 0.5); txt(x, d, cx, 186, '500 19px Inter', i > 4 ? '#8E8E93' : '#3C3C43', 'center');
      if (i === 3) { circle(x, cx, 232, 30, RED); txt(x, String(nums[i]), cx, 233, '700 27px Inter', '#fff', 'center'); }
      else txt(x, String(nums[i]), cx, 233, '400 27px Inter', i > 4 ? '#8E8E93' : '#000', 'center');
    });
    txt(x, st.date || 'giovedì 17 dicembre 2026', w / 2, 300, '600 25px Inter', '#000', 'center');
    x.fillStyle = '#E5E5EA'; x.fillRect(0, 328, w, 1.5);
    // griglia
    for (let hh = H0; hh <= 19; hh++) {
      const y = GY + (hh - H0) * PX; if (y > h - 60) break;
      txt(x, `${hh}:00`, 82, y, '400 19px Inter', '#8E8E93', 'right'); x.fillStyle = '#E5E5EA'; x.fillRect(96, y, w - 96, 1.5);
    }
    const block = (e, k = 1, outline = false) => {
      const y0 = yOf(e.start), y1 = yOf(e.end), bh = Math.max(40, y1 - y0 - 3); x.save(); x.translate(104, y0 + 1.5); x.scale(1, k);
      if (outline) { x.fillStyle = 'rgba(142,142,147,0.12)'; rr(x, 0, 0, w - 124, bh, 10); x.fill(); x.setLineDash([10, 8]); x.strokeStyle = '#8E8E93'; x.lineWidth = 2.5; x.stroke(); x.setLineDash([]); }
      else { x.fillStyle = rgba(e.color, 0.2); rr(x, 0, 0, w - 124, bh, 10); x.fill(); x.fillStyle = e.color; rr(x, 0, 0, 7, bh, 4); x.fill(); }
      x.restore(); return { y0, bh };
    };
    st.events.forEach(e => {
      const { y0, bh } = block(e); const dark = shade(e.color, -0.35);
      x.font = '600 23px Inter'; txt(x, ellipsis(x, e.title, w - 160), 124, y0 + 24, '600 23px Inter', dark);
      if (bh > 60) txt(x, `${e.start}–${e.end}${e.place ? ' · ' + e.place : ''}`, 124, y0 + 54, '400 20px Inter', dark);
    });
    // nuovo evento
    if (t >= st.tCreate) {
      const kc = clamp(back(lin(t, st.tCreate, st.tCreate + 0.35)), 0, 1.15); const fill = eout(lin(t, st.tColor, st.tColor + 0.35));
      const e = { start: st.start, end: st.end, color: st.evColor }; const y0 = yOf(st.start), bh = yOf(st.end) - y0 - 3;
      if (fill < 1) block(e, kc, true);
      if (fill > 0) {
        x.save(); x.beginPath(); x.rect(104, y0, (w - 124) * fill, bh + 4); x.clip();
        x.shadowColor = rgba(st.evColor, 0.45); x.shadowBlur = 18; x.shadowOffsetY = 6; x.fillStyle = st.evColor; rr(x, 104, y0 + 1.5, w - 124, bh, 10); x.fill(); x.restore();
      }
      const title = typed(st.event, st.tTitleA, st.tTitleB, t) || (t < st.tTitleA ? 'Nuovo evento' : '');
      const colT = fill > 0.5 ? '#fff' : (t < st.tTitleA ? '#8E8E93' : '#000');
      x.save(); x.translate(124, y0 + 34); x.scale(kc, kc); x.font = '700 29px Inter'; txt(x, ellipsis(x, title, w - 210), 0, 0, '700 29px Inter', colT);
      if (t >= st.tTitleA && t < st.tColor && Math.floor(t * 4) % 2 === 0) { x.fillStyle = RED; x.fillRect(x.measureText(title).width + 3, -17, 3, 34); }
      if (bh > 70) txt(x, `${st.start}–${st.end}${st.place ? ' · ' + st.place : ''}`, 0, 38, '500 22px Inter', fill > 0.5 ? 'rgba(255,255,255,0.9)' : '#8E8E93');
      x.restore();
      if (t >= st.tColor) { const ck = pop(t, st.tColor + 0.15, 0.35); x.save(); x.translate(w - 60, y0 + bh / 2); x.scale(ck, ck); circle(x, 0, 0, 24, '#fff'); checkMark(x, 0, 1, 28, clamp(lin(t, st.tColor + 0.2, st.tColor + 0.45)), st.evColor, 4.5); x.restore(); }
      tapFx(x, 330, y0 + bh / 2, t, st.tCreate, 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0.25)');
    }
    // ora attuale
    const ny = yOf(st.now || '11:50'); x.fillStyle = RED; x.fillRect(96, ny - 1.5, w - 96, 3); circle(x, 98, ny, 8, RED);
    x.fillStyle = RED; rr(x, 14, ny - 17, 74, 34, 17); x.fill(); txt(x, st.now || '11:50', 51, ny + 1, '700 19px Inter', '#fff', 'center');
    homeBar(x, w, h, '#000');
  },
};
