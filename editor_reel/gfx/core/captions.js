// Sottotitoli parola per parola: Montserrat 900 maiuscolo, contorno nero,
// parola attiva gialla, nomi delle app nel loro colore, citazioni tra virgolette.
import { lin, eout, mix } from './util.js';

export const ACTIVE = '#FFE14D';
export const BRAND = {
  WhatsApp: '#2BE36F', Claude: '#FF8A5B', Excel: '#3BE38A', Gmail: '#FF6B5E', Google: '#6EA8FF', Sheets: '#3BE38A',
  Drive: '#FFD24D', Notion: '#FFFFFF', Slack: '#E879F9', Telegram: '#4FC3F7', Instagram: '#FF5FA2', YouTube: '#FF4D4D',
  TikTok: '#5EF2F2', ChatGPT: '#4FE3B0', Word: '#6EA8FF', PowerPoint: '#FF8A5B', Outlook: '#4FC3F7', Zapier: '#FF8A3D',
  Make: '#C084FC', Shopify: '#8EE06A', Stripe: '#8B8CFF', Canva: '#4FD1E8', Figma: '#FF7AB6', Trello: '#6EA8FF',
  Calendar: '#6EA8FF', Python: '#FFD24D', AI: '#C084FC', iPhone: '#FFFFFF', Mac: '#FFFFFF', Siri: '#C084FC',
};

// Divide le parole in "pagine": pause, punteggiatura, citazioni, lunghezza.
export function autoPages(words, quote, maxChars = 16, maxWords = 4) {
  const pages = []; let cur = [], chars = 0;
  const flush = () => { if (cur.length) pages.push(cur); cur = []; chars = 0; };
  words.forEach((w, i) => {
    const txt = w[2]; const prev = words[i - 1];
    const gap = prev ? w[0] - prev[1] : 0;
    const qEdge = prev && quote.has(i) !== quote.has(i - 1);
    const punct = prev && /[.,!?;:…]$/.test(prev[2]);
    if (cur.length && (gap > 0.22 || qEdge || punct || chars + txt.length + 1 > maxChars || cur.length >= maxWords)) flush();
    cur.push(i); chars += txt.length + 1;
  });
  flush();
  // niente parole sole brevi ("e", "ad") alla fine: le unisce alla pagina dopo
  for (let i = 0; i < pages.length - 1; i++) {
    const p = pages[i]; const last = words[p[p.length - 1]][2];
    if (p.length > 1 && last.length <= 2 && !quote.has(p[p.length - 1]) && words[pages[i + 1][0]][0] - words[p[p.length - 1]][1] < 0.15) {
      pages[i + 1].unshift(p.pop());
    }
  }
  return pages;
}

// place (facoltativo): funzione t -> {x, y, fs, maxW} che sostituisce l'interpolazione full/split con k (YouTube)
export function makeCaptions({ words, pages, quote, brand, layout, hidden = [], place = null }) {
  const C = layout.captions; const W = layout.W;
  const clean = s => s.replace(/[.,!?;:…]+$/, '');
  const starts = pages.map(p => words[p[0]][0] - 0.06);
  const hide = t => hidden.some(([a, b]) => t >= a && t < b);
  return function draw(x, t, k) {
    if (hide(t)) return;
    let lo = 0, hi = pages.length - 1, pi = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (t >= starts[m]) { pi = m; lo = m + 1; } else hi = m - 1; }
    if (pi < 0) return; const pg = pages[pi];
    // pagina finita da più di 1.2 s e la prossima lontana: sparisce
    if (t > words[pg[pg.length - 1]][1] + 1.2) return;
    const P = place && place(t);
    const fs = P ? P.fs : mix(C.full.fs, C.split.fs, k), cy = P ? P.y : mix(C.full.y, C.split.y, k), cxm = P ? P.x : mix(C.full.x, C.split.x, k), maxW = P ? P.maxW : mix(C.full.maxW, C.split.maxW, k);
    x.save(); x.font = `900 ${fs}px Montserrat`; x.textBaseline = 'middle'; x.textAlign = 'left';
    const items = pg.map((wi, j) => {
      let s = clean(words[wi][2]).toUpperCase();
      if (quote.has(wi)) { if (j === 0 || !quote.has(pg[j - 1])) s = '“' + s; if (j === pg.length - 1 || !quote.has(pg[j + 1])) s = s + '”'; }
      return { wi, s, w: x.measureText(s).width };
    });
    const sp = fs * 0.28; const lines = [[]]; let lw = 0;
    for (const it of items) { if (lw + it.w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += it.w + sp; }
    const lh = fs * 1.08; const y0 = cy - (lines.length - 1) * lh / 2;
    lines.forEach((L, li) => {
      const tw = L.reduce((a, b) => a + b.w, 0) + sp * (L.length - 1); let cx = Math.max(20, Math.min(W - 20 - tw, cxm - tw / 2));
      for (const it of L) {
        const [ws, we, word] = words[it.wi]; const a = lin(t, ws - 0.06, ws + 0.04);
        if (a > 0) {
          const pop = 1 + 0.28 * (1 - eout(lin(t, ws - 0.06, ws + 0.14))); const active = t >= ws - 0.06 && t < we + 0.02;
          const col = brand[clean(word)] || (active ? ACTIVE : '#FFFFFF');
          x.save(); x.translate(cx + it.w / 2, y0 + li * lh); x.scale(pop, pop); x.rotate(active ? -0.025 : 0); x.globalAlpha = a;
          x.lineJoin = 'round'; x.lineWidth = fs * 0.2; x.strokeStyle = 'rgba(0,0,0,0.92)'; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 24; x.shadowOffsetY = 10;
          x.strokeText(it.s, -it.w / 2, 0); x.shadowColor = 'transparent'; x.fillStyle = col; x.fillText(it.s, -it.w / 2, 0); x.restore();
        }
        cx += it.w + sp;
      }
    });
    x.restore();
  };
}
