# 05 - Revisione: IMG_0728 (YouTube 16:9)

**Controllato:** il render vero `editor_reel/out/IMG_0728_youtube.mp4` (1920x1080, 30 fps, 435 fotogrammi, 14,50 s;
audio AAC 48 kHz, 14,50 s). Non ho guardato il provino. Ho estratto tutti i 435 fotogrammi e li ho guardati a passi
di 0,25 s su tutto il video. Nelle transizioni sono sceso a 1-2 fotogrammi (0,03-0,07 s): entrata del titolo,
titolo → terminale, terminale → microfono, chiusura del pannello, entrata del telefono, tap, zoom e invio. Per
l'audio ho estratto la traccia del file finale e le tracce di `work/IMG_0728/` (`music.wav`, `sfx.wav`,
`mix.wav`) e ho rifatto la catena di `run.sh` nella scratchpad, senza toccare i file della troupe.

**Fogli contatto** (in questa cartella):
- `05_revisione_panoramica.jpg`: un fotogramma ogni 0,25 s;
- `05_revisione_titolo_entrata.jpg`: 0,70-1,70 s;
- `05_revisione_titolo_terminale.jpg`: 3,30-3,93 s;
- `05_revisione_terminale.jpg`: 3,97-5,30 s;
- `05_revisione_voce.jpg`: 5,37-6,95 s;
- `05_revisione_uscita_voce.jpg`: 7,07 / 7,13 / 7,20 s;
- `05_revisione_chiusura_emoji.jpg`: 6,97-8,25 s;
- `05_revisione_telefono_entrata.jpg`: 8,50-11,00 s;
- `05_revisione_telefono_zoom.jpg`: 11,10-14,47 s;
- singoli fotogrammi a piena risoluzione: `05_revisione_volto_0.90s.jpg`,
  `05_revisione_telefono_fuori_pannello_9.63s.jpg`, `05_revisione_tastiera_tagliata_12.33s.jpg`.

## Verdetto: **RESPINTO**

C'è un difetto bloccante sul volto: tra 0,80 e 1,00 s la lastra del titolo vola sopra la faccia, prima che il
pannello si apra. Lo stesso errore del motore fa salire il telefono sopra il video pieno a 9,53-9,77 s. Poi c'è un
difetto grave d'audio: la base musicale si interrompe a 11,5 s, e da 13,03 s a 14,50 s c'è silenzio digitale
assoluto. Montaggio e colore sono buoni e non vanno rifatti. Si rifanno solo il motion (motore e scene) e il mix.

## Voti

| Ruolo | Voto | In breve |
|---|---|---|
| Montaggio | **9** | Tagli puliti, attacco sulla voce, nessuna parola mozzata, nessun click alle giunte, didascalie a tempo |
| Regia | **8** | Racconto chiaro, una cosa alla volta, scelte motivate. Il climax però finisce su un telefono piccolo (vedi P7) |
| Motion | **5** | Grafica sul volto (bloccante), telefono fuori dal pannello, titolo e finestra che si compenetrano, uscita della voce disordinata, tastiera tagliata nello zoom |
| Audio | **5** | Loudness e picco a posto e bip eliminato, ma la base muore a 11,5 s e gli ultimi 1,47 s sono muti |
| Colore | **8,5** | HDR convertito bene, muro non bruciato, pelle naturale, nessun banding visibile |
| **Complessivo** | **5,5** | |

Voti per criterio (scheda del supervisore): senso 8, fedeltà 8, leggibilità 8, movimento 6, qualità visiva 6,
audio 5.

## Cosa va bene (da non toccare)

- **Inizio e fine.** Il fotogramma 0 è già il volto, con "OGGI" che entra in dissolvenza. Il primo campione audio è a
  -66 dBFS, senza click, e la "O" arriva a 0,047 s. Non ci sono fotogrammi neri in tutto il video (la luminanza
  minima di un fotogramma è 87/255). La durata è di 14,50 s sia per il video sia per l'audio: 13,50 s di montaggio
  più 1 s di fermo.
- **Giunte audio.** Nei ±10 ms delle giunte (3,467 / 5,267 / 7,233 / 8,300 / 11,567 / 12,067) il salto massimo tra
  campioni va da 0,0001 a 0,015. Nel parlato il 99° percentile è 0,035. Nessun click, e all'ascolto nessuna parola
  tagliata.
- **Loudness** (misurata con `ebur128=peak=true` sul file finale): **-14,7 LUFS** integrati, LRA 7,2 LU, **true
  peak -3,0 dBTP**. Tutto dentro i limiti.
- **Bip a 2373 Hz.** Nei primi 1,7 s la banda 2360-2386 Hz non sporge dal fondo vicino, né nella pausa "Oggi, …
  proveremo" (0,5-0,8 s) né altrove. L'unica traccia è a 0,00-0,10 s: -58 dBFS sotto una base a -43, quindi non si
  sente.
- **Effetti a tempo.** whoosh e thud del titolo (0,76 / 1,06), clic della digitazione di `claude` (3,53-4,15),
  pop dell'Invio su "Claude" (4,317), ding di "Pronto" (4,85), pop del microfono (5,49), pop delle emoji (7,61-8,25),
  click del tap (9,887), pop d'invio (12,88).
- **Tempi delle grafiche** (confrontati con `plan.json`):

  | Grafica | Quando parte | Parola in `plan.json` |
  |---|---|---|
  | Lastra-titolo | 0,77 | "proveremo" 0,842 (lead 0,08) |
  | Finestra | 3,47 | "utilizzeremo" 3,532 |
  | "in esecuzione…" (Invio) | 4,40 | "Claude" 4,317 |
  | "✻ Benvenuto" | 4,50 | — |
  | "✓ Pronto per il laser" | 4,85-4,90 | — |
  | Microfono | 5,50 | "comanderemo" 5,547 |
  | Prima emoji | 7,63 | "pronti?" 7,663 |
  | Telefono | 9,53 | "aprire" 9,607 |
  | Cerchio del tap su WhatsApp | ~10,00 | "WhatsApp" 9,887 (+0,11 s, al limite: accettato) |
  | Tastiera | 11,00 | "scrivere" 10,997 |
  | Prima lettera | 11,73 | "ciao" 11,649 |
  | Bolla inviata | 12,90 | fine di "stai" 12,85 |
  | "sta scrivendo…" | da 13,8 | — |

- **Testi giusti.** Il prompt mostra `➜ ~/laser claude` e la barra "Claude Code — ~/laser". Il campo e la bolla
  dicono "Ciao, come stai?". Il contatto è "Claude Code" con avatar "CC" arancio e "sta scrivendo…" alla fine.
  L'icona `laser` (incisore con raggio e scintille) è sull'angolo del titolo dal 1,37 s.
- **Leggibilità.** Nel terminale zoomato le righe sono di circa 36-40 px (fotogramma 150). Nel riquadro di Claude
  Code "costruisci il software del laser" è di circa 38 px. Nel campo del telefono "Ciao, com…" è di circa 38 px, e
  nella bolla circa 33 px (limite già dichiarato e accettato).
- **Didascalie.** Il testo è corretto pagina per pagina: OGGI / PROVEREMO A FARE IL SOFTWARE / PER IL NOSTRO LASER
  / UTILIZZEREMO / CLAUDE CODE / E LO COMANDEREMO / CON LA VOCE / SIETE PRONTI / PRIMA PERÒ / DOBBIAMO APRIRE
  WHATSAPP / E SCRIVERE / “CIAO COME STAI”. CLAUDE e CODE sono in arancio, LASER in rosso, VOCE in rosa, WHATSAPP
  in verde. Le virgolette ci sono solo sulla citazione. Le didascalie stanno sempre sotto la barba (a volto pieno la
  bocca è a y≈740 e la didascalia a y≈880-960) e non coprono mai la bocca. "PRIMA PERÒ" ha l'accento giusto.
- **Volto nello split.** È sempre nella metà destra, con la testa intera in alto. Le emoji salgono sul muro a
  destra (x≈1530-1700), lontane dalla faccia.
- **Colore.** Il muro è a RGB ≈ 232/237/224, con lo 0,01% di pixel a 255 (sono i sottotitoli). La pelle ha R/G
  1,39-1,42, calda ma naturale. Con il contrasto ×6 sul muro si vedono solo la grana e i blocchi H.264, nessuna
  scala di banding. Le transizioni dello split (0,38 s, ease in-out) non hanno fotogrammi neri né scatti.

## Problemi e correzioni

### P1 - BLOCCANTE - Le grafiche del palco escono dal pannello mentre si apre (lastra sul volto)
- **Tempo:** 0,77-1,00 s. A 0,77-0,83 la lastra rossa vola sopra la felpa, con il volto ancora pieno. A 0,87-1,00
  la lastra copre la guancia sinistra e lo zigomo fino all'occhio (`05_revisione_volto_0.90s.jpg`). Stessa cosa a
  9,53-9,77 s: il telefono sale sopra il video pieno, a sinistra del volto, e copre la didascalia "DOBBIAMO"
  (`05_revisione_telefono_fuori_pannello_9.63s.jpg`).
- **Causa:** in `editor_reel/gfx/core/engine.js`, `renderFrame` disegna il canvas 3D
  (`octx.drawImage(glc, 0, 0)`) e gli strati `under`/`over` dove starebbero a split completo. Non li sposta con il
  pannello e non li ritaglia sul pannello, che a 0,76-1,14 s e a 9,51-9,89 s sta ancora entrando (`panelRect(L, k)`
  in `core/stage.js`). È un difetto della libreria: tocca ogni video, reel compreso, ogni volta che un blocco del
  palco parte insieme allo split.
- **Tocca a:** motion designer, nella libreria e non nel file scene.
- **Correzione esatta** in `gfx/core/engine.js`:
  1. Aggiungi `panelRect` all'import: `import { drawStage, panelRect } from './stage.js';`.
  2. In `renderFrame`, sostituisci le tre righe
     `for (const i of active) i.under?.(…)` / `if (active.length) { renderer.render…; octx.drawImage(glc,0,0); }` /
     `for (const i of active) i.over?.(…)` con due passaggi. Il primo disegna i blocchi del palco spostati con il
     pannello e ritagliati sul pannello. Il secondo disegna i blocchi `stage:false` (badge, che usa il 3D, emoji,
     lower_third) sopra il video, senza ritaglio:
     ```js
     const P = panelRect(L, k);
     const off = L.side === 'left' ? [P.x + P.w - (L.stage.x + L.stage.w), 0] : [0, P.y - L.stage.y];
     const onStage = i => i.c.s.stage;
     octx.save(); octx.beginPath(); octx.roundRect(P.x, P.y, P.w, P.h, P.r); octx.clip(); octx.translate(off[0], off[1]);
     for (const i of active) if (onStage(i)) i.under?.(octx, t, k);
     if (active.some(onStage)) { for (const i of active) i.root.visible = onStage(i); renderer.render(scene, camera); octx.drawImage(glc, 0, 0); }
     for (const i of active) if (onStage(i)) i.over?.(octx, t, k);
     octx.restore();
     if (active.some(i => !onStage(i))) { for (const i of active) i.root.visible = !onStage(i); renderer.render(scene, camera); octx.drawImage(glc, 0, 0); }
     for (const i of active) { i.root.visible = true; if (!onStage(i)) { i.under?.(octx, t, k); i.over?.(octx, t, k); } }
     ```
  3. **Verifica:** `tools/prova_tutto.sh` (40 provini, 0 errori). Poi, su IMG_0728, fotogrammi 22-34 e 284-296:
     nessun pixel di grafica a destra del bordo del pannello, e la lastra e il telefono che entrano insieme al
     pannello. Controlla anche un reel (IMG_0695): lì il pannello sale dal basso e lo spostamento è in `y`.

### P2 - GRAVE - La base musicale muore a 11,5 s e gli ultimi 1,47 s sono muti
- **Tempo:** la base c'è, sotto la voce, da 0 a 11,5 s (-37/-55 dBFS, stimata per proiezione su `music.wav`). Poi
  sparisce: -90/-101 dB da 11,5 s. L'ultimo campione non nullo del file è a **13,03 s**, e da 13,03 a 14,50 s c'è
  **silenzio digitale** (-180 dB), proprio sul fermo con "sta scrivendo…". La consegna `04_audio_colore.md` dice
  che la base "risale a circa -38 dBFS nel fermo immagine finale": sul render vero non è così.
- **Causa:** nel grafo unico di `run.sh` (riga 38) `sidechaincompress` riceve il sidechain dalla catena voce con
  `loudnorm` e la sua uscita finisce in anticipo. L'ho riprodotta: rifacendo la stessa riga ottengo di nuovo
  l'ultimo campione a 13,01 s, con o senza i notch, quindi i filtri del fonico non c'entrano. IMG_0695 non ne
  soffre, ma il difetto è nel motore.
- **Tocca a:** fonico, su `editor_reel/run.sh`. Le chiavi di `scenes/IMG_0728.json` restano come sono.
- **Correzione esatta:** dividi il mix in due passaggi. Prima la voce finita su file, poi il ducking contro quel
  file. Aggiungi anche una dissolvenza di 0,6 s alla base, così il video finisce pulito. Al posto delle righe 37-39:
  ```bash
  DURA=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/cut.mov")
  ffmpeg -v error -y -i "$W/cut.mov" -af "pan=mono|c0=0.5*c0+0.5*c1,${VOICE_FX}" -ar 48000 -c:a pcm_s16le "$W/voice.wav"
  ffmpeg -v error -y -i "$W/voice.wav" -i "$W/music.wav" -i "$W/sfx.wav" -filter_complex \
   "[0:a]asplit[v][vs];[1:a]volume=${MUSIC:-0.16},lowpass=f=7000,afade=t=out:st=$(python3 -c "print(max(0,$DURA-0.6))"):d=0.6[m];[m][vs]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[md];[2:a]volume=0.55[s];[v][md][s]amix=inputs=3:normalize=0,alimiter=limit=0.95,aformat=channel_layouts=stereo[out]" \
   -map "[out]" -ar 48000 -c:a pcm_s16le "$W/mix.wav"
  ```
  L'ho provato nella scratchpad, senza dissolvenza: la base resta fino a 14,5 s (-33/-45 dBFS sotto la voce, da
  -28 a -43 nel fermo), **-14,9 LUFS**, **true peak -3,0 dBTP**. **Verifica dopo il render:** ultimo campione non
  nullo ≥ 14,4 s, nessun tratto a -180 dB, -14/-15 LUFS, picco ≤ -1 dBTP. Poi correggi la frase sulla base nel
  fermo dentro `04_audio_colore.md`, mettendo le misure vere.

### P3 - Il titolo e la finestra si compenetrano (3,47-3,78 s)
- **Cosa non va:** la finestra sale mentre la lastra non è ancora uscita. A 3,53-3,57 la finestra attraversa la
  lastra in 3D: "…WARE / …STRO / …SER" tagliati di netto dalla finestra. A 3,60-3,77 l'icona laser vola sopra la
  finestra e la lastra scende dietro, sotto il bordo del pannello. Per 0,3 s ci sono due oggetti a contendersi
  l'attenzione, e lo storyboard chiedeva il contrario ("La lastra esce in 0,3 s. Al suo posto sale la finestra").
- **Tocca a:** motion designer, in `editor_reel/scenes/IMG_0728.json`.
- **Correzione esatta:** sulla scena `title` aggiungi `"outLead": 0.32`: l'uscita va da 3,21 a 3,51 s, su "laser",
  e LASER è già scritto dal 1,5 s. Sulla scena `window` aggiungi `"lead": 0.02`: la finestra parte a 3,51, sulla
  "u" di "utilizzeremo". Verifica che a 3,40-3,60 non ci sia nessun fotogramma con lastra e finestra insieme.

### P4 - Zoom del telefono: tastiera, campo e tasto tagliati dentro lo schermo (11,85-13,60 s)
- **Cosa non va:** lo zoom interno ritaglia lo schermo in modo asimmetrico. La colonna destra della tastiera è
  tagliata a metà ("y", "h", "b" mozzati), così come il campo di testo, "Messaggio" (diventa "ggio") e il tasto del
  microfono (`05_revisione_tastiera_tagliata_12.33s.jpg`). Il 55% alto dello schermo resta vuoto. Non sembra uno
  zoom ma una schermata rotta, proprio sul climax. Nel `03_motion.md` è scritto come limite: per me non è
  accettabile, perché le UI devono sembrare vere (regola 6).
- **Tocca a:** motion designer, nella libreria: `gfx/screens/whatsapp.js` e `gfx/blocks/phone.js`.
- **Correzione esatta:** quando `zoom` è attivo, non ritagliare il canvas dello schermo: **ridisegna la schermata
  più grande** ("testo grande" come su iOS), con un fattore `ts = zoomText / 15` (≈ 2,5 per i 38 px). Il campo e la
  bolla usano la font ×ts e vanno a capo dentro la larghezza dello schermo. La tastiera resta sempre larga quanto lo
  schermo, con 10 tasti interi per riga, e cresce solo in altezza. `focusRect` serve solo a scorrere in verticale,
  e la chat sale per tenere la bolla sopra il campo. Nessun elemento deve essere tagliato ai lati: tasti, campo,
  tasto invio/microfono, spunte. Se ridisegnare non si può fare in questo giro, il ripiego minimo è tenere il
  ritaglio **centrato in orizzontale** e **nascondere la tastiera durante lo zoom** (il campo scende in basso),
  così non c'è nessun tasto mozzato. Verifica su 11,9 / 12,3 / 12,8 / 13,0 / 13,3 s, nel 16:9 e nel 9:16
  (`scenes/prove/voce_zoom.json`).

### P5 - Uscita di `voice_command` disordinata (7,03-7,23 s)
- **Cosa non va:** la finestra scende, il microfono si rimpicciolisce sul posto e la scritta "Con la voce" si
  restringe fino a pochi pixel **sopra il testo della finestra** (7,17 s: "Con la voce" sovrapposta a "Claude
  Code!", vedi `05_revisione_uscita_voce.jpg`). I tre pezzi escono in tre direzioni diverse.
- **Tocca a:** motion designer, in `gfx/blocks/desktop/voice_command.js`.
- **Correzione esatta:** nell'uscita (`out = eio(lin(t, c.tOut, c.t1))`) applica a microfono, alone, onda ed
  etichetta **lo stesso spostamento della finestra** (`+ out * 700` in `v` come la finestra, cioè tutto il gruppo
  scende insieme) invece di scalarli a zero. In più, l'etichetta non deve scendere sotto la scala 0,6 prima di
  sparire con l'opacità (`lab.material.opacity = 1 - out`).

### P6 - Pastiglie delle parole sopra il comando appena scritto (6,55-6,95 s)
- **Cosa non va:** "con", "la" e soprattutto "voce" atterrano **dopo** che "costruisci il software del laser" è
  già scritto per intero, e lo coprono ("s[voce]re" a 6,83 s). Il comando si legge pulito solo per circa 0,1 s
  prima dell'uscita a 7,0.
- **Tocca a:** motion designer, in `voice_command.js` (`prepare`, riga ~39-45).
- **Correzione esatta:** fai atterrare ogni parola **prima** dei caratteri che la seguono: la digitazione
  (`st.askA…st.askB`) deve finire 0,25 s dopo l'atterraggio dell'ultima parola, non prima. Il punto d'atterraggio
  è il cursore **dopo** l'ultimo carattere scritto, mai sopra il testo. Poi `outLead: 0.15` nella scena (al posto
  di 0,3), così il comando completo resta leggibile per almeno 0,35 s.

### P7 - Il climax finisce piccolo (13,6-14,5 s) - regia, non bloccante
- **Cosa non va:** dopo lo zoom indietro, l'ultimo secondo mostra la bolla a circa 15 px e "sta scrivendo…" a
  circa 12 px. Il gancio finale si legge solo per chi ha visto il passaggio prima.
- **Tocca a:** regista, in `scenes/IMG_0728.json` (scena `phone`).
- **Correzione esatta:** sposta lo zoom indietro più tardi e più corto, `"zoomOut": {"t": 13.9}`, così la bolla
  grande resta fino a 13,9. Se il blocco lo permette, aggiungi `"zoomTo": "header"` per finire inquadrati
  sull'intestazione "Claude Code · sta scrivendo…" a ≥ 36 px invece che sul telefono intero. Se `zoomTo` non c'è,
  lo aggiunge il motion designer come `focus` alternativo dello zoom (WhatsApp ha già `st.focusRect`: basta un
  target `header`).

### Note minori (non bloccanti)
- 1,30 s: per un fotogramma la riga del titolo è "ILSOFTWARE", perché lo spazio si apre mentre la parola entra.
  In `title.js` riserva la larghezza della parola già all'inizio della sua animazione.
- 7,23-7,50 s: il pannello resta vuoto (rosa scuro) per circa 0,3 s mentre si chiude. Si accetta. Se si vuole
  stringere, sulla scena `voice_command` basta `"outLead": 0.15` (vedi P6), così la chiusura segue subito.
- Lo storyboard parla di "dito" sul tap: c'è un cerchio di tocco, che si legge come tocco. Accettato.

## Chi rifà cosa

1. **Motion designer:** P1 (motore, bloccante), P3, P4, P5, P6 e la nota sul titolo. Poi `tools/prova_tutto.sh`.
2. **Fonico:** P2 in `run.sh` e la correzione di `04_audio_colore.md`.
3. **Regista:** P7.
4. Dopo, un solo `./run.sh ../raw_footage/IMG_0728.MOV scenes/IMG_0728.json` e un nuovo giro di supervisione sul
   render (secondo giro su 3).
