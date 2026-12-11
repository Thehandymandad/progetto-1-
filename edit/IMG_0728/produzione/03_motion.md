# 03 - Motion design: IMG_0728

**Formato:** YouTube 16:9 (provato anche il 9:16 sui file di prova della libreria).
**File scene:** `editor_reel/scenes/IMG_0728.json`
**Provino sul video vero:** `editor_reel/work/IMG_0728/provino/foglio.jpg` (copiato in `03_provino.jpg`), 27 fotogrammi,
0 errori in console. Contiene i 3 fotogrammi per scena più altri 12 di controllo: il passaggio dal terminale al
microfono (5,47 / 5,70 / 6,50 / 6,80) e lo zoom del telefono (11,30 / 11,80 / 12,40 / 12,80 / 12,95 / 13,20 / 13,65 / 14,20).

## Cosa ho fatto (i 4 punti di "Blocchi nuovi da creare")

### 1. Bug `dir` del terminale → `cwd`
- `screens/terminal.js`: la cartella del prompt ora si chiama `cwd` (default `~/automazioni`). Se nel file scene
  c'è un `dir` scritto come stringa, vale come `cwd` (compatibilità).
- `window.js`, `laptop.js`, `phone.js`: la direzione d'entrata accetta solo un `dir` numerico (±1). Un `dir` stringa
  viene ignorato, quindi niente più rotazioni NaN né finestra invisibile.
- In `IMG_0728.json` c'è `"cwd": "~/laser"`. Nel provino il prompt mostra `➜ ~/laser claude` (3,93-5,47 s).
- Ho verificato la compatibilità nel file di prova `voce_zoom.json`, che usa apposta `"dir": "~/laser"`: il prompt è
  giusto e la finestra entra.

### 2. Icona `laser` (alias `incisore`, `incisione`)
- In `core/icons.js` c'è un glifo stilizzato: binario del portale, testa con feritoie, ugello, raggio rosso con anima
  bianca e alone, lastra in prospettiva con lo spessore, solco inciso, bagliore all'impatto e scintille gialle e
  bianche. Il fondo è un gradiente rosso/arancio (#FF7A45 → #D2261C) e la tessera 3D è lucida come le altre icone.
  Non uso `destination-out`: per le feritoie dipingo con `CUR_BG`.
- Nel titolo della battuta 1 ho messo `"icon": "laser"` al posto di `code`. Si legge anche piccola sull'angolo
  (2,10 e 3,40 s).

### 3. Zoom nel blocco `phone`
- Parametri: `"zoom"` (parola, `"a..b"` o `{t}`) e `"zoomOut"`. Facoltativi: `zoomText` (default 38 px), `zoomScale`,
  `zoomPhone`, `focus`.
- **Scelta:** il telefono **non esce mai dal pannello**. Rispetto la regola delle finestre intere, che vale anche per
  il telefono, invece di ritagliarlo sul pannello. Durante lo zoom succedono due cose:
  1. il telefono si raddrizza e cresce fino alla scala massima che lo tiene intero (calcolata dal formato: su YouTube
     circa 1,13 invece di 0,91, con ≥ 50 px di margine sopra e sotto);
  2. lo schermo ingrandisce la zona del testo, come lo zoom interno del blocco `window`.
- Lo schermo indica cosa inquadrare con `st.focusRect`. WhatsApp inquadra il campo di scrittura mentre si digita, poi
  la camera scorre sulla bolla verde. Lo scorrimento parte 0,2 s prima dell'invio e dura 0,42 s, così la bolla non
  resta tagliata. `home` passa l'inquadratura dell'app che apre.
- Con lo zoom il canvas dello schermo è a doppia densità, quindi il testo ingrandito resta nitido.
- All'invio il rimbalzo del telefono è ridotto a 1/3 quando è zoomato, così resta nel margine.
- **In `IMG_0728.json`:** `"zoom": "ciao"` e `"zoomOut": {"t": 13.4}`.
  - Ho scelto "ciao" e non "stai" (l'esempio dello storyboard) perché così la camera arriva sul campo **mentre il
    messaggio si scrive**: lo zoom va da 11,55 a 12,10 e la digitazione da 11,65 a 12,83. Con "stai" lo zoom
    sarebbe finito a digitazione quasi chiusa.
  - Lo zoom torna indietro a 13,4-13,9, per mostrare tutta la chat con "sta scrivendo…" nell'intestazione (battuta
    8) prima della fine.
- **Misure sul fotogramma 1920x1080** (prima erano circa 15-16 px):
  - "Ciao, come stai?" nel campo, mentre si scrive: **circa 38 px** di corpo (maiuscola alta circa 28 px).
  - Nella bolla inviata: **circa 33 px** (maiuscola circa 24 px).

### 4. Blocco `voice_command` (fatto, al posto dell'`icon_pop` del microfono)
- Si trova in `gfx/blocks/desktop/voice_command.js`, è registrato in `desktop/index.js` e documentato in LIBRERIA.md.
- **La finestra della battuta 2 resta in scena.** La scena `window` ha `"exit": 0` e `voice_command` la riprende con
  gli stessi parametri e lo stesso zoom: si costruisce con lo stesso blocco `window` in modalità `enter: "none"`.
  Tra 5,43 e 5,47 il fotogramma è identico, senza stacco.
- **Lo zoom scende sul riquadro di Claude Code.** Lo zoom 1,75 della finestra scivola da "✓ Pronto per il laser" al
  riquadro d'ingresso (`> …`, bordo arancio #D97757, sotto "? per le scorciatoie"). Lì si scrive
  **"costruisci il software del laser"** su due righe, a circa 38 px.
- **Il microfono.** In basso a destra sale con una molla elastica il microfono 3D rosa (icona `mic`), con alone e
  onda: 7 barrette 3D lucide che pulsano sui tempi delle parole dette. Sotto c'è la scritta "Con la voce".
- **Le parole dette** ("comanderemo", "con", "la", "voce") nascono sopra il microfono come pastiglie rosa, volano ad
  arco fino al cursore del riquadro e si rimpiccioliscono fino a sparire. Entrata con molla sulla scala. Il volo dura
  0,3-0,5 s e l'ultima parola atterra prima dell'uscita, a 7,0.
- **Suoni:** pop e ding del microfono, un fruscio leggero per ogni parola, i clic della digitazione.
- **Parametri:** `say`, `text`, `window` (di default eredita l'ultima `window` del video), `enter`, `label`, `icon`,
  `micPos`, `accent`.
- **Uscita** a 7,0, come prima. Il pannello si chiude prima di "siete" (split 0,76-7,23 s, come nello storyboard).
- Per far funzionare `voice_command` ho aggiunto al terminale il parametro `ask`: il riquadro di Claude Code, che si
  può usare anche nel blocco `window` da solo. Ho aggiunto anche `enter: "none"` al blocco `window`.

## Decisioni e perché
- **Onda sonora dai tempi delle parole e non dall'RMS di `a.wav`.** Il motore gira in Chromium e vede solo la
  cartella `gfx/`: `a.wav` non arriva al browser e `run.sh` (che non devo toccare) non lo copia. Le barrette seguono
  inizio e fine di ogni parola della trascrizione, con una piccola variazione per barretta, quindi pulsano a tempo
  con la voce.
- **Il riquadro di Claude Code è stretto alla parte inquadrata dallo zoom.** Così si vede chiuso e intero, invece di
  un bordo tagliato a destra. Il testo va a capo dentro.
- **"Con la voce" sotto il microfono resta**, come chiede lo storyboard. La scritta è tenuta dentro il palco anche
  nel 9:16: l'ho controllato e corretto, prima nel reel usciva dal bordo destro.
- La bolla inviata a 33 px (e non 36) è un limite di geometria, vedi sotto. Ho preferito vedere tutta la bolla, con
  ora e spunte blu chieste dallo storyboard, piuttosto che ingrandire tagliando le spunte.

## File toccati
- `editor_reel/gfx/blocks/desktop/screens/terminal.js`: `cwd`, compatibilità con `dir`, riquadro `ask`, target `ask`.
- `editor_reel/gfx/blocks/desktop/window.js`: `entryDir` numerico, `enter: "none"`, `LAST` (ultima finestra), espone
  `Wn` e `g`.
- `editor_reel/gfx/blocks/desktop/laptop.js`: `entryDir` numerico.
- `editor_reel/gfx/blocks/desktop/desk.js`: salva l'inquadratura dello zoom in `st._view` (serve per proiettare il
  cursore).
- `editor_reel/gfx/blocks/desktop/voice_command.js`: **blocco nuovo**.
- `editor_reel/gfx/blocks/desktop/index.js`: registrazione di `voice_command`.
- `editor_reel/gfx/blocks/phone.js`: zoom, `entryDir` numerico, rimbalzo ridotto quando è zoomato.
- `editor_reel/gfx/core/devices.js`: `makePhone({res})`, canvas dello schermo a densità doppia.
- `editor_reel/gfx/screens/whatsapp.js`: `st.focusRect` (campo, poi bolla, poi risposta).
- `editor_reel/gfx/screens/more/home.js`: passa `focusRect` dall'app aperta.
- `editor_reel/gfx/core/icons.js`: **icona `laser`** e alias `incisore` / `incisione` / `engraver`.
- `editor_reel/scenes/IMG_0728.json`:
  - battuta 1: `icon: "laser"`;
  - battuta 2: `cwd: "~/laser"` ed `exit: 0`;
  - battuta 3: `voice_command` (`say: "comanderemo..voce"`, `text: "costruisci il software del laser"`);
  - battuta 6-8: `zoom: "ciao"` e `zoomOut: {t: 13.4}`.
- `editor_reel/scenes/prove/voce_zoom.json`: **prova nuova**, con titolo e icona laser, terminale con `dir` stringa
  (compatibilità), `voice_command` e telefono home → WhatsApp con zoom. Entra in `prova_tutto.sh`.
- `editor_reel/LIBRERIA.md`: finestre e terminale (`cwd`, `enter`, `ask`), `voice_command`, zoom del telefono e
  `focusRect`, icona `laser`.
- `editor_reel/catalogo/ELENCO.md`: rigenerato con `tools/elenco.py` (66 blocchi e schermi, 140 icone).
- Non ho toccato `pipeline/audio.py` né `run.sh`.

## Verifiche
- `tools/prova_tutto.sh`: 20 file di `scenes/prove` × 2 formati = 40 provini, **righe errore: 0 su tutti e 40**
  (compresa la prova nuova `voce_zoom.json`). L'esito è in `editor_reel/work/prove/riepilogo.txt`. Ho controllato a
  occhio anche `desktop_lavoro` (terminale con `cwd` di default `~/automazioni`): invariato.
- `voce_zoom.json` guardata a occhio in YouTube e in 9:16. Il telefono zoomato resta intero con margine in tutti e
  due i formati; nel reel ho corretto l'etichetta del microfono che usciva dal bordo.
- Provino sul video vero, controllato fotogramma per fotogramma:
  - **prompt:** "~/laser" dal 3,93 s;
  - **icona laser:** sul titolo a 2,10 e 3,40 s;
  - **telefono leggibile:** campo a circa 38 px (11,97-12,80 s), bolla a circa 33 px (13,20 s);
  - **nulla sul volto:** il volto resta nella metà destra senza grafica sopra; le emoji sono a lato, come prima.

## Limiti
- **La bolla inviata è a circa 33 px, non 36.** La bolla vera di WhatsApp (testo, ora e spunte) è larga circa 365 px
  su uno schermo di 600. Con il telefono intero nel pannello, mostrarla tutta permette al massimo circa 33-34 px. Il
  testo mentre si scrive invece supera i 36 px.
- **Lo zoom interno ritaglia il contenuto dello schermo** (tastiera e tasto invio tagliati ai lati mentre si scrive).
  È un primo piano dentro lo schermo, come lo zoom del blocco `window`: il telefono resta intero.
- **"sta scrivendo…" nell'intestazione resta piccolo** (circa 12 px) dopo lo zoom indietro. È un dettaglio
  d'atmosfera, come prima.
- **Sul pannello sinistro le parole che volano ripetono i sottotitoli** "comanderemo / con la voce". È voluto dallo
  storyboard: le parole diventano il comando.
- **L'anteprima (`preview.py`) usa un solo fotogramma fisso del video come sfondo**, quindi nel foglio la posa del
  volto non cambia. Le posizioni del volto nello split sono quelle del motore.
