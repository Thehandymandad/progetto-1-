# Rifare l'editor da zero: tutto quello che serve

Questa guida spiega come ricostruire l'editor video automatico: lo stesso motore, le stesse icone, le stesse grafiche e la stessa troupe. **Lo stile lo scegli tu**: puoi tenere quello di questo canale oppure farne uno tuo. È scritta in modo semplice: se un termine è tecnico, accanto c'è la spiegazione.

**Motore e stile sono due cose separate.**
- Il **motore** è uguale per tutti: trascrive, taglia, aggancia le grafiche alle parole, disegna, compone, mixa e controlla.
- Lo **stile** è quello che vede e sente lo spettatore: colori, font, sottotitoli, forma delle icone, come entrano le animazioni, inquadrature, colore del girato, musica. Lo decidi tu in una **scheda dello stile** (capitolo 4) e il motore la segue.

Le strade sono due.

- **Strada A, partire da questo progetto (10 minuti).** Scarichi il progetto e lo installi. Ottieni l'editor esattamente com'è, pixel per pixel, con lo stile di questo canale. Se vuoi un altro stile, lo cambi dopo seguendo il capitolo 4.4. Vedi il capitolo 1.
- **Strada B, ricostruzione da zero con Claude Code (qualche giorno).** Compili la scheda dello stile (capitolo 4), poi dai a Claude Code i prompt del capitolo 12, uno alla volta, con le specifiche dei capitoli 2-11. Ottieni lo stesso motore, scritto di nuovo, con il tuo stile. Se lasci la scheda con i valori di esempio, ottieni lo stile di questo canale: misure, colori e tempi sono quelli veri del progetto.

Per una copia *identica al pixel* la strada giusta è la A: il codice esatto (per esempio come è disegnata ognuna delle 140 icone) sta nei file del progetto.

---

## 0. In una pagina: cosa fa e come è fatto

Gli dai un video in cui parli. Ti restituisce il video montato:
1. **ascolta**: trascrive ogni parola con il suo tempo esatto;
2. **taglia**: toglie pause ed errori;
3. **decide cosa mostrare**: un file di "regia" dice quale grafica va su quale parola;
4. **disegna**: un browser invisibile disegna le grafiche 3D fotogramma per fotogramma, su sfondo trasparente;
5. **compone**: colore del girato, zoom, inquadrature, grafiche sopra;
6. **audio**: voce pulita, musica in sottofondo che si abbassa quando parli, effetti sonori sui movimenti;
7. **controlla**: un controllo automatico trova silenzi, voce mancante, volume sbagliato, grafica sul volto.

Due formati: **reel** verticale 9:16 (1080x1920) e **YouTube** orizzontale 16:9 (1920x1080).

```
progetto/
├── .claude/agents/          la troupe: montatore, regista, motion-designer, fonico-colorista, supervisore
├── PRODUZIONE.md            come lavora la troupe
├── raw_footage/             i girati originali
├── edit/<clip>/produzione/  i documenti di ogni passo (01_montaggio.md, 02_regia.md, …)
├── output/                  i video finiti
└── editor_reel/             lo strumento
    ├── run.sh               un comando fa tutto
    ├── STILE.md             stile YouTube (tre inquadrature)
    ├── LIBRERIA.md          come si usano e si aggiungono blocchi e icone
    ├── pipeline/            Python e ffmpeg: trascrizione, tagli, colore, audio, mix
    ├── gfx/                 motore grafico (three.js nel browser)
    │   ├── core/            motore, layout, icone, dispositivi, sottotitoli, palco
    │   ├── blocks/          i blocchi: base, desktop, data, info, tavola
    │   ├── screens/         schermi del telefono
    │   └── render.mjs       disegna i fotogrammi con il browser invisibile
    ├── tools/               qc.py (controllo), prova.sh (provini), elenco.py (catalogo)
    ├── scenes/              un file di regia per ogni video
    ├── catalogo/            ELENCO.md, provini, icone.png
    ├── work/                file di lavoro (non serve salvarli)
    └── out/                 video finiti dell'editor
```

---

## 1. Strada A: partire da questo progetto

### 1.1 Cosa installare (Mac)

| Programma | A cosa serve | Comando |
|---|---|---|
| **Homebrew** | Installa gli altri programmi su Mac | dal sito brew.sh |
| **Claude Code** | Il "cervello": legge, scrive e lancia i programmi. Serve un abbonamento Claude | dal sito di Claude Code |
| **ffmpeg** | Taglia, unisce, converte, misura e mixa audio e video | `brew install ffmpeg` |
| **Python 3.10+** | Il linguaggio dei pezzi che lavorano sul video | `brew install python` |
| **faster-whisper** | Trascrive la voce parola per parola, con i tempi | `pip3 install faster-whisper` |
| **OpenCV + numpy** | Lavora sulle immagini (colore, zoom, trova il volto) e sui numeri | `pip3 install opencv-python numpy` |
| **Node.js 18+** | Fa girare il motore delle grafiche | `brew install node` |
| **three.js 0.170** | Disegna le grafiche 3D | si installa da solo con `npm install` |
| **Playwright 1.63 + Chromium** | Il browser invisibile che disegna i fotogrammi | `npx playwright install chromium` |
| **Font** | Montserrat, Inter, Lora, JetBrains Mono | si installano da soli con `npm install` (pacchetti @fontsource) |

### 1.2 Installare e provare

```bash
git clone <indirizzo del progetto> editor && cd editor/editor_reel
pip3 install faster-whisper opencv-python numpy
cd gfx && npm install && npx playwright install chromium && cd ..
tools/prova.sh scenes/prove/inquadrature.json youtube all   # provino senza video: se esce il foglio, funziona
```

### 1.3 Montare un video

```bash
./run.sh ~/Desktop/mio_video.mov                                   # 1) trascrive e taglia, stampa le parole numerate
# 2) scrivi (o fai scrivere al regista) scenes/mio_video.json
./run.sh ~/Desktop/mio_video.mov scenes/mio_video.json youtube     # 3) video finito in out/mio_video_youtube.mp4
```

In pratica: apri Claude Code nella cartella del progetto e scrivi **"Produci mio_video"**. Claude fa da produttore, chiama la troupe e ti consegna il video finito.

---

## 2. Strada B, passo 1: la base (taglio e trascrizione)

### 2.1 Trascrizione: `pipeline/transcribe.py`
- Audio estratto a **16 kHz mono**: `ffmpeg -i video -ac 1 -ar 16000 a.wav`.
- Modello **faster-whisper `small`** (sul Mac con GPU va bene `large-v3`), `compute_type="int8"`, `language="it"`, `word_timestamps=True`, `beam_size=5`.
- Uscita `words.tsv`: una riga per parola con `inizio fine parola`, tempi a due decimali.

### 2.2 Tagli: `pipeline/plan.py`
- Trova i silenzi con ffmpeg `silencedetect=n=-35dB:d=0.2`.
- **Correzione:** se Whisper fa iniziare una parola dentro un silenzio, l'inizio si sposta alla fine del silenzio.
- **Regole di taglio:**
  - si taglia ogni pausa più lunga di **0,28 s** (`MAX_GAP`);
  - si lasciano **0,07 s** di margine prima e dopo ogni parte parlata (`PAD`);
  - si scartano i pezzi parlati sotto 0,15 s.
- Correzioni dei nomi (`RENAME`): whatsapp→WhatsApp, clod/cloud→Claude, excel→Excel. Nel file di regia se ne aggiungono altre con `"rename"`.
- Uscita `plan.json`:
  - `segs`: i pezzi tenuti del girato;
  - `cuts`: il punto di inizio di ogni pezzo nel video tagliato;
  - `dur`: la durata finale;
  - `words`: le parole con i tempi **rimappati sul video tagliato**.

### 2.3 Taglio vero: `pipeline/cut.py`
- Ogni pezzo con `trim`/`atrim`, poi `concat`.
- **Micro-dissolvenze audio** contro i "clic": 12 ms in entrata e 15 ms in uscita su ogni pezzo.
- Video a **30 fps**, più **1 s di coda** (ultimo fotogramma fermo e audio muto) per la chiusura.
- Codifica: libx264 `crf 12` `veryfast`, `yuv420p`; audio PCM.

### 2.4 Parole numerate: `pipeline/parole.py`
Stampa `indice  tempo  parola`. Serve per scrivere il file di regia.

---

## 3. Passo 2: il motore grafico

### 3.1 Come funziona
- **Pagina:** `gfx/index.html` carica three.js da `node_modules` (importmap) e i font da `fonts.css`.
  - Ha un solo canvas, 1080x1920 o 1920x1080, con fondo trasparente.
- **Motore:** `core/engine.js` espone `window.renderFrame(t)`.
  - Per un tempo `t` disegna il fotogramma: 2D sotto, 3D, 2D sopra.
  - Restituisce `k`, cioè quanto è aperto il pannello.
- **Disegno dei fotogrammi:** `render.mjs` apre la pagina in **Chromium headless** con Playwright e chiama `renderFrame` per ogni fotogramma a **30 fps**.
  - Salva un PNG trasparente per fotogramma.
- **Velocità:**
  - **lavora su più pagine in parallelo** (fino a 6, `WORKERS`), ognuna con un pezzo continuo di fotogrammi;
  - se un fotogramma è vuoto (`window.FRAME_EMPTY`), non salva il PNG.
- **File scritti insieme ai PNG:**
  - `k.json`: apertura del pannello per fotogramma;
  - `cam.json`: posizione della scheda del volto su YouTube;
  - `layout.json`, `sfx.json` (effetti sonori con i tempi) e `scenes_timing.json`.
- **Server locale:** `run.sh` serve la cartella `gfx/` con `python3 -m http.server 8765`.

### 3.2 Impostazioni 3D (uguali in tutti i blocchi)
- **Camera:**
  - prospettiva con **FOV 30°**;
  - distanza `D = (H/2) / tan(15°)`, così 1 unità 3D = 1 pixel sul piano z=0.
- **Resa dei colori:** `ACESFilmicToneMapping`, esposizione **1,05**, `SRGBColorSpace`.
- **Riflessi:** ambiente `RoomEnvironment` (PMREM, sfocatura 0,04).
- **Luci:**
  - **key** bianca intensità **2,2** in posizione (-800, 1200, 2000);
  - **rim** azzurrina `#88ccff` intensità **1,4** in posizione (1200, -200, -600).
- **Materiale "lucido" standard** (`phys`): MeshPhysicalMaterial con metalness 0,15, roughness 0,28, clearcoat 1, clearcoatRoughness 0,12.
- **Schermi:** gli schermi di telefono, finestre e icone sono canvas 2D usati come texture, con `toneMapped: false` (colori esatti).

### 3.3 Il "palco"
- Ogni blocco ragiona in un riquadro fisso **1080x1040** (il pannello del reel).
  - `(0,0)` è in alto a sinistra, il centro è `(540,520)`.
- Il layout porta il palco sul fotogramma. Lo stesso blocco funziona così in tutti e due i formati.
- Le parti 3D stanno dentro u 40..1040 e v 40..1000 (margine di 40 px).

### 3.4 Formato reel 9:16 (`core/layouts.js`)
- **Palco:** x 0, y 880, 1080x1040: il pannello sale dal basso con la giunta a y 880.
- **Volto:** quando il pannello è aperto, il video sale di **460 px**.
- **Sottotitoli:**
  - a pannello chiuso: centro (540, 1500), corpo 100, larghezza massima 960;
  - a pannello aperto: (540, 886), corpo 92;
  - massimo 16 caratteri per pagina.
- **Badge sopra il volto:** ancoraggio (830, 420).
- **Volto:** centro indicativo (540, 760).

### 3.5 Formato YouTube 16:9: le tre inquadrature (dettagli in `editor_reel/STILE.md`)

Il meccanismo (il volto che si sposta in una scheda e la grafica accanto) è del motore. Misure, colori e quali inquadrature usare sono stile: qui ci sono i valori di esempio, che la scheda del capitolo 4 può cambiare.

| Inquadratura | Cosa si vede | Misure |
|---|---|---|
| **PIENO** | Volto a tutto schermo | Zoom "punch-in" sulle parole forti (`punch: [{at, z: 1.08-1.14, dur}]`) |
| **SCHEDA** | Fondo scuro caldo; volto in una scheda verticale a sinistra o a destra; grafica accanto | Scheda **500x640**, angoli **28**, a **90 px** dal bordo, centrata in verticale. Palco da 40 px dopo la scheda a 40 px dal bordo, scala 0,9 |
| **SCHERMO** | UI grande; volto in una schedina in basso a destra | Schedina **300x380**, angoli **22**, margine **40**. Palco a scala 1,0 (finestra 1,3; comando vocale 1,12 spostato su di 70 px; portatile 1,2) |

- **Passaggio** tra inquadrature: **0,5 s** con ease-in-out, che parte **0,4 s** prima della scena. La scheda del volto si trasforma senza salti.
- **Chiavi nel file di regia:**
  - `"shot": "scheda" | "schermo"` (senza = PIENO);
  - `"side": "left" | "right"`;
  - `"shotScale"`, `"shotY"`.
- **Fondo caldo** (`drawWarm` in `core/stage.js`):
  - **sfondo:** gradiente radiale `#2a1b13` → `#1a110c` → `#0b0705`;
  - **bagliore** d'accento all'13% dietro il palco;
  - **griglia** di 64 px a opacità 0,035 che scorre piano;
  - **vignetta** al 60%;
  - **alone** colorato attorno alla scheda: ombra 70 px;
  - **bordo** della scheda: 2,5 px nel colore d'accento schiarito del 35%.
- **Niente sottotitoli su YouTube.** Si riaccendono solo con `"captions": {"show": true}`.

### 3.6 Il pannello del reel (`drawStage`)

Valori di esempio: colori e griglia si cambiano dalla scheda dello stile.
- **Fondo:** gradiente `#121821` → `#05070b`.
- **Bagliore** radiale del colore della scena al 42%.
- **Pavimento prospettico:**
  - 25 linee che convergono, opacità 0,16;
  - 12 linee orizzontali che scorrono (velocità 0,8, curva 2,2).
- **Bordo luminoso:** 5 px nel colore della scena, alone 26 px.
- **Angoli** arrotondati 56 px.

### 3.7 Tempi delle scene (il cuore della regia)
Nel file di regia ogni scena dice **su quale parola** entra. I tempi li calcola il motore:
- `t0` = inizio della parola `at` meno `lead`;
- `tOut` = inizio di `until` meno 0,08 s, oppure `dur`, oppure `"end"`, oppure l'inizio della scena di palco successiva;
- `t1` = `tOut + exit`, cioè la fine dell'uscita.

Il pannello si apre da solo sull'unione delle scene di palco. Due scene più vicine di 0,9 s si fondono.

**Come si indica una parola:**

| Forma | Significato |
|---|---|
| `"WhatsApp"` | La prima occorrenza dopo la scena prima |
| `"WhatsApp#2"` | La seconda occorrenza nel video |
| `"io..luca"` | Un intervallo |
| `12` | Indice della parola |
| `{"t": 3.5}` | Secondi esatti |

### 3.8 Come si scrive un blocco
Ogni blocco è un file in `gfx/blocks/<pacchetto>/<nome>.js` con:
- `name`;
- `stage`: `true` vive nel pannello, `false` sta sopra il video a lato del volto;
- `lead` ed `exit`;
- `prepare(c, s, r)`: una volta sola, calcola i tempi e registra gli effetti sonori con `c.sfx(...)`;
- `build(c, r, d)`: restituisce `update(t)`, `under(x,t,k)`, `over(x,t,k)` e `dispose()`.

Lo schema completo e tutti i campi di `c` sono in `editor_reel/LIBRERIA.md` §3.

---

## 4. Lo stile: scegli il tuo

### 4.1 Cosa puoi cambiare e cosa no

**Cosa puoi cambiare (è stile):**
- colori: accento, parola attiva dei sottotitoli, sfondi, colori delle app;
- font di titoli, sottotitoli, UI ed etichette;
- sottotitoli: se ci sono, dove stanno, quanto sono grandi, maiuscolo o no, quante parole per pagina;
- inquadrature: come si sposta il volto quando entra la grafica;
- forma e materiale delle icone e degli oggetti: 3D lucido, piatto, a contorno, opaco;
- movimento: entrate con molla o morbide, velocità, fluttuazione;
- colore del girato, zoom a ogni stacco, musica, effetti sonori, volume della voce;
- ritmo del montaggio: quanto si tagliano le pause;
- regole del regista: quanta grafica, quanto volto pieno, ogni quanto cambiare inquadratura.

**Cosa conviene tenere (rende il video leggibile in qualsiasi stile):**
- la grafica non copre mai il volto;
- le UI si vedono sempre intere, con un margine dai bordi;
- il testo da leggere è grande (almeno 36 px sul fotogramma finale);
- ogni animazione mostra quello che stai dicendo in quel momento;
- icone e UI sono ricostruzioni in stile, mai loghi ufficiali;
- il controllo automatico alla fine.

**Il motore non cambia mai:** trascrizione, tagli, tempi agganciati alle parole, disegno dei fotogrammi, compositing, mix e controllo.

### 4.2 La scheda dello stile

Copia questa scheda in un file `STILE_PERSONALE.md` e cambia i valori. Lasciala com'è per avere lo stile di questo canale. Se un valore non ti interessa, cancellalo: vale quello di esempio.

```yaml
nome_stile: "Il mio stile"

colori:
  accento: "#FF5A36"            # il colore principale delle grafiche (una parola del titolo, barre, bordo della scheda)
  parola_attiva: "#FFE14D"      # la parola che stai dicendo nei sottotitoli
  testo: "#F3EDE6"              # testo principale delle grafiche
  testo_secondario: "#CFC4BA"
  etichette: "#9A8F86"
  sfondo_youtube: ["#2a1b13", "#1a110c", "#0b0705"]   # dal centro ai bordi
  pannello_reel: ["#121821", "#05070b"]               # dall'alto al basso
  colori_app_nei_sottotitoli: si                      # WhatsApp verde, Claude arancio, … (no = tutte bianche)

font:
  sottotitoli: "Montserrat 900"
  titoli: "Inter 800"
  testo_ui: "Inter"
  corsivo: "Lora italic 500"     # per la seconda metà di un titolo; vuoto = niente corsivo
  etichette: "JetBrains Mono"

sottotitoli:
  reel: si
  youtube: no
  maiuscolo: si
  contorno: "nero"               # nero | ombra | nessuno
  max_caratteri: 16
  max_parole: 4
  posizione_reel: "giunta"       # giunta (sul bordo del pannello) | basso

inquadrature_youtube:            # vedi §3.5
  modi: [pieno, scheda, schermo] # togli quelli che non vuoi
  scheda: { larghezza: 500, altezza: 640, angoli: 28, margine: 90, alone: si, bordo: si }
  schedina: { larghezza: 300, altezza: 380, angoli: 22, margine: 40 }
  durata_passaggio: 0.5          # secondi
  punch_in: [1.08, 1.14]         # zoom sulle parole forti; [] = niente
  volto_pieno: "circa metà del tempo"
  cambio_inquadratura: "ogni 3-8 s"

reel:
  pannello_da: "basso"           # basso | nessuno (grafica sopra il video, di lato)
  volto_sale_di: 460             # px quando il pannello è aperto

oggetti_e_icone:
  aspetto: "3D lucido"           # 3D lucido | 3D opaco | piatto | contorno
  spessore_icone: 0.17           # rispetto al lato (0 = piatte)
  angoli_icone: 0.27             # rispetto al lato (0.5 = cerchio)
  luce_sulla_faccia: si          # riflesso morbido in alto
  luci: { key: 2.2, rim: 1.4, colore_rim: "#88ccff" }

movimento:
  entrata: "molla"               # molla (back/elastic) | morbida (ease-out) | taglio secco
  durata_entrata: 0.4
  durata_uscita: 0.3
  fluttuazione: si               # leggero galleggiamento degli oggetti in scena
  sfasamento_testi: 0.07         # secondi tra un elemento e il successivo

girato:
  contrasto: 1.10
  calore: [1.02, 1.0, 0.97]      # rosso, verde, blu
  saturazione: 1.04
  vignetta: 0.35
  zoom_a_ogni_stacco: [1.0, 1.13, 1.0, 1.10, 1.0, 1.12]   # [1.0] = niente zoom

audio:
  voce_lufs: -15
  musica: "sintetizzata 124 bpm" # oppure il percorso di un tuo file musicale (con i diritti)
  volume_musica: 0.16
  effetti: si                    # whoosh, pop, ding sui movimenti
  volume_effetti: 0.55

montaggio:
  taglia_pause_oltre: 0.28       # secondi; più alto = ritmo più calmo
  margine_parole: 0.07

regia:
  quanta_grafica: "solo quando serve"   # solo quando serve | spesso | quasi sempre
  tavole: si                     # grafiche editoriali con titolo e dati
  momenti_speciali: "pochi"      # parola-impatto, titolo-cinema
```

### 4.3 Tre esempi di stili diversi

Sono solo esempi per far capire quanto può cambiare. Ognuno è un'altra scheda, con lo stesso motore.

| | **Chiaro e pulito** (tutorial, ufficio) | **Neon** (tech, gaming) | **Elegante** (racconto, documentario) |
|---|---|---|---|
| Colori | Fondo `#F6F4EF`, testo `#1C1C1E`, accento blu `#2F6BFF` | Fondo `#07060F`, accento ciano `#22F3FF` e magenta `#FF2BD6` | Fondo `#101010`, testo `#EDE6DA`, accento oro `#C8A45C` |
| Font | Inter ovunque, sottotitoli Inter 700 non maiuscolo | Titoli in un font squadrato, etichette mono | Titoli serif (Lora o Playfair), testo Inter 400 |
| Sottotitoli | Sì, in basso, piccoli, parola attiva blu | Sì, grandi, parola attiva ciano con bagliore | No |
| Inquadrature | Pieno e schermo, niente scheda | Tutte e tre, passaggi veloci (0,3 s) | Pieno e scheda, passaggi lenti (0,8 s) |
| Icone | Piatte, angoli 0,22, spessore 0 | 3D lucide con bordo luminoso | A contorno sottile, monocromatiche oro |
| Movimento | Morbido, niente fluttuazione | Molla forte, fluttuazione, lampi | Morbido e lento, testi in dissolvenza |
| Girato | Neutro, niente vignetta, niente zoom | Contrasto alto, freddo | Caldo, vignetta forte, zoom lenti |
| Audio | Musica bassa, pochi effetti | Musica elettronica alta, tanti effetti | Pianoforte o ambiente, effetti quasi assenti |

### 4.4 Cambiare stile su questo progetto (Strada A)

Il modo più semplice: apri Claude Code nel progetto, dagli la tua scheda e scrivi **"Applica lo stile di STILE_PERSONALE.md a tutto l'editor, poi rifai i provini e il catalogo icone"**. Il prompt 0 del capitolo 12 fa anche questo.

Se vuoi sapere dove sta ogni cosa:

| Cosa | Dove si cambia |
|---|---|
| Colore della parola attiva e colori delle app nei sottotitoli | `editor_reel/gfx/core/captions.js` (`ACTIVE`, `BRAND`) |
| Font, grandezza e regole dei sottotitoli | `core/captions.js` (`autoPages`, font) e `core/layouts.js` (`captions`) |
| Sottotitoli sì o no per un video | nel file di regia: `"captions": false` oppure `"captions": {"show": true}` |
| Font disponibili | `gfx/fonts.css` e `gfx/package.json` (pacchetti @fontsource); i nomi dei font sono scritti nei blocchi: si cambiano con un "cerca e sostituisci" |
| Colori delle tavole YouTube (accento, testi, etichette) | `gfx/blocks/tavola/_kit.js` (`P`, `F`) |
| Accento di una singola scena | nel file di regia: `"accent": "#…"` |
| Fondo caldo YouTube e pannello del reel | `core/stage.js` (`drawWarm`, `drawStage`) |
| Misure di scheda, schedina, passaggi, posizioni | `core/layouts.js` (`shots`, `stage`, `video`) |
| Luci e resa 3D | `core/engine.js` (luci key e rim, tone mapping) e `core/util.js` (`phys`, il materiale lucido) |
| Entrate, uscite, curve di movimento | `core/util.js` (easing) e i valori `lead`/`exit` di ogni blocco |
| Icone: colori, glifi, spessore, angoli | `core/icons.js` (`ICONS`, `makeIcon3D`, `iconCanvas`) |
| Colore del girato, vignetta, zoom a ogni stacco | `pipeline/comp.py` (LUT, `vig`, `ZOOMS`); per un solo video la chiave `"grade"` del file di regia |
| Musica ed effetti | `pipeline/audio.py` (bpm, accordi, effetti); volume per video con `"audio": {"music": …}` |
| Voce e loudness | `pipeline/mix.sh` (`loudnorm`, compressore); se cambi la loudness, cambia anche i limiti in `tools/qc.py` |
| Ritmo dei tagli | `pipeline/plan.py` (`MAX_GAP`, `PAD`) |
| Quanta grafica, ritmo delle inquadrature, regole del regista | `editor_reel/STILE.md`, `.claude/agents/regista.md`, `PRODUZIONE.md` |

Dopo ogni cambio: `tools/prova_tutto.sh` rifà i provini di tutti i blocchi, e il catalogo delle icone si rigenera dalla pagina `gfx/catalogo/icone.html`. Controlla che i testi restino leggibili e che le UI restino intere.

**Consiglio:** prima di cambiare tanti valori sparsi, chiedi a Claude Code di **raccoglierli in un solo file** (`gfx/core/tema.js` per la grafica e `pipeline/tema.json` per colore e audio) e di far leggere a tutti i blocchi i valori da lì. Dopo, cambiare stile vuol dire cambiare un file. Nella Strada B si fa così fin dall'inizio (prompt 2).

### 4.5 Più stili nello stesso editor

Puoi tenere più schede, per esempio `stili/canale.md` e `stili/cliente_x.md`. Ognuna diventa un file tema (`tema_canale.js`, `tema_cliente_x.js`). Nel file di regia di ogni video scrivi `"stile": "cliente_x"` e il motore carica quel tema. Chiedilo a Claude Code: "aggiungi la scelta del tema per video, con la chiave stile nel file di regia".

### 4.6 Lo stile di esempio in dettaglio (quello di questo canale)

Sono i valori che trovi già nel progetto e nella scheda di esempio. Se fai un tuo stile, al loro posto metti i tuoi.

#### 4.6.1 Font

| Font | Dove |
|---|---|
| **Montserrat 900 / 700** | Sottotitoli (maiuscolo) e numeri grandi |
| **Inter 400-900** | Tutte le UI e i titoli delle tavole |
| **Lora 400/500, anche corsivo** | Le risposte di Claude e i pezzi in corsivo dei titoli |
| **JetBrains Mono 400/700** | Terminale, etichette e dati piccoli delle tavole |

#### 4.6.2 Colori

| Uso | Colore |
|---|---|
| Parola attiva dei sottotitoli | `#FFE14D` (giallo) |
| Accento delle tavole YouTube | `#FF5A36` (rosso-arancio; nei video anche `#FF5A4D`) |
| Testo bianco caldo | `#F3EDE6` |
| Testo secondario | `#CFC4BA` |
| Occhielli ed etichette | `#9A8F86` |
| Barre spente | `#5E554F` |
| Pannello reel | `#121821` → `#05070b` |
| Fondo caldo YouTube | `#2a1b13` → `#1a110c` → `#0b0705` |

**Nomi delle app nei sottotitoli, ognuno nel suo colore:**
- **Messaggi:** WhatsApp `#2BE36F`, Telegram `#4FC3F7`, Slack `#E879F9`.
- **AI:** Claude `#FF8A5B`, ChatGPT `#4FE3B0`, AI `#C084FC`.
- **Google:** Gmail `#FF6B5E`, Google `#6EA8FF`, Sheets `#3BE38A`, Drive `#FFD24D`.
- **Ufficio:** Excel `#3BE38A`, Word `#6EA8FF`, PowerPoint `#FF8A5B`, Outlook `#4FC3F7`, Notion `#FFFFFF`.
- **Social:** Instagram `#FF5FA2`, YouTube `#FF4D4D`, TikTok `#5EF2F2`.
- **Automazioni:** Zapier `#FF8A3D`, Make `#C084FC`.
- **Altri:** Shopify `#8EE06A`, Stripe `#8B8CFF`, Canva `#4FD1E8`, Figma `#FF7AB6`, Trello `#6EA8FF`, Calendar `#6EA8FF`, Python `#FFD24D`.

#### 4.6.3 Sottotitoli del reel (`core/captions.js`)
- **Parola per parola:** Montserrat 900 maiuscolo con contorno nero. La parola che stai dicendo è gialla, i nomi delle app nel loro colore.
- **Pagine:** massimo **16 caratteri** e **4 parole**. Si va a pagina nuova dopo una pausa di più di **0,22 s**, dopo la punteggiatura o all'inizio e alla fine di una citazione.
- **Parole brevi:** una parola breve ("e", "ad") rimasta in fondo a una pagina passa alla pagina dopo.
- **Citazioni:** le frasi in `"captions": {"quote": ["io..luca"]}` vanno tra virgolette.

#### 4.6.4 Movimento

| Momento | Regola |
|---|---|
| Entrata | Dal basso o con scala a molla (`back`/`elastic`), in 0,35-0,45 s |
| Uscita | `ease-in-out` in 0,3 s, verso il basso o di lato |
| In scena | Fluttuazione leggera: posizione `sin(t*2)*10`, rotazioni 0,02-0,06 |
| Tavole YouTube | Testi che salgono di pochi pixel in dissolvenza, sfalsati di 60-100 ms; barre che crescono da sinistra; numeri che contano. Niente rimbalzi vistosi |

Scale tipiche:
- telefono 0,87;
- icona 290;
- finestra 900x600 a scala ≤ 0,95.

#### 4.6.5 Regole di impaginazione

Queste valgono in qualsiasi stile (§4.1).
- **Mai grafica sul volto.**
- **UI sempre intere:** tutti e quattro i bordi restano visibili, con almeno 40 px di margine, anche durante gli zoom. Si disegnano piccole e si avvicina la camera.
- **Testo da leggere:** almeno **36 px** sul fotogramma finale.
- **Icone e UI:** ricostruzioni in stile con glifi stilizzati nei colori dei marchi, **mai loghi ufficiali**.

---

## 5. Le icone (140)

### 5.1 Come è fatta un'icona (`core/icons.js`)
1. **Faccia:**
   - canvas **512x512** con fondo in **gradiente verticale** tra due colori (colore alto → colore basso). Instagram ha un gradiente diagonale a 5 colori;
   - sopra c'è una **luce morbida**: un gradiente bianco dal 22% a 0 nella metà alta (effetto vetro);
   - poi il **glifo** bianco disegnato a mano con poche primitive (linee, cerchi, anelli, poligoni, rettangoli arrotondati, testo), con un'ombra leggera (nero 18%, sfocatura 18, scostamento 8).
2. **Icona 3D** (`makeIcon3D(nome, S)`): una tessera arrotondata spessa e lucida.
   - **Angoli:** raggio `0,27·S`.
   - **Spessore:** `0,17·S`.
   - **Smusso:** spessore `0,055·S`, ampiezza `0,048·S`, 8 segmenti.
   - **Corpo:** materiale lucido (metalness 0,1, roughness 0,25, clearcoat 0,08, sheen 0,5) nel colore basso del fondo.
   - **Faccia:** la texture della faccia appoggiata sopra.
3. **Icona piatta** dentro le UI (`drawIcon(ctx, nome, cx, cy, size)`): la stessa faccia, ritagliata con angoli al 22,5%.
4. **Fori nei glifi:** si dipingono con il colore di fondo dell'icona (`CUR_BG`), non si "bucano".
5. **Nomi alternativi** (alias):
   - **app:** wa, xls, gpt, openai, ig, yt, twitter, imessage, sms, posta, n8n;
   - **parole comuni:** soldi, ok, errore, attenzione, idea, automazione;
   - **laser:** incisore, incisione, engraver.

   Un nome sconosciuto diventa l'icona `ai`.

**Esempi di glifo:**
- **whatsapp:** fumetto con anello spesso 34 e coda in basso a sinistra, con "…" dentro; fondo `#5BE584` → `#1FAF55`.
- **claude:** scintilla di 10 raggi alternati lunghi e corti; fondo `#E58D6E` → `#C8613F`.
- **laser:** testa di incisore con raggio rosso sulla lastra, solco e scintille gialle `#FFE066`; fondo rosso-arancio.
- **excel/word/powerpoint/outlook/teams:** "tessera con lettera". Foglio chiaro dietro (con griglia, righe, torta o busta) e tessera scura con la lettera davanti.

L'elenco completo con i colori di fondo è nell'**Appendice A**. Il catalogo visivo è `editor_reel/catalogo/icone.png`.

### 5.2 Icone in un altro stile

Le icone sono fatte di tre pezzi indipendenti, quindi si cambiano senza ridisegnarle tutte:

| Pezzo | Cosa puoi cambiare | Esempio |
|---|---|---|
| **Fondo** | Colori dell'app (Appendice A), un solo colore per tutte, oppure trasparente | Tutte nere con il glifo nel colore dell'app |
| **Glifo** | Pieno bianco, a contorno sottile, nel colore d'accento | Contorno oro 18 px per uno stile elegante |
| **Corpo** | Tessera 3D spessa (`spessore 0.17`), sottile, piatta (`0`); angoli da quadrati a cerchio (`0.5`); lucida od opaca | Piatte con angoli 0,22 per uno stile pulito |

Le icone nuove si aggiungono con lo stesso schema: fondo + glifo disegnato con poche primitive, sempre stilizzato.

---

## 6. I blocchi della libreria (69 tra blocchi e schermi)

L'elenco completo, una riga per blocco, è nell'**Appendice B**. Parametri ed esempi di ognuno: `editor_reel/catalogo/ELENCO.md` (si rigenera con `python3 -I tools/elenco.py`). Provini: `editor_reel/catalogo/provini/`.

**I pacchetti:**
- **base**: telefono 3D, foglio di calcolo 3D, collegamento tra app, badge.
- **desktop**: finestra macOS 3D, portatile che si apre, comando vocale.
  - 14 schermi desktop: terminale, chat AI, browser, codice, Excel, mail, calendario, file, documento, dashboard, kanban, Notion, automazioni, chat aziendale.
- **data**: contatore, barre 3D, ciambella, linea, soldi, prezzi, avanzamento, card KPI, tempo risparmiato, linea del tempo, prima/dopo, confronto.
- **info**: titolo, parola-chiave 3D, elenco, flusso di app, orbita, griglia di icone, icona singola, notifiche, citazione, cursore, avviso, bolle di chat, emoji, nome/ruolo, iscriviti.
- **tavola (stile YouTube)**: tavola editoriale, parola-impatto, titolo-cinema.
- **schermi del telefono** (18): WhatsApp, Claude, Telegram, iMessage, Instagram DM, Gmail, Slack, chat AI, banca, calendario, Home, schermata di blocco, mappe, note, ricerca, impostazioni, negozio, app video.

**Telefono 3D** (`core/devices.js`):
- **Corpo:** 470x1000, angoli 74, spessore 34, smusso 10, metallo (metalness 0,85), colore `#2a2d33`.
- **Schermo:** canvas logico **600x1329**, a doppia densità negli zoom.
- **Tasti:** laterali in metallo.
- **Riflesso:** velo trasparente all'8%.

**Finestra 3D:**
- **Lastra:** scura `#1b1f27`, spessore 14, angoli 26.
- **Canvas:** a 1,25x per la nitidezza.
- **Barra:** con i tre semafori.

---

## 7. Passo 3: comporre il video (`pipeline/comp.py`)

1. **HDR:** se il girato è HDR (iPhone), si converte in SDR con il tonemap `hable`.
2. **Colore:**
   - **curva a S leggera:** contrasto 1,10, misto 50% con smoothstep;
   - **tono caldo:** rosso ×1,02, verde ×1,0, blu ×0,97;
   - **saturazione** ×1,04;
   - **vignetta** del 35%, centrata al 47% dell'altezza.

   Per ogni video si regola con `"grade": {"gain": [R,G,B], "exposure": 1.0, "sat": 1.04, "hdr": "auto"}`.
3. **Zoom a ogni stacco:**
   - si alterna 1,0 / 1,13 / 1,0 / 1,10 / 1,0 / 1,12;
   - all'inizio di ogni pezzo c'è un piccolo "colpo" di +3,5% che sparisce in 0,25 s.
4. **Reel:** con il pannello aperto il video sale di 460 px.
5. **YouTube:**
   - il video va nella scheda del volto secondo `cam.json`;
   - la scheda è riempita "a copertura" e centrata sul **volto rilevato**: rilevatore YuNet di OpenCV (`pipeline/models/face_detection_yunet_2023mar.onnx`), se manca Haar, se manca il centro del layout.
6. **Grafiche sopra:**
   - i PNG trasparenti si fondono solo nel riquadro dove c'è qualcosa (più veloce);
   - il lavoro è diviso su tutti i core del computer.
7. **Controllo del volto:** scrive `face.json`, cioè quanta parte del volto è coperta da grafica in ogni fotogramma.

---

## 8. Passo 4: audio

### 8.1 Effetti e musica sintetizzati (`pipeline/audio.py`)
Gli effetti si sintetizzano da zero con numpy: nessun file esterno e nessun diritto d'autore. Ognuno parte esattamente sul tempo dell'animazione, preso da `sfx.json`.

| Effetto | Come è fatto |
|---|---|
| `whoosh_up` / `whoosh_down` / `whoosh` / `swoosh` | Rumore filtrato con frequenza che sale da 300 a 3000 Hz, o che scende |
| `pop` | Sinusoide che cala rapida, 900 Hz di default |
| `click` / `type` | Rumore brevissimo più un 2400 Hz |
| `ding` | Campanella a 4 armoniche, 1318,5 Hz |
| `impact` | Colpo di cassa 45-165 Hz più rumore |
| `riser` | Tono che sale di 3 ottave più rumore, crescente |
| `thud`, `tick`, `cash`, `error`, `notify` | Varianti brevi |

Il pannello aggiunge da solo un `whoosh_up` quando si apre e un `whoosh_down` quando le scene escono.

**Base musicale** a **124 bpm**:
- cassa, charleston, basso saturato e pizzicati;
- giro di 4 accordi: La, Fa, Do, Sol;
- la cassa si ferma al primo `impact` per lasciare spazio al momento clou.

### 8.2 Mix (`pipeline/mix.sh`), in due passaggi

**1. Voce**, nell'ordine:
- passa-alto 80 Hz;
- pulizia facoltativa (`"audio": {"voice_pre": "..."}`);
- compressore: soglia -20 dB, rapporto 3, attacco 5 ms, rilascio 80 ms, guadagno 2;
- `loudnorm` a I = -15 LUFS, picco -1,5 dB, LRA 7.

Il risultato va in `voice.wav`.

**2. Musica ed effetti:**
- **musica:** volume **0,16**, passa-basso 7 kHz;
- **ducking:** la musica si abbassa sotto la voce (sidechain con soglia 0,03, rapporto 6, attacco 10, rilascio 250);
- **effetti:** volume 0,55;
- **somma:** limitatore a 0,95;
- **coda:** la musica sfuma negli ultimi 0,6 s.

Due passaggi e non uno perché, con un passaggio unico, `loudnorm` faceva perdere gli ultimi 3 s di audio.

---

## 9. Passo 5: il controllo automatico (`tools/qc.py`)

Lo lancia `run.sh` alla fine. Scrive `work/<clip>/qc/qc.md` e due fogli contatto: `qc_foglio.jpg` (un fotogramma ogni 0,5 s) e `qc_transizioni.jpg` (attorno ai passaggi).

**Difetti bloccanti:**
- durata dell'audio diversa da quella del video;
- loudness integrata fuori da -16 / -13,5 LUFS, oppure true peak sopra -1 dB;
- silenzio digitale di 0,1 s o più;
- **voce mancante su una parola**: confronta l'inviluppo della voce (valore assoluto sfumato su 10 ms) tra `voice.wav` e il mix finale, parola per parola; sotto 0,3 la parola manca;
- volto coperto da grafica oltre il 2%.

Se trova un difetto, il programma esce con errore e lo scrive.

---

## 10. Il comando unico (`run.sh`)

```
1. ffmpeg → a.wav (16 kHz mono)
2. transcribe.py → words.tsv
3. plan.py → plan.json        (solo se il video è nuovo o cambiato)
4. cut.py → cut.mov
5. parole.py → parole.txt     (senza file di regia si ferma qui e stampa le parole)
6. copia plan.json e il file di regia in gfx/, avvia il server locale
7. render.mjs → work/<clip>/ov/ (PNG + json)
8. comp.py → video_noaudio.mp4
9. audio.py → sfx.wav, music.wav
10. mix.sh → voice.wav, mix.wav
11. ffmpeg → out/<clip>_<formato>.mp4 (AAC 192k, faststart)
12. qc.py → work/<clip>/qc/
```

Tempo indicativo: circa **2 minuti per 15 s** di video su questo server (8 volte il tempo reale). Un video YouTube di 10 minuti richiede circa 80 minuti di calcolo, quindi si lancia la sera e lavora di notte.

---

## 11. La troupe (`.claude/agents/` + `PRODUZIONE.md`)

Sono cinque file di testo. Claude Code li carica come **sotto-agenti**, cioè assistenti con un solo compito. Nessuno fa domande all'utente: ognuno decide da solo nel suo ruolo e scrive cosa ha deciso.

| Ruolo | Compito | Consegna |
|---|---|---|
| **Montatore** | Controlla i tagli automatici: pause, errori, ripetizioni, false partenze, nomi sbagliati | `01_montaggio.md`, `plan.json` |
| **Regista** | Frase per frase decide cosa vede lo spettatore e perché: PIENO, SCHEDA o SCHERMO, quale blocco, su quale parola. Usa solo blocchi della libreria | `02_regia.md`, `scenes/<clip>.json` |
| **Motion designer** | Fuori dalle produzioni: crea blocchi nuovi e ripara quelli rotti. Prima uno styleframe, poi l'animazione | blocchi nuovi + provini |
| **Fonico-colorista** | Misura il girato (HDR, fischi, rumori) e scrive le chiavi `audio` e `grade` | `04_audio_colore.md` |
| **Supervisore** | In massimo 10 minuti guarda `qc.md` e i fogli contatto, confronta con la regia e con le regole, dà un voto e le correzioni | `05_revisione.md` |

**Flusso veloce:**
1. Montatore e fonico lavorano **in parallelo**.
2. Il regista scrive la regia e lancia `run.sh`.
3. Il supervisore controlla.

I ritocchi di parametri li applica direttamente il produttore (la sessione principale di Claude). Si rifà solo il passo che ha un difetto bloccante, al massimo 3 giri.

**Le 7 regole della troupe:**
1. ogni animazione mostra quello che stai dicendo;
2. una cosa alla volta;
3. lo stile è sempre quello;
4. mai nulla sul volto;
5. UI sempre intere;
6. UI credibili ma non copie;
7. tutto si salva in git.

---

## 12. I prompt per Claude Code, in ordine (Strada B)

Apri Claude Code in una cartella vuota con dentro questa guida e la tua scheda `STILE_PERSONALE.md` (capitolo 4.2). Incolla un prompt alla volta. Prima di passare al successivo, controlla il risultato (fogli contatto e provini).

In tutti i prompt vale questa regola, che conviene scrivere anche nel `CLAUDE.md` del progetto:
> Segui RIFARE_DA_ZERO.md per il motore. Ogni colore, font, misura, tempo di animazione, valore di colore del girato e di audio viene dalla scheda STILE_PERSONALE.md, tramite i file tema; dove la scheda non dice niente, usa i valori di esempio del capitolo 4.6 e dei capitoli 3, 5, 7 e 8. Nessun valore di stile scritto direttamente nei blocchi.

**Prompt 0: lo stile.**
> Leggi STILE_PERSONALE.md. Crea `editor_reel/gfx/core/tema.js` (colori, font, sottotitoli, inquadrature, aspetto di icone e oggetti, luci, movimento) e `editor_reel/pipeline/tema.json` (colore del girato, zoom, audio, ritmo dei tagli) con quei valori, completando i mancanti con lo stile di esempio. Scrivi anche `editor_reel/STILE.md` con le regole di regia della scheda (quanta grafica, inquadrature, ritmo). Se la scheda ha valori che rendono il testo illeggibile (contrasto basso, testo troppo piccolo), dimmelo e proponi la correzione più vicina.

**Prompt 1: la base.**
> Crea `editor_reel/` con la pipeline del capitolo 2: `transcribe.py` (faster-whisper small, italiano, tempi per parola), `plan.py` (silencedetect -35 dB 0,2 s, taglio delle pause e margine presi da `tema.json`, tempi rimappati, rename dei nomi delle app), `cut.py` (micro-fade di 12/15 ms, 30 fps, 1 s di coda), `parole.py`, e un `run.sh` che per ora si ferma alle parole numerate. Provalo su un mio video.

**Prompt 2: il motore.**
> Crea `editor_reel/gfx/`: `package.json` con three 0.170, playwright 1.63 e i font @fontsource della scheda; `fonts.css`; `index.html` con importmap e un canvas trasparente; `core/util.js` (curve di movimento, forme arrotondate, canvas come texture, bagliori, materiale degli oggetti secondo l'aspetto del tema); `core/engine.js` con `window.renderFrame(t)` e le impostazioni 3D del §3.2 (luci dal tema); `core/layouts.js` con il palco 1080x1040 e i formati reel e YouTube del §3.4-3.5 (misure dal tema); il sistema dei tempi delle scene del §3.7; `render.mjs` con Chromium headless, 30 fps, PNG trasparenti, pagine in parallelo, salto dei fotogrammi vuoti, `k.json`, `cam.json`, `layout.json`, `sfx.json`. Tutti i moduli leggono lo stile solo da `core/tema.js`.

**Prompt 3: palco e sottotitoli.**
> Aggiungi `core/stage.js` (lo sfondo del pannello del reel e lo sfondo dietro la scheda del volto su YouTube, come nel §3.5-3.6 ma con i colori del tema) e `core/captions.js` (sottotitoli parola per parola come nel §4.6.3, con font, colori, maiuscolo, contorno, pagine e posizione del tema; spenti dove il tema dice no).

**Prompt 4: le icone.**
> Crea `core/icons.js`: le 140 icone dell'Appendice A con i glifi stilizzati disegnati a mano con primitive su canvas 512 (mai loghi ufficiali) e gli alias del §5.1. Aspetto, spessore, angoli, luce sulla faccia e colori dal tema (vedi §5.2): se il tema dice "colori delle app", usa i colori di fondo dell'Appendice A. Funzioni `makeIcon3D`, `drawIcon`, `iconColor`. Fai una pagina catalogo che le mostra tutte, salvala come `catalogo/icone.png`, controllala e correggi le icone poco leggibili.

**Prompt 5: dispositivi e telefono.**
> Crea `core/devices.js` (telefono 470x1000 con schermo canvas 600x1329, finestra 3D, card, portatile; materiali dal tema) e `core/ui.js` (barra di stato, tastiera animata, avatar, spunte, cursore). Poi il blocco `phone` con gli schermi `whatsapp` (scuro, testo che si digita, bolla con spunte, zoom sul messaggio a testo grande) e `claude` (chiaro, risposta in serif).

**Prompt 6: la libreria.**
> Crea i blocchi dell'Appendice B, pacchetto per pacchetto (base, desktop con i 14 schermi, data, info, tavola, schermi telefono), seguendo lo schema del §3.8, il movimento del tema e le regole che restano in ogni stile (§4.1). Per ogni pacchetto fai un file di prova in `scenes/prove/` con `"script"` finto, un provino in tutti e due i formati, e controllalo prima di passare al successivo. Scrivi `LIBRERIA.md`, `tools/elenco.py` che genera `catalogo/ELENCO.md` e `tools/prova_tutto.sh` che rifà tutti i provini.

**Prompt 7: le inquadrature YouTube.**
> Implementa le inquadrature del tema (§3.5 e `STILE.md`): PIENO con punch-in, SCHEDA a sinistra o a destra, SCHERMO con la schedina, solo quelle che il tema tiene; durata del passaggio dal tema, `cam.json` per il compositing; la grafica non entra mai nella scheda del volto. Crea i blocchi `tavola` (occhiello, titolo con una parola d'accento e un pezzo in corsivo, items numero/barre/waffle/colonne/elenco/nodi, nota), `impatto` e `titolo_cinema`.

**Prompt 8: compositing.**
> Crea `pipeline/comp.py` come nel capitolo 7, con i valori del girato presi da `tema.json` (contrasto, calore, saturazione, vignetta, zoom a ogni stacco): HDR→SDR, scheda del volto da `cam.json` centrata sul volto (YuNet di OpenCV), grafiche sopra solo nel riquadro dove c'è qualcosa, lavoro su tutti i core, `face.json`. Per un solo video si regola con la chiave `"grade"` del file di regia.

**Prompt 9: audio.**
> Crea `pipeline/audio.py` (effetti sintetizzati del §8.1; musica sintetizzata oppure il file musicale indicato in `tema.json`) e `pipeline/mix.sh` (mix in due passaggi del §8.2 con loudness, volume della musica e degli effetti dal tema). Completa `run.sh` come nel capitolo 10.

**Prompt 10: controllo.**
> Crea `tools/qc.py` come nel capitolo 9 (la loudness attesa è quella del tema, ±1,5 LU) e lancialo alla fine di `run.sh`. Provalo su un mix volutamente rovinato (ultimi 1,5 s muti): deve trovare il difetto.

**Prompt 11: la troupe.**
> Crea `.claude/agents/` con i 5 ruoli del capitolo 11 (montatore, regista, motion-designer, fonico-colorista, supervisore): ognuno ha compito, input, cosa consegna, tempo massimo e la regola "nessuna domanda all'utente". Il regista e il supervisore seguono `STILE.md` (il mio stile) e le regole che restano in ogni stile. Scrivi `PRODUZIONE.md` con il flusso veloce e le 7 regole.

**Prompt 12: il primo video vero.**
> Produci `<nome del mio video>`.

**Cambiare stile in seguito.** Modifichi la scheda e scrivi: "Ho cambiato STILE_PERSONALE.md: aggiorna i file tema e STILE.md, rifai i provini e il catalogo icone". Il motore non si tocca.

---

## 13. Come capire se funziona

- **Provino senza video:** `tools/prova.sh scenes/prove/inquadrature.json youtube` deve dare un foglio con le inquadrature del tuo stile, nell'ordine del file di prova.
- **Catalogo icone:** `catalogo/icone.png` mostra 140 icone leggibili, con l'aspetto scelto nella scheda.
- **Prova del montaggio:** un video di 15 s deve uscire in circa 2 minuti, con `qc.md` senza difetti bloccanti, loudness vicina a quella della scheda e nessun fotogramma con grafica sul volto.
- **A occhio:** confronta un fotogramma con la scheda. Colori, font, sottotitoli e inquadrature devono essere quelli che hai scritto.
- **Con lo stile di esempio**, in più:
  - **reel:** sottotitoli gialli parola per parola, pannello scuro con la griglia che scorre e il bordo luminoso, telefono che sale con la molla;
  - **YouTube:** volto pieno spesso, scheda calda con l'alone quando c'è un dato, niente sottotitoli.

---

## Appendice A: le 140 icone e i colori di fondo

Ogni icona: fondo in gradiente verticale dal primo al secondo colore (Instagram: diagonale giallo → arancio → magenta → viola → blu), luce morbida in alto, glifo bianco stilizzato. Il corpo 3D ha il secondo colore (WhatsApp `#25D366`, Excel `#1D8A4E`, Claude `#D97757`).

| Icona | Fondo (alto → basso) | Icona | Fondo (alto → basso) |
|---|---|---|---|
| `whatsapp` | #5BE584 → #1FAF55 | `excel` | #2BA866 → #137A42 |
| `sheets` | #34C27A → #179457 | `word` | #4C8DF6 → #1E5BC6 |
| `docs` | #5A9BFF → #2A6CE0 | `powerpoint` | #FF8A5B → #D9480F |
| `outlook` | #3BA4F5 → #0B6CC9 | `gmail` | #FFFFFF → #ECEFF3 |
| `calendar` | #FFFFFF → #EEF0F4 | `drive` | #FFFFFF → #EEF0F4 |
| `notion` | #FFFFFF → #F1F1EF | `slack` | #FFFFFF → #F1EEF3 |
| `telegram` | #4FC3F7 → #1E88E5 | `instagram` | #FEDA75 → #D62976 |
| `youtube` | #FF3B3B → #CC0000 | `tiktok` | #1a1a1a → #000000 |
| `claude` | #E58D6E → #C8613F | `chatgpt` | #2A2A2A → #0E0E0E |
| `gemini` | #1F2A44 → #0B1020 | `ai` | #A78BFA → #6D28D9 |
| `zapier` | #FF7A3D → #E25400 | `make` | #B06CF5 → #6A1BB5 |
| `shopify` | #95BF47 → #5E8E3E | `stripe` | #8B8CFF → #5433FF |
| `paypal` | #2E9BFF → #003087 | `canva` | #4FD1E8 → #7D2AE8 |
| `figma` | #2C2C2C → #111111 | `trello` | #2D8CFF → #0052CC |
| `github` | #2b3137 → #0d1117 | `discord` | #7289FF → #4752C4 |
| `zoom` | #4A8CFF → #0B5CFF | `teams` | #7B83EB → #4B53BC |
| `linkedin` | #2D8CDB → #0A66C2 | `x` | #222 → #000 |
| `facebook` | #3B8BFF → #1663D6 | `messages` | #6EF07D → #14B82B |
| `mail` | #4FB2FF → #1170F2 | `phone` | #6EF07D → #14B82B |
| `facetime` | #6EF07D → #14B82B | `notes` | #FFFFFF → #F2F2F2 |
| `photos` | #FFFFFF → #F2F2F2 | `maps` | #7EE08A → #2FB4F5 |
| `settings` | #A1A1A6 → #636366 | `appstore` | #36C5FF → #0A84FF |
| `safari` | #FFFFFF → #E9EEF5 | `chrome` | #FFFFFF → #EEF0F4 |
| `spotify` | #222 → #0c0c0c | `netflix` | #1a1a1a → #000 |
| `amazon` | #232F3E → #131A22 | `airbnb` | #FF5A5F → #E0484D |
| `email` | #60A5FA → #2563EB | `chat` | #34D399 → #059669 |
| `folder` | #60C5FF → #1E90FF | `file` | #94A3B8 → #475569 |
| `pdf` | #F87171 → #DC2626 | `image` | #F472B6 → #DB2777 |
| `video` | #FB7185 → #E11D48 | `chart` | #34D399 → #0D9488 |
| `trend` | #4ADE80 → #16A34A | `pie` | #FBBF24 → #D97706 |
| `database` | #818CF8 → #4F46E5 | `code` | #334155 → #0F172A |
| `terminal` | #27272A → #09090B | `globe` | #38BDF8 → #0369A1 |
| `lock` | #FBBF24 → #B45309 | `shield` | #34D399 → #047857 |
| `key` | #FCD34D → #D97706 | `bell` | #FB923C → #EA580C |
| `dollar` | #4ADE80 → #15803D | `euro` | #4ADE80 → #15803D |
| `money` | #86EFAC → #16A34A | `card` | #818CF8 → #3730A3 |
| `cart` | #F59E0B → #C2410C | `bag` | #F472B6 → #BE185D |
| `tag` | #F87171 → #B91C1C | `user` | #60A5FA → #1D4ED8 |
| `users` | #60A5FA → #1D4ED8 | `gear` | #94A3B8 → #334155 |
| `link` | #22D3EE → #0E7490 | `cloud` | #7DD3FC → #0284C7 |
| `upload` | #7DD3FC → #0284C7 | `download` | #34D399 → #047857 |
| `search` | #A78BFA → #6D28D9 | `play` | #F87171 → #DC2626 |
| `mic` | #F472B6 → #9D174D | `camera` | #71717A → #27272A |
| `star` | #FDE047 → #EAB308 | `heart` | #FB7185 → #E11D48 |
| `rocket` | #818CF8 → #4338CA | `lightning` | #FACC15 → #CA8A04 |
| `laser` | #FF7A45 → #D2261C | `clock` | #F1F5F9 → #CBD5E1 |
| `timer` | #FB923C → #C2410C | `robot` | #94A3B8 → #475569 |
| `brain` | #F0ABFC → #A21CAF | `sparkles` | #C084FC → #7C3AED |
| `wand` | #C084FC → #7C3AED | `bulb` | #FDE047 → #CA8A04 |
| `target` | #F87171 → #B91C1C | `trophy` | #FCD34D → #B45309 |
| `check` | #4ADE80 → #15803D | `cross` | #F87171 → #B91C1C |
| `warning` | #FBBF24 → #D97706 | `info` | #60A5FA → #1D4ED8 |
| `home` | #60A5FA → #1D4ED8 | `pin` | #F87171 → #B91C1C |
| `send` | #38BDF8 → #0369A1 | `wifi` | #60A5FA → #1D4ED8 |
| `battery` | #4ADE80 → #15803D | `calendar2` | #F87171 → #B91C1C |
| `list` | #94A3B8 → #334155 | `checklist` | #34D399 → #047857 |
| `doc` | #60A5FA → #1D4ED8 | `table` | #34D399 → #047857 |
| `api` | #6366F1 → #3730A3 | `webhook` | #F472B6 → #9D174D |
| `flow` | #A78BFA → #5B21B6 | `qr` | #F1F5F9 → #CBD5E1 |
| `fire` | #FB923C → #DC2626 | `eye` | #38BDF8 → #0369A1 |
| `thumb` | #60A5FA → #1D4ED8 | `gift` | #F472B6 → #BE185D |
| `graduation` | #334155 → #0F172A | `book` | #F59E0B → #B45309 |
| `music` | #FB7185 → #BE123C | `headphones` | #A78BFA → #5B21B6 |
| `laptop` | #94A3B8 → #334155 | `smartphone` | #94A3B8 → #334155 |
| `printer` | #94A3B8 → #334155 | `hourglass` | #FBBF24 → #B45309 |
| `percent` | #F472B6 → #BE185D | `number1` | #FDE047 → #CA8A04 |
| `question` | #A78BFA → #5B21B6 | `exclaim` | #F87171 → #B91C1C |
| `plus` | #4ADE80 → #15803D | `refresh` | #38BDF8 → #0369A1 |
| `sync` | #34D399 → #047857 | `filter` | #94A3B8 → #334155 |
| `sun` | #FDE047 → #F59E0B | `moon` | #6366F1 → #312E81 |

---

## Appendice B: tutti i blocchi e gli schermi

**Blocchi base**

- `app_link`: due icone 3D che si collegano con un tubo luminoso; all'arrivo esplosione di luce e schegge.
- `badge`: distintivo 3D che rimbalza sopra il volto, in alto a lato (spunta, croce, o qualsiasi icona).
- `phone`: telefono 3D che sale nel palco con un'app sullo schermo.
- `sheet`: foglio di calcolo 3D che si alza dal fondo del palco e si riempie riga per riga.

**Finestre desktop**

- `laptop`: portatile 3D in alluminio che sale nel palco chiuso, apre lo schermo sulla cerniera e mostra uno schermo desktop a tutto schermo (con barra dei menu in alto).
- `voice_command`: comandi a voce: la finestra del terminale resta in scena, un microfono 3D con l'onda sale davanti e le parole dette volano nel riquadro di Claude Code, dove diventano il comando scritto.
- `window`: finestra desktop stile macOS (lastra scura spessa, barra con semafori, ombra) con un'app animata.

**Schermi desktop (blocco window/laptop, "app")**

- `ai_desktop`: Chat AI desktop (stile Claude: crema #FAF9F5 o scuro #262624 con "theme":"dark", scintilla #D97757, risposta in serif Lora): barra laterale con chat recenti, saluto al centro con il compositore; all'invio il compositore scende, compare il messaggio a destra e la risposta si scrive parola per parola.
- `automation`: Costruttore di automazioni (generico, stile editor a nodi): tela scura a puntini, nodi con icona collegati da linee curve che si disegnano; con "Esegui" un pallino luminoso scorre lungo i collegamenti e ogni nodo prende la spunta.
- `browser`: Browser (stile Safari chiaro): scheda nella barra titolo, barra URL in cui si digita (con suggerimenti), barra di caricamento, poi la pagina: menu, titolo grande, sottotitolo, bottone, illustrazione.
- `calendar`: calendario (stile chiaro), vista settimana Lun–Ven; un nuovo evento si crea trascinando, il titolo si scrive dentro, poi "Invito inviato".
- `chat`: Chat aziendale (stile canale tipo Slack, generico): barra laterale melanzana con canali, intestazione del canale, messaggi che arrivano uno a uno (il resto scorre in su), un bot con scheda, poi il tuo messaggio scritto e inviato.
- `code`: Editor di codice scuro (stile VS Code): barra attività, esplora file, scheda, numeri di riga, colori della sintassi, righe che si scrivono con il cursore, riga corrente evidenziata, barra di stato blu.
- `dashboard`: Dashboard scura: barra laterale a icone, tre KPI con contatori che salgono e variazione %, grafico a linee che si disegna con area sfumata, punto luminoso in testa e valore finale.
- `doc`: Documento (stile editor di testi chiaro): barra strumenti con stile/carattere/B I U, pagina bianca su fondo grigio, titolo e testo che si scrive con il cursore, conteggio parole in basso.
- `files`: cartella di file (stile Finder chiaro): i file compaiono uno a uno, poi uno viene selezionato.
- `kanban`: Bacheca kanban (stile lavagna a colonne, generica): colonne Da fare / In corso / Fatto con schede; una scheda (st.card) si stacca, viaggia ad arco e si appoggia nella colonna dopo (le altre si spostano), poi in "Fatto" prende la spunta verde.
- `mail`: Client email chiaro (stile Mail): barra laterale con cartelle, finestra "Nuovo messaggio" con A (chip del destinatario), Oggetto, testo che si scrive e allegato; "Invia" fa volare via il messaggio, compare nella cartella Inviati e un toast "Messaggio inviato".
- `notion`: Pagina di appunti (stile Notion, generico): barra laterale chiara, copertina, icona, titolo che si scrive, proprietà (Stato che diventa "Completato"), checklist che compare e si spunta voce per voce.
- `sheet`: foglio di calcolo desktop (stile Excel, verde #107C41): le righe si riempiono una a una, poi si scrive =SOMMA(...) e appare il totale.
- `terminal`: terminale (zsh scuro): prompt colorato, comando digitato, output riga per riga e "✓ fatto" in verde.

**Dati e grafici**

- `bars`: grafico a barre 3D (parallelepipedi lucidi su una base) che crescono una alla volta sulle parole.
- `before_after`: due lastre 3D una sopra l'altra, "Prima" (rossa, si spegne e il valore viene barrato) e "Dopo" (verde, si accende), collegate da una freccia 3D che scende sulla parola "after".
- `counter`: numero gigante su una lastra 3D lucida che conta da "from" a "to", con etichetta sotto.
- `donut`: ciambella 3D a spicchi (fette estruse lucide) che si riempie, percentuale grande al centro.
- `line`: grafico a linee su una lastra di vetro; la linea è un tubo luminoso che si disegna, l'area sotto si riempie, il punto finale pulsa e mostra il valore.
- `money`: pioggia di monete e banconote 3D (instanced) che si ammucchiano sul fondo del palco, mentre una cifra gigante sale fino al totale sulla parola "on".
- `pricing`: card prezzo 3D (piano, prezzo grande, vantaggi che si spuntano uno alla volta, bottone 3D che si preme).
- `progress`: barra di avanzamento 3D (tubo di vetro con dentro un riempimento luminoso a strisce) con percentuale grande e stato: "Caricamento…" mentre si riempie, "Fatto" con spunta 3D all'arrivo.
- `stat_cards`: da 2 a 4 card KPI che entrano a cascata; ognuna ha un'icona 3D, un numero che conta e una pillola con freccia su (verde) o giù (rossa).
- `time_saved`: orologio 3D le cui lancette corrono veloci e si fermano sulla parola "on", sotto la scritta grande "−10 ore" e "a settimana" (testo e numeri dai parametri).
- `timeline`: linea del tempo orizzontale; un tubo luminoso avanza da una tappa all'altra e ogni tappa (icona 3D + etichetta) si accende sulla sua parola.
- `versus`: confronto A contro B: due card 3D con "VS" al centro; sulla parola giusta il vincitore si illumina e l'altro si spegne.

**Infografiche e social**

- `alert`: avviso 3D (triangolo di attenzione giallo o disco rosso con croce) con un'etichetta che vibra.
- `chat_bubbles`: dialogo tra due persone a bolle 3D (senza telefono).
- `cursor`: puntatore del mouse 3D che va su un bottone e lo clicca: onda, il bottone diventa verde con la spunta.
- `emoji`: emoji / reazioni che volano su a lato del volto, mai sopra.
- `flow`: catena di 2–5 icone 3D collegate da tubi luminosi che si accendono uno dopo l'altro.
- `icon_grid`: griglia di 6–16 icone app che saltano dentro a cascata; su una parola una si evidenzia e cresce.
- `icon_pop`: una sola icona 3D grande al centro del palco con il nome sotto (es. "apri Notion").
- `keyword`: una parola 3D estrusa enorme e lucida che entra ruotando, con schegge e lampo (tipo "GRATIS", "10X").
- `list`: elenco con spunte o numerato (3–6 voci) che appaiono sulle parole; ogni voce ha un'icona.
- `lower_third`: barra nome/ruolo che entra scorrendo di lato, senza coprire il volto.
- `orbit`: un'icona centrale grande e 4–8 icone che le orbitano attorno su un anello luminoso in 3D.
- `quote`: card citazione / recensione con avatar, nome, stelle 3D che si accendono, testo che si scrive.
- `subscribe`: finale YouTube: il cursore clicca "Iscriviti", la campanella 3D oscilla, il pollice "Mi piace" si accende.
- `title`: titolo / capitolo grande su una lastra 3D spessa, parola chiave colorata, sottotitolo.
- `toasts`: notifiche stile sistema che entrano impilate sulle parole; sotto, l'icona dell'app con il badge rosso che sale.

**Schermi telefono (blocco phone, "app")**

- `claude`: App Claude (tema chiaro crema): saluto, compositore, messaggio inviato, risposta in Lora che si scrive.
- `whatsapp`: Chat WhatsApp (tema scuro): contatto, tastiera, testo digitato, bolla inviata con spunte blu, risposta opzionale.

**Altri schermi telefono**

- `ai_chat`: Chat con un assistente AI generico (tema scuro): stato vuoto con suggerimenti, domanda inviata, "sta pensando", risposta che si scrive in streaming con il cursore, poi le azioni sotto la risposta.
- `bank`: App banca generica (tema scuro): carta col saldo che sale con un contatore, azioni rapide, movimenti in entrata che arrivano sulle parole (in cima alla lista, con molla) e fanno salire il saldo.
- `calendar`: Calendario, vista giorno (stile iOS, tema chiaro): settimana in alto, griglia delle ore con impegni, linea dell'ora attuale.
- `gmail`: Posta in stile Gmail (tema chiaro, Material): lista della posta → tocco su "Scrivi" → si scrivono destinatario (con suggerimento), oggetto e testo → tocco su invia → torna la posta con "Messaggio inviato".
- `home`: schermata Home (stile iOS) con widget, griglia di icone e dock; il dito tocca un'icona e apre la sua app.
- `imessage`: Messaggi in stile iOS (tema chiaro): bolle blu/grigie molto arrotondate con coda, "Consegnato" sotto l'ultimo messaggio inviato, tre puntini mentre l'altro scrive, poi la risposta.
- `instagram_dm`: DM in stile Instagram (tema scuro): profilo in alto, bolla inviata col gradiente viola→blu che dipende dalla posizione sullo schermo, reazione a cuore che salta sulla bolla, "Visualizzato", risposta.
- `lockscreen`: Schermata di blocco (stile iOS): sfondo sfumato, data e ora grandi, notifiche che arrivano una dopo l'altra sulle parole e si impilano con molla (la più nuova in alto).
- `maps`: Mappe (tema chiaro, stile navigatore): mappa stilizzata con parchi, fiume e strade, il percorso blu che si disegna dalla posizione attuale, il pin che cade sulla meta, poi il pannello con tempo e arrivo.
- `notes`: Note in stile iOS (tema chiaro): titolo, lista con caselle che si scrive riga per riga (con tastiera), poi le caselle si spuntano una alla volta sulle parole.
- `search`: Motore di ricerca generico (tema chiaro): pagina iniziale col logo, la barra sale in alto e si digita st.text, invio → schede e risultati che compaiono uno dopo l'altro, poi uno viene evidenziato (tocco).
- `settings`: Impostazioni in stile iOS (tema chiaro): titolo grande, ricerca, profilo, un gruppo di interruttori che si accendono uno alla volta sulle parole (con lampo sulla riga), poi le voci di menu.
- `shop`: Negozio online generico (tema chiaro): scheda prodotto → "Aggiungi al carrello" (la miniatura vola nel carrello) → riepilogo e pagamento → "Ordine confermato" con la spunta e i coriandoli.
- `slack`: Canale in stile Slack, app mobile (tema scuro): intestazione del canale, messaggi con avatar quadrati che arrivano sulle parole (dal basso, con molla), reazione emoji che compare e conta, e un messaggio opzionale scritto da te (st.text / type).
- `telegram`: Telegram (tema chiaro): sfondo a gradiente con disegnini, bolle verdi/bianche con coda, spunte verdi, "sta scrivendo…" nell'intestazione, risposta che arriva con molla.
- `youtube_app`: App video in stile YouTube (tema scuro): player con miniatura e barra di avanzamento che scorre, titolo, canale con "Iscriviti" che diventa "Iscritto" (tocco), poi la campanella che suona e il toast.

**Tavola (stile YouTube)**

- `tavola`: grafica editoriale che si costruisce a strati: occhiello grigio maiuscolo con puntino d'accento, titolo grande (Inter, 96) con una parola `*accento*` evidenziata e un pezzo `_in corsivo serif_`, contenuti che entrano sulle loro parole (numero, barre, waffle, colonne, elenco, nodi), nota piccola in basso.
- `impatto`: una parola enorme nel colore d'accento con un lieve glitch e un bagliore che respira (1-1,5 s; volto nella schedina).
- `titolo_cinema`: nome di un prodotto in grande con bagliore, passaggio di luce, icona 3D facoltativa e sottotitolo in corsivo Lora (2,6 s).
