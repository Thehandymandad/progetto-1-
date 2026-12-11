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
./run.sh mio_video.mov      →  out/finale.mp4
```

## Come funziona (in ordine)
| Passo | File | Cosa fa |
|---|---|---|
| 1 | `pipeline/transcribe.py` | Trascrive con faster-whisper e salva i tempi di ogni parola |
| 2 | `pipeline/plan.py` | Trova le pause con silencedetect, decide i tagli e rimappa i tempi delle parole sul video tagliato → `plan.json` |
| 3 | `pipeline/cut.py` | Taglia le pause con micro-fade audio (niente click) e aggiunge 1 s di coda per l'outro |
| 4 | `gfx/index.html` + `render.mjs` | Three.js in Chromium headless: telefoni 3D, cubi app, tubo luminoso, foglio Excel, spunta 3D, pannello split e sottotitoli. Esporta un PNG trasparente per fotogramma |
| 5 | `pipeline/comp.py` | Color grade + vignetta, zoom alternato a ogni stacco, sposta il video in alto nello split, sovrappone le grafiche |
| 6 | `pipeline/audio.py` | Crea effetti (whoosh, pop, tasti, riser, impatto, ding) e una base musicale originale |
| 7 | `run.sh` | Mix voce + musica in ducking + effetti, encode finale |

## Cosa è specifico di QUEL video (da rendere generico)
`gfx/index.html` e `pipeline/audio.py` hanno i **tempi delle scene scritti a mano**: finestre dello split (`SPLITS`), ingressi e uscite dei telefoni, testi digitati ("Io sono Luca"…), momenti degli effetti.
Il passo successivo da far fare a Claude Code:

1. Un file `scenes.json` per video, per esempio `{ "tipo": "phone-whatsapp", "parola_inizio": 1, "parola_fine": 6, "testo": "Io sono Luca" }`.
2. Calcolare i tempi **dalle parole** (`plan.json`) invece di scriverli a mano.
3. Generare gli effetti audio dalle stesse scene, così restano sempre sincronizzati.
4. Una libreria di "blocchi" riusabili: telefono WhatsApp, chat Claude, cubi collegati, foglio Excel, spunta 3D, sottotitoli in stile.

Il tuo stile fisso (font, colori, stile sottotitoli, colori del pannello) è tutto in `index.html`: `drawCaptions`, `BRAND`, `drawStage`.

Riferimento della versione originale: `pipeline/plan_originale_video_luca.py` (tagli scelti a mano).

## Note
- Le UI delle app sono ricostruzioni in stile, non screenshot. Per risultati ancora più veri usa registrazioni reali dello schermo come texture del telefono (`THREE.VideoTexture`).
- Sul tuo PC con GPU puoi usare `large-v3` in `transcribe.py` per trascrizioni migliori.
