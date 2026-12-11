// Browser (stile Safari chiaro): scheda nella barra titolo, barra URL in cui si digita (con suggerimenti),
// barra di caricamento, poi la pagina: menu, titolo grande, sottotitolo, bottone, illustrazione.
// st: { text (URL), site, headline, sub, cta, color, eyebrow }   target: url, cta, headline
import { rr, lin, eout, clamp, mix, F, text, pop, appear, typedText, typing, caretAt, glyph, button, trafficLights, spinner, scaleAt, TAU } from '../kit.js';
import { drawIcon } from '../../../core/icons.js';
import { pressK } from '../desk.js';

const TBH = 112; // altezza barra strumenti (nel contenuto)
const loadK = (st, t) => (st.send == null ? 1 : lin(t, st.send, st.send + 0.75));

export default {
  name: 'browser', dark: false, accent: '#0A84FF', tb: 60, keepText: true,
  defaults: {
    text: 'automatizza.it', site: 'Automatizza', eyebrow: 'Nuovo · Agenti AI',
    headline: 'Automatizza il lavoro\nche odi fare', sub: 'Collega le tue app e lascia fare all’AI.', cta: 'Prova gratis', color: '#6D5BFF',
  },
  click: st => ({ to: 'cta', t: (st.send ?? st.t0 + 0.6) + 1.35 }),
  focus: 'headline',
  bar(x, w, h, t, st) {
    x.fillStyle = '#dedee1'; x.fillRect(0, 0, w, h); trafficLights(x, 34, h / 2, 11);
    const loaded = st.send != null && t > st.send + 0.3;
    const tx = 150, tw = 330; x.fillStyle = '#f6f6f6'; x.beginPath(); x.roundRect(tx, 10, tw, h - 10, [14, 14, 0, 0]); x.fill();
    if (loaded) { x.fillStyle = st.color; rr(x, tx + 20, h / 2 - 9, 26, 26, 7); x.fill(); }
    else if (st.send != null && t > st.send) spinner(x, tx + 33, h / 2 + 4, 11, t, '#7a7a7e', 3);
    else glyph(x, 'star', tx + 33, h / 2 + 4, 24, '#7a7a7e', 2.5);
    text(x, loaded ? `${st.site} – Home` : 'Nuova scheda', tx + 60, h / 2 + 5, 24, '#2b2b2d', { weight: 500, maxW: tw - 110 });
    glyph(x, 'x', tx + tw - 26, h / 2 + 5, 14, '#8a8a8e', 2.5); glyph(x, 'plus', tx + tw + 30, h / 2 + 5, 22, '#6a6a6e', 3);
  },
  targets(w, h, st, t) {
    return { url: [w / 2 - 40, TBH / 2], cta: [80 + 150, TBH + 470], headline: [330, TBH + 220], page: [w / 2, TBH + 300] };
  },
  draw(x, w, h, t, st) {
    const lk = loadK(st, t), loaded = st.send != null && t > st.send + 0.3;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    // ---- pagina ----
    if (!loaded) startPage(x, w, h, t, st);
    else sitePage(x, w, h, t, st, st.send + 0.3);
    // ---- barra strumenti ----
    x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, w, TBH); x.fillStyle = '#d9d9dc'; x.fillRect(0, TBH - 2, w, 2);
    glyph(x, 'back', 46, TBH / 2, 30, '#6a6a6e', 4); glyph(x, 'fwd', 100, TBH / 2, 30, '#b9b9bd', 4);
    const ux = 160, uw = w - 160 - 130, uh = 80, uy = (TBH - uh) / 2;
    const active = typing(st, t);
    x.fillStyle = active ? '#ffffff' : '#e9e9ec'; rr(x, ux, uy, uw, uh, 22); x.fill();
    if (active) { x.strokeStyle = '#0A84FF'; x.lineWidth = 4; rr(x, ux, uy, uw, uh, 22); x.stroke(); }
    const s = typedText(st, t);
    const show = st.typeA == null || t >= st.typeA ? s : '';
    if (loaded || (st.send != null && t > st.send)) {
      glyph(x, 'lock', ux + 44, TBH / 2, 26, '#6a6a6e'); text(x, st.text, ux + 74, TBH / 2 + 2, 45, '#1d1d1f', { weight: 500, maxW: uw - 150 });
      glyph(x, 'reload', ux + uw - 44, TBH / 2, 28, '#6a6a6e', 3.5);
    } else if (show) {
      const tw = text(x, show, ux + 30, TBH / 2 + 2, 45, '#1d1d1f', { weight: 500 }); if (active) caretAt(x, ux + 34 + tw, TBH / 2, 50, '#0A84FF', t, 4);
    } else {
      glyph(x, 'search', ux + 40, TBH / 2, 28, '#8a8a8e', 3.5); text(x, 'Cerca o inserisci un sito', ux + 72, TBH / 2 + 2, 32, '#8a8a8e', { weight: 400 });
      if (st.typeA != null && t > st.typeA - 0.6) caretAt(x, ux + 70, TBH / 2, 40, '#0A84FF', t, 3);
    }
    glyph(x, 'share', w - 86, TBH / 2, 30, '#6a6a6e', 3.5);
    // caricamento
    if (st.send != null && lk > 0 && lk < 1) { x.fillStyle = '#0A84FF'; x.fillRect(ux + 18, uy + uh - 6, (uw - 36) * eout(lk), 5); }
    // suggerimenti mentre si digita
    if (active && show.length > 1) {
      const k = appear(t, st.typeA + 0.15, 0.2); const dy = (1 - k) * -20;
      x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = '#fff'; rr(x, ux, TBH + 4 + dy, uw, 172, 20); x.fill(); x.restore();
      x.fillStyle = '#e8f1ff'; rr(x, ux + 10, TBH + 14 + dy, uw - 20, 74, 14); x.fill();
      glyph(x, 'search', ux + 48, TBH + 51 + dy, 26, '#0A84FF', 3.5); text(x, show, ux + 84, TBH + 52 + dy, 32, '#1d1d1f', { weight: 600 });
      glyph(x, 'star', ux + 48, TBH + 128 + dy, 26, '#8a8a8e', 3); text(x, st.text + ' – ' + st.site, ux + 84, TBH + 129 + dy, 28, '#5a5a5e', { weight: 400, maxW: uw - 120 });
    }
  },
};

function startPage(x, w, h, t, st) {
  x.fillStyle = '#f3f3f5'; x.fillRect(0, TBH, w, h - TBH);
  text(x, 'Preferiti', 100, TBH + 90, 34, '#1d1d1f', { weight: 700 });
  const favs = [['youtube', 'YouTube'], ['gmail', 'Gmail'], ['notion', 'Notion'], ['drive', 'Drive'], ['github', 'GitHub'], ['chatgpt', 'ChatGPT']];
  favs.forEach(([ic, lb], i) => {
    const cx = 160 + i * 166, cy = TBH + 230; const k = pop(t, st.t0 + 0.35 + i * 0.06, 0.32);
    scaleAt(x, cx, cy, k, () => {
      x.fillStyle = '#fff'; rr(x, cx - 62, cy - 62, 124, 124, 28); x.fill(); drawIcon(x, ic, cx, cy, 92);
      text(x, lb, cx, cy + 96, 24, '#3a3a3c', { weight: 500, align: 'center' });
    });
  });
  text(x, 'Rapporto privacy · 12 tracker bloccati', 100, TBH + 450, 26, '#8a8a8e', { weight: 500 });
}

function sitePage(x, w, h, t, st, a) {
  const col = st.color; const by = TBH;
  // menu del sito
  const nk = appear(t, a, 0.3); x.save(); x.translate(0, (1 - nk) * -30);
  x.fillStyle = '#fff'; x.fillRect(0, by, w, 96); x.fillStyle = '#eee'; x.fillRect(0, by + 94, w, 2);
  x.fillStyle = col; rr(x, 70, by + 26, 46, 46, 13); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(82, by + 58); x.lineTo(93, by + 42); x.lineTo(104, by + 52); x.stroke();
  text(x, st.site, 130, by + 50, 32, '#111', { weight: 800 });
  ['Prodotto', 'Prezzi', 'Risorse'].forEach((m, i) => text(x, m, 470 + i * 150, by + 50, 26, '#4a4a4f', { weight: 500 }));
  x.strokeStyle = '#d4d4d8'; x.lineWidth = 2.5; rr(x, w - 200, by + 24, 140, 50, 25); x.stroke(); text(x, 'Accedi', w - 130, by + 50, 24, '#222', { weight: 600, align: 'center' });
  x.restore();
  // fondo morbido
  const g = x.createRadialGradient(w * 0.8, by + 330, 20, w * 0.8, by + 330, 520); g.addColorStop(0, col + '33'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, by + 96, w, h);
  // eyebrow
  const ek = pop(t, a + 0.12, 0.3); scaleAt(x, 80, by + 150, ek, () => {
    x.font = F(24, 600); const ew = x.measureText(st.eyebrow).width + 40; x.fillStyle = col + '22'; rr(x, 80, by + 130, ew, 44, 22); x.fill();
    text(x, st.eyebrow, 100, by + 153, 24, col, { weight: 700 });
  });
  // titolo
  st.headline.split('\n').forEach((l, i) => {
    const k = appear(t, a + 0.2 + i * 0.1, 0.32); x.save(); x.beginPath(); x.rect(0, by + 190 + i * 68, w, 70); x.clip();
    text(x, l, 78, by + 228 + i * 68 + (1 - k) * 70, 58, '#0d0d12', { weight: 800 }); x.restore();
  });
  const sk = appear(t, a + 0.42, 0.3); x.save(); x.translate(0, (1 - sk) * 24); x.globalAlpha = sk;
  text(x, st.sub, 80, by + 368, 28, '#55555c', { weight: 400, maxW: 560 }); x.restore();
  // bottone
  const ck = pop(t, a + 0.55, 0.36, 1.6); const cl = st.cursor?.[0]?.t;
  scaleAt(x, 230, by + 470, ck, () => {
    x.save(); x.shadowColor = col + '88'; x.shadowBlur = 30; x.shadowOffsetY = 10;
    button(x, 80, by + 432, 300, 78, st.cta, col, '#fff', { size: 32, weight: 700, press: pressK(st, t, cl) }); x.restore();
  });
  text(x, 'Nessuna carta richiesta', 410, by + 471, 24, '#8a8a90', { weight: 500 });
  // illustrazione: mini flusso di app
  const ik = lin(t, a + 0.35, a + 0.75); const iy = (1 - eout(ik)) * 120;
  if (ik > 0) {
    x.save(); x.translate(0, iy);
    const X = 700, Y = by + 150, W2 = 390, H2 = 380;
    x.save(); x.shadowColor = 'rgba(30,20,80,0.25)'; x.shadowBlur = 40; x.shadowOffsetY = 18; const gg = x.createLinearGradient(X, Y, X + W2, Y + H2); gg.addColorStop(0, col); gg.addColorStop(1, '#22D3EE');
    x.fillStyle = gg; rr(x, X, Y, W2, H2, 34); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.92)'; rr(x, X + 30, Y + 30, W2 - 60, H2 - 60, 22); x.fill();
    const nodes = [['gmail', 0.25], ['ai', 0.5], ['sheets', 0.75]]; const ny = Y + H2 / 2;
    const flow = (t * 0.6) % 1;
    x.strokeStyle = col; x.lineWidth = 5; x.setLineDash([10, 10]); x.lineDashOffset = -t * 40; x.beginPath(); x.moveTo(X + W2 * 0.25, ny); x.lineTo(X + W2 * 0.75, ny); x.stroke(); x.setLineDash([]);
    nodes.forEach(([ic, f], i) => { const k = pop(t, a + 0.55 + i * 0.12, 0.3); scaleAt(x, X + W2 * f, ny, k, () => drawIcon(x, ic, X + W2 * f, ny, 78)); });
    x.fillStyle = '#fff'; x.beginPath(); x.arc(X + W2 * (0.25 + 0.5 * flow), ny + 62, 7, 0, TAU); x.fill();
    text(x, '3 app collegate', X + W2 / 2, Y + H2 - 70, 24, '#3a3a44', { weight: 600, align: 'center' });
    x.restore();
  }
}
