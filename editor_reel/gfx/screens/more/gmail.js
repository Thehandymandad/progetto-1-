// Posta in stile Gmail (tema chiaro, Material): lista della posta → tocco su "Scrivi" → si scrivono
// destinatario (con suggerimento), oggetto e testo → tocco su invia → torna la posta con "Messaggio inviato".
// st: { to, toMail, from, subject, text|body, compose (parola: apre la bozza), type (parole: testo dettato) }
// Senza "type" usa "body" (o "text") e calcola da sé i tempi; con "type" il testo segue le parole.
import { rr, lin, eout, eio, typed, clamp, ellipsis } from './_kit.js';
import { statusBar, keyboardAnim } from '../../core/ui.js';
import { clicks, pop, circle, txt, G, homeBar, fieldText, tapFx, toast, stroke, line, wrapLines } from './_kit.js';

const MAILS = [
  { from: 'Marco Rossi', c: '#E8710A', sub: 'Re: Preventivo sito web', snip: 'Perfetto, aspetto la tua proposta entro…', time: '18:12', unread: true },
  { from: 'Banca Digitale', c: '#1A73E8', sub: 'Estratto conto di novembre', snip: 'Il tuo estratto conto è disponibile…', time: '16:40', unread: true },
  { from: 'Giulia Bianchi', c: '#D93025', sub: 'Foto del weekend 📸', snip: 'Ecco le foto che ti avevo promesso!', time: '14:05', unread: false, star: true },
  { from: 'Corso Excel', c: '#188038', sub: 'Lezione 4: tabelle pivot', snip: 'Oggi vediamo come riassumere migliaia…', time: '11:30', unread: false },
  { from: 'Biglietteria Treni', c: '#9334E6', sub: 'Il tuo biglietto Milano → Roma', snip: 'Partenza venerdì 13 dicembre alle 9:10', time: 'ieri', unread: false },
  { from: 'Newsletter AI', c: '#12A4AF', sub: '5 strumenti AI per il lavoro', snip: 'Questa settimana abbiamo provato…', time: 'ieri', unread: false },
];
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.');

export default {
  name: 'gmail', dark: false, accent: '#EA4335',
  prepare(c, s, r, st) {
    st.to = r.to || 'Marco Rossi'; st.toMail = r.toMail || slug(st.to) + '@gmail.com'; st.from = r.from || 'luca.bianchi@gmail.com';
    st.subject = r.subject ?? 'Preventivo sito web';
    st.prefix = st.to.toLowerCase().slice(0, 3);
    if (!r.type) {
      st.text = r.body || r.text || 'Ciao Marco, ti allego il preventivo per il nuovo sito. Fammi sapere se hai domande!';
      st.cOpen = st.at(r.compose, st.t0 + 0.75);
      st.toA = st.cOpen + 0.5; st.toB = st.toA + 0.25; st.chip = st.toB + 0.3;
      st.subA = st.chip + 0.25; st.subB = st.subA + clamp(st.subject.length * 0.045, 0.4, 1.1);
      st.typeA = st.subB + 0.3; st.typeB = st.typeA + clamp(st.text.length * 0.032, 0.8, 2.6); st.send = st.typeB + 0.35;
      clicks(c, st.text, st.typeA, st.typeB);
    } else {
      st.cOpen = st.at(r.compose, Math.max(st.t0 + 0.7, st.typeA - 2.1));
      if (st.typeA - st.cOpen >= 1.6) { st.toA = st.cOpen + 0.45; st.toB = st.toA + 0.22; st.chip = st.toB + 0.25; st.subA = st.chip + 0.2; st.subB = Math.min(st.typeA - 0.15, st.subA + clamp(st.subject.length * 0.04, 0.35, 1)); }
      else { st.toA = st.toB = st.chip = st.subA = st.subB = st.cOpen + 0.35; }
    }
    if (st.toB > st.toA) clicks(c, st.prefix, st.toA, st.toB);
    if (st.subB > st.subA) clicks(c, st.subject, st.subA, st.subB);
    st.kbIn = st.cOpen + 0.3;
    c.sfx('click', st.cOpen, 0.9); c.sfx('pop', st.chip, 0.6, { f: 1200 }); c.sfx('swoosh', st.send + 0.05, 0.8); c.sfx('tick', st.send + 0.45, 0.6);
  },
  draw(x, w, h, t, st) {
    const open = eout(lin(t, st.cOpen + 0.05, st.cOpen + 0.4)) * (1 - eio(lin(t, st.send + 0.15, st.send + 0.45)));
    const tk = eout(lin(t, st.send + 0.4, st.send + 0.75)) * (1 - eout(lin(t, st.tOut - 0.1, st.tOut + 0.2)));
    inbox(x, w, h, t, st, tk);
    tapFx(x, w - 140, h - 232, t, st.cOpen, 'rgba(0,29,53,0.18)', 'rgba(0,29,53,0.25)');
    toast(x, w, h - 262, 'Messaggio inviato', tk, { action: 'Annulla' });
    if (open > 0) { x.save(); x.translate(0, (1 - open) * h); compose(x, w, h, t, st); x.restore(); }
    statusBar(x, w, '#1F1F1F', st.clock);
  },
};

function inbox(x, w, h, t, st, tk) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#EDF2FA'; rr(x, 22, 92, w - 44, 84, 42); x.fill();
  G.menu(x, 70, 134, 36, '#444746', 3.4); txt(x, 'Cerca nella posta', 112, 134, '400 27px Inter', '#444746');
  circle(x, w - 70, 134, 26, '#0B8043'); txt(x, 'L', w - 70, 135, '600 26px Inter', '#fff', 'center');
  txt(x, 'Principale', 40, 222, '500 23px Inter', '#444746');
  MAILS.forEach((m, i) => {
    const y = 252 + i * 138;
    circle(x, 70, y + 52, 32, m.c); txt(x, m.from[0], 70, y + 53, '500 30px Inter', '#fff', 'center');
    const wt = m.unread ? '700' : '400', col = m.unread ? '#1F1F1F' : '#444746';
    txt(x, m.from, 122, y + 22, `${wt} 27px Inter`, '#1F1F1F'); txt(x, m.time, w - 34, y + 22, `${m.unread ? '700' : '400'} 21px Inter`, m.unread ? '#1F1F1F' : '#5E5E5E', 'right');
    x.font = `${wt} 25px Inter`; txt(x, ellipsis(x, m.sub, w - 210), 122, y + 58, `${wt} 25px Inter`, col);
    x.font = '400 24px Inter'; txt(x, ellipsis(x, m.snip, w - 210), 122, y + 92, '400 24px Inter', '#5E5E5E');
    G.star(x, w - 52, y + 76, 36, m.star ? '#F4B400' : '#747775', !!m.star, 2.4);
  });
  // pulsante Scrivi
  const fk = 1 - 0.06 * Math.sin(Math.PI * lin(t, st.cOpen - 0.08, st.cOpen + 0.14));
  x.save(); x.translate(w - 140, h - 232 - 112 * tk); x.scale(fk, fk); x.shadowColor = 'rgba(0,0,0,0.22)'; x.shadowBlur = 12; x.shadowOffsetY = 4;
  x.fillStyle = '#C2E7FF'; rr(x, -110, -48, 220, 96, 28); x.fill(); x.shadowColor = 'transparent';
  G.pencil(x, -56, 0, 40, '#001D35', 3.2); txt(x, 'Scrivi', -22, 1, '600 28px Inter', '#001D35'); x.restore();
  // barra in basso
  x.fillStyle = '#F3F6FC'; x.fillRect(0, h - 150, w, 150);
  x.fillStyle = '#C2E7FF'; rr(x, w / 4 - 56, h - 134, 112, 56, 28); x.fill();
  x.fillStyle = '#001D35'; rr(x, w / 4 - 22, h - 120, 44, 30, 5); x.fill(); stroke(x, '#C2E7FF', 3); line(x, [[w / 4 - 18, h - 116], [w / 4, h - 103], [w / 4 + 18, h - 116]]);
  x.fillStyle = '#B3261E'; rr(x, w / 4 + 10, h - 140, 46, 30, 15); x.fill(); txt(x, '12', w / 4 + 33, h - 124, '600 19px Inter', '#fff', 'center');
  txt(x, 'Posta', w / 4, h - 56, '600 21px Inter', '#1F1F1F', 'center');
  G.video(x, w * 0.75, h - 106, 44, '#444746', 3); txt(x, 'Meet', w * 0.75, h - 56, '500 21px Inter', '#444746', 'center');
  homeBar(x, w, h, '#1F1F1F');
}

function compose(x, w, h, t, st) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.shadowColor = 'transparent';
  G.arrowL(x, 46, 134, 36, '#444746', 3.4); txt(x, 'Scrivi', 92, 134, '400 30px Inter', '#1F1F1F');
  G.clip(x, w - 168, 134, 40, '#444746', 3);
  const sk = 1 + 0.15 * Math.sin(Math.PI * lin(t, st.send - 0.08, st.send + 0.12));
  x.save(); x.translate(w - 98, 134); x.scale(sk, sk); stroke(x, '#444746', 3); x.beginPath(); x.moveTo(-17, -16); x.lineTo(19, 0); x.lineTo(-17, 16); x.lineTo(-11, 0); x.closePath(); x.stroke(); x.restore();
  G.dots(x, w - 38, 134, 34, '#444746', true);
  tapFx(x, w - 98, 134, t, st.send, 'rgba(11,87,208,0.25)', 'rgba(11,87,208,0.35)');
  const row = (y, label) => { txt(x, label, 34, y, '400 26px Inter', '#5E5E5E'); x.fillStyle = '#E3E3E3'; x.fillRect(0, y + 38, w, 1.5); };
  row(222, 'Da'); txt(x, st.from, 96, 222, '400 26px Inter', '#1F1F1F');
  row(312, 'A');
  const kc = t >= st.chip ? pop(t, st.chip, 0.3) : 0;
  if (kc > 0) {
    x.font = '500 25px Inter'; const cw = x.measureText(st.to).width + 92; x.save(); x.translate(76, 312); x.scale(kc, kc);
    x.strokeStyle = '#C4C7C5'; x.lineWidth = 2; rr(x, 0, -26, cw, 52, 26); x.stroke(); circle(x, 26, 0, 21, '#E8710A'); txt(x, st.to[0], 26, 1, '600 21px Inter', '#fff', 'center');
    txt(x, st.to, 56, 1, '500 25px Inter', '#1F1F1F'); x.restore();
  } else if (t >= st.toA) {
    fieldText(x, typed(st.prefix, st.toA, st.toB, t), 80, 312, 400, 36, 1, '400 27px Inter', '#1F1F1F', '#0B57D0', t, true);
  }
  const sub = typed(st.subject, st.subA, st.subB, t); const inSub = t >= st.chip && t < st.typeA - 0.05;
  row(402, sub ? '' : 'Oggetto');
  if (sub || inSub) fieldText(x, sub, 34, 402, w - 70, 36, 1, '500 27px Inter', '#1F1F1F', '#0B57D0', t, inSub);
  const body = typed(st.text, st.typeA, st.typeB, t); const inBody = t >= st.typeA - 0.05 && t < st.send;
  if (body || inBody) { fieldText(x, body, 34, 486, w - 70, 42, 9, '400 28px Inter', '#1F1F1F', '#0B57D0', t, inBody); }
  else txt(x, 'Scrivi email', 34, 486, '400 28px Inter', '#8E918F');
  // suggerimento destinatario
  if (t >= st.toB && t < st.chip && st.toB > st.toA) {
    const k = pop(t, st.toB, 0.25); x.save(); x.translate(0, 350); x.scale(1, k); x.shadowColor = 'rgba(0,0,0,0.2)'; x.shadowBlur = 14; x.fillStyle = '#fff'; rr(x, 20, 0, w - 40, 104, 14); x.fill(); x.shadowColor = 'transparent';
    circle(x, 74, 52, 28, '#E8710A'); txt(x, st.to[0], 74, 53, '600 26px Inter', '#fff', 'center');
    txt(x, st.to, 120, 36, '600 26px Inter', '#1F1F1F'); txt(x, st.toMail, 120, 72, '400 22px Inter', '#5E5E5E'); x.restore();
    tapFx(x, 300, 402, t, st.chip - 0.02, 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0.2)');
  }
  const kbk = eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, st.send, st.send + 0.25)));
  const kt = t < st.chip ? [st.prefix, st.toA, st.toB] : t < st.typeA - 0.05 ? [st.subject, st.subA, st.subB] : [st.text, st.typeA, st.typeB];
  if (kbk > 0) keyboardAnim(x, w, h, false, kbk, kt[0], kt[1], kt[2], t);
}
