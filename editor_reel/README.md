# Editor Reel: tagli, sottotitoli parola per parola, grafiche 3D, sound design

Questo è il procedimento usato per montare il video "WhatsApp → Claude → Excel".
Dallo a Claude Code come base per il tuo editor.

## Requisiti
- ffmpeg, Python 3.10+, Node 18+
- `pip install faster-whisper opencv-python numpy`
- In `gfx/`: `npm install && npx playwright install chromium`
- Font di sistema: **Montserrat** (sottotitoli), **Inter** (UI), **Lora** (UI di Claude)

## Uso
```
./run.sh mio_video.mov                          # 1) trascrive e taglia: stampa le parole numerate
./run.sh mio_video.mov scenes/mio_video.json    # 2) video finito in out/mio_video_<formato>.mp4
./run.sh mio_video.mov scenes/mio_video.json youtube   # stesso video in 16:9
tools/prova.sh scenes/prove/x.json reel         # provino di un file scene senza video
```
Esempio completo: `scenes/IMG_0695.json` rifà il reel "WhatsApp → Claude → Excel" (uguale all'originale).

## Come funziona (in ordine)
| Passo | File | Cosa fa |
|---|---|---|
| 1 | `pipeline/transcribe.py` | Trascrive con faster-whisper e salva i tempi di ogni parola |
| 2 | `pipeline/plan.py` | Trova le pause con silencedetect, decide i tagli e rimappa i tempi delle parole → `plan.json` |
| 3 | `pipeline/cut.py` | Taglia le pause con micro-fade audio e aggiunge 1 s di coda |
| 4 | `scenes/<video>.json` | Quali **blocchi** e su quali **parole** (tempi, split, colori, effetti si calcolano da soli) |
| 5 | `gfx/` + `render.mjs` | Motore three.js in Chromium headless (`gfx/core/engine.js`): PNG trasparenti + `sfx.json` |
| 6 | `pipeline/comp.py` | Color grade + vignetta, zoom a ogni stacco, sposta il volto nello split, sovrappone le grafiche |
| 7 | `pipeline/audio.py` | Effetti sonori dagli eventi di `sfx.json` + base musicale originale |
| 8 | `pipeline/mix.sh` | Mix in due passaggi: voce trattata (`voice.wav`), poi musica in ducking (dissolvenza 0,6 s in coda) + effetti; si prova da solo |
| 9 | `run.sh` | Encode finale (video + `mix.wav`) |

## Formati
- **reel** 9:16: pannello dal basso, volto sopra (come il tuo video).
- **youtube** 16:9: pannello da sinistra, volto a destra; oggetti in scala 0.84 così restano interi.

## Libreria
Telefono con app (`gfx/screens/`), finestre desktop e portatile (`gfx/blocks/desktop/`), dati e grafici
(`gfx/blocks/data/`), infografiche e social (`gfx/blocks/info/`), circa 120 icone 3D (`gfx/core/icons.js`,
catalogo in `catalogo/icone.png`). Come si usano e come se ne aggiungono: **`LIBRERIA.md`**. Catalogo dei
blocchi: `catalogo/`.

Il tuo stile fisso (font, colori, sottotitoli, pannello) è in `gfx/core/captions.js`, `gfx/core/stage.js`,
`gfx/core/layouts.js`. La versione originale a mano è conservata in `gfx/legacy_index_luca.html` e
`pipeline/plan_originale_video_luca.py`.

## Note
- Le UI delle app sono ricostruzioni in stile, non screenshot. Per risultati ancora più veri usa registrazioni reali dello schermo come texture del telefono (`THREE.VideoTexture`).
- Sul tuo PC con GPU puoi usare `large-v3` in `transcribe.py` per trascrizioni migliori.
