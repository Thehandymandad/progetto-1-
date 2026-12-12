// Formati di uscita. Tutti i blocchi lavorano in coordinate "palco": un riquadro
// canonico 1080x1040 (il pannello basso del reel). Il layout lo mappa sul fotogramma.
//
//  reel     9:16  il pannello sale dal basso (giunta a y 880), il volto sale di 460 px
//  youtube 16:9   il pannello entra da sinistra (largo 1100), il volto scorre a destra
export const STAGE_W = 1080, STAGE_H = 1040;

export const LAYOUTS = {
  reel: {
    name: 'reel', W: 1080, H: 1920,
    stage: { x: 0, y: 880, w: 1080, h: 1040 },     // palco a split completo
    side: 'bottom',                                // da dove entra il pannello
    video: { dx: 0, dy: -460 },                     // spostamento del volto a split completo
    captions: { full: { x: 540, y: 1500, fs: 100, maxW: 960 }, split: { x: 540, y: 886, fs: 92, maxW: 960 }, maxChars: 16 },
    overlay: { x: 830, y: 420 },                    // ancoraggio per badge sopra il volto
    face: { x: 540, y: 760 },                       // centro indicativo del volto (da non coprire)
  },
  // YouTube: tre inquadrature (STILE.md). PIENO = volto a tutto schermo; SCHEDA = fondo scuro caldo, volto in una scheda
  // verticale a sinistra o a destra e palco accanto; SCHERMO = palco grande, volto in una schedina in basso a destra.
  // I blocchi si disegnano sul palco "di lavoro" (canonico 1:1, centrato nel fotogramma); il motore poi lo porta
  // nell'area libera dell'inquadratura (scala shots.<modo>.s), ritagliato su quell'area e mai dentro la scheda del volto.
  youtube: {
    name: 'youtube', W: 1920, H: 1080,
    stage: { x: 420, y: 20, w: 1080, h: 1040, scale: 1 },
    side: 'left',
    video: { dx: 0, dy: 0 },                        // il volto lo sposta comp.py secondo cam.json
    captions: { full: { x: 960, y: 930, fs: 76, maxW: 1500 }, split: { x: 1510, y: 930, fs: 64, maxW: 760 }, maxChars: 22 },
    overlay: { x: 1690, y: 230 },
    face: { x: 960, y: 420 },
    shots: {
      dur: 0.5, lead: 0.4,                          // durata del passaggio e anticipo sull'entrata della scena
      card: { w: 500, h: 640, r: 28, m: 90 },       // SCHEDA: centrata in verticale, a m px dal bordo
      mini: { w: 300, h: 380, r: 22, m: 40 },       // SCHERMO: in basso a destra
      scheda: { gap: 40, edge: 40, s: 0.9 },        // area del palco: da gap px dopo la scheda a edge px dal bordo
      schermo: { gap: 30, edge: 0, s: 1.0 },
      captions: { scheda: { dy: 64, fs: 42, pad: 80 }, schermo: { x: 330, y: 1012, fs: 40, maxW: 560 } },
    },
  },
};

export function makeLayout(name) {
  const L = structuredClone(LAYOUTS[name] || LAYOUTS.reel);
  const st = L.stage;
  L.stage.s = st.scale ?? Math.min(st.w / STAGE_W, st.h / STAGE_H);   // scala del palco
  L.stage.cx = st.x + st.w / 2; L.stage.cy = st.y + st.h / 2;
  // palco (u,v) -> fotogramma (x,y)
  L.toFrame = (u, v) => [L.stage.cx + (u - STAGE_W / 2) * L.stage.s, L.stage.cy + (v - STAGE_H / 2) * L.stage.s];
  return L;
}
