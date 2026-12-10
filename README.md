# progetto-1- · Pipeline di montaggio video automatico

Montaggio automatico di un parlato in **YouTube 16:9** e **Instagram Reels 9:16** (con varianti A/B per Trial Reels),
con icone **3D three.js** (luci, ombre, riflessi) e motion graphics elastiche. Nessun DaVinci Resolve, nessun MCP esterno, nessun B-roll.

Strumenti:
- [`video-use`](https://github.com/browser-use/video-use) (skill) per taglio, grade per segmento, fade audio e concat lossless;
- [HyperFrames](https://github.com/heygen-com/hyperframes) (HTML → video) per composizione, motion graphics e render;
- three.js per le icone 3D; faster-whisper (locale) per la trascrizione parola per parola.

## Struttura

```
raw_footage/                      girato sorgente (ora: test_talking_head.mp4, clip di TEST generata)
brand_kit/theme.json              palette, font, grade, catena audio  ← PROVVISORIO
brand_kit/reel_variants.json      le 10 varianti A/B dei Reel (hook, ritmo, colori, sottotitoli, zoom)
motion_graphic_style_references/  screenshot di riferimento
readme_motion_style.txt           linee guida di movimento
pipeline/                         script (vedi sotto)
edit/                             trascrizioni, EDL, project.md (intermedi pesanti esclusi da git)
output/youtube/                   YouTube_16x9_v01.mp4 + .srt per l'upload
output/reels/                     Reel_9x16_v01.mp4 (variante principale)
output/reels/trial_reels_ab/      Reel_9x16_v01 … v10 per i test A/B
output/render_report.json         durata, loudness e true peak di ogni export
```

## Uso

```bash
python3 -I pipeline/run_pipeline.py raw_footage/<clip>.mp4              # tutto: YouTube + 10 Reel
python3 -I pipeline/run_pipeline.py raw_footage/<clip>.mp4 --only reels --variants v01,v03
python3 -I pipeline/run_pipeline.py raw_footage/<clip>.mp4 --build-only # genera e verifica senza render
```

| Fase | Script | Cosa fa |
| --- | --- | --- |
| 1 | `transcribe_local.py` | faster-whisper `small`, timestamp per parola, JSON nel formato Scribe di video-use (cache) |
| 1 | `auto_cut.py` | elimina silenzi (soglia 0,45 s YouTube / 0,22–0,30 s Reel), intercalari ("ehm, allora"), padding 50/80 ms, coda finale; rimappa le parole sulla timeline di output |
| 1 | video-use `render.py` | estrazione per segmento con grade del brand kit, fade audio 30 ms, concat `-c copy` |
| 1 | `audio_master.py` | high-pass, compressore voce, loudnorm a 2 passate → −14 LUFS, −1 dBTP |
| 2 | `build_hf.py` + `hf_template/stage3d.js` | genera il progetto HyperFrames nello stile del riferimento: un mondo 3D (three.js) dove la camera vola tra finestre ferme nello spazio — chat stile Claude da cui nascono le app, schede che si compongono a tempo di parlato, parole che volano nei chip, contorni neon, tunnel, icona lucida, tasto 3D con cursore. YouTube: grafica di lato (sx/dx, chi parla in una finestra sul lato opposto) o sotto, a tutto schermo solo se troppo grande; mai sul volto. Reel: schermo diviso, animazioni sopra e chi parla sotto, sottotitoli bouncy sulla giuntura |
| 3 | `run_pipeline.py` | `hyperframes check` (errore = stop), render paralleli, misure di durata e loudness |
| 3 | `make_srt.py` | SRT per YouTube |

## Requisiti dell'ambiente

ffmpeg, Node 22, Python 3.10+ (`pip install -e ~/Developer/video-use faster-whisper`), skill `video-use` e `hyperframes`
in `~/.claude/skills/`. La rete deve consentire `huggingface.co` (+ CDN) per il modello Whisper.

## Stato

Il girato è **di test**; lo stile segue il video di riferimento (analisi in `readme_motion_style.txt`).
Per il progetto vero: metti le clip in `raw_footage/` e rilancia `run_pipeline.py`.
I contenuti delle schede (titoli, pulsanti, chip) e i loro tempi sono ancorati alle parole del parlato in
`build_hf.py → plan()`: con un parlato diverso vanno riscritti lì.

Ogni clip ha la sua coreografia ancorata al parlato (`build_hf.py → PLANS`): `demo` per il video di test,
`wa_excel` per il Reel di prova "WhatsApp → Excel con Claude". Una clip nuova usa una cartella di lavoro e una
cartella di output sue:

    python3 -I pipeline/run_pipeline.py raw_footage/IMG_0695.mov --only reels --plan wa_excel --name IMG_0695 \
        --variants-file brand_kit/reel_variants_IMG_0695.json

Le clip personali (`raw_footage/IMG_*`, `edit/IMG_*/`, `output/**/IMG_*/`) sono escluse da git: il repository è pubblico.
