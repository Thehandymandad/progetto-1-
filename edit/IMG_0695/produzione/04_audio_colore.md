# 04 - Audio e colore: IMG_0695

**Input:** `01_montaggio.mp4` (11,633 s, 349 fotogrammi, 1080×1920, BT.709) e `edl.json`.
**Consegna:**

| File | Cosa |
|---|---|
| `04_voce.wav` | Voce trattata: 11,6333 s (558 400 campioni), 48 kHz, 24 bit, stereo (due canali uguali), -14,0 LUFS, picco vero -1,8 dBTP |
| `04_grade.txt` | Catena colore ffmpeg in una riga, da usare con `-vf` sul montaggio |
| `04_audio_colore/confronto.png` | Foglio prima/dopo: 3 momenti (1,0 / 4,5 / 10,0 s) impaginati come nel Reel, con la grafica degli styleframe sopra e il volto sotto |
| `04_audio_colore/voce.py` | Lo script che rifà `04_voce.wav` dal girato. Rilanciato, dà un file identico bit per bit |

## Audio

### Da dove parto

Non ho trattato l'AAC del montaggio: ho rifatto i tagli dell'`edl.json` partendo dall'audio originale di
`raw_footage/IMG_0695.mov`, così c'è una compressione AAC in meno. I tagli sono quelli del montatore, allineati ai
fotogrammi, con 10 ms in più per lato e un crossfade triangolare di 20 ms centrato su ogni giunta. Ho verificato il
sincrono con l'anteprima confrontando i segnali: in ognuno dei 5 pezzi lo scarto è di 2-6 campioni (≤ 0,13 ms, è la
fase del passa-alto). Si può quindi sostituire l'audio del montaggio senza spostare niente.

I filtri dinamici (riduzione del rumore e compressore) lavorano sul girato continuo, **prima** dei tagli. Così ogni
giunta cade in un tratto già trattato e nessun filtro riparte da zero su una giunta.

Due insidie che ho trovato e corretto, perché fanno perdere il sincrono:
- `afftdn` ritarda il segnale di 1198 campioni (25 ms) e ffmpeg non lo compensa. Lo script misura il ritardo per
  correlazione e lo toglie. Aggiunge anche 0,3 s di silenzio in coda prima del filtro, altrimenti gli ultimi 25 ms
  di "Excel" non escono dal filtro.
- `alimiter` ha un anticipo (look-ahead) di 1,5 ms: va usato con `latency=1`.

### Misure

| | Prima (audio di `01_montaggio.mp4`) | Dopo (`04_voce.wav`) |
|---|---|---|
| Loudness integrata | -24,1 LUFS | **-14,0 LUFS** |
| Picco vero (true peak) | -8,1 dBTP | **-1,8 dBTP** |
| LRA | 1,9 LU | 1,5 LU |
| RMS | -26,4 dBFS | -16,4 dBFS |
| Fattore di cresta (picco - RMS) | 18,3 dB | 14,6 dB |
| Rumore di fondo (stima `astats`) | -63,7 dBFS (37 dB sotto la voce) | -58,3 dBFS (42 dB sotto la voce) |
| Rumore nelle pause lunghe del girato, portato al livello finale | -51,4 / -54,6 dBFS senza riduzione | -53,9 / -57,5 dBFS |
| Sibilanti (banda sopra 5 kHz, massimo rispetto al 95° percentile della voce) | -19,7 dB | -16,1 dB |

Il girato è già pulito: rumore intorno a -65 dBFS nelle pause, nessun ronzio (nessuna riga tonale nello spettro
delle pause), poco rimbombo sotto gli 80 Hz e sibilanti morbide. Per questo il trattamento è leggero.

### Catena usata

Sul girato continuo, a 48 kHz:

1. `pan=mono|c0=0.5*c0+0.5*c1`: i due microfoni dell'iPhone sono diversi (L-R a -41 dB) e la voce va al centro.
2. `highpass=f=80:poles=2`: toglie il rimbombo e i colpi sul telefono.
3. `afftdn=nr=6:nf=-62:tn=1`: riduzione del rumore leggera con il profilo seguito nel tempo. Toglie circa 2,5-3 dB
   nelle pause. Ho provato nr 10-12: non toglie quasi niente di più e rischia di lasciare artefatti, quindi resto
   a 6.
4. `acompressor=threshold=-22dB:ratio=2.5:attack=10:release=150:knee=6:makeup=1`: compressione dolce, 2-4 dB
   sulle sillabe forti. La prima prova (soglia -26 dB) schiacciava 4,5 dB in media: troppo.

**De-esser: non usato.** Le sibilanti sono 20 dB sotto la voce (16 dB dopo la compressione), cioè normali. Il filtro
`deesser` di ffmpeg, provato a i=0,15 e 0,3, non cambiava nessuna misura. Non serve, quindi non c'è.

Poi:

5. Tagli dell'EDL con crossfade di 20 ms (vedi sopra).
6. **Coda morbida su "Excel"**. La registrazione si interrompe a metà della vocale di "-cel": a 11,618 s la voce è
   ancora forte, e il montaggio aveva una dissolvenza di 40 ms. Senza aggiungere suoni estranei, ho prolungato la
   vocale fino alla fine del montaggio (11,633 s) ripetendo l'ultimo periodo di voce, cioè 9,4 ms (circa 106 Hz),
   con un raccordo di 3 ms. Da 11,568 s parte un decadimento lineare in dB (-36 dB in 65 ms), chiuso da 4 ms a
   coseno. In pratica la vocale resta piena per circa 50 ms e poi si spegne come una fine di parola naturale,
   invece di essere troncata. Livelli ogni 10 ms: 11,52 → -5 dBFS, 11,58 → -20, 11,60 → -31, 11,62 → -43,
   11,63 → -54, ultimo campione a zero.
7. Uscita in stereo con due canali uguali: è il formato più comodo da montare sotto il video. Le misure di
   loudness sono fatte su questo file stereo.
8. Limiter di guardia sul segnale già al livello finale, sovracampionato a 192 kHz (soxr):
   `alimiter=limit=0.813:attack=1.5:release=80:level=false:latency=1`. Interviene solo su pochi picchi (0,5 dB al
   massimo). Serve perché il passaggio successivo resti un semplice guadagno.
9. `loudnorm` a due passaggi, I=-14, TP=-1, LRA=11, `linear=true`. Prima misura -29,78 LUFS, uscita -13,98 LUFS,
   tipo di normalizzazione **linear** (nessuna compressione dinamica nascosta). Scritto in PCM a 24 bit.

### Giunte: nessun click

Ho controllato ±20 ms attorno a ogni giunta: il salto massimo tra due campioni e il massimo della derivata seconda,
confrontati con la mediana di ±80 ms intorno. Dopo il trattamento i valori sono circa 10 dB più alti perché il
volume è salito, ma il rapporto con il contesto resta lo stesso di prima, cioè quello del rumore di fondo.

| Giunta | Livello ±20 ms | Salto max (su 32768) | Derivata seconda max / mediana del contesto |
|---|---|---|---|
| 1,967 s | -50,5 dBFS | 31 | 28 / 3,6 |
| 3,300 s | -56,9 dBFS | 18 | 25 / 3,2 |
| 6,233 s | -51,5 dBFS | 49 | 22 / 3,2 |
| 8,133 s | -56,5 dBFS | 18 | 10 / 2,1 |

Ho anche cercato su tutto il file transitori isolati rispetto all'inviluppo. Il più forte è a 9,312 s (indice 3,2)
ed è la "p" di "WhatsApp", presente uguale nell'anteprima (3,4 a 9,307). Nessun click nuovo.

### Per chi monta il finale

- Sostituire l'audio del montaggio con `04_voce.wav`. Il video finale dura 12,40 s: dopo 11,633 s si allunga con
  silenzio (`apad`) o si mette sotto il suono di atterraggio. Il file finisce già a zero, quindi la giunta col
  silenzio non fa click.
- **Non** ripassare `pipeline/audio_master.py` sulla voce, perché comprimerebbe due volte. Se l'export finale mescola
  effetti sonori, va normalizzato solo il mix con `--loudnorm-only`. I -1,8 dBTP lasciano margine per l'AAC a
  192k.

## Colore

### Cosa c'era

La luce della stanza è calda (tungsteno o LED caldo), con una dominante giallo-pesca su tutto. Ho misurato su 4
fotogrammi (1,0 / 4,5 / 7,0 / 10,0 s), con valori Lab:

| Zona | Prima | Dopo |
|---|---|---|
| Parete (3 zone, media) | L 72-76, **a +5,4..+7,5, b +14,5..+19,5** (giallo-pesca) | L 72-78, **a +0,4..+2,6, b +5..+11** (bianco caldo) |
| Pelle (guancia, fronte) | a +23..+28, b +24..+31: croma 34-41, tinta 44-50° (arrossata e carica) | a +18..+21, b +18..+24: croma 27-32, tinta 42-51° |
| Maglione | a +2,5..+3, b -1 (grigio violaceo) | a +1,4..+2, b -4..-5 (blu notte) |
| Luminanza p1 / p50 / p99 (0-255) | 19-21 / 152-155 / 206 | 16-17 / 157-160 / 211-212 |
| Pixel bruciati (≥ 254) | 0,1 % nel rosso (fronte) | 0 % |

### Cosa ho fatto e perché

```
scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=gbrp16le,
colorchannelmixer=rr=0.914:gg=1:bb=1.087,
curves=master='0/0 0.10/0.085 0.50/0.52 0.90/0.92 1/1',
scale=out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p
```
(in `04_grade.txt` è su una riga sola)

- **Bilanciamento del bianco con guadagni per canale** (R ×0,914, G ×1, B ×1,087). Li ho calcolati perché la
  parete media (203/176/151) arrivi a Lab a +1,5, b +7,5, cioè un bianco **leggermente caldo, non neutro freddo**.
  È voluto: sopra c'è un palco scuro con luce arancio, e una parete grigio-blu accanto sembrerebbe fredda e
  staccata. Una parete gialla, invece, sembrerebbe una luce sbagliata. Un guadagno per canale è una correzione del
  bianco vera, non un viraggio creativo: sposta tutto in modo coerente, pelle compresa.
- **Pelle.** La sola correzione del bianco la porta a croma 27-32 e tinta 42-51°, cioè rosea naturale e non più
  arancio-rossa. Non serve altra saturazione, quindi non la tocco (niente `eq=saturation`). Ho scelto a +1,5 e
  non +2,5 sulla parete perché la tinta della pelle non scivolasse verso il magenta.
- **Contrasto.** Una curva a S molto lieve: neri da 0,10 a 0,085, toni medi +2 %, alti da 0,90 a 0,92. Recupera
  quel poco di luminosità che il rosso più basso toglie e dà corpo al volto senza chiudere la barba né bruciare la
  fronte (dopo la correzione nessun pixel è bruciato).
- **Tecnica.** La conversione YUV↔RGB è esplicita in BT.709 (il girato è BT.709, gamma limitata) e i calcoli sono
  a 16 bit per canale (`gbrp16le`), così la parete liscia non fa bande. La catena **non cambia** dimensioni,
  fotogrammi né tempi: ho reso tutto il montaggio con `-vf` (349 fotogrammi, yuv420p, BT.709) e il fotogramma a
  10 s misura come le prove.
- Nell'export finale vanno tenuti i tag `-colorspace bt709 -color_primaries bt709 -color_trc bt709`.
- La luce è uguale per tutta la clip (le misure sui 4 fotogrammi coincidono entro 1-2 unità sulla parete), quindi
  basta una correzione unica, senza variazioni per pezzo.
- La catena va applicata **prima** del reinquadramento 1,00/1,08 e del ritaglio della metà bassa (sorgente
  y 360-1320), oppure dopo: è una correzione per pixel, quindi l'ordine non cambia il risultato.

### Foglio di confronto

`04_audio_colore/confronto.png` mostra 3 momenti (1,0 s "Apri WhatsApp", 4,5 s "Poi, una volta fatto", 10,0 s
"ad Excel"). Ognuno è impaginato come nel Reel, con lo styleframe della scena sopra e il volto ritagliato sotto,
prima a sinistra e dopo a destra. Accanto al palco caldo, prima la parete virava al pesca e la pelle all'arancio.
Dopo, la parete è un bianco caldo pulito, che si lega ai pannelli crema delle UI, e la pelle è naturale.
