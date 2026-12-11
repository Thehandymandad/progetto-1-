// App banca generica (tema scuro): carta col saldo che sale con un contatore, azioni rapide, movimenti
// in entrata che arrivano sulle parole (in cima alla lista, con molla) e fanno salire il saldo.
// st: { from, to, items:[{title, amount, sub, at, icon}], user, bankName }
import { rr, lin, eout, back, clamp, mix, ellipsis } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { drawIcon } from '../../core/icons.js';
import { itemTimes, circle, txt, G, homeBar, fmtNum, stroke, line } from './_kit.js';

const GREEN = '#34D399';
const OLD = [
  { title: 'Spesa al supermercato', sub: 'Carta · ieri', amount: -54.2, c: '#F59E0B', l: 'S' },
  { title: 'Abbonamento palestra', sub: 'Addebito · 15 dic', amount: -39, c: '#F472B6', l: 'P' },
  { title: 'Bolletta luce', sub: 'Addebito · 14 dic', amount: -72.35, c: '#60A5FA', l: 'B' },
];
const DEF = [
  { title: 'Bonifico da Marco Rossi', sub: 'Bonifico in entrata', amount: 250 },
  { title: 'Vendita online #1042', sub: 'Pagamento ricevuto', amount: 89.9 },
  { title: 'Fattura n. 24 pagata', sub: 'Bonifico in entrata', amount: 1200 },
];

export default {
  name: 'bank', dark: true, accent: '#4F7BFF',
  prepare(c, s, r, st) {
    st.list = (r.items || DEF).map(it => ({ sub: 'Bonifico in entrata', ...it, amount: Number(it.amount) || 0 }));
    st.from = Number(r.from ?? 2340.5); const sum = st.list.reduce((a, it) => a + it.amount, 0);
    st.to = Number(r.to ?? st.from + sum);
    const T = itemTimes(st, st.list, 0.1, 0.65); st.list.forEach((it, i) => { it.t = T[i]; c.sfx('cash', it.t + 0.1, 0.8); });
    if (!st.list.length) { st.cA = st.at(r.count, st.t0 + 0.8); c.sfx('cash', st.cA + 1.2, 0.8); }
    st.scaleK = sum ? (st.to - st.from) / sum : 1;
  },
  draw(x, w, h, t, st) {
    const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0B1226'); bg.addColorStop(1, '#0E1630'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    statusBar(x, w, '#fff', st.clock);
    circle(x, 62, 134, 32, '#4F7BFF'); txt(x, (st.user || 'Luca')[0], 62, 135, '700 28px Inter', '#fff', 'center');
    txt(x, `Ciao, ${st.user || 'Luca'} 👋`, 110, 122, '700 29px Inter', '#fff'); txt(x, st.bankName || 'Il tuo conto', 110, 154, '400 21px Inter', '#8B95B5');
    G.bell(x, w - 56, 134, 44, '#fff', 3); circle(x, w - 42, 118, 7, '#F43F5E');
    // saldo: ogni movimento lo fa salire in 0.7 s
    let bal = st.from, delta = 0;
    if (st.list.length) st.list.forEach(it => { const k = eout(lin(t, it.t + 0.1, it.t + 0.8)); bal += it.amount * st.scaleK * k; if (t >= it.t) delta += it.amount * st.scaleK; });
    else { const k = eout(lin(t, st.cA, st.cA + 1.2)); bal = mix(st.from, st.to, k); delta = t >= st.cA ? st.to - st.from : 0; }
    const g = x.createLinearGradient(26, 200, w - 26, 520); g.addColorStop(0, '#3B6BFF'); g.addColorStop(1, '#7C3AED');
    x.save(); x.shadowColor = 'rgba(59,107,255,0.45)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = g; rr(x, 26, 200, w - 52, 300, 36); x.fill(); x.restore();
    x.save(); rr(x, 26, 200, w - 52, 300, 36); x.clip(); circle(x, w - 60, 230, 150, 'rgba(255,255,255,0.08)'); circle(x, w - 10, 460, 120, 'rgba(255,255,255,0.06)'); x.restore();
    txt(x, 'Saldo disponibile', 60, 254, '500 24px Inter', 'rgba(255,255,255,0.82)');
    const bump = st.list.some(it => t > it.t + 0.1 && t < it.t + 0.8) ? 1.03 : 1;
    x.save(); x.translate(60, 330); x.scale(bump, bump); txt(x, fmtNum(bal) + ' €', 0, 0, '800 64px Inter', '#fff'); x.restore();
    if (delta > 0) { const k = back(lin(t, st.list[0]?.t ?? st.cA, (st.list[0]?.t ?? st.cA) + 0.35)); x.save(); x.translate(60, 410); x.scale(k, k);
      x.font = '700 24px Inter'; const s = '+ ' + fmtNum(delta) + ' € oggi'; const tw = x.measureText(s).width; x.fillStyle = 'rgba(52,211,153,0.22)'; rr(x, 0, -22, tw + 36, 44, 22); x.fill(); txt(x, s, 18, 1, '700 24px Inter', '#A7F3D0'); x.restore(); }
    txt(x, 'IT60 X054 •••• 4821', 60, 466, '500 21px Inter', 'rgba(255,255,255,0.7)');
    // azioni rapide
    const acts = ['Invia', 'Ricevi', 'Ricarica', 'Altro'];
    acts.forEach((a, i) => {
      const cx = 90 + i * 140; circle(x, cx, 590, 42, '#1B2547');
      if (i === 0) G.up(x, cx, 590, 34, '#fff', 3.6); else if (i === 1) { x.save(); x.translate(cx, 590); x.rotate(Math.PI); G.up(x, 0, 0, 34, '#fff', 3.6); x.restore(); }
      else if (i === 2) G.plus(x, cx, 590, 32, '#fff', 3.6); else G.dots(x, cx, 590, 40, '#fff');
      txt(x, a, cx, 662, '500 21px Inter', '#C7CEE6', 'center');
    });
    txt(x, 'Movimenti', 34, 740, '700 30px Inter', '#fff'); txt(x, 'Vedi tutti', w - 34, 740, '600 23px Inter', '#7FA2FF', 'right');
    // lista: nuovi in alto
    const arrived = st.list.filter(it => t >= it.t); let y = 780;
    const rowH = 112;
    const rows = [...arrived.map(it => ({ ...it, neu: true })).reverse(), ...OLD];
    x.save(); x.beginPath(); x.rect(0, 770, w, h - 800); x.clip();
    rows.forEach((it, idx) => {
      const k = it.neu ? clamp(back(lin(t, it.t, it.t + 0.45)), 0, 1.15) : 1;
      x.save(); x.translate(w / 2, y + rowH / 2); x.scale(mix(0.85, 1, k), mix(0.85, 1, k)); x.translate(-w / 2, -rowH / 2);
      if (it.neu) { x.fillStyle = `rgba(52,211,153,${0.1 * (1 - lin(t, it.t + 0.6, it.t + 1.6))})`; rr(x, 16, 4, w - 32, rowH - 8, 22); x.fill(); }
      if (it.icon) drawIcon(x, it.icon, 66, rowH / 2, 64);
      else if (it.neu) { circle(x, 66, rowH / 2, 32, 'rgba(52,211,153,0.18)'); x.save(); x.translate(66, rowH / 2); x.rotate(Math.PI); G.up(x, 0, 0, 30, GREEN, 3.6); x.restore(); }
      else { circle(x, 66, rowH / 2, 32, it.c); txt(x, it.l, 66, rowH / 2 + 1, '700 26px Inter', '#fff', 'center'); }
      const am = (it.amount >= 0 ? '+' : '−') + fmtNum(Math.abs(it.amount * (it.neu ? st.scaleK : 1))) + ' €';
      x.font = '700 27px Inter'; const aw = x.measureText(am).width;
      x.font = '600 27px Inter'; txt(x, ellipsis(x, it.title, w - 116 - 34 - aw - 18), 116, rowH / 2 - 16, '600 27px Inter', '#fff');
      x.font = '400 21px Inter'; txt(x, ellipsis(x, it.neu ? `${it.sub} · ora` : it.sub, w - 116 - 34 - aw - 18), 116, rowH / 2 + 20, '400 21px Inter', '#8B95B5');
      txt(x, am, w - 34, rowH / 2 - 4, '700 27px Inter', it.amount >= 0 ? GREEN : '#E5E7EB', 'right');
      x.restore();
      y += rowH * (it.neu ? clamp(k, 0, 1) : 1);
    });
    x.restore();
    homeBar(x, w, h, '#fff');
  },
};
