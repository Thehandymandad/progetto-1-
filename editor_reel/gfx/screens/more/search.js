// Motore di ricerca generico (tema chiaro): pagina iniziale col logo, la barra sale in alto e si digita
// st.text, invio → schede e risultati che compaiono uno dopo l'altro, poi uno viene evidenziato (tocco).
// st: { text, results:[{site, url, title, snip}], pick (indice, default 1), pickAt (parola), engine:'Cerca' }
import { rr, lin, eout, eio, back, typed, clamp, mix, wrapLines, ellipsis } from './_kit.js';
import { statusBar, keyboardAnim } from '../../core/ui.js';
import { ensureTyping, ev, keyK, pop, circle, txt, G, homeBar, fieldText, tapFx } from './_kit.js';

const BLUE = '#1A0DAB';
const DEF = [
  { site: 'Guida Ufficio', url: 'guidaufficio.it › excel › automazione', title: 'Come automatizzare Excel con l’AI: la guida completa', snip: 'Macro, formule e assistenti AI: tutto quello che serve per non fare più copia e incolla.', c: '#107C41' },
  { site: 'Il Blog del Digitale', url: 'blogdigitale.it › tutorial', title: 'Automatizzare i report in 10 minuti (esempi pratici)', snip: 'Un tutorial passo passo per collegare i tuoi fogli a un assistente AI e risparmiare ore.', c: '#D97757' },
  { site: 'Forum Excel Italia', url: 'forumexcel.it › discussioni', title: 'Qual è il modo più semplice per automatizzare Excel?', snip: '128 risposte · Ho provato diversi metodi e alla fine quello che funziona meglio è…', c: '#1D4ED8' },
  { site: 'Corsi Online', url: 'corsionline.it › excel-ai', title: 'Corso gratuito: Excel e intelligenza artificiale', snip: 'Impara ad automatizzare tabelle, grafici e report con lezioni brevi e pratiche.', c: '#9333EA' },
];

function logo(x, cx, cy, s, name) {
  const g = x.createLinearGradient(cx - s, cy - s, cx + s, cy + s); g.addColorStop(0, '#6366F1'); g.addColorStop(1, '#06B6D4');
  x.fillStyle = g; x.beginPath(); x.arc(cx - s * 1.9, cy, s * 0.62, 0, 7); x.fill(); G.search(x, cx - s * 1.9, cy, s * 0.8, '#fff', s * 0.13);
  txt(x, name, cx - s * 1.05, cy + 2, `800 ${Math.round(s * 1.15)}px Inter`, '#202124');
}

export default {
  name: 'search', dark: false, accent: '#4F46E5',
  prepare(c, s, r, st) {
    ensureTyping(c, s, r, st, 'come automatizzare excel con l’ai', null, { delay: 1.0 });
    st.results = r.results || DEF; st.pick = r.pick ?? 1;
    st.tRes = (st.send ?? st.t0 + 1) + 0.25; st.tPick = Math.max(st.tRes + 0.4 + st.results.length * 0.15, st.at(r.pickAt, st.tRes + 1.3));
    c.sfx('swoosh', st.tRes, 0.5); c.sfx('click', st.tPick, 0.9); c.sfx('ding', st.tPick + 0.05, 0.35, { f: 1400 });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); statusBar(x, w, '#202124', st.clock);
    const MSG = st.text || ''; const kbk = keyK(st, t);
    const up = st.kbIn == null ? 1 : eio(lin(t, st.kbIn - 0.05, st.kbIn + 0.3));   // barra che sale in alto
    const res = st.send != null && t >= st.tRes;
    // logo nella pagina iniziale
    if (up < 1) { x.save(); x.translate(0, -up * 200); logo(x, w / 2 + 44, 430, 50, st.engine || 'Cerca'); x.restore(); }
    // barra di ricerca
    const by = mix(520, 96, up), bx = mix(30, 22, up), bw = w - 2 * bx;
    x.save(); x.shadowColor = 'rgba(32,33,36,0.22)'; x.shadowBlur = res ? 0 : 14; x.shadowOffsetY = 2; x.fillStyle = res ? '#F1F3F4' : '#fff'; rr(x, bx, by, bw, 80, 40); x.fill(); x.restore();
    if (!res) { x.strokeStyle = '#DFE1E5'; x.lineWidth = 2; rr(x, bx, by, bw, 80, 40); x.stroke(); }
    G.search(x, bx + 44, by + 40, 32, '#5F6368', 3);
    const s = typed(MSG, st.typeA ?? 0, st.typeB ?? 0, t); const typing = st.typeA != null && t >= st.kbIn + 0.1 && t < st.send;
    if (s) { x.font = '400 28px Inter'; fieldText(x, x.measureText(s).width > bw - 160 ? '…' + s.slice(-24) : s, bx + 80, by + 41, bw - 160, 36, 1, '400 28px Inter', '#202124', '#1A73E8', t, typing); }
    else txt(x, 'Cerca o digita un indirizzo', bx + 80, by + 41, '400 26px Inter', '#70757A');
    if (s && !res) G.close(x, bx + bw - 44, by + 40, 30, '#5F6368', 3); else G.mic(x, bx + bw - 44, by + 40, 40, '#4285F4', 3);
    if (!res && s.length > 2 && t < st.send) {   // suggerimenti mentre si digita
      ['', ' tutorial', ' gratis', ' 2026'].forEach((suf, i) => {
        const y = 230 + i * 80; G.search(x, 56, y, 28, '#9AA0A6', 2.6); x.font = '400 27px Inter'; const base = ellipsis(x, s, w - 260);
        txt(x, base, 96, y, '400 27px Inter', '#202124'); if (suf) { const bw2 = x.measureText(base).width; txt(x, suf, 96 + bw2, y, '700 27px Inter', '#202124'); }
        G.arrowL(x, w - 52, y, 26, '#9AA0A6', 2.6);
      });
    }
    if (!res && up < 1) {
      x.save(); x.translate(0, -up * 200);
      ['Notizie', 'Meteo', 'Traduttore', 'Mappe'].forEach((q, i) => { const X = 46 + i * 132; circle(x, X + 44, 700, 40, '#F1F3F4'); txt(x, q[0], X + 44, 701, '700 28px Inter', ['#6366F1', '#F59E0B', '#10B981', '#06B6D4'][i], 'center'); txt(x, q, X + 44, 768, '400 20px Inter', '#3C4043', 'center'); });
      x.restore();
    }
    if (res) {
      // schede
      const tabs = ['Tutti', 'Immagini', 'Video', 'Notizie', 'Mappe']; let tx = 30;
      tabs.forEach((tb, i) => { x.font = `${i ? 500 : 700} 23px Inter`; const tw = x.measureText(tb).width; txt(x, tb, tx, 218, `${i ? 500 : 700} 23px Inter`, i ? '#5F6368' : '#1A73E8'); if (!i) { x.fillStyle = '#1A73E8'; rr(x, tx - 4, 240, tw + 8, 5, 3); x.fill(); } tx += tw + 34; });
      x.fillStyle = '#EBEBEB'; x.fillRect(0, 248, w, 1.5);
      txt(x, 'Circa 12.400.000 risultati (0,42 secondi)', 30, 284, '400 20px Inter', '#70757A');
      let y = 318;
      st.results.forEach((rs, i) => {
        const ta = st.tRes + 0.1 + i * 0.15; if (t < ta || y > h - 200) return;
        x.font = '400 29px Inter'; const TL = wrapLines(x, rs.title, w - 84).slice(0, 2); x.font = '400 23px Inter'; const SL = wrapLines(x, rs.snip, w - 84).slice(0, 2);
        const ch = 100 + TL.length * 38 + SL.length * 32; if (y + ch > h - 50) { y = h; return; }
        const k = clamp(back(lin(t, ta, ta + 0.35)), 0, 1.1); const hp = i === st.pick && t >= st.tPick ? eout(lin(t, st.tPick, st.tPick + 0.25)) : 0;
        x.save(); x.translate(w / 2, y + ch / 2); const sc = mix(0.9, 1, clamp(k)) * (1 + 0.03 * hp); x.scale(sc, sc); x.translate(-w / 2, -ch / 2);
        if (hp > 0) { x.shadowColor = 'rgba(26,115,232,0.35)'; x.shadowBlur = 24 * hp; x.fillStyle = '#EEF4FF'; rr(x, 14, -10, w - 28, ch, 22); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = `rgba(26,115,232,${hp})`; x.lineWidth = 3; x.stroke(); }
        circle(x, 54, 26, 20, rs.c || '#5F6368'); txt(x, rs.site[0], 54, 27, '700 19px Inter', '#fff', 'center');
        x.font = '500 22px Inter'; txt(x, ellipsis(x, rs.site, w - 130), 86, 14, '500 22px Inter', '#202124'); x.font = '400 19px Inter'; txt(x, ellipsis(x, rs.url, w - 130), 86, 40, '400 19px Inter', '#4D5156');
        TL.forEach((l, j) => txt(x, l, 34, 86 + j * 38, '400 29px Inter', hp > 0.5 ? '#681DA8' : BLUE));
        SL.forEach((l, j) => txt(x, l, 34, 86 + TL.length * 38 + 6 + j * 32, '400 23px Inter', '#4D5156'));
        x.restore();
        if (i === st.pick) tapFx(x, w / 2, y + 86, t, st.tPick, 'rgba(26,115,232,0.25)', 'rgba(26,115,232,0.4)');
        y += ch + 26;
      });
    }
    if (kbk > 0) keyboardAnim(x, w, h, false, kbk, MSG, st.typeA, st.typeB, t); else homeBar(x, w, h, '#202124');
  },
};
