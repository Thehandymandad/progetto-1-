// Motore generico: legge plan.json (parole con tempi) + scenes.json (quali blocchi, su quali parole)
// e produce un PNG trasparente per fotogramma. Espone a render.mjs:
//   window.renderFrame(t) -> k (0 volto pieno, 1 split)   window.DUR   window.LAYOUT   window.SFX   window.READY
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { lin, eio, hexRgb, mix, dispose } from './util.js';
import { makeLayout, STAGE_W, STAGE_H } from './layouts.js';
import { makeCaptions, autoPages, BRAND } from './captions.js';
import { drawStage, drawWarm, panelRect } from './stage.js';
import { BLOCKS } from '../blocks/index.js';

const FONTS = ['900 100px Montserrat', '400 30px Lora', '500 30px Lora', '400 30px Inter', '500 30px Inter', '600 30px Inter', '700 30px Inter', '800 30px Inter', '900 30px Inter', '400 30px "JetBrains Mono"', '700 30px "JetBrains Mono"'];

function fakePlan(text, wd = 0.32) {
  const words = []; let t = 0.4;
  for (const w of text.split(/\s+/).filter(Boolean)) { const d = wd * (0.7 + Math.min(w.length, 10) * 0.06); words.push([+t.toFixed(3), +(t + d).toFixed(3), w]); t += d + (/[.,!?;:]$/.test(w) ? 0.3 : 0.02); }
  return { words: words.map(([s, e, w]) => [s, e, w.replace(/[.,!?;:]+$/, '')]), dur: +(t + 0.4).toFixed(3), cuts: [[0, 0, t]], segs: [[0, t]] };
}

export async function start({ plan, scenes, format } = {}) {
  const q = new URLSearchParams(location.search);
  await Promise.all(FONTS.map(f => document.fonts.load(f)));
  const SC = scenes || await (await fetch(q.get('scenes') || 'scenes.json')).json().catch(() => ({ scenes: [] }));
  // per le prove: "script" nel file scene = testo finto, parole ogni 0.32 s (pause sulla punteggiatura)
  const PLAN = plan || (SC.script && (q.get('plan') || 'auto') === 'auto' ? fakePlan(SC.script, SC.wordDur) : await (await fetch(q.get('plan') || 'plan.json')).json());
  const L = makeLayout(format || q.get('format') || SC.format || 'reel');
  const { W, H } = L;
  const rename = SC.rename || {};
  const WORDS = PLAN.words.map(([s, e, w]) => [s, e, rename[w.toLowerCase()] || w]);
  const DUR = (SC.dur ?? PLAN.dur) + (SC.tail ?? 1.0);
  const brand = { ...BRAND, ...(SC.brand || {}) };

  // ---------- risoluzione delle parole ----------
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
  const NW = WORDS.map(w => norm(w[2]));
  let cursor = 0;
  // ref: numero (indice), "parola", "parola#2" (2a occorrenza nel video), "più parole di fila", {t:secondi}
  function resolve(ref, from = cursor) {
    if (ref == null) return null;
    if (typeof ref === 'number') return { i: ref, j: ref };
    if (typeof ref === 'object' && 't' in ref) return { t: ref.t };
    let s = String(ref), nth = 0; const m = s.match(/^(.*)#(\d+)$/); if (m) { s = m[1]; nth = +m[2]; }
    const toks = s.split(/\s+/).map(norm).filter(Boolean);
    const hit = i => toks.every((tk, k) => NW[i + k] === tk);
    if (nth) { let c = 0; for (let i = 0; i < NW.length; i++) if (hit(i) && ++c === nth) return { i, j: i + toks.length - 1 }; }
    else { for (let i = from; i < NW.length; i++) if (hit(i)) return { i, j: i + toks.length - 1 }; for (let i = 0; i < from; i++) if (hit(i)) return { i, j: i + toks.length - 1 }; }
    console.error('parola non trovata: ' + ref); return null;
  }
  const tS = r => (r == null ? null : r.t ?? WORDS[r.i][0]);
  const tE = r => (r == null ? null : r.t ?? WORDS[r.j][1]);

  // ---------- scene ----------
  const sfx = [], quotes = new Set(), flashes = [], hiddenCaps = [];
  const list = (SC.scenes || []).map((raw, n) => ({ raw, n, def: BLOCKS[raw.block] })).filter(s => { if (!s.def) console.error('blocco sconosciuto: ' + s.raw.block); return s.def; });
  for (const s of list) {
    const r = s.raw, d = s.def;
    const at = resolve(r.at ?? 0); if (at?.i != null) cursor = at.i;
    s.at = at; s.lead = r.lead ?? d.lead ?? 0.1;
    s.t0 = (r.t0 ?? tS(at)) - s.lead;
    s.stage = r.stage ?? d.stage ?? true;
    s.exit = r.exit ?? d.exit ?? 0.3;
  }
  // fine: until (parola), dur (secondi), "end", oppure inizio della scena di palco successiva
  list.forEach((s, idx) => {
    const r = s.raw; let tOut;
    if (r.until === 'end') tOut = DUR - 0.05;
    else if (r.until != null) { const u = resolve(r.until, s.at?.i ?? 0); tOut = tS(u) - (r.outLead ?? s.def.outLead ?? 0.08); }
    else if (r.dur != null) tOut = s.t0 + s.lead + r.dur;
    else if (s.def.dur != null) tOut = s.t0 + s.lead + s.def.dur;
    else { const nx = list.slice(idx + 1).find(o => o.stage === s.stage && o.t0 > s.t0 + 0.2); tOut = nx ? nx.t0 + 0.05 : DUR - 0.05; }
    s.tOut = Math.min(tOut, DUR - 0.05); s.t1 = s.tOut + s.exit;
  });
  // API che i blocchi usano per leggere i tempi e registrare eventi
  const api = {
    THREE, L, W, H, WORDS, DUR, brand, STAGE_W, STAGE_H,
    ref: (ref, after) => resolve(ref, after ?? cursor), tS, tE,
    // intervallo [inizio, fine] di un riferimento a parole: "io..luca", ["io","luca"], "sono luca"
    span(ref, after) {
      if (ref == null) return null;
      if (Array.isArray(ref)) { const a = resolve(ref[0], after); const b = resolve(ref[1], a?.i ?? after); return a && b ? [tS(a), tE(b), a.i, b.j] : null; }
      if (typeof ref === 'string' && ref.includes('..')) return api.span(ref.split('..'), after);
      const a = resolve(ref, after); return a ? [tS(a), tE(a), a.i, a.j] : null;
    },
    sfx(name, t, gain = 1, opt = {}) { if (t != null && isFinite(t)) sfx.push({ name, t: +t.toFixed(3), gain, ...opt }); },
    quote(i, j) { for (let k = i; k <= j; k++) quotes.add(k); },
    flash(t, color = '#c8ffdc', amount = 0.35, d = 0.21) { flashes.push({ t, color, amount, d }); },
    hideCaptions(a, b) { hiddenCaps.push([a, b]); },
  };
  for (const s of list) { cursor = s.at?.i ?? cursor; s.d = s.def.prepare ? (s.def.prepare(api, s, s.raw) || {}) : {}; }
  // eventi extra scritti a mano in scenes.json: {"sfx":"pop","at":"parola"}
  for (const e of SC.sfx || []) { const r = resolve(e.at, 0); api.sfx(e.sfx, (tS(r) ?? 0) + (e.offset || 0), e.gain ?? 1); }

  // ---------- split ----------
  let splits = list.filter(s => s.stage).map(s => [s.t0, s.tOut + 0.23]).sort((a, b) => a[0] - b[0]);
  const merged = []; for (const w of splits) { const m = merged[merged.length - 1]; if (m && w[0] - m[1] < (SC.mergeGap ?? 0.9)) m[1] = Math.max(m[1], w[1]); else merged.push([...w]); }
  splits = merged;
  const splitK = t => { let k = 0; for (const [a, b] of splits) k = Math.max(k, eio(lin(t, a, a + 0.38)) * (1 - eio(lin(t, b, b + 0.38)))); return k; };
  // suoni dello split (whoosh entrata/uscita) come nel tuo editor
  const SH = L.shots;   // YouTube: inquadrature PIENO / SCHEDA / SCHERMO (vedi layouts.js e LIBRERIA.md)
  for (const [a] of splits) api.sfx('whoosh_up', a - (SH ? SH.lead : 0.08), 0.9);
  for (const s of list) if (s.stage && s.exit > 0 && s.tOut < DUR - 0.5 && !s.raw.silent) api.sfx('whoosh_down', s.tOut - 0.02, 0.8);

  // colore della scena attiva (per bordo e bagliore del palco)
  const accents = list.filter(s => s.stage).map(s => ({ t: s.t0, c: hexRgb(s.raw.accent || s.d.accent || s.def.accent || '#25D366') }));
  const accentAt = t => { let c = accents[0]?.c || [37, 211, 102]; for (const a of accents) if (t >= a.t - 0.25) c = a.c; return c; };
  // stesso colore ma sfumato in 0,4 s (alone della scheda del volto)
  const accentSoft = t => { let c = accents[0]?.c || [37, 211, 102]; for (const a of accents) { const e = eio(lin(t, a.t - 0.4, a.t)); if (e > 0) c = c.map((v, i) => mix(v, a.c[i], e)); } return c; };

  // ---------- inquadrature (solo layout con "shots", cioè YouTube) ----------
  // Stato = { a: 0 pieno .. 1 dentro, c*: scheda del volto, m*: centro e scala del palco, A*: area di ritaglio del palco,
  // q: 1 scheda / 0 schermo }. Ogni passaggio è un'interpolazione lineare (ease-in-out) fra due stati, quindi la scheda
  // si trasforma con continuità. Nel pieno le grandezze della scheda restano quelle dell'inquadratura vicina.
  const KEYS = ['a', 'cx', 'cy', 'cw', 'ch', 'cr', 'mx', 'my', 'ms', 'ax', 'ay', 'aw', 'ah', 'q'];
  const PIENO = { a: 0 };
  // scala del palco in SCHERMO: per scena "shotScale", altrimenti per blocco (le finestre desktop sono larghe e basse,
  // quindi si ingrandiscono di più del telefono, che è già alto quasi quanto il fotogramma)
  const SCALE_SCHERMO = { window: 1.3, voice_command: 1.12, laptop: 1.2, desk: 1.15 };
  const DY_SCHERMO = { voice_command: -70 };   // "shotY": il microfono e la sua scritta stanno sotto la finestra
  function shotState(shot, side, scale, dy = 0) {
    if (shot === 'schermo') {
      const M = SH.mini, Q = SH.schermo, cx = W - M.m - M.w, cy = H - M.m - M.h, aw = cx - Q.gap - Q.edge;
      return { a: 1, cx, cy, cw: M.w, ch: M.h, cr: M.r, ax: Q.edge, ay: 0, aw, ah: H, mx: Q.edge + aw / 2, my: H / 2 + dy, ms: scale ?? Q.s, q: 0 };
    }
    const C = SH.card, Q = SH.scheda, cx = side === 'right' ? W - C.m - C.w : C.m, cy = (H - C.h) / 2;
    const ax = side === 'right' ? Q.edge : cx + C.w + Q.gap, aw = side === 'right' ? cx - Q.gap - Q.edge : W - Q.edge - ax;
    return { a: 1, cx, cy, cw: C.w, ch: C.h, cr: C.r, ax, ay: 0, aw, ah: H, mx: ax + aw / 2, my: H / 2 + dy, ms: scale ?? Q.s, q: 1 };
  }
  const shotKF = []; const shotLog = [];
  if (SH) {
    let lastSide = 'right';
    for (const [a, b] of splits) {
      const inWin = list.filter(s => s.stage && s.t0 >= a - 1e-6 && s.t0 <= b).sort((p, q) => p.t0 - q.t0);
      let side = null, prev = null;
      for (const s of inWin) {
        const shot = s.raw.shot === 'schermo' ? 'schermo' : 'scheda';
        if (s.raw.side === 'left' || s.raw.side === 'right') side = s.raw.side;
        else if (shot === 'scheda' && !side) side = lastSide === 'left' ? 'right' : 'left';
        const sc = typeof s.raw.shotScale === 'number' ? s.raw.shotScale : (shot === 'schermo' ? SCALE_SCHERMO[s.raw.block] : undefined);
        const dy = typeof s.raw.shotY === 'number' ? s.raw.shotY : (shot === 'schermo' ? DY_SCHERMO[s.raw.block] ?? 0 : 0);
        const key = (shot === 'schermo' ? 'schermo' : shot + ':' + side) + ':' + (sc ?? '') + ':' + dy;
        s.shot = shot; s.side = shot === 'scheda' ? side : null;
        if (key !== prev) { const tk = Math.max(s.t0 - SH.lead, (shotKF[shotKF.length - 1]?.t ?? -9) + 0.05); shotKF.push({ t: tk, S: shotState(shot, side, sc, dy) }); prev = key; shotLog.push({ t: +tk.toFixed(3), shot, side: s.side, block: s.raw.block }); }
      }
      if (side) lastSide = side;
      shotKF.push({ t: b - 0.1, S: PIENO }); shotLog.push({ t: +(b - 0.1).toFixed(3), shot: 'pieno' });
    }
  }
  const mixS = (A, B, e) => { const o = {}; for (const k of KEYS) { const p = A[k] ?? B[k], q = B[k] ?? A[k]; o[k] = p == null ? null : mix(p, q, e); } o.a = mix(A.a ?? 0, B.a ?? 0, e); return o; };
  const shotAt = t => {
    let i = -1; for (let j = 0; j < shotKF.length; j++) if (t >= shotKF[j].t) i = j;
    if (i < 0) return PIENO;
    const K = shotKF[i]; return mixS(K.from, K.S, eio(lin(t, K.t, K.t + SH.dur)));
  };
  for (let i = 0; i < shotKF.length; i++) shotKF[i].from = i ? shotAt(shotKF[i].t - 1e-6) : PIENO;
  // punch-in sul volto pieno: "punch": [{"at":"parola","z":1.12,"dur":1.2}]  (entra in 0,35 s, esce in 0,3 s)
  let pcur = 0;
  const punches = (SC.punch || []).map(p => { const r = resolve(p.at, pcur); if (r?.i != null) pcur = r.i; const t0 = (tS(r) ?? 0) - (p.lead ?? 0.05); return { t0, z: p.z ?? 1.12, d: Math.max(0.7, p.dur ?? 1.2) }; });
  const punchAt = t => { let z = 1; for (const p of punches) { const e = eio(lin(t, p.t0, p.t0 + 0.35)) * (1 - eio(lin(t, p.t0 + p.d - 0.3, p.t0 + p.d))); z = Math.max(z, 1 + (p.z - 1) * e); } return z; };
  // rettangolo della scheda del volto nel fotogramma (pieno = tutto il fotogramma)
  const holeOf = S => S.a <= 0 || S.cx == null ? { x: 0, y: 0, w: W, h: H, r: 0 } : { x: mix(0, S.cx, S.a), y: mix(0, S.cy, S.a), w: mix(W, S.cw, S.a), h: mix(H, S.ch, S.a), r: mix(0, S.cr, S.a) };
  let curShot = PIENO;

  // ---------- three ----------
  const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: glc, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const FOV = 30, D = (H / 2) / Math.tan(FOV / 2 * Math.PI / 180);
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 10, 20000); camera.position.set(0, 0, D);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-800, 1200, 2000); scene.add(key);
  const rim = new THREE.DirectionalLight(0x88ccff, 1.4); rim.position.set(1200, -200, -600); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // coordinate: palco (u,v in 1080x1040) o fotogramma (x,y in px) -> mondo
  const fx = x => x - W / 2, fy = y => H / 2 - y;
  const ctxFor = s => ({
    ...api, scene, camera, s, r: s.raw, d: s.d, t0: s.t0, tOut: s.tOut, t1: s.t1, k: splitK,
    S: L.stage.s,
    // posiziona un oggetto sul palco (u,v) con profondità z, scalato col palco
    place(o, u, v, z = 0) { const [X, Y] = L.toFrame(u, v); o.position.set(fx(X), fy(Y), z * L.stage.s); },
    placeFrame(o, X, Y, z = 0) { o.position.set(fx(X), fy(Y), z); },
    world: (u, v, z = 0) => { const [X, Y] = L.toFrame(u, v); return new THREE.Vector3(fx(X), fy(Y), z); },
    overlay: (dx = 0, dy = 0) => {
      if (!SH || !(curShot.a > 0)) return [L.overlay.x + dx, L.overlay.y + dy];
      // con la scheda del volto: angolo in alto a destra della scheda (schedina: sopra la schedina), mai sul volto
      const S = curShot, q = S.q ?? 1, ox = mix(S.cx + S.cw / 2, S.cx + S.cw - 20, q), oy = mix(S.cy - 120, S.cy + 10, q);
      return [mix(L.overlay.x, ox, S.a) + dx, mix(L.overlay.y, oy, S.a) + dy];
    },
    group() { const g = new THREE.Group(); scene.add(g); return g; },
  });

  // costruzione pigra: un blocco esiste solo mentre è in scena
  const live = new Map();
  function ensure(s) {
    if (live.has(s)) return live.get(s);
    const c = ctxFor(s); const root = new THREE.Group(); scene.add(root); c.root = root;
    c.group = () => { const g = new THREE.Group(); root.add(g); return g; };
    const inst = s.def.build(c, s.raw, s.d) || {}; inst.root = root; inst.c = c; live.set(s, inst); return inst;
  }
  function drop(s) { const inst = live.get(s); if (!inst) return; inst.dispose?.(); scene.remove(inst.root); dispose(inst.root); live.delete(s); }

  // YouTube: niente sottotitoli (contano solo i testi delle grafiche), salvo "captions": {"show": true} nel file scene.
  const capsOff = SC.captions === false || (SH && !SC.captions?.show);
  const caps = capsOff ? () => { } : makeCaptions({
    words: WORDS, layout: L, brand, hidden: hiddenCaps,
    quote: new Set([...quotes, ...((SC.captions?.quote || []).flatMap(r => { const sp = api.span(r, 0); const a = []; if (sp) for (let k = sp[2]; k <= sp[3]; k++) a.push(k); return a; }))]),
    pages: SC.captions?.pages || autoPages(WORDS, quotes, SC.captions?.maxChars || L.captions.maxChars, SC.captions?.maxWords || 4),
    // YouTube: pieno grandi sotto il mento, scheda piccole sotto la scheda del volto, schermo piccole in basso a sinistra
    place: SH && (() => {
      const S = curShot, F = L.captions.full; if (!(S.a > 0) || S.cx == null) return F;
      const A = SH.captions.scheda, B = SH.captions.schermo, q = S.q ?? 1;
      const sc = { x: S.cx + S.cw / 2, y: S.cy + S.ch + A.dy, fs: A.fs, maxW: S.cw + A.pad };
      const P = { x: mix(B.x, sc.x, q), y: mix(B.y, sc.y, q), fs: mix(B.fs, sc.fs, q), maxW: mix(B.maxW, sc.maxW, q) };
      return { x: mix(F.x, P.x, S.a), y: mix(F.y, P.y, S.a), fs: mix(F.fs, P.fs, S.a), maxW: mix(F.maxW, P.maxW, S.a) };
    }),
  });

  const out = document.getElementById('out'); out.width = W; out.height = H; const octx = out.getContext('2d');
  const stc = document.createElement('canvas'); stc.width = W; stc.height = H; const stx = stc.getContext('2d');   // palco di lavoro (YouTube)
  const drift = SC.drift ?? 1;
  window.renderFrame = function (t) {
    const k = splitK(t); const active = [];
    if (SH) curShot = shotAt(t);
    for (const s of list) {
      const on = t >= s.t0 - 0.02 && t <= s.t1 + 0.02;
      if (on) { const inst = ensure(s); inst.root.visible = true; inst.update?.(t); active.push(inst); }
      else if (live.has(s)) { if (t > s.t1 + 0.02 || t < s.t0 - 2) drop(s); else live.get(s).root.visible = false; }
    }
    camera.position.x = Math.sin(t * 0.7) * 30 * drift; camera.position.y = Math.cos(t * 0.5) * 20 * drift;
    camera.lookAt(camera.position.x * 0.5, camera.position.y * 0.5, 0);
    octx.clearRect(0, 0, W, H);
    // fotogramma vuoto (niente scene, niente sottotitoli, volto pieno): render.mjs non lo disegna né lo salva
    window.FRAME_EMPTY = capsOff && active.length === 0 && (SH ? !(shotAt(t).a > 0) : !(k > 0));
    if (SH) return renderShots(t, k, active);
    drawStage(octx, L, t, k, accentAt(t));
    // Due passaggi. 1) blocchi del palco (stage:true): seguono il pannello mentre entra/esce (traslati di quanto il
    // pannello non è ancora arrivato) e sono ritagliati sul pannello, così non escono mai sul volto né sul video pieno.
    // 2) blocchi sopra il video (stage:false: badge, emoji, lower_third): senza ritaglio, sopra a tutto.
    const onStage = i => i.c.s.stage, nStage = active.filter(onStage).length;
    if (nStage) {
      const P = panelRect(L, k);
      const [ox, oy] = L.side === 'bottom' ? [0, P.y - L.stage.y] : [P.x + P.w - (L.stage.x + L.stage.w), 0];
      octx.save(); octx.beginPath(); octx.roundRect(P.x, P.y, P.w, P.h, P.r); octx.clip(); octx.translate(ox, oy);
      for (const i of active) if (onStage(i)) i.under?.(octx, t, k);          // 2D sotto il 3D
      for (const i of active) i.root.visible = onStage(i);
      renderer.render(scene, camera); octx.drawImage(glc, 0, 0);
      for (const i of active) if (onStage(i)) i.over?.(octx, t, k);           // 2D sopra il 3D
      octx.restore();
    }
    if (nStage < active.length) {
      for (const i of active) i.root.visible = !onStage(i);
      renderer.render(scene, camera); octx.drawImage(glc, 0, 0);
      for (const i of active) if (!onStage(i)) { i.under?.(octx, t, k); i.over?.(octx, t, k); }
    }
    for (const i of active) i.root.visible = true;
    for (const f of flashes) { const a = t > f.t ? 1 - lin(t, f.t, f.t + f.d) : 0; if (a > 0) { const [r, g, b] = hexRgb(f.color); octx.fillStyle = `rgba(${r},${g},${b},${f.amount * a})`; octx.fillRect(0, 0, W, H); } }
    caps(octx, t, k);
    return k;
  };
  // YouTube: fondo caldo con il buco della scheda, palco di lavoro portato nell'area dell'inquadratura, blocchi sopra il video
  function renderShots(t, k, active) {
    const S = curShot = shotAt(t), hole = holeOf(S), acc = accentSoft(t);
    window.CAM = { x: +hole.x.toFixed(2), y: +hole.y.toFixed(2), w: +hole.w.toFixed(2), h: +hole.h.toFixed(2), r: +hole.r.toFixed(2), a: +S.a.toFixed(4),
      c: S.cx == null ? null : [+S.cx.toFixed(2), +S.cy.toFixed(2), +S.cw.toFixed(2), +S.ch.toFixed(2)], z: +punchAt(t).toFixed(4) };
    drawWarm(octx, L, t, S.a, hole, acc, S.mx != null ? [S.mx, S.my] : null);
    const onStage = i => i.c.s.stage, nStage = active.filter(onStage).length;
    if (nStage && S.mx != null) {
      stx.clearRect(0, 0, W, H);
      for (const i of active) if (onStage(i)) i.under?.(stx, t, k);
      for (const i of active) i.root.visible = onStage(i);
      renderer.render(scene, camera); stx.drawImage(glc, 0, 0);
      for (const i of active) if (onStage(i)) i.over?.(stx, t, k);
      const f = S.ms / L.stage.s, e = 6;
      octx.save();
      octx.beginPath(); octx.rect(S.ax, S.ay, S.aw, S.ah); octx.clip();                       // area dell'inquadratura
      octx.beginPath(); octx.rect(0, 0, W, H); octx.roundRect(hole.x - e, hole.y - e, hole.w + 2 * e, hole.h + 2 * e, hole.r + e); octx.clip('evenodd');   // mai nella scheda
      octx.imageSmoothingQuality = 'high';
      octx.setTransform(f, 0, 0, f, S.mx - L.stage.cx * f, S.my - L.stage.cy * f); octx.drawImage(stc, 0, 0);
      octx.restore();
    }
    if (nStage < active.length) {
      for (const i of active) i.root.visible = !onStage(i);
      renderer.render(scene, camera); octx.drawImage(glc, 0, 0);
      for (const i of active) if (!onStage(i)) { i.under?.(octx, t, k); i.over?.(octx, t, k); }
    }
    for (const i of active) i.root.visible = true;
    for (const fl of flashes) { const a = t > fl.t ? 1 - lin(t, fl.t, fl.t + fl.d) : 0; if (a > 0) { const [r, g, b] = hexRgb(fl.color); octx.fillStyle = `rgba(${r},${g},${b},${fl.amount * a})`; octx.fillRect(0, 0, W, H); } }
    caps(octx, t, k);
    return k;
  }
  window.DUR = DUR; window.LAYOUT = { name: L.name, W, H, video: L.video, stage: L.stage, side: L.side, ...(SH ? { shots: true, face: L.face } : {}) };
  window.SHOTS = shotLog;
  window.SFX = sfx.sort((a, b) => a.t - b.t); window.SPLITS = splits;
  window.SCENES = list.map(s => ({ block: s.raw.block, t0: +s.t0.toFixed(3), tOut: +s.tOut.toFixed(3), t1: +s.t1.toFixed(3) }));
  window.READY = true;
}
