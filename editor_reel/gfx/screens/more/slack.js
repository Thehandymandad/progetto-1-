// Canale in stile Slack, app mobile (tema scuro): intestazione del canale, messaggi con avatar quadrati
// che arrivano sulle parole (dal basso, con molla), reazione emoji che compare e conta, e un messaggio
// opzionale scritto da te (st.text / type).
// st: { channel, items:[{name, text, at, color}], history, react (parola), emoji:'🎉', reactCount:3, user, text }
import { rr, lin, eout, back, typed, clamp, wrapLines } from './_kit.js';
import { statusBar, keyboardAnim } from '../../core/ui.js';
import { itemTimes, ev, pop, circle, txt, G, homeBar, fieldText, keyK, stroke, line } from './_kit.js';

const COLS = ['#E8912D', '#2BAC76', '#1D9BD1', '#E01E5A', '#9B59B6', '#ECB22E'];
const DEF_H = [{ name: 'Giulia Bianchi', text: 'Buongiorno a tutti! Oggi alle 15 facciamo il punto sulla campagna.', time: '9:12' }];
const DEF = [
  { name: 'Marco Rossi', text: 'Ho finito il report di novembre: +38% di contatti 🚀' },
  { name: 'Sara Conti', text: 'Grande! Lo condivido subito con il cliente.' },
  { name: 'Paolo Neri', text: 'Ottimo lavoro, team 👏' },
];
const ini = n => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

export default {
  name: 'slack', dark: true, accent: '#4A154B',
  prepare(c, s, r, st) {
    st.channel = r.channel || 'marketing'; st.user = r.user || 'Luca Bianchi';
    st.hist = (r.history || DEF_H).map((m, i) => ({ ...m, color: m.color || COLS[(i + 3) % COLS.length] }));
    st.list = (r.items || DEF).map((m, i) => ({ ...m, color: m.color || COLS[i % COLS.length] }));
    const T = itemTimes(st, st.list, 0.05, 0.5); st.list.forEach((m, i) => { m.t = T[i]; c.sfx('pop', m.t, 0.7, { f: 900 + i * 60 }); });
    const last = st.list.length ? st.list[st.list.length - 1].t : st.t0 + 0.6;
    st.tReact = Math.max(last + 0.35, ev(st, r.react, 0.75)); st.emoji = r.emoji || '🎉'; st.reactN = r.reactCount ?? 3;
    st.reactOn = r.reactOn ?? (st.list.length ? 0 : -1); // indice del messaggio che riceve la reazione
    for (let i = 0; i < st.reactN; i++) c.sfx('tick', st.tReact + i * 0.22, 0.6);
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#1A1D21'; x.fillRect(0, 0, w, h);
    const TXT = st.text || ''; const kbk = keyK(st, t);
    const kbY = h - kbk * 400; const barH = 150; const barY = Math.min(kbY, h - 30) - barH;
    // messaggi, impilati dal basso
    const msgs = [...st.hist.map(m => ({ ...m, k: 1 })), ...st.list.filter(m => t >= m.t).map(m => ({ ...m, k: clamp(back(lin(t, m.t, m.t + 0.4)), 0, 1.1) }))];
    if (TXT && st.send != null && t >= st.send) msgs.push({ name: st.user, text: TXT, color: '#1D9BD1', t: st.send, k: clamp(back(lin(t, st.send, st.send + 0.4)), 0, 1.1), me: true });
    msgs.sort((a, b) => (a.t ?? -1e9) - (b.t ?? -1e9));
    x.font = '400 28px Inter';
    const M = msgs.map(m => { const L = wrapLines(x, m.text, w - 150); const react = m === msgs.find(q => q.name === st.list[st.reactOn]?.name && q.text === st.list[st.reactOn]?.text) && t >= st.tReact; return { m, L, react, hh: 58 + L.length * 38 + (react ? 66 : 0) + 22 }; });
    x.save(); x.beginPath(); x.rect(0, 196, w, barY - 196); x.clip();
    let y = barY - 10; const n = M.length;
    if (n) y += (1 - clamp(M[n - 1].m.k)) * M[n - 1].hh; // la pila scorre su mentre entra l'ultimo
    for (let i = n - 1; i >= 0; i--) {
      const { m, L, react, hh } = M[i]; y -= hh; const k = m.k;
      x.save(); x.translate(26, y + hh); x.scale(k, k); x.translate(-26, -hh);
      x.fillStyle = m.color; rr(x, 26, 10, 64, 64, 14); x.fill(); txt(x, ini(m.name), 58, 43, '700 26px Inter', '#fff', 'center');
      x.font = '800 26px Inter'; txt(x, m.name, 108, 24, '800 26px Inter', '#F8F8F8'); const nw = x.measureText(m.name).width; txt(x, m.time || st.clock, 120 + nw, 26, '400 19px Inter', '#ABABAD');
      L.forEach((l, li) => txt(x, l, 108, 62 + li * 38, '400 28px Inter', '#D1D2D3'));
      if (react) {
        const rk = back(lin(t, st.tReact, st.tReact + 0.3)); const cnt = Math.max(1, Math.min(st.reactN, 1 + Math.floor((t - st.tReact) / 0.22)));
        x.save(); x.translate(108, 58 + L.length * 38 + 12); x.scale(rk, rk);
        x.fillStyle = 'rgba(29,155,209,0.18)'; rr(x, 0, 0, 104, 48, 24); x.fill(); x.strokeStyle = '#1D9BD1'; x.lineWidth = 2.5; x.stroke();
        txt(x, st.emoji, 32, 25, '400 27px Inter', '#fff', 'center'); txt(x, String(cnt), 74, 25, '700 24px Inter', '#E8F5FA', 'center');
        x.fillStyle = '#2A2D31'; rr(x, 116, 0, 64, 48, 24); x.fill(); G.smile(x, 148, 24, 30, '#ABABAD', 2.4); x.restore();
      }
      x.restore();
    }
    x.restore();
    // intestazione
    x.fillStyle = '#1A1D21'; x.fillRect(0, 0, w, 196); x.fillStyle = '#35373B'; x.fillRect(0, 195, w, 1.5);
    statusBar(x, w, '#F8F8F8', st.clock);
    G.arrowL(x, 44, 136, 36, '#F8F8F8', 3.4);
    x.font = '800 30px Inter'; const cw = x.measureText('# ' + st.channel).width; txt(x, '# ' + st.channel, 86, 124, '800 30px Inter', '#F8F8F8'); G.chevD(x, 100 + cw, 126, 24, '#ABABAD', 2.6);
    txt(x, '14 membri · 3 online', 86, 160, '400 20px Inter', '#ABABAD');
    G.search(x, w - 108, 134, 38, '#F8F8F8', 3.2); stroke(x, '#F8F8F8', 3); x.beginPath(); x.arc(w - 46, 134, 18, 0, 7); x.stroke(); G.dots(x, w - 46, 134, 26, '#F8F8F8');
    // barra di scrittura
    x.fillStyle = '#1A1D21'; x.fillRect(0, barY, w, h - barY); x.fillStyle = '#35373B'; x.fillRect(0, barY, w, 1.5);
    const s = typed(TXT, st.typeA ?? 0, st.typeB ?? 0, t); const typing = st.typeA != null && t >= st.kbIn + 0.08 && t < st.send;
    if (s && t < st.send) fieldText(x, s.length > 26 ? '…' + s.slice(-26) : s, 30, barY + 44, w - 60, 36, 1, '400 28px Inter', '#F8F8F8', '#1D9BD1', t, typing);
    else txt(x, `Messaggio a #${st.channel}`, 30, barY + 44, '400 28px Inter', '#ABABAD');
    const iy = barY + 106; circle(x, 50, iy, 22, '#2A2D31'); G.plus(x, 50, iy, 24, '#D1D2D3', 3);
    txt(x, 'Aa', 120, iy + 1, '600 24px Inter', '#ABABAD', 'center'); txt(x, '@', 186, iy + 1, '500 27px Inter', '#ABABAD', 'center'); G.smile(x, 250, iy, 34, '#ABABAD', 2.6); G.mic(x, 312, iy, 36, '#ABABAD', 2.6);
    const on = s.length > 0 && t < st.send + 0.1; if (on) { x.fillStyle = '#007A5A'; rr(x, w - 96, iy - 26, 68, 52, 12); x.fill(); } G.send(x, w - 62, iy, 30, on ? '#fff' : '#6B6D70');
    if (kbk > 0) keyboardAnim(x, w, h, true, kbk, TXT, st.typeA, st.typeB, t); else homeBar(x, w, h, '#F8F8F8');
  },
};
