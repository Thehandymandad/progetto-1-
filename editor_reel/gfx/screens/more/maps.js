// Mappe (tema chiaro, stile navigatore): mappa stilizzata con parchi, fiume e strade, il percorso blu che
// si disegna dalla posizione attuale, il pin che cade sulla meta, poi il pannello con tempo e arrivo.
// st: { dest, from, eta:'18 min', dist:'4,2 km', arrive:'19:01', route (parola), pin (parola), eta (parola: etaAt) }
import { rr, lin, eout, eio, back, elastic, clamp, mix, ellipsis } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { ev, circle, txt, G, homeBar, stroke, line } from './_kit.js';

const BLUE = '#1A73E8';
// griglia di strade (x delle verticali, y delle orizzontali) e percorso che le segue
const VX = [150, 262, 380, 520], HY = [392, 520, 640, 760, 900];
const ROUTE = [[150, 1010], [150, 900], [262, 900], [262, 640], [380, 640], [380, 392], [452, 392]];
const ROADS = [...VX.map(v => [[v, 200], [v, 1329]]), ...HY.map(v => [[-40, v], [640, v]])];
const MAIN = [[[-40, 1090], [640, 990]], [[-40, 760], [640, 760]]];
const PARKS = [[3, 2], [0, 1]]; // [colonna, riga] delle celle a parco
function pathLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function partial(p, k) {
  const L = pathLen(p) * k; const out = [p[0]]; let acc = 0;
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L) { const q = (L - acc) / d; out.push([mix(p[i - 1][0], p[i][0], q), mix(p[i - 1][1], p[i][1], q)]); return out; } acc += d; out.push(p[i]); }
  return out;
}
function pinShape(x, cx, cy, s, col) {
  x.fillStyle = col; x.beginPath(); x.arc(cx, cy - s, s * 0.62, Math.PI * 0.82, Math.PI * 0.18); x.lineTo(cx, cy); x.closePath(); x.fill();
  circle(x, cx, cy - s, s * 0.24, '#fff');
}

export default {
  name: 'maps', dark: false, accent: BLUE,
  prepare(c, s, r, st) {
    st.dest = r.dest || 'Piazza Duomo, Milano'; st.eta = r.eta || '18 min'; st.dist = r.dist || '4,2 km'; st.arrive = r.arrive || '19:01';
    st.tRoute = ev(st, r.route, 0.1); st.tPin = Math.max(st.tRoute + 0.2, st.at(r.pin, st.tRoute + 1.0)); st.tEta = Math.max(st.tPin + 0.3, st.at(r.etaAt, st.tPin + 0.5));
    c.sfx('swoosh', st.tRoute, 0.6); c.sfx('pop', st.tPin + 0.3, 0.8, { f: 700 }); c.sfx('ding', st.tEta + 0.1, 0.5, { f: 1300 });
  },
  draw(x, w, h, t, st) {
    // mappa (leggero zoom lento per dare vita)
    const z = 1 + 0.04 * lin(t, st.t0, st.tOut), zb = 1 - 0.13 * eio(lin(t, st.tEta, st.tEta + 0.5));
    x.save(); x.translate(w / 2, 392); x.scale(zb, zb); x.translate(-w / 2, -392); x.translate(w / 2, 700); x.scale(z, z); x.translate(-w / 2, -700);
    x.fillStyle = '#F1EFEA'; x.fillRect(-40, 0, w + 80, h);
    const xs = [-40, ...VX, 640], ys = [200, ...HY, 1329];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const X = xs[i] + 14, Y = ys[j] + 14, W = xs[i + 1] - xs[i] - 28, H = ys[j + 1] - ys[j] - 28; if (W < 20 || H < 20) continue;
      if (PARKS.some(([a, b]) => a === i && b === j)) { x.fillStyle = '#CDEAC0'; rr(x, X, Y, W, H, 14); x.fill(); continue; }
      x.fillStyle = '#E7E4DD'; const n = W > 120 ? 2 : 1; for (let k = 0; k < n; k++) { rr(x, X + k * W / n + (k ? 6 : 0), Y, W / n - (n > 1 ? 6 : 0), H, 6); x.fill(); }
    }
    txt(x, 'Parco', 450, 580, '500 18px Inter', '#3E8E41', 'center');
    // fiume
    x.strokeStyle = '#AAD3F5'; x.lineWidth = 46; x.lineCap = 'round'; x.beginPath(); x.moveTo(-40, 1180); x.bezierCurveTo(200, 1120, 300, 1240, 640, 1150); x.stroke();
    // strade
    for (const rd of ROADS) { stroke(x, '#D8D6D0', 18); line(x, rd); }
    for (const rd of ROADS) { stroke(x, '#FFFFFF', 13); line(x, rd); }
    for (const rd of MAIN) { stroke(x, '#F2C14E', 24); line(x, rd); stroke(x, '#FDE293', 18); line(x, rd); }
    x.save(); x.translate(80, 900); txt(x, 'Via Roma', 0, -16, '500 17px Inter', '#7A7A7A', 'center'); x.restore();
    x.save(); x.translate(520, 1000); x.rotate(-Math.PI / 2); txt(x, 'Corso Italia', 0, -16, '500 17px Inter', '#7A7A7A', 'center'); x.restore();
    // percorso
    const rk = eio(lin(t, st.tRoute, st.tRoute + 1.0));
    if (rk > 0) { const p = partial(ROUTE, rk); stroke(x, '#1557B0', 22); line(x, p); stroke(x, '#4C8DF6', 15); line(x, p); }
    // posizione attuale
    const pu = (t * 0.8) % 1; circle(x, 150, 1010, 22 + 40 * pu, `rgba(26,115,232,${0.25 * (1 - pu)})`);
    circle(x, 150, 1010, 21, '#fff'); circle(x, 150, 1010, 15, BLUE);
    // pin che cade
    if (t >= st.tPin) {
      const pk = lin(t, st.tPin, st.tPin + 0.55); const drop = 1 - elastic(pk);
      const sh = clamp(pk * 2); x.fillStyle = `rgba(0,0,0,${0.22 * sh})`; x.beginPath(); x.ellipse(452, 394, 18 * sh, 7 * sh, 0, 0, 7); x.fill();
      pinShape(x, 452, 392 - drop * 260, 46, '#EA4335');
    }
    x.restore();
    // scheda di ricerca in alto
    x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 18; x.shadowOffsetY = 4; x.fillStyle = '#fff'; rr(x, 20, 86, w - 40, 170, 26); x.fill(); x.restore();
    G.back(x, 50, 128, 30, '#3C4043', 4);
    circle(x, 96, 128, 10, BLUE); circle(x, 96, 128, 5, '#fff');
    for (let i = 0; i < 3; i++) circle(x, 96, 150 + i * 10, 2.5, '#9AA0A6');
    pinShape(x, 96, 222, 15, '#EA4335');
    x.fillStyle = '#F1F3F4'; rr(x, 124, 102, w - 170, 52, 12); x.fill(); txt(x, st.from || 'La tua posizione', 142, 128, '400 24px Inter', '#3C4043');
    x.fillStyle = '#F1F3F4'; rr(x, 124, 180, w - 170, 58, 12); x.fill(); x.font = '600 27px Inter'; txt(x, ellipsis(x, st.dest, w - 210), 142, 209, '600 27px Inter', '#202124');
    // pannello in basso
    const bk = eout(lin(t, st.tEta, st.tEta + 0.4)); const by = h - 330 * bk - (1 - bk) * -40;
    if (bk > 0) {
      x.save(); x.translate(0, (1 - bk) * 360); x.shadowColor = 'rgba(0,0,0,0.2)'; x.shadowBlur = 24; x.fillStyle = '#fff'; rr(x, 0, h - 340, w, 380, [34, 34, 0, 0]); x.fill(); x.shadowColor = 'transparent';
      x.fillStyle = '#DADCE0'; rr(x, w / 2 - 34, h - 326, 68, 8, 4); x.fill();
      const modes = ['Auto', 'Mezzi', 'A piedi'];
      modes.forEach((m, i) => { const X = 34 + i * 160; x.fillStyle = i === 0 ? '#D2E3FC' : '#F1F3F4'; rr(x, X, h - 300, 146, 48, 24); x.fill(); txt(x, i === 0 ? `${m} · ${st.eta}` : m, X + 73, h - 275, '600 20px Inter', i === 0 ? '#174EA6' : '#3C4043', 'center'); });
      txt(x, st.eta, 34, h - 200, '800 52px Inter', '#188038'); x.font = '800 52px Inter'; const ew = x.measureText(st.eta).width;
      txt(x, `(${st.dist})`, 50 + ew, h - 198, '400 28px Inter', '#5F6368');
      txt(x, `Arrivo alle ${st.arrive} · traffico regolare`, 34, h - 148, '400 24px Inter', '#5F6368');
      x.fillStyle = BLUE; rr(x, 34, h - 112, 220, 70, 35); x.fill(); G.up(x, 80, h - 77, 30, '#fff', 4); txt(x, 'Avvia', 104, h - 76, '700 28px Inter', '#fff');
      x.strokeStyle = '#DADCE0'; x.lineWidth = 2.5; rr(x, 272, h - 112, 190, 70, 35); x.stroke(); txt(x, 'Salva', 367, h - 76, '600 26px Inter', BLUE, 'center');
      x.restore();
    }
    statusBar(x, w, '#202124', st.clock); homeBar(x, w, h, '#202124');
  },
};
