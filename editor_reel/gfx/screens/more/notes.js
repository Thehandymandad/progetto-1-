// Note in stile iOS (tema chiaro): titolo, lista con caselle che si scrive riga per riga (con tastiera),
// poi le caselle si spuntano una alla volta sulle parole.
// st: { title, date, items:[{text, at (parola della spunta), write? (parola in cui si scrive)}], write:false (lista già scritta) }
import { rr, lin, eout, typed, clamp, ellipsis } from './_kit.js';
import { statusBar, keyboardAnim } from '../../core/ui.js';
import { ev, clicks, pop, circle, txt, G, homeBar, checkMark, stroke, line } from './_kit.js';

const Y = '#E5A50A';
const DEF = ['Comprare il latte', 'Chiamare il commercialista', 'Preparare la presentazione', 'Pagare la bolletta della luce', 'Palestra alle 19:00'];

export default {
  name: 'notes', dark: false, accent: '#FFD60A',
  prepare(c, s, r, st) {
    st.title = r.title || 'Da fare oggi';
    st.list = (r.items || DEF.map(text => ({ text }))).map(it => (typeof it === 'string' ? { text: it } : { ...it }));
    const n = st.list.length; let tw = st.t0 + 0.65;
    st.writing = r.write !== false;
    st.list.forEach(it => {
      if (st.writing) { const a = st.at(it.write, tw); it.wA = a; it.wB = a + clamp(it.text.length * 0.022, 0.3, 0.6); tw = it.wB + 0.1; clicks(c, it.text, it.wA, it.wB, 0.7); }
      else it.wA = it.wB = st.t0;
    });
    st.wEnd = st.writing ? Math.max(...st.list.map(it => it.wB)) : st.t0;
    st.kbIn = st.writing ? st.t0 + 0.35 : null; st.kbOut = st.wEnd + 0.15;
    const D = Math.max(0.6, st.tOut - 0.35 - (st.wEnd + 0.5));
    st.list.forEach((it, i) => { it.ck = st.at(it.at, st.wEnd + 0.5 + D * (n > 1 ? i / (n - 1) : 0) * 0.85); c.sfx('tick', it.ck, 0.9); c.sfx('pop', it.ck, 0.35, { f: 1500 }); });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); statusBar(x, w, '#000', st.clock);
    const kbk = st.kbIn == null ? 0 : eout(lin(t, st.kbIn, st.kbIn + 0.25)) * (1 - eout(lin(t, st.kbOut, st.kbOut + 0.25)));
    G.back(x, 34, 134, 38, Y, 5); txt(x, 'Note', 56, 134, '400 29px Inter', Y);
    G.share(x, w - 236, 132, 40, Y, 3.2);
    stroke(x, Y, 3); x.beginPath(); x.arc(w - 160, 134, 20, 0, 7); x.stroke(); G.dots(x, w - 160, 134, 30, Y);
    if (kbk > 0.5) txt(x, 'Fine', w - 30, 134, '700 29px Inter', Y, 'right');
    txt(x, st.date || '17 dicembre 2026 alle ' + st.clock, w / 2, 200, '400 21px Inter', '#8E8E93', 'center');
    txt(x, st.title, 34, 266, '700 44px Inter', '#000');
    const big = st.list.length <= 6; const rowH = big ? 88 : 74, F = big ? '400 34px Inter' : '400 30px Inter'; let cur = null;
    st.list.forEach((it, i) => {
      const y = 350 + i * rowH; if (t < it.wA) return;
      const k = pop(t, it.wA, 0.25);
      x.save(); x.translate(56, y); x.scale(k, k); x.translate(-56, -y);
      const ck = t >= it.ck ? pop(t, it.ck, 0.3) : 0;
      if (ck > 0) { x.save(); x.translate(56, y); x.scale(0.8 + 0.2 * ck, 0.8 + 0.2 * ck); circle(x, 0, 0, 21, Y); checkMark(x, 0, 1, 26, clamp(lin(t, it.ck, it.ck + 0.2)), '#fff', 4); x.restore(); }
      else { stroke(x, '#C7C7CC', 2.6); x.beginPath(); x.arc(56, y, 20, 0, 7); x.stroke(); }
      x.restore();
      const s = typed(it.text, it.wA, it.wB, t); x.font = F;
      txt(x, ellipsis(x, s, w - 130), 96, y + 1, F, ck > 0 ? '#8E8E93' : '#000');
      if (t >= it.wA && t < (st.list[i + 1]?.wA ?? st.kbOut)) cur = { y, s, it };
    });
    if (cur && st.writing && Math.floor(t * 4) % 2 === 0) { x.font = F; x.fillStyle = Y; x.fillRect(96 + x.measureText(cur.s).width + 2, cur.y - 18, 3, 38); }
    // barra degli strumenti o tastiera
    if (kbk > 0) {
      x.save(); x.translate(0, (1 - kbk) * 470); x.fillStyle = '#F5F5F7'; x.fillRect(0, h - 470, w, 70);
      txt(x, 'Aa', 70, h - 435, '600 28px Inter', '#3C3C43', 'center');
      stroke(x, '#3C3C43', 2.8); x.beginPath(); x.arc(170, h - 435, 15, 0, 7); x.stroke(); checkMark(x, 170, h - 434, 16, 1, '#3C3C43', 2.6);
      x.strokeRect(254, h - 450, 34, 30); line(x, [[254, h - 440], [288, h - 440]]); line(x, [[271, h - 450], [271, h - 420]]);
      G.camera(x, 370, h - 435, 38, '#3C3C43', 2.8); G.pencil(x, 460, h - 435, 38, '#3C3C43', 2.8); G.close(x, w - 46, h - 435, 26, '#3C3C43', 2.8);
      x.restore();
      const it = cur?.it || st.list[0]; keyboardAnim(x, w, h, false, kbk, it.text, it.wA, it.wB, t);
    } else {
      x.fillStyle = '#F9F9F9'; x.fillRect(0, h - 130, w, 130); x.fillStyle = '#E0E0E0'; x.fillRect(0, h - 130, w, 1.5);
      stroke(x, Y, 3); x.beginPath(); x.arc(70, h - 82, 17, 0, 7); x.stroke(); checkMark(x, 70, h - 81, 18, 1, Y, 3);
      G.camera(x, 220, h - 82, 40, Y, 3); G.pencil(x, 380, h - 82, 40, Y, 3);
      stroke(x, Y, 3); rr(x, w - 88, h - 102, 36, 36, 8); x.stroke(); G.pencil(x, w - 64, h - 88, 28, Y, 3);
      homeBar(x, w, h, '#000');
    }
  },
};
