// Bacheca kanban (stile lavagna a colonne, generica): colonne Da fare / In corso / Fatto con schede; una scheda
// (st.card) si stacca, viaggia ad arco e si appoggia nella colonna dopo (le altre si spostano), poi in "Fatto" prende
// la spunta verde. Il cursore (cursor:true) la trascina.
// st: { board, columns:[…3 nomi], cards:[[…],[…],[…]], card, label }  tempi: movesAt (2 parole)  target: card
import { rr, lin, eout, eio, F, text, wrapLines, glyph, initials, steps, checkBadge, mix, endOf } from '../kit.js';

const HD = 84, CT = 104, PADX = 28, GAP = 24, CH = 118, CG = 16;
const MOVE = 0.6;
export default {
  name: 'kanban', dark: false, accent: '#6366F1', tb: 56, title: st => st.board,
  defaults: {
    board: 'Sito nuovo cliente', columns: ['Da fare', 'In corso', 'Fatto'],
    cards: [['Scrivere testi home', 'Scegliere i font'], ['Foto prodotti'], ['Logo approvato', 'Brief cliente']],
    card: 'Collegare il modulo a Sheets', label: 'Automazione',
  },
  focus: 'card', zoomScale: 1.35,
  prepare(c, s, r, st) {
    const a = s.t0 + 0.9; st.moves = steps(c, s, r, st, 2, a, Math.min(a + 1.3, endOf(st) - 0.9), { key: 'movesAt', sfx: 'swoosh', gain: 0.4 });
    st.moves.forEach((m, i) => c.sfx('pop', m + MOVE - 0.05, 0.6, { f: 900 + i * 300 }));
    c.sfx('ding', st.moves[1] + MOVE + 0.1, 0.45, { f: 1760 });
  },
  targets(w, h, st, t) { const p = movingPos(w, st, t); return { card: [p.x + colW(w) - 90, p.y + CH - 24] }; },
  click: st => ({ to: 'card', t: st.moves[0] - 0.02 }),
  draw(x, w, h, t, st) {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4F46E5'); g.addColorStop(1, '#0EA5E9'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, 0, w, HD);
    text(x, st.board, 30, HD / 2 + 1, 34, '#fff', { weight: 800 }); glyph(x, 'star', 30 + measure(x, st.board) + 30, HD / 2, 26, '#fff', 3);
    ['#F59E0B', '#EC4899', '#10B981'].forEach((col, i) => initials(x, w - 250 + i * 34, HD / 2, 20, col, 'GMS'[i]));
    x.fillStyle = 'rgba(255,255,255,0.92)'; rr(x, w - 150, HD / 2 - 24, 124, 48, 10); x.fill(); text(x, 'Condividi', w - 88, HD / 2 + 1, 22, '#1e293b', { weight: 700, align: 'center' });
    const cw = colW(w); const stage = stageAt(st, t);
    // colonne
    st.columns.forEach((name, ci) => {
      const X = PADX + ci * (cw + GAP); const n = st.cards[ci].length + (stage.col === ci ? 1 : 0);
      x.fillStyle = '#f1f2f4'; rr(x, X, CT - 6, cw, h - CT - 14, 18); x.fill();
      text(x, name, X + 22, CT + 32, 28, '#172B4D', { weight: 800 }); text(x, String(n), X + cw - 26, CT + 32, 24, '#626f86', { weight: 700, align: 'right' });
      // schede ferme (con spazio animato per la scheda in movimento)
      st.cards[ci].forEach((cd, k) => {
        const Y = cardY(st, t, ci, k);
        card(x, X + 14, Y, cw - 28, cd, { color: ['#94A3B8', '#F59E0B', '#22C55E'][ci] });
      });
    });
    // scheda in movimento
    const p = movingPos(w, st, t);
    x.save(); x.translate(p.x + (cw - 28) / 2, p.y + CH / 2); x.rotate(p.rot); x.scale(p.s, p.s); x.translate(-(cw - 28) / 2, -CH / 2);
    card(x, 0, 0, cw - 28, st.card, { color: '#8B5CF6', bold: true, lift: p.lift, label: st.label });
    x.restore();
    const dk = lin(t, st.moves[1] + MOVE - 0.05, st.moves[1] + MOVE + 0.3); checkBadge(x, p.x + cw - 40, p.y + 6, 22, dk, '#22C55E');
  },
};
const _m = document.createElement('canvas').getContext('2d');
function measure(x, s) { _m.font = F(34, 800); return _m.measureText(s).width; }
const colW = w => (w - PADX * 2 - GAP * 2) / 3;
// stato: in quale colonna è la scheda e avanzamento del viaggio
function stageAt(st, t) {
  const [m1, m2] = st.moves; const k1 = eio(lin(t, m1, m1 + MOVE)), k2 = eio(lin(t, m2, m2 + MOVE));
  const col = t < m1 + MOVE / 2 ? 0 : t < m2 + MOVE / 2 ? 1 : 2; return { col, k1, k2 };
}
// y delle schede ferme: nella colonna di partenza la scheda mobile occupa il primo posto (si chiude mentre parte),
// in quella di arrivo si apre lo spazio in cima
function cardY(st, t, ci, k) {
  const [m1, m2] = st.moves; const k1 = eio(lin(t, m1, m1 + MOVE)), k2 = eio(lin(t, m2, m2 + MOVE));
  const occ = ci === 0 ? 1 - k1 : ci === 1 ? k1 - k2 : k2;
  return CT + 64 + (k + occ) * (CH + CG);
}
function movingPos(w, st, t) {
  const cw = colW(w); const [m1, m2] = st.moves; const k1 = eio(lin(t, m1, m1 + MOVE)), k2 = eio(lin(t, m2, m2 + MOVE));
  const cx = ci => PADX + ci * (cw + GAP) + 14; const y = CT + 64;
  const X = mix(mix(cx(0), cx(1), k1), cx(2), k2);
  const a1 = Math.sin(Math.PI * k1), a2 = Math.sin(Math.PI * k2); const arc = Math.max(a1, a2);
  return { x: X, y: y - 46 * arc, rot: 0.05 * arc * (k1 < 1 ? 1 : 1), s: 1 + 0.06 * arc, lift: arc };
}
function card(x, X, Y, cw, title, { color, bold = false, lift = 0, label } = {}) {
  x.save(); x.shadowColor = `rgba(9,30,66,${0.25 + 0.3 * lift})`; x.shadowBlur = 4 + 26 * lift; x.shadowOffsetY = 2 + 14 * lift;
  x.fillStyle = '#fff'; rr(x, X, Y, cw, CH, 14); x.fill(); x.restore();
  if (bold) { x.strokeStyle = color; x.lineWidth = 3; rr(x, X, Y, cw, CH, 14); x.stroke(); }
  x.fillStyle = color; rr(x, X + 16, Y + 14, label ? 0 : 64, 10, 5); if (!label) x.fill();
  if (label) { x.font = F(18, 700); const lw = x.measureText(label).width + 24; x.fillStyle = color; rr(x, X + 16, Y + 10, lw, 26, 13); x.fill(); text(x, label, X + 28, Y + 24, 18, '#fff', { weight: 700 }); }
  x.font = F(bold ? 27 : 26, bold ? 700 : 500); const L = wrapLines(x, title, cw - 34).slice(0, 2);
  L.forEach((l, i) => text(x, l, X + 16, Y + (L.length > 1 ? 60 : 72) + i * 34, bold ? 27 : 26, '#172B4D', { weight: bold ? 700 : 500 }));
}
