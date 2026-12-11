// Libreria icone. Ogni icona = sfondo (colore o gradiente) + glifo disegnato a mano su canvas 512.
// Sono glifi stilizzati nei colori dei marchi, NON loghi ufficiali.
// Uso: drawIcon(ctx2d, 'gmail', cx, cy, size)   ·   makeIcon3D('gmail', 290) -> THREE.Group
import * as THREE from 'three';
import { rrShape, shapeGeoUV, phys, shade } from './util.js';

const TAU = Math.PI * 2;
let CUR_BG = '#000'; // colore di fondo dell'icona in disegno (per i fori)
// ---------- primitive di disegno (coordinate 0..512, centro 256) ----------
const P = {
  st(x, w = 30, c = '#fff') { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; },
  line(x, pts) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); },
  poly(x, pts, c = '#fff') { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); },
  circ(x, cx, cy, r, c = '#fff') { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); },
  ring(x, cx, cy, r, w = 30, c = '#fff') { P.st(x, w, c); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); },
  rect(x, X, Y, w, h, r, c = '#fff') { x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); },
  srect(x, X, Y, w, h, r, lw = 30, c = '#fff') { P.st(x, lw, c); x.beginPath(); x.roundRect(X, Y, w, h, r); x.stroke(); },
  text(x, s, cx, cy, size, c = '#fff', font = 'Montserrat', weight = 900) { x.fillStyle = c; x.font = `${weight} ${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); },
};

// tessera con lettera (stile suite da ufficio): foglio chiaro dietro, tessera scura con lettera davanti
function letterTile(letter, dark, lines = 'grid') {
  return x => {
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.roundRect(250, 120, 170, 272, 18); x.fill();
    P.st(x, 6, 'rgba(255,255,255,0.55)');
    if (lines === 'grid') { for (let i = 1; i < 4; i++) P.line(x, [[250, 120 + i * 68], [420, 120 + i * 68]]); P.line(x, [[335, 120], [335, 392]]); }
    else if (lines === 'text') { for (let i = 0; i < 5; i++) P.line(x, [[330, 160 + i * 48], [395, 160 + i * 48]]); }
    else if (lines === 'slide') { x.beginPath(); x.arc(355, 256, 56, -Math.PI / 2, Math.PI); x.lineTo(355, 256); x.closePath(); x.stroke(); }
    else if (lines === 'mail') { P.line(x, [[250, 150], [335, 230], [420, 150]]); }
    P.rect(x, 90, 150, 220, 212, 22, dark); P.text(x, letter, 200, 262, 190);
  };
}
function envelope(x, c = '#fff', inner = null) {
  P.rect(x, 106, 156, 300, 210, 34, c);
  P.st(x, 26, inner || 'rgba(0,0,0,0.18)'); P.line(x, [[130, 186], [256, 286], [382, 186]]);
}
function bubble(x, c = '#fff', cx = 256, cy = 246, r = 150) {
  x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, Math.PI * 0.72, Math.PI * 0.62 + TAU - 0.001, false); x.lineTo(cx - 148, cy + 164); x.closePath(); x.fill();
}
function sparkGlyph(x, cx, cy, r, col = '#fff', n = 10) {
  P.st(x, r * 0.17, col);
  for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; const l = r * (i % 2 ? 0.78 : 1); P.line(x, [[cx + Math.cos(a) * r * 0.12, cy + Math.sin(a) * r * 0.12], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]]); }
}
function star4(x, cx, cy, r, c = '#fff') {
  x.fillStyle = c; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; const rr = i % 2 ? r * 0.28 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill();
}
function gear(x, cx, cy, r, c = '#fff', hole = 'rgba(0,0,0,0)') {
  x.fillStyle = c; x.beginPath(); const n = 8;
  for (let i = 0; i < n * 4; i++) { const a = i * TAU / (n * 4); const rr = (i % 4 < 2) ? r : r * 0.78; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill(); P.circ(x, cx, cy, r * 0.36, hole === 'rgba(0,0,0,0)' ? CUR_BG : hole);
}
function person(x, cx, cy, s, c = '#fff') { P.circ(x, cx, cy - s * 0.42, s * 0.3, c); x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy + s * 0.5, s * 0.58, s * 0.42, 0, Math.PI, 0); x.fill(); }
function play(x, cx, cy, s, c = '#fff') { P.poly(x, [[cx - s * 0.4, cy - s * 0.5], [cx + s * 0.55, cy], [cx - s * 0.4, cy + s * 0.5]], c); }
function heart(x, cx, cy, s, c = '#fff') {
  x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy + s * 0.55);
  x.bezierCurveTo(cx - s * 1.1, cy - s * 0.2, cx - s * 0.5, cy - s * 0.95, cx, cy - s * 0.35);
  x.bezierCurveTo(cx + s * 0.5, cy - s * 0.95, cx + s * 1.1, cy - s * 0.2, cx, cy + s * 0.55); x.fill();
}
function bolt(x, c = '#fff') { P.poly(x, [[290, 90], [150, 280], [250, 280], [215, 422], [362, 220], [262, 220]], c); }

// ---------- catalogo ----------
// bg: colore o [colore alto, colore basso]; g: disegna il glifo
export const ICONS = {
  // --- marchi (stilizzati) ---
  whatsapp: { bg: ['#5BE584', '#1FAF55'], body: 0x25D366, g: x => { P.st(x, 34); x.beginPath(); x.arc(256, 246, 150, Math.PI * 0.72, Math.PI * 0.62 + TAU - 0.001, false); x.lineTo(108, 410); x.closePath(); x.stroke(); P.text(x, '…', 256, 226, 150, '#fff', 'Inter'); } },
  excel: { bg: ['#2BA866', '#137A42'], body: 0x1D8A4E, g: letterTile('X', '#0b5e30') },
  sheets: { bg: ['#34C27A', '#179457'], g: x => { P.rect(x, 146, 96, 220, 320, 26); x.fillStyle = '#179457'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { x.beginPath(); x.roundRect(178 + c * 82, 220 + r * 52, 70, 38, 6); x.fill(); } } },
  word: { bg: ['#4C8DF6', '#1E5BC6'], g: letterTile('W', '#173f8f', 'text') },
  docs: { bg: ['#5A9BFF', '#2A6CE0'], g: x => { P.rect(x, 146, 96, 220, 320, 26); P.st(x, 18, '#2A6CE0'); for (let i = 0; i < 5; i++) P.line(x, [[186, 190 + i * 44], [i === 4 ? 270 : 326, 190 + i * 44]]); } },
  powerpoint: { bg: ['#FF8A5B', '#D9480F'], g: letterTile('P', '#a8360b', 'slide') },
  outlook: { bg: ['#3BA4F5', '#0B6CC9'], g: letterTile('O', '#08508f', 'mail') },
  gmail: { bg: ['#FFFFFF', '#ECEFF3'], g: x => { P.rect(x, 106, 150, 300, 220, 30, '#fff'); P.st(x, 40, '#EA4335'); P.line(x, [[130, 350], [130, 184], [256, 282], [382, 184], [382, 350]]); P.st(x, 40, '#4285F4'); P.line(x, [[130, 350], [130, 260]]); P.st(x, 40, '#34A853'); P.line(x, [[382, 350], [382, 260]]); } },
  calendar: { bg: ['#FFFFFF', '#EEF0F4'], g: x => { P.rect(x, 0, 0, 512, 150, 0, '#FF3B30'); P.text(x, 'GIO', 256, 84, 70, '#fff', 'Inter', 800); P.text(x, '17', 256, 320, 230, '#1c1c1e', 'Inter', 300); } },
  drive: { bg: ['#FFFFFF', '#EEF0F4'], g: x => { P.poly(x, [[200, 120], [312, 120], [430, 330], [374, 400]], '#FFC107'); P.poly(x, [[200, 120], [256, 222], [138, 420], [82, 330]], '#1FA463'); P.poly(x, [[138, 420], [196, 330], [430, 330], [374, 420]], '#4688F4'); } },
  notion: { bg: ['#FFFFFF', '#F1F1EF'], g: x => { P.srect(x, 130, 110, 252, 292, 24, 20, '#111'); P.text(x, 'N', 256, 262, 210, '#111', 'Lora', 500); } },
  slack: { bg: ['#FFFFFF', '#F1EEF3'], g: x => { const cs = ['#36C5F0', '#2EB67D', '#ECB22E', '#E01E5A']; cs.forEach((col, i) => { x.save(); x.translate(256, 256); x.rotate(i * Math.PI / 2); x.fillStyle = col; x.beginPath(); x.roundRect(-82, -170, 64, 150, 32); x.fill(); x.beginPath(); x.roundRect(-170, -82, 88, 64, [32, 0, 0, 32]); x.fill(); x.restore(); }); } },
  telegram: { bg: ['#4FC3F7', '#1E88E5'], g: x => { P.poly(x, [[100, 250], [400, 130], [350, 400], [250, 330]]); P.poly(x, [[400, 130], [210, 300], [230, 400], [250, 330]], 'rgba(200,225,245,1)'); } },
  instagram: { bg: ['#FEDA75', '#D62976'], grad: ['#FEDA75', '#FA7E1E', '#D62976', '#962FBF', '#4F5BD5'], g: x => { P.srect(x, 116, 116, 280, 280, 84, 32); P.ring(x, 256, 256, 66, 32); P.circ(x, 340, 172, 20); } },
  youtube: { bg: ['#FF3B3B', '#CC0000'], g: x => { P.rect(x, 96, 146, 320, 220, 60); play(x, 266, 256, 120, '#E00000'); } },
  tiktok: { bg: ['#1a1a1a', '#000000'], g: x => { const n = (dx, dy, c) => { P.st(x, 40, c); P.line(x, [[290 + dx, 110 + dy], [290 + dx, 330 + dy]]); P.ring(x, 222 + dx, 330 + dy, 68, 40, c); x.beginPath(); x.moveTo(290 + dx, 110 + dy); x.quadraticCurveTo(310 + dx, 190 + dy, 390 + dx, 196 + dy); x.stroke(); }; x.globalCompositeOperation = 'lighter'; n(-10, -8, '#25F4EE'); n(10, 8, '#FE2C55'); x.globalCompositeOperation = 'source-over'; n(0, 0, '#fff'); } },
  claude: { bg: ['#E58D6E', '#C8613F'], body: 0xD97757, g: x => sparkGlyph(x, 256, 256, 170) },
  chatgpt: { bg: ['#2A2A2A', '#0E0E0E'], g: x => { P.st(x, 28); for (let i = 0; i < 6; i++) { x.save(); x.translate(256, 256); x.rotate(i * TAU / 6); x.beginPath(); x.roundRect(-46, -150, 92, 170, 46); x.stroke(); x.restore(); } } },
  gemini: { bg: ['#1F2A44', '#0B1020'], g: x => { const gr = x.createLinearGradient(120, 120, 400, 400); gr.addColorStop(0, '#4FA3FF'); gr.addColorStop(1, '#C084FC'); star4(x, 256, 256, 180, gr); } },
  ai: { bg: ['#A78BFA', '#6D28D9'], g: x => { star4(x, 230, 280, 150); star4(x, 360, 150, 70); } },
  zapier: { bg: ['#FF7A3D', '#E25400'], g: x => { P.st(x, 46); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; P.line(x, [[256 - Math.cos(a) * 150, 256 - Math.sin(a) * 150], [256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150]]); } } },
  make: { bg: ['#B06CF5', '#6A1BB5'], g: x => { P.st(x, 40); P.line(x, [[130, 380], [190, 140]]); P.line(x, [[230, 380], [300, 140]]); P.line(x, [[340, 380], [390, 140]]); } },
  shopify: { bg: ['#95BF47', '#5E8E3E'], g: x => { P.poly(x, [[150, 170], [362, 170], [390, 420], [122, 420]]); P.st(x, 26); x.beginPath(); x.arc(256, 172, 62, Math.PI, 0); x.stroke(); P.text(x, 'S', 256, 310, 140, '#5E8E3E'); } },
  stripe: { bg: ['#8B8CFF', '#5433FF'], g: x => P.text(x, 'S', 256, 266, 300, '#fff', 'Inter', 800) },
  paypal: { bg: ['#2E9BFF', '#003087'], g: x => { P.text(x, 'P', 236, 266, 300, 'rgba(255,255,255,0.45)', 'Inter', 900); P.text(x, 'P', 272, 246, 300, '#fff', 'Inter', 900); } },
  canva: { bg: ['#4FD1E8', '#7D2AE8'], g: x => P.text(x, 'C', 256, 262, 290, '#fff', 'Lora', 500) },
  figma: { bg: ['#2C2C2C', '#111111'], g: x => { const c = [['#F24E1E', 206, 140], ['#FF7262', 306, 140], ['#A259FF', 206, 250], ['#1ABCFE', 306, 250], ['#0ACF83', 206, 360]]; c.forEach(([col, a, b], i) => { if (i === 3) P.circ(x, a, b, 52, col); else P.rect(x, a - 52, b - 52, 104, 104, i === 4 ? [0, 52, 52, 52] : 52, col); }); } },
  trello: { bg: ['#2D8CFF', '#0052CC'], g: x => { P.srect(x, 110, 110, 292, 292, 46, 0); P.rect(x, 150, 150, 92, 210, 20); P.rect(x, 270, 150, 92, 130, 20); } },
  github: { bg: ['#2b3137', '#0d1117'], g: x => { P.st(x, 30); P.ring(x, 180, 140, 40, 26); P.ring(x, 180, 372, 40, 26); P.ring(x, 340, 200, 40, 26); P.line(x, [[180, 182], [180, 330]]); x.beginPath(); x.moveTo(340, 242); x.bezierCurveTo(340, 300, 190, 280, 180, 330); x.stroke(); } },
  discord: { bg: ['#7289FF', '#4752C4'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(140, 170); x.quadraticCurveTo(256, 120, 372, 170); x.lineTo(410, 340); x.quadraticCurveTo(256, 410, 102, 340); x.closePath(); x.fill(); P.circ(x, 205, 270, 30, '#4752C4'); P.circ(x, 307, 270, 30, '#4752C4'); } },
  zoom: { bg: ['#4A8CFF', '#0B5CFF'], g: x => { P.rect(x, 100, 170, 220, 172, 36); P.poly(x, [[336, 226], [412, 180], [412, 332], [336, 286]]); } },
  teams: { bg: ['#7B83EB', '#4B53BC'], g: letterTile('T', '#3a3f99', 'text') },
  linkedin: { bg: ['#2D8CDB', '#0A66C2'], g: x => P.text(x, 'in', 256, 270, 250, '#fff', 'Inter', 800) },
  x: { bg: ['#222', '#000'], g: x => { P.st(x, 42); P.line(x, [[150, 130], [362, 382]]); P.line(x, [[362, 130], [150, 382]]); } },
  facebook: { bg: ['#3B8BFF', '#1663D6'], g: x => P.text(x, 'f', 270, 290, 330, '#fff', 'Inter', 800) },
  messages: { bg: ['#6EF07D', '#14B82B'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(256, 240, 170, 136, 0, 0, TAU); x.fill(); P.poly(x, [[120, 360], [170, 300], [210, 340]]); } },
  mail: { bg: ['#4FB2FF', '#1170F2'], g: x => envelope(x, '#fff', '#1170F2') },
  phone: { bg: ['#6EF07D', '#14B82B'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(150, 110); x.quadraticCurveTo(110, 120, 112, 180); x.quadraticCurveTo(130, 300, 220, 380); x.quadraticCurveTo(300, 420, 350, 402); x.quadraticCurveTo(400, 384, 398, 352); x.lineTo(392, 320); x.quadraticCurveTo(388, 300, 360, 292); x.lineTo(318, 280); x.quadraticCurveTo(296, 276, 280, 300); x.lineTo(268, 316); x.quadraticCurveTo(230, 300, 196, 248); x.lineTo(214, 232); x.quadraticCurveTo(234, 214, 228, 192); x.lineTo(214, 146); x.quadraticCurveTo(206, 118, 180, 112); x.closePath(); x.fill(); } },
  facetime: { bg: ['#6EF07D', '#14B82B'], g: x => { P.rect(x, 100, 170, 220, 172, 36); P.poly(x, [[336, 226], [412, 180], [412, 332], [336, 286]]); } },
  notes: { bg: ['#FFFFFF', '#F2F2F2'], g: x => { P.rect(x, 0, 0, 512, 120, 0, '#FFD60A'); P.st(x, 8, '#d1d1d6'); for (let i = 0; i < 6; i++) P.line(x, [[60, 190 + i * 50], [452, 190 + i * 50]]); } },
  photos: { bg: ['#FFFFFF', '#F2F2F2'], g: x => { const c = ['#FF9500', '#FFCC00', '#34C759', '#5AC8FA', '#007AFF', '#AF52DE', '#FF2D55', '#FF3B30']; x.globalCompositeOperation = 'multiply'; c.forEach((col, i) => { x.save(); x.translate(256, 256); x.rotate(i * TAU / 8); x.fillStyle = col; x.globalAlpha = 0.85; x.beginPath(); x.ellipse(0, -80, 52, 92, 0, 0, TAU); x.fill(); x.restore(); }); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; } },
  maps: { bg: ['#7EE08A', '#2FB4F5'], g: x => { P.st(x, 40, '#FFD60A'); P.line(x, [[60, 420], [250, 250], [460, 300]]); pin(x, 300, 220, 110, '#FF3B30'); } },
  settings: { bg: ['#A1A1A6', '#636366'], g: x => gear(x, 256, 256, 170, '#E5E5EA') },
  appstore: { bg: ['#36C5FF', '#0A84FF'], g: x => { P.st(x, 34); P.line(x, [[200, 120], [330, 360]]); P.line(x, [[312, 120], [182, 360]]); P.line(x, [[120, 300], [392, 300]]); } },
  safari: { bg: ['#FFFFFF', '#E9EEF5'], g: x => { P.ring(x, 256, 256, 170, 18, '#0A84FF'); P.poly(x, [[330, 180], [276, 276], [236, 236]], '#FF3B30'); P.poly(x, [[182, 332], [236, 236], [276, 276]], '#c7c7cc'); } },
  chrome: { bg: ['#FFFFFF', '#EEF0F4'], g: x => { const c = ['#EA4335', '#FBBC05', '#34A853']; c.forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 180, -Math.PI / 2 - Math.PI / 6 + i * TAU / 3, -Math.PI / 2 - Math.PI / 6 + (i + 1) * TAU / 3); x.fill(); }); P.circ(x, 256, 256, 86, '#fff'); P.circ(x, 256, 256, 66, '#4285F4'); } },
  spotify: { bg: ['#222', '#0c0c0c'], g: x => { P.circ(x, 256, 256, 180, '#1ED760'); P.st(x, 30, '#0c0c0c'); [[170, 36], [130, 30], [92, 24]].forEach(([r, w], i) => { x.lineWidth = w; x.beginPath(); x.arc(256, 400 - i * 6, r + 40, Math.PI * 1.25, Math.PI * 1.75); x.stroke(); x.translate(0, 62); }); x.setTransform(1, 0, 0, 1, 0, 0); } },
  netflix: { bg: ['#1a1a1a', '#000'], g: x => { P.rect(x, 170, 110, 56, 300, 4, '#B20710'); P.rect(x, 286, 110, 56, 300, 4, '#B20710'); P.poly(x, [[170, 110], [226, 110], [342, 410], [286, 410]], '#E50914'); } },
  amazon: { bg: ['#232F3E', '#131A22'], g: x => { P.st(x, 30, '#FF9900'); x.beginPath(); x.moveTo(120, 320); x.quadraticCurveTo(256, 400, 392, 320); x.stroke(); P.line(x, [[360, 300], [396, 318], [370, 352]]); P.text(x, 'a', 256, 220, 220, '#fff', 'Inter', 700); } },
  airbnb: { bg: ['#FF5A5F', '#E0484D'], g: x => { P.st(x, 30); x.beginPath(); x.moveTo(256, 140); x.lineTo(140, 360); x.quadraticCurveTo(160, 420, 256, 330); x.quadraticCurveTo(352, 420, 372, 360); x.closePath(); x.stroke(); P.ring(x, 256, 280, 44, 28); } },
  // --- generiche ---
  email: { bg: ['#60A5FA', '#2563EB'], g: x => envelope(x, '#fff', '#2563EB') },
  chat: { bg: ['#34D399', '#059669'], g: x => { bubble(x); P.circ(x, 196, 246, 20, '#059669'); P.circ(x, 256, 246, 20, '#059669'); P.circ(x, 316, 246, 20, '#059669'); } },
  folder: { bg: ['#60C5FF', '#1E90FF'], g: x => { P.rect(x, 96, 140, 150, 80, 22, '#D6EEFF'); P.rect(x, 96, 176, 320, 210, 28, '#fff'); } },
  file: { bg: ['#94A3B8', '#475569'], g: x => { P.poly(x, [[146, 96], [310, 96], [366, 152], [366, 416], [146, 416]]); P.poly(x, [[310, 96], [310, 152], [366, 152]], '#cbd5e1'); } },
  pdf: { bg: ['#F87171', '#DC2626'], g: x => { P.rect(x, 136, 96, 240, 320, 26); P.text(x, 'PDF', 256, 300, 88, '#DC2626', 'Inter', 900); } },
  image: { bg: ['#F472B6', '#DB2777'], g: x => { P.rect(x, 96, 126, 320, 260, 30); P.poly(x, [[126, 356], [216, 246], [286, 326], [326, 286], [386, 356]], '#DB2777'); P.circ(x, 330, 196, 30, '#DB2777'); } },
  video: { bg: ['#FB7185', '#E11D48'], g: x => { P.rect(x, 90, 166, 236, 180, 34); P.poly(x, [[342, 224], [422, 176], [422, 336], [342, 288]]); } },
  chart: { bg: ['#34D399', '#0D9488'], g: x => { [[120, 300, 70], [210, 220, 150], [300, 260, 110], [390, 140, 230]].forEach(([cx, y, h]) => P.rect(x, cx - 32, 400 - h, 64, h, 14)); } },
  trend: { bg: ['#4ADE80', '#16A34A'], g: x => { P.st(x, 36); P.line(x, [[100, 370], [210, 260], [290, 320], [410, 170]]); P.line(x, [[330, 160], [414, 166], [408, 250]]); } },
  pie: { bg: ['#FBBF24', '#D97706'], g: x => { P.circ(x, 246, 266, 150, 'rgba(255,255,255,0.45)'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(266, 246); x.arc(266, 246, 150, -Math.PI / 2, 0.4); x.closePath(); x.fill(); } },
  database: { bg: ['#818CF8', '#4F46E5'], g: x => { for (let i = 2; i >= 0; i--) { P.rect(x, 136, 150 + i * 80, 240, 100, 0); x.fillStyle = i ? '#e0e7ff' : '#fff'; x.beginPath(); x.ellipse(256, 150 + i * 80, 120, 40, 0, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.ellipse(256, 410, 120, 40, 0, 0, Math.PI); x.fill(); } },
  code: { bg: ['#334155', '#0F172A'], g: x => { P.st(x, 34, '#7DD3FC'); P.line(x, [[190, 160], [100, 256], [190, 352]]); P.line(x, [[322, 160], [412, 256], [322, 352]]); P.st(x, 30, '#F0ABFC'); P.line(x, [[286, 130], [226, 382]]); } },
  terminal: { bg: ['#27272A', '#09090B'], g: x => { P.st(x, 34, '#4ADE80'); P.line(x, [[130, 170], [220, 256], [130, 342]]); P.line(x, [[250, 352], [380, 352]]); } },
  globe: { bg: ['#38BDF8', '#0369A1'], g: x => { P.ring(x, 256, 256, 160, 24); P.st(x, 20); x.beginPath(); x.ellipse(256, 256, 70, 160, 0, 0, TAU); x.stroke(); P.line(x, [[96, 256], [416, 256]]); x.beginPath(); x.ellipse(256, 256, 150, 60, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); x.beginPath(); x.ellipse(256, 256, 150, 60, 0, Math.PI * 0.08, Math.PI * 0.92); x.stroke(); } },
  lock: { bg: ['#FBBF24', '#B45309'], g: x => { P.st(x, 34); x.beginPath(); x.arc(256, 210, 78, Math.PI, 0); x.lineTo(334, 250); x.moveTo(178, 250); x.lineTo(178, 210); x.stroke(); P.rect(x, 136, 236, 240, 180, 30); P.circ(x, 256, 310, 24, '#B45309'); } },
  shield: { bg: ['#34D399', '#047857'], g: x => { P.poly(x, [[256, 96], [396, 150], [380, 300], [256, 420], [132, 300], [116, 150]]); P.st(x, 30, '#047857'); P.line(x, [[196, 262], [240, 306], [320, 216]]); } },
  key: { bg: ['#FCD34D', '#D97706'], g: x => { P.ring(x, 190, 200, 70, 34); P.st(x, 34); P.line(x, [[240, 250], [390, 400]]); P.line(x, [[330, 340], [370, 300]]); P.line(x, [[364, 374], [396, 342]]); } },
  bell: { bg: ['#FB923C', '#EA580C'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(120, 350); x.quadraticCurveTo(160, 320, 160, 230); x.quadraticCurveTo(160, 130, 256, 120); x.quadraticCurveTo(352, 130, 352, 230); x.quadraticCurveTo(352, 320, 392, 350); x.closePath(); x.fill(); P.circ(x, 256, 384, 36); } },
  dollar: { bg: ['#4ADE80', '#15803D'], g: x => P.text(x, '$', 256, 262, 320, '#fff', 'Inter', 800) },
  euro: { bg: ['#4ADE80', '#15803D'], g: x => P.text(x, '€', 256, 262, 300, '#fff', 'Inter', 800) },
  money: { bg: ['#86EFAC', '#16A34A'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(200, 170); x.quadraticCurveTo(110, 260, 130, 360); x.quadraticCurveTo(256, 430, 382, 360); x.quadraticCurveTo(402, 260, 312, 170); x.closePath(); x.fill(); P.rect(x, 200, 120, 112, 46, 16); P.text(x, '$', 256, 300, 140, '#16A34A', 'Inter', 900); } },
  card: { bg: ['#818CF8', '#3730A3'], g: x => { P.rect(x, 86, 146, 340, 220, 30); P.rect(x, 86, 192, 340, 46, 0, '#3730A3'); P.rect(x, 116, 290, 110, 28, 10, '#c7d2fe'); } },
  cart: { bg: ['#F59E0B', '#C2410C'], g: x => { P.st(x, 30); P.line(x, [[96, 140], [150, 140], [196, 320], [380, 320], [410, 190], [170, 190]]); P.circ(x, 210, 380, 28); P.circ(x, 360, 380, 28); } },
  bag: { bg: ['#F472B6', '#BE185D'], g: x => { P.rect(x, 130, 180, 252, 230, 30); P.st(x, 26); x.beginPath(); x.arc(256, 190, 66, Math.PI, 0); x.stroke(); } },
  tag: { bg: ['#F87171', '#B91C1C'], g: x => { P.poly(x, [[256, 100], [412, 100], [412, 256], [230, 438], [74, 282]]); P.circ(x, 350, 162, 28, '#B91C1C'); } },
  user: { bg: ['#60A5FA', '#1D4ED8'], g: x => person(x, 256, 270, 210) },
  users: { bg: ['#60A5FA', '#1D4ED8'], g: x => { person(x, 330, 260, 160, 'rgba(255,255,255,0.6)'); person(x, 210, 290, 190); } },
  gear: { bg: ['#94A3B8', '#334155'], g: x => gear(x, 256, 256, 170) },
  link: { bg: ['#22D3EE', '#0E7490'], g: x => { P.st(x, 38); x.save(); x.translate(256, 256); x.rotate(-Math.PI / 4); x.beginPath(); x.roundRect(-160, -54, 180, 108, 54); x.stroke(); x.beginPath(); x.roundRect(-20, -54, 180, 108, 54); x.stroke(); x.restore(); } },
  cloud: { bg: ['#7DD3FC', '#0284C7'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(196, 290, 80, 0, TAU); x.arc(286, 240, 110, 0, TAU); x.arc(360, 300, 70, 0, TAU); x.fill(); P.rect(x, 116, 290, 314, 80, 40); } },
  upload: { bg: ['#7DD3FC', '#0284C7'], g: x => { P.st(x, 38); P.line(x, [[256, 360], [256, 140]]); P.line(x, [[170, 220], [256, 134], [342, 220]]); P.line(x, [[130, 400], [382, 400]]); } },
  download: { bg: ['#34D399', '#047857'], g: x => { P.st(x, 38); P.line(x, [[256, 120], [256, 340]]); P.line(x, [[170, 260], [256, 346], [342, 260]]); P.line(x, [[130, 400], [382, 400]]); } },
  search: { bg: ['#A78BFA', '#6D28D9'], g: x => { P.ring(x, 226, 226, 100, 38); P.st(x, 46); P.line(x, [[300, 300], [396, 396]]); } },
  play: { bg: ['#F87171', '#DC2626'], g: x => play(x, 270, 256, 260) },
  mic: { bg: ['#F472B6', '#9D174D'], g: x => { P.rect(x, 196, 96, 120, 210, 60); P.st(x, 26); x.beginPath(); x.arc(256, 246, 110, 0, Math.PI); x.stroke(); P.line(x, [[256, 356], [256, 416]]); } },
  camera: { bg: ['#71717A', '#27272A'], g: x => { P.rect(x, 96, 166, 320, 230, 40); P.rect(x, 196, 130, 120, 60, 16); P.circ(x, 256, 280, 76, '#27272A'); P.circ(x, 256, 280, 50, '#71717A'); } },
  star: { bg: ['#FDE047', '#EAB308'], g: x => { x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 72 : 170; x.lineTo(256 + Math.cos(a) * r, 266 + Math.sin(a) * r); } x.closePath(); x.fill(); } },
  heart: { bg: ['#FB7185', '#E11D48'], g: x => heart(x, 256, 270, 190) },
  rocket: { bg: ['#818CF8', '#4338CA'], g: x => { x.save(); x.translate(256, 256); x.rotate(Math.PI / 4); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -190); x.quadraticCurveTo(80, -100, 64, 90); x.lineTo(-64, 90); x.quadraticCurveTo(-80, -100, 0, -190); x.fill(); P.circ(x, 0, -50, 30, '#4338CA'); P.poly(x, [[-64, 30], [-120, 110], [-64, 90]]); P.poly(x, [[64, 30], [120, 110], [64, 90]]); P.poly(x, [[-36, 100], [0, 180], [36, 100]], '#FDBA74'); x.restore(); } },
  lightning: { bg: ['#FACC15', '#CA8A04'], g: x => bolt(x) },
  laser: { bg: ['#FF7A45', '#D2261C'], g: x => laserGlyph(x) },
  clock: { bg: ['#F1F5F9', '#CBD5E1'], g: x => { P.circ(x, 256, 256, 170, '#fff'); P.ring(x, 256, 256, 170, 16, '#0F172A'); P.st(x, 22, '#0F172A'); P.line(x, [[256, 256], [256, 150]]); P.line(x, [[256, 256], [330, 300]]); P.circ(x, 256, 256, 16, '#F97316'); } },
  timer: { bg: ['#FB923C', '#C2410C'], g: x => { P.ring(x, 256, 280, 140, 32); P.rect(x, 216, 90, 80, 36, 12); P.st(x, 30); P.line(x, [[256, 280], [256, 196]]); } },
  robot: { bg: ['#94A3B8', '#475569'], g: x => { P.rect(x, 116, 170, 280, 220, 50); P.st(x, 20); P.line(x, [[256, 170], [256, 110]]); P.circ(x, 256, 100, 24); P.circ(x, 200, 270, 30, '#475569'); P.circ(x, 312, 270, 30, '#475569'); P.rect(x, 206, 330, 100, 20, 10, '#475569'); } },
  brain: { bg: ['#F0ABFC', '#A21CAF'], g: x => { x.fillStyle = '#fff'; [[200, 190, 80], [300, 190, 80], [170, 290, 80], [330, 290, 80], [250, 330, 80], [250, 230, 90]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }); P.st(x, 14, '#A21CAF'); P.line(x, [[256, 130], [256, 400]]); } },
  sparkles: { bg: ['#C084FC', '#7C3AED'], g: x => { star4(x, 220, 290, 150); star4(x, 360, 150, 66); star4(x, 380, 360, 46); } },
  wand: { bg: ['#C084FC', '#7C3AED'], g: x => { P.st(x, 34); P.line(x, [[130, 400], [330, 200]]); star4(x, 360, 170, 90); } },
  bulb: { bg: ['#FDE047', '#CA8A04'], g: x => { P.circ(x, 256, 216, 120); P.rect(x, 196, 290, 120, 70, 10); P.rect(x, 206, 370, 100, 26, 12); P.rect(x, 226, 404, 60, 22, 11); } },
  target: { bg: ['#F87171', '#B91C1C'], g: x => { P.ring(x, 256, 256, 160, 30); P.ring(x, 256, 256, 96, 30); P.circ(x, 256, 256, 36); } },
  trophy: { bg: ['#FCD34D', '#B45309'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(156, 110); x.lineTo(356, 110); x.lineTo(346, 220); x.quadraticCurveTo(256, 330, 166, 220); x.closePath(); x.fill(); P.st(x, 26); x.beginPath(); x.arc(156, 170, 50, Math.PI * 0.5, Math.PI * 1.5); x.stroke(); x.beginPath(); x.arc(356, 170, 50, -Math.PI * 0.5, Math.PI * 0.5); x.stroke(); P.rect(x, 236, 280, 40, 70, 6); P.rect(x, 180, 350, 152, 50, 12); } },
  check: { bg: ['#4ADE80', '#15803D'], g: x => { P.st(x, 52); P.line(x, [[140, 262], [222, 344], [376, 180]]); } },
  cross: { bg: ['#F87171', '#B91C1C'], g: x => { P.st(x, 52); P.line(x, [[160, 160], [352, 352]]); P.line(x, [[352, 160], [160, 352]]); } },
  warning: { bg: ['#FBBF24', '#D97706'], g: x => { P.poly(x, [[256, 100], [420, 400], [92, 400]]); P.rect(x, 238, 190, 36, 120, 18, '#D97706'); P.circ(x, 256, 350, 22, '#D97706'); } },
  info: { bg: ['#60A5FA', '#1D4ED8'], g: x => { P.circ(x, 256, 150, 34); P.rect(x, 222, 220, 68, 200, 30); } },
  home: { bg: ['#60A5FA', '#1D4ED8'], g: x => { P.poly(x, [[256, 100], [420, 250], [92, 250]]); P.rect(x, 136, 240, 240, 170, 10); P.rect(x, 226, 310, 60, 100, 8, '#1D4ED8'); } },
  pin: { bg: ['#F87171', '#B91C1C'], g: x => pin(x, 256, 230, 160, '#fff', '#B91C1C') },
  send: { bg: ['#38BDF8', '#0369A1'], g: x => { P.poly(x, [[100, 250], [410, 120], [300, 410], [250, 300]]); } },
  wifi: { bg: ['#60A5FA', '#1D4ED8'], g: x => { P.st(x, 34); [190, 130, 70].forEach(r => { x.beginPath(); x.arc(256, 390, r, Math.PI * 1.25, Math.PI * 1.75); x.stroke(); }); P.circ(x, 256, 380, 24); } },
  battery: { bg: ['#4ADE80', '#15803D'], g: x => { P.srect(x, 96, 186, 290, 150, 30, 26); P.rect(x, 396, 226, 30, 70, 10); P.rect(x, 126, 216, 180, 90, 12); } },
  calendar2: { bg: ['#F87171', '#B91C1C'], g: x => { P.rect(x, 106, 130, 300, 280, 34); P.rect(x, 106, 130, 300, 70, [34, 34, 0, 0], '#7f1d1d'); x.fillStyle = '#B91C1C'; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { x.beginPath(); x.roundRect(136 + c * 64, 226 + r * 58, 44, 38, 8); x.fill(); } } },
  list: { bg: ['#94A3B8', '#334155'], g: x => { for (let i = 0; i < 3; i++) { P.circ(x, 140, 160 + i * 96, 24); P.rect(x, 190, 140 + i * 96, 220, 40, 20); } } },
  checklist: { bg: ['#34D399', '#047857'], g: x => { for (let i = 0; i < 3; i++) { P.st(x, 22); P.line(x, [[110, 160 + i * 96], [140, 188 + i * 96], [186, 136 + i * 96]]); P.rect(x, 216, 146 + i * 96, 200, 36, 18); } } },
  doc: { bg: ['#60A5FA', '#1D4ED8'], g: x => { P.rect(x, 136, 96, 240, 320, 26); P.st(x, 18, '#1D4ED8'); for (let i = 0; i < 5; i++) P.line(x, [[176, 170 + i * 50], [i === 4 ? 260 : 336, 170 + i * 50]]); } },
  table: { bg: ['#34D399', '#047857'], g: x => { P.rect(x, 96, 126, 320, 260, 26); P.st(x, 12, '#047857'); for (let i = 1; i < 4; i++) P.line(x, [[96, 126 + i * 65], [416, 126 + i * 65]]); P.line(x, [[202, 126], [202, 386]]); P.line(x, [[309, 126], [309, 386]]); P.rect(x, 96, 126, 320, 65, [26, 26, 0, 0], '#d1fae5'); } },
  api: { bg: ['#6366F1', '#3730A3'], g: x => { P.text(x, '{ }', 256, 256, 210, '#fff', 'Inter', 800); } },
  webhook: { bg: ['#F472B6', '#9D174D'], g: x => { P.ring(x, 256, 150, 56, 28); P.ring(x, 150, 340, 56, 28); P.ring(x, 362, 340, 56, 28); P.st(x, 22); P.line(x, [[230, 200], [180, 290]]); P.line(x, [[206, 340], [306, 340]]); P.line(x, [[282, 200], [334, 290]]); } },
  flow: { bg: ['#A78BFA', '#5B21B6'], g: x => { P.rect(x, 96, 110, 120, 90, 20); P.rect(x, 296, 210, 120, 90, 20); P.rect(x, 96, 310, 120, 90, 20); P.st(x, 16); P.line(x, [[216, 155], [256, 155], [256, 255], [296, 255]]); P.line(x, [[256, 255], [256, 355], [216, 355]]); } },
  qr: { bg: ['#F1F5F9', '#CBD5E1'], g: x => { const r = rng0(7); x.fillStyle = '#0F172A'; for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (r() > 0.5) x.fillRect(96 + i * 29, 96 + j * 29, 29, 29); [[96, 96], [329, 96], [96, 329]].forEach(([a, b]) => { x.fillStyle = '#F1F5F9'; x.fillRect(a - 4, b - 4, 95, 95); P.srect(x, a + 6, b + 6, 75, 75, 10, 14, '#0F172A'); P.rect(x, a + 26, b + 26, 35, 35, 6, '#0F172A'); }); } },
  fire: { bg: ['#FB923C', '#DC2626'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(256, 90); x.bezierCurveTo(380, 210, 400, 300, 340, 380); x.quadraticCurveTo(256, 440, 172, 380); x.bezierCurveTo(112, 300, 150, 230, 200, 190); x.quadraticCurveTo(210, 260, 250, 270); x.quadraticCurveTo(220, 170, 256, 90); x.fill(); } },
  eye: { bg: ['#38BDF8', '#0369A1'], g: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(80, 256); x.quadraticCurveTo(256, 90, 432, 256); x.quadraticCurveTo(256, 422, 80, 256); x.fill(); P.circ(x, 256, 256, 70, '#0369A1'); P.circ(x, 256, 256, 30, '#fff'); } },
  thumb: { bg: ['#60A5FA', '#1D4ED8'], g: x => { P.rect(x, 110, 230, 70, 170, 14); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(196, 230); x.lineTo(256, 110); x.quadraticCurveTo(300, 110, 290, 180); x.lineTo(280, 220); x.lineTo(390, 220); x.quadraticCurveTo(420, 230, 410, 270); x.lineTo(380, 380); x.quadraticCurveTo(370, 400, 340, 400); x.lineTo(196, 400); x.closePath(); x.fill(); } },
  gift: { bg: ['#F472B6', '#BE185D'], g: x => { P.rect(x, 116, 220, 280, 190, 16); P.rect(x, 96, 170, 320, 70, 16); P.rect(x, 236, 170, 40, 240, 0, '#BE185D'); P.st(x, 24); x.beginPath(); x.ellipse(210, 150, 50, 30, 0.4, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(302, 150, 50, 30, -0.4, 0, TAU); x.stroke(); } },
  graduation: { bg: ['#334155', '#0F172A'], g: x => { P.poly(x, [[256, 120], [440, 210], [256, 300], [72, 210]]); P.rect(x, 156, 240, 200, 110, [0, 0, 60, 60]); P.st(x, 12); P.line(x, [[400, 230], [400, 340]]); } },
  book: { bg: ['#F59E0B', '#B45309'], g: x => { P.poly(x, [[100, 150], [250, 180], [250, 400], [100, 370]]); P.poly(x, [[412, 150], [262, 180], [262, 400], [412, 370]]); } },
  music: { bg: ['#FB7185', '#BE123C'], g: x => { P.st(x, 30); P.line(x, [[200, 360], [200, 140], [380, 110], [380, 330]]); P.circ(x, 166, 362, 46); P.circ(x, 346, 334, 46); } },
  headphones: { bg: ['#A78BFA', '#5B21B6'], g: x => { P.st(x, 30); x.beginPath(); x.arc(256, 280, 150, Math.PI, 0); x.stroke(); P.rect(x, 92, 270, 70, 130, 24); P.rect(x, 350, 270, 70, 130, 24); } },
  laptop: { bg: ['#94A3B8', '#334155'], g: x => { P.srect(x, 126, 136, 260, 180, 16, 26); P.rect(x, 76, 340, 360, 40, 16); } },
  smartphone: { bg: ['#94A3B8', '#334155'], g: x => { P.srect(x, 176, 90, 160, 332, 34, 26); P.rect(x, 226, 110, 60, 16, 8); } },
  printer: { bg: ['#94A3B8', '#334155'], g: x => { P.rect(x, 166, 110, 180, 90, 10); P.rect(x, 96, 190, 320, 150, 30); P.rect(x, 166, 300, 180, 110, 10, '#e2e8f0'); } },
  hourglass: { bg: ['#FBBF24', '#B45309'], g: x => { P.rect(x, 136, 96, 240, 30, 10); P.rect(x, 136, 386, 240, 30, 10); P.poly(x, [[166, 136], [346, 136], [276, 256], [346, 376], [166, 376], [236, 256]]); } },
  percent: { bg: ['#F472B6', '#BE185D'], g: x => P.text(x, '%', 256, 262, 290, '#fff', 'Inter', 800) },
  number1: { bg: ['#FDE047', '#CA8A04'], g: x => P.text(x, '1', 256, 268, 330, '#fff', 'Montserrat', 900) },
  question: { bg: ['#A78BFA', '#5B21B6'], g: x => P.text(x, '?', 256, 268, 320, '#fff', 'Montserrat', 900) },
  exclaim: { bg: ['#F87171', '#B91C1C'], g: x => P.text(x, '!', 256, 268, 320, '#fff', 'Montserrat', 900) },
  plus: { bg: ['#4ADE80', '#15803D'], g: x => { P.st(x, 50); P.line(x, [[256, 130], [256, 382]]); P.line(x, [[130, 256], [382, 256]]); } },
  refresh: { bg: ['#38BDF8', '#0369A1'], g: x => { P.st(x, 34); x.beginPath(); x.arc(256, 256, 130, -0.3, Math.PI * 1.5); x.stroke(); P.poly(x, [[256, 70], [330, 126], [256, 180]]); } },
  sync: { bg: ['#34D399', '#047857'], g: x => { P.st(x, 32); x.beginPath(); x.arc(256, 256, 130, Math.PI * 0.1, Math.PI * 0.9); x.stroke(); x.beginPath(); x.arc(256, 256, 130, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); P.poly(x, [[100, 270], [160, 210], [80, 200]]); P.poly(x, [[412, 242], [352, 302], [432, 312]]); } },
  filter: { bg: ['#94A3B8', '#334155'], g: x => P.poly(x, [[96, 120], [416, 120], [296, 270], [296, 400], [216, 360], [216, 270]]) },
  sun: { bg: ['#FDE047', '#F59E0B'], g: x => { P.circ(x, 256, 256, 90); P.st(x, 28); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; P.line(x, [[256 + Math.cos(a) * 130, 256 + Math.sin(a) * 130], [256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180]]); } } },
  moon: { bg: ['#6366F1', '#312E81'], g: x => { x.save(); x.beginPath(); x.arc(256, 256, 160, 0, TAU); x.clip(); P.circ(x, 256, 256, 160); x.shadowColor = 'transparent'; P.circ(x, 336, 196, 140, '#4744B0'); x.restore(); } },
};
function pin(x, cx, cy, s, c = '#fff', hole = null) {
  x.fillStyle = c; x.beginPath(); x.arc(cx, cy, s * 0.62, Math.PI * 0.85, Math.PI * 0.15); x.lineTo(cx, cy + s * 1.15); x.closePath(); x.fill();
  P.circ(x, cx, cy, s * 0.24, hole || 'rgba(0,0,0,0.25)');
}
// incisore laser: binario, testa con ugello, raggio rosso (anima bianca) sulla lastra, solco inciso e scintille
function laserGlyph(x) {
  P.rect(x, 70, 104, 372, 34, 17, 'rgba(255,255,255,0.5)');                  // binario del portale
  P.rect(x, 172, 80, 168, 120, 26);                                           // testa
  P.st(x, 12, CUR_BG); for (let i = 0; i < 3; i++) P.line(x, [[214 + i * 42, 114], [214 + i * 42, 160]]);   // feritoie
  P.poly(x, [[206, 196], [306, 196], [282, 252], [230, 252]], '#FFE1D6');     // ugello
  P.rect(x, 242, 248, 28, 20, 6, '#FFE1D6');
  P.poly(x, [[70, 372], [442, 372], [470, 430], [42, 430]], 'rgba(255,255,255,0.92)');   // lastra in prospettiva
  P.poly(x, [[42, 430], [470, 430], [470, 446], [42, 446]], 'rgba(255,255,255,0.55)');  // spessore
  x.save(); x.shadowColor = 'transparent';
  P.st(x, 11, '#8A1F14'); x.beginPath(); x.moveTo(112, 414); x.lineTo(176, 404); x.lineTo(206, 412); x.lineTo(256, 398); x.stroke();   // solco inciso
  const gl = x.createRadialGradient(256, 398, 0, 256, 398, 74); gl.addColorStop(0, 'rgba(255,255,255,1)'); gl.addColorStop(0.3, 'rgba(255,236,150,0.9)'); gl.addColorStop(1, 'rgba(255,200,80,0)');
  x.fillStyle = gl; x.beginPath(); x.arc(256, 398, 74, 0, TAU); x.fill();     // bagliore all'impatto
  P.st(x, 40, 'rgba(255,255,255,0.45)'); P.line(x, [[256, 270], [256, 396]]); // alone del raggio
  P.st(x, 22, '#FF1E1E'); P.line(x, [[256, 270], [256, 396]]);                 // raggio rosso
  P.st(x, 7, '#FFE9E6'); P.line(x, [[256, 272], [256, 394]]);                  // anima bianca
  P.st(x, 9, '#FFE066');
  [[-2.5, 96], [-2.1, 80], [-0.7, 88], [-1.05, 70], [-2.85, 62], [-0.3, 58]].forEach(([a, l], i) => {
    P.st(x, i % 2 ? 7 : 9, i % 2 ? '#fff' : '#FFE066');
    P.line(x, [[256 + Math.cos(a) * 26, 396 + Math.sin(a) * 26], [256 + Math.cos(a) * l, 396 + Math.sin(a) * l]]);
  });
  [[176, 330, 7], [344, 338, 6], [318, 300, 5], [196, 296, 5]].forEach(([a, b, r]) => P.circ(x, a, b, r, '#FFE066'));
  x.restore();
}
function rng0(seed) { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// alias comodi (nomi che si dicono a voce)
const ALIAS = { wa: 'whatsapp', xls: 'excel', 'google-sheets': 'sheets', 'google-drive': 'drive', gpt: 'chatgpt', openai: 'chatgpt', ig: 'instagram', yt: 'youtube', twitter: 'x', imessage: 'messages', sms: 'messages', posta: 'mail', soldi: 'money', euro2: 'euro', ok: 'check', errore: 'cross', attenzione: 'warning', idea: 'bulb', automazione: 'flow', n8n: 'flow', incisore: 'laser', incisione: 'laser', engraver: 'laser' };
export const iconName = n => { n = String(n || '').toLowerCase(); return ICONS[n] ? n : (ALIAS[n] && ICONS[ALIAS[n]] ? ALIAS[n] : 'ai'); };
export const iconColor = n => { const I = ICONS[iconName(n)]; return Array.isArray(I.bg) ? I.bg[1] : I.bg; };

// faccia 512x512: gradiente + glifo (raggio angoli relativo)
const _tex = {};
export function iconCanvas(name, withBg = true) {
  const I = ICONS[iconName(name)];
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  if (withBg) {
    let gr;
    if (I.grad) { gr = x.createLinearGradient(0, 512, 512, 0); I.grad.forEach((col, i) => gr.addColorStop(i / (I.grad.length - 1), col)); }
    else if (Array.isArray(I.bg)) { gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, I.bg[0]); gr.addColorStop(1, I.bg[1]); }
    else gr = I.bg;
    x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
    // luce morbida in alto (effetto vetro stile app iOS)
    const hl = x.createLinearGradient(0, 0, 0, 260); hl.addColorStop(0, 'rgba(255,255,255,0.22)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hl; x.fillRect(0, 0, 512, 260);
  }
  CUR_BG = Array.isArray(I.bg) ? I.bg[1] : I.bg;
  x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 18; x.shadowOffsetY = 8; I.g(x); x.restore();
  return c;
}
export function iconTexture(name) {
  const n = iconName(name); if (_tex[n]) return _tex[n];
  const t = new THREE.CanvasTexture(iconCanvas(n)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true;
  return (_tex[n] = t);
}
const _cv = {};
// icona piatta dentro le UI 2D
export function drawIcon(x, name, cx, cy, size, radius = 0.225) {
  const n = iconName(name); const c = _cv[n] || (_cv[n] = iconCanvas(n));
  x.save(); x.beginPath(); x.roundRect(cx - size / 2, cy - size / 2, size, size, size * radius); x.clip(); x.drawImage(c, cx - size / 2, cy - size / 2, size, size); x.restore();
}
// icona 3D "stile Apple": tessera arrotondata spessa, lucida, con il glifo sulla faccia
const _geo = {};
export function makeIcon3D(name, S = 290) {
  const n = iconName(name); const I = ICONS[n]; const R = S * 0.27;
  const key = S; if (!_geo[key]) {
    _geo[key] = {
      body: new THREE.ExtrudeGeometry(rrShape(S, S, R), { depth: S * 0.17, bevelEnabled: true, bevelThickness: S * 0.055, bevelSize: S * 0.048, bevelSegments: 8, curveSegments: 24 }),
      face: shapeGeoUV(rrShape(S, S, R), S, S),
    };
    _geo[key].body.userData.shared = _geo[key].face.userData.shared = true;
  }
  const g = new THREE.Group();
  const bodyCol = I.body ?? new THREE.Color(Array.isArray(I.bg) ? I.bg[1] : I.bg).getHex();
  const m = new THREE.Mesh(_geo[key].body, phys(bodyCol, { metalness: 0.1, roughness: 0.25, clearcoatRoughness: 0.08, sheen: 0.5 }));
  m.position.z = -S * 0.17 - S * 0.055; g.add(m);
  const f = new THREE.Mesh(_geo[key].face, new THREE.MeshBasicMaterial({ map: iconTexture(n), toneMapped: false }));
  f.position.z = S * 0.057; g.add(f);
  g.userData.icon = n; g.userData.color = iconColor(n);
  return g;
}
export const ICON_NAMES = Object.keys(ICONS);
