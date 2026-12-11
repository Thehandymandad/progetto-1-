// Chat aziendale (stile canale tipo Slack, generico): barra laterale melanzana con canali, intestazione del canale,
// messaggi che arrivano uno a uno (il resto scorre in su), un bot con scheda, poi il tuo messaggio scritto e inviato.
// st: { workspace, channel, messages:[{from, text, color, bot, card, time}], text (tuo messaggio), me }
// target: composer, last
import { rr, lin, eout, F, text, wrapLines, typedText, typing, caretAt, glyph, initials, pill, steps, clamp } from '../kit.js';

const SB = 290, HD = 78, CMP = 112, TXW = 700;
export default {
  name: 'chat', dark: false, accent: '#E01E5A', tb: 56, barBg: '#2a0b2e', barFg: '#e8d9ea', title: st => st.workspace, sendSfx: 'pop', sendF: 900,
  defaults: {
    workspace: 'Studio Nova', channel: 'vendite', me: 'Tu',
    messages: [
      { from: 'Giulia Neri', text: 'Nuovo lead dal sito: Marco Bianchi, vuole un preventivo', color: '#E01E5A', time: '09:41' },
      { from: 'Bot Ordini', bot: true, text: 'Ordine #1043 registrato su Sheets', card: 'Totale € 1.200 · Rossi Srl', color: '#2EB67D', time: '09:42' },
    ],
    text: 'Perfetto, lo chiamo io oggi!',
  },
  typeDelay: st => 0.5 + (st.messages?.length || 0) * 0.6 + 0.3, focus: 'last', zoomScale: 1.4,
  prepare(c, s, r, st) {
    const n = st.messages.length; const a = s.t0 + 0.5;
    st.msgT = steps(c, s, r, st, n, a, Math.min(a + 0.6 * (n - 1), (st.typeA ?? s.tOut - 1) - 0.4), { key: 'messagesAt', sfx: 'notify', gain: 0.4, f: 0, df: 0 });
  },
  targets(w, h) { return { composer: [SB + 300, h - CMP / 2], last: [SB + 360, h - CMP - 90] }; },
  click: st => ({ to: 'composer', t: (st.typeA ?? st.t0 + 1.5) - 0.2 }),
  draw(x, w, h, t, st) {
    // barra laterale
    x.fillStyle = '#3b1140'; x.fillRect(0, 0, SB, h);
    text(x, st.workspace, 28, 44, 30, '#fff', { weight: 800, maxW: SB - 60 }); glyph(x, 'back', SB - 34, 44, 16, '#e8d9ea', 3);
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, 84, SB, 1.5);
    [['Thread', 'list'], ['Menzioni', 'bell']].forEach(([lb, g], i) => { glyph(x, g, 40, 122 + i * 48, 22, '#cdb8d0', 2.5); text(x, lb, 66, 123 + i * 48, 24, '#cdb8d0', { weight: 500 }); });
    text(x, 'Canali', 28, 232, 22, '#b59cb9', { weight: 600 });
    ['generale', st.channel, 'automazioni', 'supporto'].forEach((ch, i) => {
      const Y = 276 + i * 48; const on = ch === st.channel;
      if (on) { x.fillStyle = '#1164A3'; rr(x, 10, Y - 22, SB - 20, 44, 10); x.fill(); }
      text(x, '#  ' + ch, 30, Y + 1, 25, on ? '#fff' : ch === 'automazioni' ? '#fff' : '#cdb8d0', { weight: on || ch === 'automazioni' ? 700 : 500 });
    });
    text(x, 'Messaggi diretti', 28, 492, 22, '#b59cb9', { weight: 600 });
    [['Giulia Neri', '#E01E5A'], ['Bot Ordini', '#2EB67D']].forEach(([n, col], i) => {
      const Y = 536 + i * 48; initials(x, 44, Y, 15, col, n[0], { square: true }); x.fillStyle = '#2bac76'; x.beginPath(); x.arc(56, Y + 12, 6, 0, 7); x.fill();
      text(x, n, 70, Y + 1, 24, '#cdb8d0', { weight: 500 });
    });
    // canale
    x.fillStyle = '#fff'; x.fillRect(SB, 0, w - SB, h);
    text(x, '# ' + st.channel, SB + 32, HD / 2 + 1, 32, '#1d1c1d', { weight: 800 });
    ['#E01E5A', '#2EB67D', '#ECB22E'].forEach((col, i) => initials(x, w - 150 + i * 26, HD / 2, 18, col, 'GBS'[i], { square: true }));
    text(x, '8', w - 50, HD / 2 + 1, 24, '#616061', { weight: 600 });
    x.fillStyle = '#e8e8e8'; x.fillRect(SB, HD - 1.5, w - SB, 1.5);
    // messaggi (dal basso)
    const list = st.messages.map((m, i) => ({ ...m, ta: st.msgT[i] }));
    if (st.send != null) list.push({ from: st.me, text: st.text, color: '#1164A3', time: 'ora', ta: st.send });
    const vis = list.filter(m => t >= m.ta);
    x.save(); x.beginPath(); x.rect(SB, HD, w - SB, h - HD - CMP); x.clip();
    let y = h - CMP - 14;
    for (let i = vis.length - 1; i >= 0; i--) {
      const m = vis[i]; const k = eout(lin(t, m.ta, m.ta + 0.3));
      x.font = F(30, 400); const L = wrapLines(x, m.text, TXW); const mh = 58 + L.length * 42 + (m.card ? 84 : 0) + 22;
      y -= mh * k; const Y = y + (1 - k) * 30;
      if (i === vis.length - 1 && k < 1) { x.fillStyle = `rgba(255,236,170,${0.6 * (1 - lin(t, m.ta + 0.3, m.ta + 1.3))})`; x.fillRect(SB, Y, w - SB, mh); }
      initials(x, SB + 62, Y + 44, 30, m.color || '#888', m.from[0], { square: true });
      const nw = text(x, m.from, SB + 110, Y + 30, 28, '#1d1c1d', { weight: 800 });
      let tx = SB + 124 + nw; if (m.bot) tx += pill(x, tx, Y + 31, 'APP', '#e8e8e8', '#616061', 18, 9, 28) + 12;
      text(x, m.time || '', tx, Y + 31, 22, '#616061', { weight: 500 });
      L.forEach((l, j) => text(x, l, SB + 110, Y + 74 + j * 42, 30, '#1d1c1d', { weight: 400 }));
      if (m.card) {
        const cy = Y + 74 + L.length * 42 - 10; x.fillStyle = '#f8f8f8'; rr(x, SB + 110, cy, 520, 72, 10); x.fill(); x.fillStyle = m.color || '#2EB67D'; rr(x, SB + 110, cy, 7, 72, 3); x.fill();
        text(x, m.card, SB + 136, cy + 37, 26, '#1d1c1d', { weight: 600 });
      }
    }
    x.restore();
    // compositore
    const cy = h - CMP + 14, ch = CMP - 30; const on = typing(st, t);
    x.strokeStyle = on ? '#1d1c1d' : '#bbbabb'; x.lineWidth = on ? 3 : 2; rr(x, SB + 24, cy, w - SB - 48, ch, 14); x.stroke();
    const s = st.send != null && t >= st.send ? '' : typedText(st, t);
    if (s && (st.typeA == null || t >= st.typeA)) { const tw = text(x, s, SB + 50, cy + ch / 2 + 1, 30, '#1d1c1d', { weight: 400, maxW: w - SB - 200 }); caretAt(x, SB + 53 + Math.min(tw, w - SB - 200), cy + ch / 2, 36, '#1d1c1d', t); }
    else text(x, 'Scrivi in #' + st.channel, SB + 50, cy + ch / 2 + 1, 28, '#9a999a', { weight: 400 });
    x.fillStyle = s ? '#007a5a' : '#e8e8e8'; rr(x, w - 104, cy + 12, 58, ch - 24, 10); x.fill(); glyph(x, 'send', w - 75, cy + ch / 2, 26, s ? '#fff' : '#9a999a');
  },
};
