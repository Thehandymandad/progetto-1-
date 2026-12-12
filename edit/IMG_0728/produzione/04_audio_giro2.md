# 04 - Audio, giro 2: IMG_0728 (correzione di P2)

Fonico. Ho corretto il mix di `editor_reel/run.sh` come chiesto in `05_revisione.md` (P2). La grafica non l'ho
rifatta e non ho toccato `gfx/`, `scenes/`, `pipeline/comp.py` né `out/`. Ho rifatto solo l'audio, nella scratchpad,
partendo dai file già presenti in `editor_reel/work/IMG_0728` e `work/IMG_0695` (`cut.mov`, `music.wav`, `sfx.wav`,
`video_noaudio.mp4`) e usando le righe vere di `run.sh` più il nuovo `pipeline/mix.sh`.

## Il difetto era più grave di quanto scritto in P2

La revisione dava per perse la base da 11,5 s e la coda da 13,03 s. Ho misurato quanta **voce** c'è nel mix
(proiezione del mix sulla voce trattata, finestre da 0,5 s, dopo aver compensato i 240 campioni di ritardo di
`alimiter`; 1,05 vuol dire voce intera):

| Render | Voce nel mix | Parole perse |
|---|---|---|
| `out/IMG_0728_youtube.mp4` (giro 1) | 1,05 fino a 11,0 s, poi **0,00** da 11,5 a 13,0 s | **"ciao, come stai"** (11,65-12,9 s), cioè il climax |
| `out/IMG_0695_reel.mp4` (già consegnato) | 1,05 fino a 8,5 s, poi **0,00** da 9,0 a 11,0 s | **"collega direttamente ad Excel"** (9,2-11,0 s) |

Tra 11,5 e 13,0 s il render di IMG_0728 conteneva solo gli effetti (i clic della tastiera), a -36 dBFS. Quindi non
è vero che IMG_0695 non ne soffre: anche il reel ha perso la voce e la base negli ultimi ~2,9 s di parlato. Non se
n'era accorto nessuno perché lì il silenzio finale è coperto dagli effetti.

**Causa, verificata:** è il `loudnorm` della voce dentro il grafo unico. `loudnorm` tiene in memoria una finestra
di 3 s e la rilascia a fine file, ma nel `filter_complex` con `asplit` → `sidechaincompress`/`amix` quel rilascio
finale va perso. Per questo voce e base finiscono circa 3 s prima della fine (14,5 - 3 = 11,5; su IMG_0695
11,9 - 3 ≈ 9,0). Ho rifatto la stessa riga del giro 1 cambiando solo `loudnorm` con un guadagno fisso
(`volume=17dB`). Risultato: ultimo campione a 14,502 s, nessun silenzio digitale. Con `loudnorm` l'ultimo campione
torna a 13,005 s. Se invece `loudnorm` gira da solo con `-af` su un file, la voce esce intera (14,50 s).

## La correzione

**`editor_reel/pipeline/mix.sh`** (nuovo). Contiene la parte audio che stava in `run.sh` e si lancia anche da solo:
`pipeline/mix.sh work/<nome> [cartella_uscita]`.
1. **Primo passaggio:** voce trattata su `work/<nome>/voice.wav` (PCM 24 bit, 48 kHz). La catena è la stessa:
   `pan mono → highpass 80 → VOICE_PRE (i notch di IMG_0728) → acompressor 3:1 → loudnorm I=-15 TP=-1,5 LRA=7`.
   `VOICE_FX` la sostituisce ancora per intero.
2. **Secondo passaggio:** base musicale con `volume=MUSIC` (default 0,16) e `lowpass` a 7 kHz, portata alla durata
   del video (`apad,atrim`) e sfumata con **`afade` di 0,6 s in coda** (`MUSIC_FADE`). Il ducking
   (`sidechaincompress`, parametri invariati) lavora contro `voice.wav`. Poi gli effetti a 0,55, `amix` con
   `duration=first`, `alimiter` a 0,95 e uscita stereo.
3. **Durata del mix = durata del video:** è la traccia video di `cut.mov` (14,500 s, uguale a `video_noaudio.mp4`).
   Se manca, si usa la voce. Con il mix lungo 14,5018 s, `-shortest` tagliava l'AAC a 14,485 s, cioè 15 ms prima
   del video. Ora audio e video durano 14,500 s.
4. `STEMS=1` scrive anche `music_duck.wav` (la base dopo il ducking). Serve solo per misurare e `run.sh` non lo usa.

**`editor_reel/run.sh`**. Le tre righe del grafo unico e la riga di `VOICE_FX` sono sostituite da
`VOICE_PRE="$VOICE_PRE" MUSIC="$MUSIC" VOICE_FX="${VOICE_FX:-}" bash pipeline/mix.sh "$W"`. Le regolazioni per
video restano come prima: `audio.voice_pre` e `audio.music` da scenes.json, le variabili `VOICE_PRE`, `MUSIC` e
`VOICE_FX` vincono. In più c'è `MUSIC_FADE`. Encode finale invariato.

## Misure prima e dopo

"Prima" vuol dire il render vero in `out/`. "Dopo" vuol dire `mix.wav` e l'mp4 rifatti con le righe di `run.sh`
(stesso `video_noaudio.mp4`, AAC 192k, `-shortest`). Il `mix.wav` della prova diretta e quello passato da `run.sh`
sono identici byte per byte (`cmp`).

### IMG_0728

| | Prima (out/, giro 1) | **Dopo** |
|---|---|---|
| Durata audio / video | 14,50 / 14,50 s | **14,500 / 14,500 s** |
| Ultimo campione non nullo | **13,035 s** | **14,507 s** (mp4) / 14,499 s (wav) |
| Silenzio digitale ≥ 20 ms | 12,82-12,88 e **13,035-14,507 s** | **nessuno** |
| Voce nel mix | manca da 11,5 a 13,0 s | **intera** (1,01-1,06 in ogni finestra fino a 12,5-13,0) |
| Loudness integrata (mp4) | -14,7 LUFS (sul mix troncato) | **-14,9 LUFS** |
| LRA | 7,2 LU (gonfiato dal buco) | 3,6 LU |
| True peak (mp4) | -3,0 dBTP | **-3,0 dBTP** (wav -3,0; solo voce -1,5) |
| Sincronia voce | +240 campioni (alimiter) | +239 campioni, invariata |

**Inviluppo della base** (RMS in dBFS, finestre da 0,5 s: mix intero e base dopo il ducking presa dallo stem):

| t (s) | 0,0 | 1,0 | 2,0 | 3,0 | 4,0 | 5,0 | 6,0 | 7,0 | 8,0 | 9,0 | 10,0 | 11,0 | **11,5** | **12,0** | **12,5** | **13,0** | **13,5** | **14,0** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Mix, prima | -12,7 | -12,5 | -13,5 | -16,8 | -12,6 | -15,4 | -12,5 | -18,1 | -13,9 | -20,4 | -16,7 | -12,9 | **-36,2** | **-36,4** | **-29,9** | **-70,6** | **-180** | **-180** |
| Mix, dopo | -12,7 | -12,5 | -13,5 | -16,8 | -12,6 | -15,4 | -12,5 | -18,1 | -13,9 | -20,4 | -16,7 | -12,9 | -16,8 | -15,3 | -17,1 | -31,9 | -31,7 | -35,3 |
| Base (stem), dopo | -34,5 | -48,3 | -47,8 | -44,2 | -48,1 | -41,8 | -47,8 | -34,0 | -41,6 | -38,2 | -45,5 | -51,0 | -36,2 | -36,4 | -46,8 | -32,4 | -32,1 | -35,7 |

- Fino a 11,5 s il mix nuovo coincide con il vecchio (stessi valori; la differenza campione per campione è a
  -48 dB, dovuta solo al ricampionamento). Quella parte del giro 1 era già buona e non è cambiata.
- **Nessun buco nella base:** con finestre da 100 ms il minimo è -64,9 dBFS a 8,6 s (base abbassata dal ducking
  mentre lui parla), mediana -49,2. Non c'è nessun tratto a -90/-180 prima della dissolvenza.
- **Fermo finale (13,05-13,90 s):** la base risale a **-31,6 dBFS** RMS (da -40 a -27 su 100 ms).
- **Coda:** a passi di 100 ms da 13,5 s la base fa -28, -30, -36, -38, -43, poi parte la dissolvenza a 13,90:
  -30 (colpo di cassa), -36, -43, -50, -62. Arriva a 0 sull'ultimo campione (14,500 s), quindi non c'è silenzio
  digitale ma solo la sfumatura. Il salto massimo tra campioni negli ultimi 0,7 s è 0,007, contro 0,054 del
  99° percentile nel parlato: nessun click in chiusura.
- **Base sotto la voce:** in media 36,8 dB sotto (finestre da 100 ms con voce sopra -25 dBFS). Il minimo è 9 dB,
  solo sugli attacchi delle parole, prima che il ducking (attacco 10 ms) intervenga. Equilibrio uguale al giro 1:
  `MUSIC=0.16` resta.

### IMG_0695 (controllo: nessuna chiave audio, catena di default)

| | Prima (`out/IMG_0695_reel.mp4`) | **Dopo** |
|---|---|---|
| Durata audio / video | 11,90 / 11,90 s | **11,900 / 11,900 s** |
| Ultimo campione non nullo | 11,895 s (ci sono gli effetti) | 11,904 s (mp4) |
| Silenzio digitale ≥ 20 ms | nessuno | nessuno |
| Voce nel mix | **manca da 9,0 a 11,0 s** | **intera** (1,05 fino a 10,5-11,0) |
| Base (stem) | sparisce da 9 s (-78/-102 dB per proiezione) | presente fino alla fine: minimo -65,8 dBFS, mediana -51,5; nel fermo 11,0-11,3 s -38,8 dBFS, poi sfuma |
| Loudness integrata | -14,7 LUFS | **-14,4 LUFS** |
| True peak | -3,0 dBTP | **-3,0 dBTP** (mp4), -2,8 (wav) |

Ora il mix di IMG_0695 è corretto. **Il reel consegnato in `out/IMG_0695_reel.mp4` però è ancora quello difettoso**
(manca "collega direttamente ad Excel") e va rifatto. `out/` non è mio. Per rifarlo senza ripetere la grafica
bastano due comandi da `editor_reel/`: `bash pipeline/mix.sh work/IMG_0695`, poi la riga dell'encode finale di
`run.sh` con `NAME=IMG_0695` e `FMT=reel`. In alternativa si rilancia `./run.sh` intero.

## Obiettivi
- -14/-15 LUFS: **-14,9** (IMG_0728) e **-14,4** (IMG_0695). Rispettato.
- True peak ≤ -1,5 dBTP: **-3,0** su tutti e due gli mp4. Rispettato.
- Base presente per tutta la durata e dissolvenza di 0,6 s in coda: rispettato.
- Mix lungo quanto il video, senza silenzio digitale in coda: rispettato.
- Notch sul bip, catena della voce, volume della base e sincronia: invariati.

## Come ho verificato (scratchpad, non nel progetto)
- `prova_audio.sh <NOME> <scenes.json> <formato>`: crea una copia di `work/<nome>` con link ai file, prende da
  `run.sh` le righe di `cfg`/`VOICE_PRE`, la chiamata a `mix.sh` e l'encode, e le esegue lì.
- `misura.py mix.wav music.wav [music_duck.wav]`: ultimo campione, silenzio digitale e inviluppo da 0,5 s.
- `voce_integra.py mix.wav voice.wav [music_duck.wav]`: voce nel mix, minimo della base, coda.
- `ffmpeg -af ebur128=peak=true` per loudness e true peak.

## File toccati
- `editor_reel/pipeline/mix.sh`: nuovo, il mix in due passaggi.
- `editor_reel/run.sh`: chiama `mix.sh` invece del grafo unico; tolta la riga di `VOICE_FX`, che ora sta in
  `mix.sh`; una riga di commento in testa.
- `editor_reel/README.md`: tabella dei passi, aggiunto `pipeline/mix.sh`.
- `edit/IMG_0728/produzione/04_audio_colore.md`: corretta la frase sulla base nel fermo finale (non c'era, ora sta a
  -31,6 dBFS e sfuma). Aggiunta la nota che le misure "Mix" del giro 1 erano su un mix troncato, e aggiornati i
  riferimenti a `run.sh`.
- Questo file.

Non ho toccato `gfx/`, `scenes/`, `pipeline/comp.py`, `out/`, né i file in `work/`: tutte le prove sono state scritte
nella scratchpad. Al prossimo `./run.sh ../raw_footage/IMG_0728.MOV scenes/IMG_0728.json`, `work/IMG_0728/`
conterrà anche `voice.wav`.
