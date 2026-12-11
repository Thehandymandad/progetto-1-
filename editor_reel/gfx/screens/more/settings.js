// Impostazioni in stile iOS (tema chiaro): titolo grande, ricerca, profilo, un gruppo di interruttori che
// si accendono uno alla volta sulle parole (con lampo sulla riga), poi le voci di menu.
// st: { items:[{text, icon, at, on?}], user, title }   icon = un nome di core/icons.js (wifi, bell, moon, lock…)
import { rr, lin, eout, back, clamp, mix, ellipsis } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { drawIcon } from '../../core/icons.js';
import { itemTimes, circle, txt, G, homeBar, toggle } from './_kit.js';

const DEF = [
  { text: 'Backup automatico', icon: 'cloud' },
  { text: 'Notifiche intelligenti', icon: 'bell' },
  { text: 'Non disturbare', icon: 'moon' },
  { text: 'Risparmio energetico', icon: 'battery' },
];
const MENU = [['Generali', 'gear'], ['Schermo e luminosità', 'sun'], ['Privacy e sicurezza', 'shield']];

export default {
  name: 'settings', dark: false, accent: '#8E8E93',
  prepare(c, s, r, st) {
    st.list = (r.items || DEF).map(it => (typeof it === 'string' ? { text: it } : { ...it }));
    const T = itemTimes(st, st.list, 0.08, 0.75); st.list.forEach((it, i) => { it.t = it.on ? -1 : T[i]; if (!it.on) { c.sfx('click', it.t, 0.8); c.sfx('tick', it.t + 0.05, 0.6); } });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#F2F2F7'; x.fillRect(0, 0, w, h); statusBar(x, w, '#000', st.clock);
    txt(x, st.title || 'Impostazioni', 32, 176, '700 50px Inter', '#000');
    x.fillStyle = '#E3E3E8'; rr(x, 28, 220, w - 56, 62, 18); x.fill(); G.search(x, 66, 251, 30, '#8E8E93', 3); txt(x, 'Cerca', 92, 252, '400 27px Inter', '#8E8E93');
    // profilo
    x.fillStyle = '#fff'; rr(x, 24, 310, w - 48, 124, 24); x.fill();
    const ag = x.createLinearGradient(0, 330, 0, 414); ag.addColorStop(0, '#9CA3AF'); ag.addColorStop(1, '#6B7280'); x.fillStyle = ag; x.beginPath(); x.arc(94, 372, 42, 0, 7); x.fill();
    const user = st.user || 'Luca Bianchi'; txt(x, user.split(' ').map(p => p[0]).join('').slice(0, 2), 94, 373, '600 32px Inter', '#fff', 'center');
    txt(x, user, 156, 356, '600 29px Inter', '#000'); txt(x, 'Account, backup e acquisti', 156, 392, '400 21px Inter', '#8E8E93'); G.chevR(x, w - 52, 372, 30, '#C4C4C7', 3);
    // interruttori
    const RH = 96, gy = 466, n = st.list.length;
    x.fillStyle = '#fff'; rr(x, 24, gy, w - 48, n * RH, 24); x.fill();
    st.list.forEach((it, i) => {
      const y = gy + i * RH;
      const fl = it.t > 0 ? Math.sin(Math.PI * clamp(lin(t, it.t - 0.05, it.t + 0.5))) : 0;
      if (fl > 0) { x.save(); x.beginPath(); x.roundRect(24, gy, w - 48, n * RH, 24); x.clip(); x.fillStyle = `rgba(52,199,89,${0.16 * fl})`; x.fillRect(24, y, w - 48, RH); x.restore(); }
      drawIcon(x, it.icon || 'gear', 78, y + RH / 2, 54, 0.26);
      x.font = '400 29px Inter'; txt(x, ellipsis(x, it.text, w - 290), 124, y + RH / 2 + 1, '400 29px Inter', '#000');
      const k = it.on ? 1 : t >= it.t ? clamp(back(lin(t, it.t, it.t + 0.3)), 0, 1.08) : 0;
      x.save(); x.translate(w - 90, y + RH / 2); const pk = 1 + 0.08 * Math.sin(Math.PI * lin(t, it.t - 0.04, it.t + 0.2)); x.scale(pk, pk); toggle(x, -46, -28, k); x.restore();
      if (i < n - 1) { x.fillStyle = '#E5E5EA'; x.fillRect(124, y + RH - 1, w - 148, 1.5); }
    });
    // menu
    const my = gy + n * RH + 36; const m = Math.max(0, Math.min(MENU.length, Math.floor((h - 60 - my) / RH)));
    if (m > 0) {
      x.fillStyle = '#fff'; rr(x, 24, my, w - 48, m * RH, 24); x.fill();
      MENU.slice(0, m).forEach(([s, ic], i) => {
        const y = my + i * RH; drawIcon(x, ic, 78, y + RH / 2, 54, 0.26); txt(x, s, 124, y + RH / 2 + 1, '400 29px Inter', '#000'); G.chevR(x, w - 52, y + RH / 2, 30, '#C4C4C7', 3);
        if (i < m - 1) { x.fillStyle = '#E5E5EA'; x.fillRect(124, y + RH - 1, w - 148, 1.5); }
      });
    }
    homeBar(x, w, h, '#000');
  },
};
