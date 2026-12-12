// Schermata Home (stile iOS): widget meteo, griglia di icone vere di core/icons.js, dock. Sulla parola
// "tap" il dito tocca l'icona st.open: si schiaccia, si ingrandisce fino a riempire lo schermo e apre
// l'app (se esiste uno schermo con quel nome, per esempio "whatsapp", "telegram", "gmail", lo mostra).
// st: { open:'whatsapp', tap (parola), apps:[…16 nomi], dock:[…4 nomi], then:false (resta sulla schermata iniziale dell'app) }
import { rr, lin, eout, eio, back, clamp, mix } from './_kit.js';
import { drawIcon, iconName, iconColor, ICONS } from '../../core/icons.js';
import { ev, circle, txt, G, homeBar, tapFx } from './_kit.js';
import { MORE } from './index.js';
import whatsapp from '../whatsapp.js';
import claude from '../claude.js';

const LABEL = { whatsapp: 'WhatsApp', instagram: 'Instagram', gmail: 'Gmail', youtube: 'YouTube', claude: 'Claude', chatgpt: 'ChatGPT', excel: 'Excel', maps: 'Mappe', calendar: 'Calendario', notes: 'Note', photos: 'Foto', settings: 'Impostazioni', spotify: 'Spotify', telegram: 'Telegram', tiktok: 'TikTok', netflix: 'Netflix', slack: 'Slack', notion: 'Notion', drive: 'Drive', phone: 'Telefono', safari: 'Safari', messages: 'Messaggi', camera: 'Fotocamera', music: 'Musica', linkedin: 'LinkedIn', facebook: 'Facebook', x: 'X', discord: 'Discord', zoom: 'Zoom', canva: 'Canva', figma: 'Figma', amazon: 'Amazon', paypal: 'PayPal', shopify: 'Shopify', mail: 'Mail', gemini: 'Gemini', sheets: 'Fogli', docs: 'Documenti', word: 'Word', teams: 'Teams', trello: 'Trello', clock: 'Orologio', appstore: 'App Store', chrome: 'Chrome', euro: 'Banca' };
// schermo da aprire per ogni icona (nome icona → nome schermo)
const OPENS = { whatsapp: 'whatsapp', claude: 'claude', telegram: 'telegram', instagram: 'instagram_dm', gmail: 'gmail', messages: 'imessage', notes: 'notes', calendar: 'calendar', maps: 'maps', youtube: 'youtube_app', settings: 'settings', slack: 'slack', chatgpt: 'ai_chat', euro: 'bank', safari: 'search', chrome: 'search', tiktok: 'tiktok_feed', music: 'music', spotify: 'music', clock: 'timer', timer: 'timer', shopify: 'shop', amazon: 'shop' };
const APPS = ['whatsapp', 'instagram', 'gmail', 'youtube', 'claude', 'chatgpt', 'excel', 'notion', 'calendar', 'notes', 'photos', 'maps', 'spotify', 'telegram', 'tiktok', 'settings'];
const DOCK = ['phone', 'safari', 'messages', 'camera'];
const screenFor = n => { const k = OPENS[n] || n; return k === 'whatsapp' ? whatsapp : k === 'claude' ? claude : MORE[k] || null; };
const label = n => LABEL[n] || n.charAt(0).toUpperCase() + n.slice(1);

export default {
  name: 'home', dark: true, accent: '#7C8CFF',
  // testo grande negli zoom: vale se lo supporta l'app che si apre (st.ts passa allo schermo aperto)
  textScaleOf: st => !!st.target?.textScale,
  prepare(c, s, r, st) {
    st.open = iconName(r.open || 'whatsapp');
    st.apps = (r.apps || APPS).map(iconName).slice(0, 16); st.dock = (r.dock || DOCK).map(iconName).slice(0, 4);
    if (!st.apps.includes(st.open) && !st.dock.includes(st.open)) st.apps[1] = st.open;
    st.tTap = ev(st, r.tap, 0.25); st.tOpen = st.tTap + 0.12; st.tFull = st.tOpen + 0.45;
    c.sfx('click', st.tTap, 0.9); c.sfx('swoosh', st.tOpen, 0.6);
    st.target = r.then === false ? null : screenFor(st.open);
    if (st.target) {
      st.sub = { ...st, t0: st.tFull, clock: st.clock };
      // testo senza "type": la digitazione dell'app aperta parte dopo l'apertura
      if (!r.type && st.sub.typeA != null && st.sub.typeA < st.tFull + 0.5) { const d = st.tFull + 0.6 - st.sub.typeA; for (const k of ['typeA', 'typeB', 'send', 'kbIn', 'replyA', 'replyB']) if (st.sub[k] != null) st.sub[k] += d; }
      st.target.prepare?.(c, s, r, st.sub);
    }
  },
  draw(x, w, h, t, st) {
    const zk = eio(lin(t, st.tOpen, st.tFull));
    if (t < st.tFull + 0.25) homeScreen(x, w, h, t, st, zk);
    // icona che si ingrandisce fino a tutto schermo
    if (t >= st.tOpen) {
      const p = pos(st, st.open, w, h); const S = 112;
      const X0 = p[0] - S / 2, Y0 = p[1] - S / 2;
      const X = mix(X0, 0, zk), Y = mix(Y0, 0, zk), W = mix(S, w, zk), H = mix(S, h, zk), R = mix(S * 0.225, 70, zk);
      const I = ICONS[st.open]; const bg = Array.isArray(I.bg) ? I.bg : [I.bg, I.bg];
      x.save(); const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); x.fillStyle = g; rr(x, X, Y, W, H, R); x.fill(); x.clip();
      const isz = mix(S, 200, eout(zk)); drawIcon(x, st.open, X + W / 2, Y + H / 2, isz, 0.225); x.restore();
    }
    if (t >= st.tFull) {
      const a = eout(lin(t, st.tFull, st.tFull + 0.25));
      if (st.target) { st.sub.ts = st.ts; x.save(); x.globalAlpha = a; st.target.draw(x, w, h, t, st.sub); x.restore(); st.focusRect = st.sub.focusRect; }
    }
  },
};

function pos(st, n, w, h) {
  const di = st.dock.indexOf(n); if (di >= 0) return [90 + di * 140, h - 128];
  const i = Math.max(0, st.apps.indexOf(n)); const slot = i < 4 ? [2 + (i % 2), Math.floor(i / 2)] : [(i - 4) % 4, 2 + Math.floor((i - 4) / 4)];
  return [90 + slot[0] * 140, 196 + slot[1] * 170];
}
function homeScreen(x, w, h, t, st, zk) {
  const g = x.createLinearGradient(0, 0, w * 0.3, h); g.addColorStop(0, '#243B8F'); g.addColorStop(0.5, '#7D4BB5'); g.addColorStop(1, '#F29A7B'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const blob = (cx, cy, r, col) => { const gg = x.createRadialGradient(cx, cy, 0, cx, cy, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
  blob(470, 380, 360, 'rgba(110,190,255,0.35)'); blob(120, 1050, 380, 'rgba(255,190,120,0.35)');
  x.save(); const sc = 1 + 0.12 * zk; x.translate(w / 2, h / 2); x.scale(sc, sc); x.translate(-w / 2, -h / 2);
  // widget meteo (2x2)
  const wg = x.createLinearGradient(0, 120, 0, 390); wg.addColorStop(0, '#4A90E2'); wg.addColorStop(1, '#2F6FC8'); x.fillStyle = wg; rr(x, 30, 126, 260, 260, 40); x.fill();
  txt(x, 'Milano', 56, 168, '600 24px Inter', '#fff'); txt(x, '12°', 52, 236, '300 76px Inter', '#fff');
  circle(x, 240, 176, 22, '#FFD43B'); txt(x, 'Soleggiato', 56, 316, '600 21px Inter', '#fff'); txt(x, 'Max 14° Min 6°', 56, 346, '500 20px Inter', 'rgba(255,255,255,0.85)');
  txt(x, 'Meteo', 160, 412, '500 20px Inter', '#fff', 'center');
  const press = 1 - 0.1 * Math.sin(Math.PI * lin(t, st.tTap - 0.06, st.tOpen + 0.05));
  st.apps.forEach(n => { const [cx, cy] = pos(st, n, w, h); if (n === st.open && t >= st.tOpen) return;
    const k = n === st.open ? press : 1; x.save(); x.translate(cx, cy); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,0.25)'; x.shadowBlur = 12; x.shadowOffsetY = 4; drawIcon(x, n, 0, 0, 112); x.restore();
    x.save(); x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 4; txt(x, label(n), cx, cy + 82, '500 21px Inter', '#fff', 'center'); x.restore(); });
  // ricerca e dock
  x.fillStyle = 'rgba(255,255,255,0.22)'; rr(x, w / 2 - 70, h - 270, 140, 48, 24); x.fill(); G.search(x, w / 2 - 34, h - 246, 22, '#fff', 2.6); txt(x, 'Cerca', w / 2 - 14, h - 245, '600 21px Inter', '#fff');
  x.fillStyle = 'rgba(255,255,255,0.24)'; rr(x, 18, h - 210, w - 36, 164, 52); x.fill();
  st.dock.forEach(n => { const [cx, cy] = pos(st, n, w, h); if (n === st.open && t >= st.tOpen) return; const k = n === st.open ? press : 1; x.save(); x.translate(cx, cy); x.scale(k, k); drawIcon(x, n, 0, 0, 112); x.restore(); });
  x.restore();
  // barra di stato
  txt(x, st.clock, 58, 46, '600 26px Inter', '#fff'); x.fillStyle = '#000'; rr(x, w / 2 - 80, 22, 160, 46, 23); x.fill();
  x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) x.fillRect(w - 190 + i * 11, 54 - 8 - i * 5, 7, 8 + i * 5); rr(x, w - 130, 34, 46, 24, 7); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke(); x.fillRect(w - 126, 38, 34, 16);
  const [tx, ty] = pos(st, st.open, w, h); tapFx(x, tx, ty, t, st.tTap, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.7)');
  homeBar(x, w, h, '#fff');
}
