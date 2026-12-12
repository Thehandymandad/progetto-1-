# 04 - Audio e colore: IMG_0728

Fonico e colorista. Lavoro su `editor_reel/work/IMG_0728/cut.mov` (montaggio approvato, 14,50 s con il fermo finale).
Il motore grafico non l'ho toccato (`gfx/`, `scenes/`). Le due chiavi da aggiungere a `scenes/IMG_0728.json` sono in fondo.

## In breve

- **Il "fruscio" del pezzo 1 non è fruscio.** È un **bip elettronico intermittente a 2373 Hz**, con armonica a
  4746 Hz (nel girato tra 3,5 e 5,7 s, cioè 0,0-1,7 s della timeline, più forte nella pausa "Oggi, … proveremo").
  Con la catena attuale, compressore e loudnorm lo alzano di circa 22 dB: nel mix arrivava a **-28 dBFS**, solo
  13 dB sotto la voce, cioè un fischio ben udibile. Un denoise a spettro (afftdn) non lo toglie: servono **notch
  stretti**. Ora sta a -66 dBFS.
- **Il girato è HDR (iPhone, HLG bt2020).** comp.py lo leggeva come se fosse SDR: immagine slavata, muro bruciato
  (G 250/255), pelle pallida. Adesso comp.py riconosce da solo i girati HDR e li converte in SDR bt709. Per questo
  video aggiungo anche un bilanciamento del bianco, perché la luce di casa è calda e il muro verrebbe giallo.

## Audio

### Misure (ebur128 con true peak; mix di prova = voce da `cut.mov` + musica/effetti da `audio.py` con lo `sfx.json` del provino)

| | Integrato | LRA | True peak |
|---|---|---|---|
| Voce originale (`cut.mov`) | -32,2 LUFS | 2,6 LU | -13,8 dBTP |
| Mix con la catena di prima | -14,7 LUFS | 7,2 LU | -3,0 dBTP |
| **Mix con la catena nuova** | **-14,7 LUFS** | 7,2 LU | **-3,0 dBTP** |
| Solo voce, catena nuova | -15,4 LUFS | 3,7 LU | -1,5 dBTP |

Obiettivi rispettati: -14/-15 LUFS e true peak ≤ -1,5 dBTP (resta 1,5 dB di margine per l'AAC).

**Correzione (giro 2, vedi `04_audio_giro2.md`).** Le due righe "Mix" qui sopra sono state misurate su un mix
**difettoso**: nel grafo unico di `run.sh` il `loudnorm` della voce perdeva gli ultimi ~3 s, e con lui la base in
ducking. Sul render di IMG_0728 mancavano la voce e la base da 11,5 s ("ciao, come stai") e c'era silenzio digitale
da 13,03 s. Il mix ora è in due passaggi (`pipeline/mix.sh`). Misure vere del mix corretto: **-14,9 LUFS**, LRA 3,6 LU,
**true peak -3,0 dBTP**. La riga "Solo voce" (-15,4 LUFS, -1,5 dBTP) era giusta e non cambia.

**Rumore nelle pause** (RMS in dBFS sulla sola voce dopo la catena; le pause prese dai tempi delle parole in
`plan.json`, 40 ms dentro ogni bordo):

| Pausa (timeline) | Originale | Catena di prima | **Catena nuova** |
|---|---|---|---|
| 0,50-0,80 "Oggi, … proveremo" | -50,1 | **-27,9** (bip) | **-34,7** (resta la coda naturale di "Oggi", 130 Hz) |
| 5,18-5,28 "Code … e" | -63,8 | -41,7 | -42,3 |
| 7,11-7,26 "voce … Siete" | -65,2 | -43,6 | -44,0 |
| 8,19-8,33 "pronti? … Prima" | -71,1 | -50,6 | -51,9 |
| 9,07-9,31 "però … dobbiamo" | -59,8 | -38,9 | -39,2 |
| 10,48-10,77 "WhatsApp … e" | -61,9 | -40,7 | -41,0 |
| 11,50-11,61 "scrivere … Ciao" | -70,6 | -49,9 | -50,9 |
| 12,03-12,11 "Ciao … come" | -68,4 | -47,7 | -48,4 |
| 12,93-13,45 sguardo finale | -78,2 | -59,0 | -62,6 |
| **Bip a 2373 Hz** (±15 Hz, 0,47-0,82 s) | -49,3 | **-27,1** | **-64,3** (-37 dB) |
| Banda 4-9 kHz nella stessa pausa | -74,5 | -52,3 | -62,6 |

Il bip sporge rispetto al fondo vicino di 53 dB nel girato e di 7 dB dopo i notch. Dove si sovrappone al parlato
(0,85-1,10 s) passa da +40 dB a 0 dB, cioè sparisce.

### Altri controlli
- **Sibilanti:** nella norma. La "s" più forte ("software", 1,70-1,80 s) sta 10,6 dB sopra il corpo della voce, e il
  bilancio 4-10 kHz contro 200-2000 Hz è -25 dB: la voce è piuttosto scura. Il `deesser` di ffmpeg alla prova non
  cambia niente di misurabile, quindi **non lo uso**.
- **Click alle giunte:** nessuno. Dopo la catena, nei ±10 ms di ogni giunta il salto massimo tra campioni è tra
  0,0007 e 0,0020, contro 0,07 tipico nel parlato. Le giunte cadono nel silenzio e `cut.py` ci mette già un fade di
  12/15 ms. Un crossfade da 20 ms non servirebbe a niente.
- **Sincronia:** i notch spostano l'audio di 7 campioni (0,15 ms), cioè di niente. Nota per tutti i video:
  `alimiter`, alla fine del mix (ora in `pipeline/mix.sh`), ritarda l'audio di 240 campioni (5 ms). È impercettibile e non l'ho
  toccato.
- **Musica sotto la voce:** con `MUSIC=0.16` la base, mentre lui parla, sta in media **circa 37 dB sotto la voce**
  (finestre da 100 ms con voce sopra -25 dBFS; minimo 9 dB, solo sugli attacchi delle parole, prima che il ducking
  intervenga). ~~Risale a circa -38 dBFS solo nel fermo immagine finale.~~ **Corretto al giro 2:** sul primo render
  la base nel fermo non c'era affatto (spariva a 11,5 s, silenzio digitale da 13,03 s). Con il mix in due passaggi la
  base risale a **-31,6 dBFS** RMS nel fermo (13,05-13,90 s; da -40 a -27 dBFS su finestre da 100 ms) e poi sfuma in
  0,6 s fino alla fine del video (14,50 s). Gli effetti stanno circa 21 dB sotto la
  voce. È lo stesso equilibrio del motore (sul reel IMG_0695 la base è ancora più bassa), quindi **lascio 0.16**.

### Catene provate e scartate
- **afftdn** (nr 6-10): toglie solo altri 4 dB di fruscio in 4-9 kHz su un fondo che è già a -62 dBFS e sta sotto
  la musica. In più, **con ffmpeg 6.1 ritarda l'audio di 1200 campioni (25 ms)**, e anche anlmdn lo ritarda di 8 ms.
  Si potrebbe compensare con un `atrim`, ma la compensazione si romperebbe con una versione di ffmpeg che si
  comporta diversamente (per esempio sul Mac). Il rischio di desincronizzare le labbra non vale 4 dB inudibili.
- **agate/expander** (range -10 dB): abbassa le pause fino a 10 dB, ma su pause da 0,1 s rischia di mangiare le code
  delle parole. Con la base sotto non serve.
- **Notch a 7119 Hz** (terza armonica): nel girato è a -105 dBFS, inudibile anche dopo +22 dB. Tolto.

### Catena scelta (voce)
```
pan mono → highpass 80 Hz
→ bandreject 2373 Hz (larghezza 24 Hz) ×2 → bandreject 4746 Hz (larghezza 30 Hz) ×2     ← nuovo, solo per IMG_0728
→ acompressor 3:1 (-20 dB) → loudnorm I=-15 TP=-1,5 LRA=7                                 ← come prima
```
Perché così: il problema era un tono, e un notch largo 24 Hz lo toglie senza toccare il timbro, perché la voce ha
energia su tutto lo spettro e 24 Hz non si sentono. Non c'è elaborazione spettrale, quindi niente suono metallico né
"acqua". Compressione e loudnorm restano quelle di tutti gli altri video. Ho tenuto il loudnorm a un passaggio di
`run.sh`: centra già il target e cambiarlo avrebbe toccato anche gli altri video.

## Colore

### Cosa c'era
- `cut.mov` è HLG bt2020 (arib-std-b67), ricavato dall'HEVC Dolby Vision 8.4 dell'iPhone. cv2 lo decodificava come
  SDR, quindi: muro a G 250 con il rosso a 255 (bruciato) e scritte un po' impastate, pelle pallida (R/G 1,22),
  saturazione bassa.
- Errore trovato in `comp.py`: la LUT "calda" moltiplica i canali per (1,02, 1,0, 0,97), ma OpenCV lavora in **BGR**.
  Quindi alza il blu e abbassa il rosso: **raffredda** (sul muro di questo video da R-B +20 a -7). Non l'ho cambiato
  nel default, perché cambierebbe il look già approvato degli altri video. Per IMG_0728 lo compenso nei guadagni.

### Cosa ho fatto
1. **Conversione HDR → SDR automatica** in `comp.py` (chiave `hdr`, default `"auto"`). Se `ffprobe` trova HLG o PQ,
   i fotogrammi arrivano da ffmpeg (`zscale` lineare, primari bt709, `tonemap=hable`, bt709 full range) invece che
   da cv2. Hable tiene le alte luci del muro senza bruciarle (0% di pixel clippati al centro). Ho provato anche
   zscale senza tonemap a npl 100/150/203/300: dal 5 al 72% di pixel bruciati. Stessi fotogrammi di cv2
   (435/435), 8,7 s per tutta la clip. Se manca `zscale`, avvisa e torna a cv2.
2. **Grade di IMG_0728** (`gain` R/G/B 0,96/1,00/1,07, `exposure` 1,02, `sat` 0,90), applicato prima della
   LUT esistente, che resta uguale (curva a S, vignetta, zoom).
   Con la sola conversione il muro sarebbe giallo: luce di lampada, R-B +30 dopo il grade. Il guadagno sul blu lo
   riporta bianco caldo. La saturazione a 0,90 compensa il colore pieno di hable, che altrimenti tirava la pelle al
   rosa (R/G 1,47-1,51).

Misure sull'uscita vera di `comp.py` (modo test, fotogramma 243, volto pieno con le grafiche del provino):

| | PRIMA | Solo HLG→SDR | **DOPO** |
|---|---|---|---|
| Muro RGB (zona a destra del volto) | 241, 250, 249 (R-B -7, bruciato) | 237, 234, 207 (R-B +30, giallo) | **234, 238, 227 (R-B +6)** |
| Pelle RGB (guance) e R/G | 234, 190, 156 (1,23, pallida) | 205, 139, 104 (1,47, rossa) | **201, 151, 130 (1,33)** |
| Pixel ≥ 254 nella zona centrale | 12,4% | 0,4% (sono i sottotitoli bianchi) | **0,5%** (idem) |
| Saturazione media (HSV) | 44 | 67 | **44** |

Confronto: `04_colore_confronto.jpg`. Tre colonne (PRIMA = comp.py di oggi, solo conversione HDR, DOPO) su tre
fotogrammi con le grafiche del provino (243 volto pieno, 38 e 396 con il pannello) e una riga col volto 1:1. L'ho
guardato. Nel DOPO il muro è bianco caldo e le scritte delle città sono nitide, la pelle è naturale, la felpa nera
ha dettaglio. È un po' meno "luminoso e piatto" del PRIMA, ma è il colore vero. Le grafiche non cambiano: il grade
tocca solo il girato. Ho controllato anche il banding sul muro con il contrasto moltiplicato per 6: stessi livelli di
prima (195 contro 193), si vede solo la grana del muro.

## File toccati
- `editor_reel/run.sh`: la catena della voce, il volume della base e il grade si possono regolare per video.
  **Senza chiavi la catena della voce è identica a prima** (controllato con `scenes/IMG_0695.json`). Giro 2: catena
  della voce e mix sono passati in `editor_reel/pipeline/mix.sh`, chiamato da `run.sh`; il grafo del mix è cambiato
  (due passaggi, dissolvenza della base) per tutti i video.
- `editor_reel/pipeline/comp.py`: legge la variabile `GRADE` (gain, exposure, sat, hdr) e converte i girati HDR.
  **Su un girato SDR senza GRADE il risultato è identico byte per byte**: controllato su IMG_0695, quattro
  fotogrammi, `cmp` uguale.
- `edit/IMG_0728/produzione/04_audio_colore.md` e `04_colore_confronto.jpg` (questa consegna).

## Come si attiva

Da aggiungere a `editor_reel/scenes/IMG_0728.json`, al primo livello, accanto a `"format"`:
```json
 "audio": {"voice_pre": "bandreject=f=2373:t=h:w=24,bandreject=f=2373:t=h:w=24,bandreject=f=4746:t=h:w=30,bandreject=f=4746:t=h:w=30"},
 "grade": {"gain": [0.96, 1.0, 1.07], "exposure": 1.02, "sat": 0.90},
```
Il motore grafico legge solo le sue chiavi (`scenes`, `captions`, ...), quindi queste due non gli danno fastidio.
Poi `./run.sh ../raw_footage/IMG_0728.MOV scenes/IMG_0728.json`.

Riferimento per gli altri video (scritto anche in testa a `run.sh` e `comp.py`):
- `"audio": {"voice_pre": "<filtri>", "music": 0.16}` → filtri di pulizia dopo il passa-alto, volume della base;
- `"grade": {"gain": [R,G,B], "exposure": 1.0, "sat": 1.04, "hdr": "auto"|"off"}`;
- le variabili d'ambiente `VOICE_PRE`, `MUSIC`, `GRADE` (JSON) e `VOICE_FX` (intera catena della voce, per le
  prove) vincono su scenes.json.

Nota: anche **senza** la chiave `grade`, IMG_0728 viene già convertito da HDR, ma con il muro giallo. Il bilanciamento
del bianco arriva solo con la chiave.
