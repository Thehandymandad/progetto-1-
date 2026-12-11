// Schermata di blocco (stile iOS): sfondo sfumato, data e ora grandi, notifiche che arrivano una dopo
// l'altra sulle parole e si impilano con molla (la più nuova in alto).
// st: { items:[{app, title, text, at, name?}], date, clock, wallpaper:['#col1','#col2','#col3'] }
import { rr, lin, eout, back, clamp, mix, wrapLines, ellipsis } from './_kit.js';
import { drawIcon } from '../../core/icons.js';
import { itemTimes, circle, txt, G, homeBar, stroke } from './_kit.js';

const NAMES = { whatsapp: 'WhatsApp', gmail: 'Gmail', telegram: 'Telegram', instagram: 'Instagram', messages: 'Messaggi', mail: 'Mail', calendar: 'Calendario', slack: 'Slack', youtube: 'YouTube', euro: 'Banca', money: 'Banca', stripe: 'Stripe', paypal: 'PayPal', shopify: 'Shopify', amazon: 'Amazon', claude: 'Claude', chatgpt: 'ChatGPT', bell: 'Promemoria', notes: 'Note' };
const DEF = [
  { app: 'whatsapp', title: 'Giulia', text: 'Ci sei stasera? Porto io le pizze 🍕' },
  { app: 'gmail', title: 'Marco Rossi', text: 'Re: Preventivo sito web — Perfetto, procediamo pure!' },
  { app: 'euro', title: 'Bonifico ricevuto', text: 'Hai ricevuto 250,00 € da Studio Verdi' },
];

export default {
  name: 'lockscreen', dark: true, accent: '#7C8CFF',
  prepare(c, s, r, st) {
    st.list = (r.items || DEF).map(it => ({ ...it }));
    const T = itemTimes(st, st.list, 0.08, 0.7); st.list.forEach((it, i) => { it.t = T[i]; c.sfx('notify', it.t, 0.8); });
  },
  draw(x, w, h, t, st) {
    const wp = st.wallpaper || ['#1B2A6B', '#6B3FA0', '#E0789A'];
    const g = x.createLinearGradient(0, 0, w * 0.4, h); g.addColorStop(0, wp[0]); g.addColorStop(0.55, wp[1]); g.addColorStop(1, wp[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const blob = (cx, cy, r, col) => { const gg = x.createRadialGradient(cx, cy, 0, cx, cy, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
    blob(480 + 20 * Math.sin(t * 0.6), 300, 380, 'rgba(120,200,255,0.35)'); blob(90, 1000 + 30 * Math.cos(t * 0.5), 420, 'rgba(255,170,120,0.35)');
    // barra di stato (senza orario: c'è l'ora grande)
    x.fillStyle = '#000'; rr(x, w / 2 - 80, 22, 160, 46, 23); x.fill();
    txt(x, 'TIM', 58, 46, '600 24px Inter', '#fff');
    x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) x.fillRect(w - 190 + i * 11, 54 - 8 - i * 5, 7, 8 + i * 5);
    rr(x, w - 130, 34, 46, 24, 7); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke(); x.fillRect(w - 126, 38, 34, 16);
    G.lock(x, w / 2, 112, 34, '#fff', 3);
    txt(x, st.date || 'giovedì 17 dicembre', w / 2, 178, '600 32px Inter', 'rgba(255,255,255,0.92)', 'center');
    txt(x, st.clock, w / 2, 300, '700 176px Inter', 'rgba(255,255,255,0.95)', 'center');
    // notifiche: la più nuova in alto, le altre scendono
    const arrived = st.list.filter(it => t >= it.t);
    let y = 470;
    for (let j = arrived.length - 1; j >= 0; j--) {
      const it = arrived[j]; const k = back(lin(t, it.t, it.t + 0.45)); const kk = clamp(k, 0, 1.2);
      const older = arrived.length - 1 - j; const stacked = older >= 3;
      x.font = '400 27px Inter'; const L = wrapLines(x, it.text, w - 196).slice(0, 2);
      const ch = stacked ? 0 : 96 + L.length * 34;
      if (stacked) { const sy = y - 14 * (older - 2); const sk = 1 - 0.05 * (older - 2); x.save(); x.translate(w / 2, sy); x.scale(sk, 1); x.fillStyle = 'rgba(245,245,250,0.55)'; rr(x, -(w - 52) / 2, -20, w - 52, 40, 22); x.fill(); x.restore(); continue; }
      x.save(); const cy = y + ch / 2; x.translate(w / 2, mix(cy - 90, cy, kk)); x.scale(mix(0.86, 1, kk), mix(0.86, 1, kk)); x.translate(-w / 2, -ch / 2);
      x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 18; x.shadowOffsetY = 6; x.fillStyle = 'rgba(246,246,250,0.86)'; rr(x, 26, 0, w - 52, ch, 34); x.fill(); x.shadowColor = 'transparent';
      drawIcon(x, it.app, 84, ch / 2, 68);
      x.font = '700 29px Inter'; txt(x, ellipsis(x, it.title, w - 290), 136, 42, '700 29px Inter', '#000'); txt(x, j === arrived.length - 1 ? 'ora' : `${older} min fa`, w - 52, 42, '400 21px Inter', '#6C6C70', 'right');
      x.font = '400 27px Inter'; L.forEach((l, i) => txt(x, i === 1 && wrapLines(x, it.text, w - 196).length > 2 ? ellipsis(x, l + '…', w - 196) : l, 136, 82 + i * 34, '400 27px Inter', '#1C1C1E'));
      x.restore();
      y += (ch + 14) * kk;
    }
    // torcia e fotocamera
    for (const [cx, kind] of [[100, 'torch'], [w - 100, 'cam']]) {
      circle(x, cx, h - 150, 46, 'rgba(0,0,0,0.32)');
      if (kind === 'cam') G.camera(x, cx, h - 148, 44, '#fff', 3);
      else { stroke(x, '#fff', 3); x.beginPath(); x.moveTo(cx - 12, h - 172); x.lineTo(cx + 12, h - 172); x.lineTo(cx + 8, h - 150); x.lineTo(cx + 8, h - 126); x.lineTo(cx - 8, h - 126); x.lineTo(cx - 8, h - 150); x.closePath(); x.stroke(); }
    }
    homeBar(x, w, h, '#fff');
  },
};
