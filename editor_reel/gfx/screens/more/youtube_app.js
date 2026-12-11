// App video in stile YouTube (tema scuro): player con miniatura e barra di avanzamento che scorre,
// titolo, canale con "Iscriviti" che diventa "Iscritto" (tocco), poi la campanella che suona e il toast.
// st: { title, channel, subs, views, thumb:'TESTO\nMINIATURA', sub (parola), bell (parola), progress:[0.18,0.32], duration:'9:47' }
import { rr, lin, eout, back, clamp, mix, wrapLines, ellipsis } from './_kit.js';
import { statusBar } from '../../core/ui.js';
import { drawIcon } from '../../core/icons.js';
import { ev, pop, circle, txt, G, homeBar, tapFx, toast, stroke, line } from './_kit.js';

const RED = '#FF0033';
const sec = s => { const [m, ss] = String(s).split(':').map(Number); return m * 60 + (ss || 0); };
const mmss = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;

function thumb(x, X, Y, W, H, t, st) {
  const g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, '#0F3D2E'); g.addColorStop(1, '#1D1A4F'); x.fillStyle = g; x.fillRect(X, Y, W, H);
  const gl = x.createRadialGradient(X + W * 0.75, Y + H * 0.45, 0, X + W * 0.75, Y + H * 0.45, W * 0.45); gl.addColorStop(0, 'rgba(255,214,90,0.35)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = gl; x.fillRect(X, Y, W, H);
  const fl = Math.sin(t * 2) * 5;
  drawIcon(x, st.icons?.[0] || 'excel', X + W * 0.8, Y + H * 0.5 + fl, 112); drawIcon(x, st.icons?.[1] || 'ai', X + W * 0.62, Y + H * 0.74 - fl, 70);
  const L = String(st.thumb || 'AUTOMATIZZA\nEXCEL CON L’AI').split('\n');
  L.forEach((l, i) => {
    x.font = '900 40px Montserrat'; const tw = x.measureText(l).width;
    if (i === L.length - 1) { x.fillStyle = '#FFD23F'; rr(x, X + 22, Y + 70 + i * 60 - 28, tw + 20, 58, 8); x.fill(); }
    txt(x, l, X + 32, Y + 72 + i * 60, '900 40px Montserrat', i === L.length - 1 ? '#111' : '#fff');
  });
}

export default {
  name: 'youtube_app', dark: true, accent: '#FF0033',
  prepare(c, s, r, st) {
    st.title = r.title || 'Come automatizzare Excel con l’AI in 10 minuti (tutorial facile)';
    st.channel = r.channel || 'Luca Digitale'; st.subs = r.subs || '126.000 iscritti'; st.views = r.views || '48.392 visualizzazioni · 2 giorni fa';
    st.tSub = ev(st, r.sub, 0.25); st.tBell = Math.max(st.tSub + 0.45, st.at(r.bell, st.tSub + 0.9));
    st.dur = sec(r.duration || '9:47'); st.prog = r.progress || [0.18, 0.3];
    c.sfx('click', st.tSub, 0.9); c.sfx('pop', st.tSub + 0.05, 0.7, { f: 1150 }); c.sfx('click', st.tBell, 0.8); c.sfx('ding', st.tBell + 0.08, 0.7, { f: 1500 });
  },
  draw(x, w, h, t, st) {
    x.fillStyle = '#0F0F0F'; x.fillRect(0, 0, w, h); statusBar(x, w, '#F1F1F1', st.clock);
    // player
    const PY = 84, PH = 338; thumb(x, 0, PY, w, PH, t, st);
    const pk = mix(st.prog[0], st.prog[1], lin(t, st.t0, st.tOut));
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(0, PY + PH - 4, w, 4); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(0, PY + PH - 4, w * Math.min(1, pk + 0.12), 4);
    x.fillStyle = RED; x.fillRect(0, PY + PH - 4, w * pk, 4); circle(x, w * pk, PY + PH - 2, 9, RED);
    x.fillStyle = 'rgba(0,0,0,0.55)'; rr(x, 16, PY + PH - 50, 150, 36, 8); x.fill(); txt(x, `${mmss(st.dur * pk)} / ${mmss(st.dur)}`, 91, PY + PH - 31, '600 20px Inter', '#fff', 'center');
    // titolo e info
    x.font = '700 30px Inter'; const TL = wrapLines(x, st.title, w - 60).slice(0, 2); TL.forEach((l, i) => txt(x, l, 28, PY + PH + 50 + i * 40, '700 30px Inter', '#F1F1F1'));
    let y = PY + PH + 50 + TL.length * 40 + 2;
    x.font = '400 21px Inter'; txt(x, ellipsis(x, st.views, w - 150), 28, y, '400 21px Inter', '#AAAAAA'); txt(x, '...altro', w - 28, y, '600 21px Inter', '#F1F1F1', 'right');
    // canale
    y += 70; circle(x, 60, y, 32, st.avatarColor || '#E8710A'); txt(x, st.avatar || st.channel.split(' ').map(p => p[0]).join('').slice(0, 2), 60, y + 1, '700 25px Inter', '#fff', 'center');
    x.font = '700 26px Inter'; txt(x, ellipsis(x, st.channel, 240), 106, y - 15, '700 26px Inter', '#F1F1F1'); txt(x, st.subs, 106, y + 18, '400 21px Inter', '#AAAAAA');
    const subbed = t >= st.tSub + 0.06; const bk = subbed ? pop(t, st.tSub + 0.06, 0.32) : 1 - 0.06 * Math.sin(Math.PI * lin(t, st.tSub - 0.1, st.tSub + 0.06));
    x.save(); x.translate(w - 116, y); x.scale(bk, bk);
    if (!subbed) { x.fillStyle = '#F1F1F1'; rr(x, -92, -30, 184, 60, 30); x.fill(); txt(x, 'Iscriviti', 0, 1, '700 26px Inter', '#0F0F0F', 'center'); }
    else {
      x.fillStyle = '#272727'; rr(x, -104, -30, 208, 60, 30); x.fill();
      const ring = t >= st.tBell ? Math.sin((t - st.tBell) * 28) * 0.45 * Math.max(0, 1 - (t - st.tBell) / 0.7) : 0;
      x.save(); x.translate(-62, -1); x.rotate(ring); G.bell(x, 0, 0, 34, '#F1F1F1', 2.8, t >= st.tBell); x.restore();
      if (t >= st.tBell && t < st.tBell + 0.5) { const q = lin(t, st.tBell, st.tBell + 0.5); stroke(x, `rgba(255,255,255,${1 - q})`, 2.5); for (const sx of [-1, 1]) { x.beginPath(); x.arc(-62, -2, 22 + q * 10, sx < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, sx < 0 ? Math.PI * 1.2 : Math.PI * 0.2); x.stroke(); } }
      txt(x, 'Iscritto', -36, 1, '600 25px Inter', '#F1F1F1'); G.chevD(x, 82, 0, 24, '#F1F1F1', 2.6);
    }
    x.restore();
    tapFx(x, w - 116, y, t, st.tSub, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.4)');
    tapFx(x, w - 178, y, t, st.tBell, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.4)');
    // azioni
    y += 76; const pills = [['12.430', 140], ['Condividi', 150], ['Remix', 110], ['Salva', 104]];
    let px = 28; pills.forEach(([s, pw], i) => {
      x.fillStyle = '#272727'; rr(x, px, y - 28, pw, 56, 28); x.fill();
      if (i === 0) { G.thumb(x, px + 32, y, 30, '#F1F1F1', 2.6); txt(x, s, px + 56, y + 1, '600 21px Inter', '#F1F1F1'); }
      else txt(x, s, px + pw / 2, y + 1, '600 21px Inter', '#F1F1F1', 'center');
      px += pw + 12;
    });
    // commenti
    y += 62; x.fillStyle = '#272727'; rr(x, 22, y, w - 44, 140, 22); x.fill();
    txt(x, 'Commenti', 46, y + 36, '700 23px Inter', '#F1F1F1'); txt(x, '342', 176, y + 36, '400 22px Inter', '#AAAAAA');
    circle(x, 62, y + 92, 20, '#7C3AED'); txt(x, 'G', 62, y + 93, '700 19px Inter', '#fff', 'center');
    x.font = '400 23px Inter'; txt(x, ellipsis(x, 'Finalmente un tutorial chiaro, grazie mille! 🙏', w - 150), 96, y + 93, '400 23px Inter', '#F1F1F1');
    // video successivi
    y += 170;
    for (let i = 0; i < 2; i++) {
      const ty = y + i * 196; if (ty > h - 80) break;
      const g = x.createLinearGradient(28, ty, 268, ty + 136); g.addColorStop(0, i ? '#3B1D5A' : '#5A2D0C'); g.addColorStop(1, i ? '#0E3A5C' : '#1F2937'); x.fillStyle = g; rr(x, 28, ty, 240, 136, 14); x.fill();
      drawIcon(x, i ? 'chatgpt' : 'sheets', 148, ty + 68, 62);
      x.fillStyle = 'rgba(0,0,0,0.75)'; rr(x, 210, ty + 102, 50, 26, 6); x.fill(); txt(x, i ? '12:04' : '8:31', 235, ty + 115, '600 17px Inter', '#fff', 'center');
      const tt = i ? 'Le 5 automazioni AI che uso ogni giorno' : 'Fogli Google: le formule che ti salvano la vita';
      x.font = '600 23px Inter'; wrapLines(x, tt, w - 320).slice(0, 2).forEach((l, j) => txt(x, l, 290, ty + 22 + j * 30, '600 23px Inter', '#F1F1F1'));
      txt(x, st.channel, 290, ty + 92, '400 19px Inter', '#AAAAAA'); txt(x, i ? '210.000 visualizzazioni' : '95.000 visualizzazioni', 290, ty + 118, '400 19px Inter', '#AAAAAA');
    }
    const tk = eout(lin(t, st.tBell + 0.35, st.tBell + 0.65)) * (1 - eout(lin(t, st.tBell + 2.4, st.tBell + 2.7)));
    toast(x, w, h - 150, 'Riceverai tutte le notifiche', tk, { bg: '#F1F1F1', fg: '#0F0F0F', font: '600 26px Inter' });
    homeBar(x, w, h, '#F1F1F1');
  },
};
