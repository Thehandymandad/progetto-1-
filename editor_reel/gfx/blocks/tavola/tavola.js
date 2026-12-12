// BLOCCO "tavola": grafica editoriale che si costruisce a strati mentre la persona parla.
// Occhiello piccolo in maiuscoletto grigio, titolo grande con una parola *accento* (e un pezzo _in corsivo serif_),
// contenuti (items) che entrano uno alla volta sulle loro parole, nota piccola in basso.
// { "block":"tavola", "at":"costi", "kicker":"Esperimento 1 di 5", "title":"Tempi e *costi*", "note":"Fonte: listini ufficiali",
//   "items":[ {"type":"numero","value":"1,1T","label":"parametri","at":"miliardi"},
//             {"type":"barre","rows":[{"label":"Opus","value":15,"text":"$15","at":"Opus"},{"label":"Ergo","value":1,"text":"$1","at":"Ergo"}],"win":"Ergo"} ] }
// Parametri: kicker, dot (puntino d'accento sull'occhiello, default true), title (*accento*, _corsivo_), titleAt (parola del
//   titolo, default l'entrata), titleSize (96), mark (evidenziatore sotto la parola accento, default true; o una parola = quando),
//   note, noteAt, items [...], accent (default rosso-arancio #FF5A36), x/w (margine sinistro e larghezza utile, 90/900),
//   icon (icona piccola accanto all'occhiello), captions (false = nasconde i sottotitoli mentre la tavola è in scena).
// Items (ognuno col suo "at"; le righe interne hanno il loro "at"): vedi _items.js e LIBRERIA.md §tavola.
//   numero  {value:"1,1T"|400, label, sub, hi, size, count:false}
//   barre   {rows:[{label,value,text,at}], max, win, winAt}
//   waffle  {n:100, on:5, cols, cells:[...], label, onAt, countText, count:false}
//   colonne {cols:[{title, lines:[...], icon, at}], win, winAt}
//   elenco  {rows:[{k:"12/03", v:"…", at, hi}]}
//   nodi    {root, icon, children:["…", {text, icon, at}]}
//   Su ogni item: head (piccola intestazione mono sopra il contenuto).
import { P, F, life, rise, withStage, seqRef, richLayout, drawRich, label, glossyIcon, dot, rgba, eout, lin } from './_kit.js';
import { ITEMS } from './_items.js';

const GAP_T = 58, GAP_I = 58, HEAD = 50;

export default {
  name: 'tavola', stage: true, lead: 0.06, exit: 0.3,
  prepare(c, s, r) {
    const accent = r.accent || P.accent; const R = seqRef(c, s);
    const tTitle = Math.max(R(r.titleAt, s.t0 + 0.06), s.t0);
    const tMark = r.mark && r.mark !== true ? R(r.mark, null) : null;
    let prev = tTitle + 0.2;
    const items = (r.items || []).map((raw, i) => {
      const it = { ...raw }; const T = ITEMS[it.type];
      if (!T) { console.error('tavola: tipo di item sconosciuto: ' + it.type); return null; }
      it.t = Math.max(R(it.at, prev + (i ? 0.9 : 0.5)), tTitle + 0.25); prev = it.t;
      T.prep(c, s, it, R); return it;
    }).filter(Boolean);
    const tNote = R(r.noteAt, (items[0]?.t ?? s.t0 + 0.6) + 0.5);
    c.sfx('whoosh', s.t0, 0.22, { d: 0.3 }); c.sfx('click', tTitle + 0.05, 0.3);
    if (r.captions === false) c.hideCaptions(s.t0, s.t1);
    return { accent, items, tTitle, tMark, tNote };
  },
  build(c, r, d) {
    const { accent, items, tTitle, tMark, tNote } = d;
    const X = r.x ?? 90, W = r.w ?? 900;
    const lay = richLayout(r.title ?? '', { size: r.titleSize ?? 96, minFs: 66, maxW: W, maxLines: 2 });
    const kH = r.kicker ? 30 + 30 : 0;
    // altezze
    const hs = items.map(it => (it.head ? HEAD : 0) + ITEMS[it.type].height(it, W));
    const Hc = kH + (r.title ? lay.h : 0) + (items.length ? GAP_T : 0) + hs.reduce((a, h) => a + h, 0) + GAP_I * Math.max(0, items.length - 1);
    const top0 = 92, bottom = r.note ? 880 : 960, avail = bottom - top0;
    const sc = Math.min(1, avail / Hc); if (sc < 1) console.warn(`tavola: contenuto alto ${Math.round(Hc)} px, ridotto a ${sc.toFixed(2)}`);
    const top = top0 + Math.max(0, (avail - Hc * sc) / 2) * 0.8;   // un po' più in alto del centro: aria sotto
    const ys = []; { let y = kH + (r.title ? lay.h : 0) + GAP_T; items.forEach((it, i) => { ys.push(y + (it.head ? HEAD : 0)); y += hs[i] + GAP_I; }); }
    return {
      update() { },
      over(x, t, k) {
        const Lf = life(c, t); if (t < c.t0 || Lf.o >= 1) return;
        const A = { accent, alpha: Lf.alpha };
        withStage(x, c, k, x => {
          x.translate(0, Lf.o * 22);
          x.save(); x.translate(X, top); x.scale(sc, sc);
          // occhiello
          if (r.kicker) {
            const rk = rise(t, c.t0, 0.35, 10); let kx = 0;
            if (r.icon) { glossyIcon(x, r.icon, 17, 18 + rk.dy, 34, A.alpha * rk.a); kx = 48; }
            else if (r.dot !== false) { dot(x, 7, 19 + rk.dy, 7, accent, A.alpha * rk.a); kx = 30; }
            label(x, r.kicker, kx, 30 + rk.dy, { font: F.mono(700, 30), color: P.grey, alpha: A.alpha * rk.a, ls: 3, upper: true, maxW: W - kx });
          }
          // titolo
          if (r.title) drawRich(x, lay, 0, kH, t, tTitle, { accent, alpha: A.alpha, mark: r.mark !== false, markAt: tMark });
          // contenuti
          items.forEach((it, i) => {
            if (t < it.t - 0.02) return;
            if (it.head) { const rh = rise(t, it.t, 0.35, 8); label(x, it.head, 0, ys[i] - 22 + rh.dy, { font: F.mono(700, 28), color: P.grey, alpha: A.alpha * rh.a, ls: 2.5, upper: true }); }
            ITEMS[it.type].draw(x, it, t, 0, ys[i], W, A);
          });
          x.restore();
          // nota in basso
          if (r.note) { const rn = rise(t, tNote, 0.4, 8); if (rn.a > 0) label(x, r.note, X, 960 + rn.dy, { font: F.mono(400, 28), color: P.grey, alpha: A.alpha * rn.a * 0.9, maxW: W }); }
        });
      },
    };
  },
};
