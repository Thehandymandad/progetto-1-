# Libreria blocchi: come funziona e come aggiungerne

**Cosa c'è**: `catalogo/ELENCO.md` (tutti i blocchi e gli schermi con i parametri, rigenera con `python3 -I tools/elenco.py`), provini in `catalogo/provini/`, icone in `catalogo/icone.png`. Prova tutto: `tools/prova_tutto.sh`.

Lo stile resta quello del tuo editor. Font Montserrat 900 per i sottotitoli, Inter per le UI, Lora per Claude. Pannello scuro con griglia prospettica e bordo nel colore della scena. Oggetti 3D lucidi (clearcoat), luci key e rim, tone mapping ACES.

## 1. Un video = `scenes/<nome>.json`

```json
{
  "format": "reel",                      // "reel" 9:16 oppure "youtube" 16:9
  "rename": { "clod": "Claude" },        // correzioni della trascrizione
  "captions": { "quote": ["io..luca"] }, // opzionale: pages, maxChars, quote; false = niente sottotitoli
  "scenes": [
    { "block": "phone", "app": "whatsapp", "at": "WhatsApp", "type": "io..luca", "until": "poi" },
    { "block": "badge", "kind": "check", "at": "fatto" },
    { "block": "app_link", "at": "WhatsApp#2", "from": "whatsapp", "to": "excel", "grow": "si..ad", "until": "end" }
  ],
  "sfx": [ { "sfx": "ding", "at": "perfetto" } ]   // effetti extra a mano (opzionale)
}
```

**Riferimenti alle parole**, usati da `at`, `until`, `type`, `grow` e da tutti i campi che indicano un momento:

| Forma | Significato |
|---|---|
| `"WhatsApp"` | La prima occorrenza dopo la scena precedente |
| `"WhatsApp#2"` | La 2ª occorrenza nel video |
| `"una volta fatto"` | Più parole di fila |
| `"io..luca"` o `["io","luca"]` | Un intervallo: dall'inizio di "io" alla fine di "luca" |
| `12` | L'indice della parola. Le parole numerate sono in `work/<nome>/parole.txt` |
| `{"t": 3.5}` | Secondi precisi |

**Tempi di una scena:**

| Tempo | Come si calcola |
|---|---|
| `t0` | Inizio della parola `at`, meno `lead` |
| `tOut` | Inizio di `until`, meno 0.08 s. In alternativa: `dur` (in secondi), `"until": "end"`, oppure (se manca) l'inizio della scena di palco successiva |
| `t1` | `tOut + exit`: è la fine dell'animazione di uscita |

Lo **split** (pannello aperto) si calcola da solo: è l'unione delle scene di palco. Due finestre più vicine di 0.9 s si fondono.

Il **colore del pannello** è l'`accent` della scena attiva.

## 2. Formati

| | Reel 9:16 (1080x1920) | YouTube 16:9 (1920x1080) |
|---|---|---|
| Pannello | Sale dal basso, con la giunta a y 880 | Entra da sinistra, largo 1100 |
| Volto | Sale di 460 px | Scorre a destra di 510 px |
| Sottotitoli | Sulla giunta | In basso, nella zona del volto |

**Coordinate palco.** Ogni blocco ragiona in un riquadro canonico 1080x1040, cioè il pannello del reel. `(0,0)` è in alto a sinistra del pannello e il centro è `(540,520)`. Il layout lo mappa sul fotogramma: nel reel con scala 1, su YouTube con scala 0.84 (`c.S`). In questo modo **lo stesso blocco funziona in tutti e due i formati**.

**Palco che segue il pannello.** Il motore disegna i blocchi di palco (`stage: true`) in due passaggi: prima i blocchi
del palco, **spostati insieme al pannello** mentre entra o esce (`panelRect(L, k)`: in x su YouTube, in y nel reel) e
**ritagliati sul pannello**; poi i blocchi `stage: false` (badge, emoji, lower_third) sopra il video, senza ritaglio.
Così un blocco che parte insieme allo split non esce mai sul volto né sul video pieno. Nei blocchi non serve
compensare: si ragiona sempre a split completo (`clipPanel` di `data/_kit.js` usa già il pannello a split completo).

**Regole:**
- **Mai sul volto.** I blocchi di palco stanno nel pannello. I blocchi sopra il volto (`stage:false`) vanno solo a lato, in alto, tramite `c.overlay()`.
- **Finestre e telefoni sempre interi**, con almeno 40 px di margine dal bordo del pannello, anche durante i movimenti. Le parti 3D devono stare entro u 40..1040 e v 40..1000.
- **Il testo che lo spettatore deve leggere** (messaggio digitato, numero, titolo) deve risultare almeno 36 px sul fotogramma finale. I dettagli d'atmosfera (orari, etichette) possono essere piccoli come nel tuo editor.
- **UI credibili ma non copie.** Sono ricostruzioni in stile, con glifi stilizzati nei colori dei marchi, mai loghi ufficiali.

## 3. Scrivere un blocco: `gfx/blocks/<pacchetto>/<nome>.js`

```js
import * as THREE from 'three';
import { lin, eout, eio, back, elastic, mix, rr, typed, wrapLines, phys, glowSprite, canvasTex } from '../../core/util.js';
import { makeIcon3D, drawIcon, iconColor } from '../../core/icons.js';
import { makePhone, makeWindow, makeCard } from '../../core/devices.js';

export default {
  name: 'counter',          // il nome da usare in scenes.json "block"
  stage: true,              // true = vive nel pannello (apre lo split); false = sopra il volto
  lead: 0.1, exit: 0.3,     // anticipo sulla parola e durata dell'uscita (default)
  // dur: 2.0,              // durata se la scena non ha until
  prepare(c, s, r) {        // UNA volta all'avvio: calcola i tempi, registra effetti e citazioni
    const sp = c.span(r.count, s.at?.i);            // [inizio, fine, i0, i1] delle parole
    c.sfx('riser', s.t0, 0.8, { d: 1.2 });           // effetti: vedi §5
    return { accent: '#FFD24D', tEnd: sp ? sp[1] : s.t0 + 1.5 };   // va in d (e accent colora il pannello)
  },
  build(c, r, d) {          // quando la scena entra in campo (ed è distrutta quando esce)
    const g = c.group();                             // gruppo three.js della scena
    return {
      update(t) { c.place(g, 540, 520, 0); g.scale.setScalar(c.S * back(lin(t, c.t0, c.t0 + 0.4))); },
      under(x, t, k) {},    // opzionale: 2D sotto il 3D (canvas del fotogramma)
      over(x, t, k) {},     // opzionale: 2D sopra il 3D
      dispose() {},         // opzionale
    };
  },
};
```

**Cosa contiene `c`:**

| Campo | A cosa serve |
|---|---|
| `c.t0`, `c.tOut`, `c.t1` | Tempi della scena |
| `c.k(t)` | Apertura dello split |
| `c.S` | Scala del palco: moltiplicala alla scala dei tuoi oggetti |
| `c.place(obj, u, v, z)` | Posiziona sul palco. La z è scalata |
| `c.world(u, v, z)` | `Vector3` nel mondo |
| `c.placeFrame(obj, x, y, z)` | Posiziona in px del fotogramma |
| `c.overlay(dx, dy)` | Ancoraggio a lato del volto |
| `c.span(ref)`, `c.ref(ref)`, `c.tS(r)`, `c.tE(r)` | Tempi delle parole |
| `c.WORDS` | `[[inizio, fine, parola], …]` |
| `c.sfx(nome, t, gain, opz)` | Registra un effetto sonoro |
| `c.flash(t, colore)` | Lampo |
| `c.quote(i, j)` | Mette tra virgolette le parole i..j |
| `c.hideCaptions(a, b)` | Nasconde i sottotitoli tra a e b |
| `c.L` | Il layout: `L.W`, `L.H`, `L.name` |
| `c.THREE` | La libreria three.js |

**Convenzioni di movimento**, le stesse del tuo editor:
- **Entrata:** dal basso o con scala `back`/`elastic`, in 0.35–0.45 s.
- **Uscita:** `eio` in 0.3 s, verso il basso o di lato.
- **Mentre è in scena:** fluttuazione leggera, con `sin(t*2)*10` di posizione e rotazioni di 0.02–0.06.
- **Scale tipiche:** telefono 0.87, icona 290, finestra 900x600 a scala ≤0.95.

Registra il blocco nel `index.js` del pacchetto: `import counter from './counter.js'; export const INFO = { counter, … }`.

**Finestre (`window`, `laptop`) e terminale.** `dir` è solo la direzione d'entrata della finestra (±1, numerico).
La cartella del prompt del terminale si scrive **`cwd`** (`"cwd": "~/laser"`); un `dir` scritto come stringa vale
ancora come `cwd` per compatibilità e non tocca più l'entrata. `enter: "none"` = la finestra è già in scena (continua
quella della scena prima, senza entrata). Nel terminale `ask` = testo scritto nel riquadro d'ingresso di Claude Code
(`> …`) che compare dopo l'output al posto del prompt.

**`voice_command`** (pacchetto desktop): comandi a voce. La finestra della scena prima **resta in scena** (stessi
testi e, se era zoomata, lo stesso zoom che scende sul riquadro di Claude Code); davanti, in basso a destra, sale un
microfono 3D con l'onda (barrette che pulsano con i tempi delle parole dette) e le parole di `say` volano dal
microfono al cursore, mentre nel riquadro si scrive `text`.
```json
{ "block": "window", "app": "terminal", "cwd": "~/laser", "zoom": "Claude", "zoomOut": "comanderemo", "exit": 0, "until": "comanderemo", … },
{ "block": "voice_command", "at": "comanderemo", "say": "comanderemo..voce", "text": "costruisci il software del laser", "label": "Con la voce", "until": "siete" }
```
Parametri: `say` (parole che volano, default quelle della scena), `text` (comando, default le parole di `say`),
`window` (parametri della finestra, default quelli dell'ultima `window` del video), `enter` (`"none"` se continua una
finestra: metti `"exit": 0` sulla scena `window` prima e `zoomOut` dopo la sua fine), `label`, `icon` (default `mic`),
`micPos` [u,v], `accent`, `group` (default 0.45: parole dette con inizi a meno di 0,45 s, max 3, volano insieme in una
pastiglia, come una pagina di sottotitoli; `0` = una pastiglia per parola).
Il comando si scrive **a pezzi**, uno per pastiglia: ogni pezzo parte quando la sua pastiglia arriva al cursore
(volo 0,42 s la prima, 0,32 le altre) e l'ultimo finisce entro 0,15 s. La pastiglia atterra con il bordo sinistro sul
cursore (sempre dopo l'ultimo carattere), quindi non copre mai il testo. Lascia almeno 0,5 s di comando fermo prima
dell'uscita (in genere `until` sulla parola dopo con `"outLead": 0`). In uscita microfono, onda ed etichetta scendono
insieme alla finestra (niente rimpicciolimento).

## 4. Schermi del telefono: `gfx/screens/more/<nome>.js`

Il blocco `phone` disegna il telefono 3D. Lo schermo è un modulo:

```js
export default {
  name: 'telegram', dark: false, accent: '#2AABEE',
  prepare(c, s, r, st) { /* opzionale: tempi in più → metti in st, effetti con c.sfx */ },
  draw(x, w, h, t, st) { /* canvas 600 x 1329 */ },
};
```

Campi già pronti in `st`:

| Campo | Contenuto |
|---|---|
| tutti i campi della scena | `contact`, `text`, `reply`, `items`, … |
| `clock` | L'orario mostrato |
| `typeA`, `typeB` | Intervallo in cui si digita `text` |
| `send` | Momento dell'invio |
| `kbIn` | Entrata della tastiera |
| `replyA`, `replyB` | Intervallo della risposta che si scrive |
| `t0`, `tOut` | Tempi della scena |
| `st.at(ref, default)` | Restituisce il tempo di una parola |

Helper in `core/ui.js`: `statusBar`, `keyboardAnim` (la tastiera con il tasto premuto), `spark`, `avatar`, `ticks`, `backChevron`, `caret`, `typingDots`.

Gli effetti di digitazione e invio li registra già il blocco `phone`.

**Zoom sul messaggio** (blocco `phone`): `"zoom": "ciao"` (una parola, `"a..b"` o `{"t": 12.1}`), `"zoomOut": {"t": 13.4}`
(default: 0,5 s prima dell'uscita). Sulla parola il telefono si raddrizza e cresce fino alla scala massima che lo tiene
**intero** nel pannello (≥ 40 px di margine, calcolata dal formato), e lo schermo ingrandisce la zona del testo finché
il messaggio arriva a `zoomText` px sul fotogramma (default 38). Il telefono non esce mai dal pannello: si ingrandisce
il contenuto dello schermo, come lo zoom interno del blocco `window`. Altri parametri: `focus` ([fx,fy] 0..1, punto
fisso), `zoomScale` (ingrandimento massimo dello schermo), `zoomPhone` (scala del telefono durante lo zoom).
Lo schermo indica cosa inquadrare scrivendo in `draw` `st.focusRect = [x, y, w, h]` (px del canvas 600 x 1329):
`whatsapp` inquadra il campo di scrittura mentre si digita, poi segue la bolla inviata (e la risposta, se c'è); `home`
passa quello dell'app che apre. Uno schermo senza `focusRect` usa il punto `[0.5, 0.8]`. Con lo zoom il canvas dello
schermo è a doppia densità (resta nitido).

**Testo grande (niente ritaglio).** Uno schermo che dichiara `textScale: true` (oggi `whatsapp`, e `home` quando apre
WhatsApp tramite `textScaleOf`) durante lo zoom **non viene ritagliato**: il blocco gli passa `st.ts` (da 1 a
`zoomScale`, default calcolato perché il testo del campo arrivi a `zoomText` px) e lo schermo si ridisegna più grande,
come il "testo grande" di iOS: intestazione, campo, bolle e font crescono, il testo va a capo dentro lo schermo, il
campo cresce in altezza, la tastiera resta larga quanto lo schermo (10 tasti interi per riga) e cresce solo in altezza,
la chat scorre sotto l'intestazione. Nessun elemento è mai tagliato ai lati. Per i nuovi schermi conviene fare lo
stesso (leggere `st.ts` e moltiplicare misure e font); senza `textScale` resta lo zoom a ritaglio.
`"zoomOut": "end"` (o `false`) = resta zoomato fino alla fine (utile per chiudere il video sul messaggio grande).
`keyboard(x, w, h, dark, tasto, ks)` / `keyboardAnim(…, t, ks)` in `core/ui.js`: `ks` = fattore d'altezza della tastiera.

## 5. Effetti sonori disponibili

Sono sintetizzati in `pipeline/audio.py`, quindi niente diritti:

| Effetto | Opzioni |
|---|---|
| `whoosh_up` / `whoosh_down` / `whoosh` | `d` |
| `thud` | |
| `click` / `type` | |
| `pop` | `f` = altezza in Hz |
| `ding` | `f` |
| `impact` | |
| `riser` | `d` = durata |
| `tick` | |
| `cash` | |
| `error` | |
| `notify` | |
| `swoosh` | |

Lo split aggiunge da solo `whoosh_up` quando si apre e `whoosh_down` all'uscita delle scene.

## 6. Icone: `core/icons.js`

Circa 120 icone stilizzate, tra marchi e generiche. Le funzioni sono:
- `makeIcon3D('gmail', 290)`: icona 3D;
- `drawIcon(ctx, 'gmail', cx, cy, size)`: icona piatta, da usare dentro le UI;
- `iconColor('gmail')`: il colore dell'icona.

Gli alias accettati sono in `ALIAS`, per esempio `gpt`, `ig`, `yt`, `soldi`, `idea`, `incisore`.

Icona `laser` (alias `incisore`, `incisione`): testa di incisore laser con il raggio rosso sulla lastra, solco inciso e
scintille, su fondo rosso/arancio. Per i "buchi" nei glifi si dipinge con `CUR_BG` (il colore di fondo dell'icona),
non con `destination-out`.

## 7. Provare senza video

`tools/prova.sh scenes/prove/x.json [reel|youtube] [scenes|all|t1 t2…]`

Il file di prova contiene `"script": "testo finto…"`, che sostituisce la trascrizione (una parola ogni 0.32 s). Il comando produce `work/prove/x_<formato>/foglio.jpg`, un provino con 3 fotogrammi per scena. Con `all` produce anche il video di prova con gli effetti.

**Controllare sempre il provino in tutti e due i formati** prima di dire che un blocco è pronto.

## Inquadrature YouTube: regolazioni per scena

- `"shot": "scheda" | "schermo"` e `"side": "left" | "right"`: vedi `STILE.md`.
- `"shotScale"`: scala del palco nell'inquadratura. I default in SCHERMO dipendono dal blocco: `window` 1.3, `voice_command` 1.12, `laptop` 1.2, `desk` 1.15, il resto 1.0.
- `"shotY"`: spostamento verticale del palco in px. Default `voice_command` -70, perché microfono e scritta stanno sotto la finestra.
- YouTube non ha sottotitoli: si riaccendono con `"captions": {"show": true}`. I fotogrammi senza niente di visibile (volto pieno) non passano per il PNG (`window.FRAME_EMPTY`).
