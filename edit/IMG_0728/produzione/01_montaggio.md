# 01 - Montaggio: IMG_0728

**Clip:** `raw_footage/IMG_0728.MOV`: 1920×1080 (HEVC, rotazione -180 nei metadati, ffmpeg la applica da sola), 30 fps,
22,63 s. Un uomo seduto sul divano parla in camera, in italiano. Formato: **YouTube 16:9**.
**Consegna:**
- `editor_reel/pipeline/plan_IMG_0728.py`: tagli scelti a mano e rimappatura delle parole (rilanciabile);
- `editor_reel/work/IMG_0728/plan.json`, `cut.mov`, `parole.txt`: rigenerati da quello script;
- `01_montaggio.mp4`: copia di `cut.mov` (H.264, audio AAC 192k), solo tagli e nessuna grafica.

Per rifare tutto (da `editor_reel/`):
```
python3 pipeline/plan_IMG_0728.py
python3 pipeline/cut.py ../raw_footage/IMG_0728.MOV work/IMG_0728/plan.json work/IMG_0728/cut.mov
python3 pipeline/parole.py work/IMG_0728/plan.json > work/IMG_0728/parole.txt
```

## Cosa vuole dire

È l'apertura di una puntata e ha tre tempi:

1. **La promessa:** "Oggi proveremo a fare il software per il nostro laser. Utilizzeremo Claude Code e lo comanderemo
   con la voce."
2. **L'aggancio:** "Siete pronti?", una domanda diretta allo spettatore.
3. **Il primo passo:** "Prima però dobbiamo aprire WhatsApp e scrivere: *Ciao, come stai.*" La frase in corsivo è una
   **citazione**, cioè il messaggio da digitare.

Finisce con uno sguardo d'intesa in camera, con la testa inclinata e un mezzo sorriso (20,2-20,9 s). L'ho tenuto
perché chiude bene la scena e fa da ponte verso quello che succede dopo.

## Durata

| | Durata |
|---|---|
| Grezzo | **22,63 s** |
| Montaggio automatico (`plan.py`, 10 pezzi) | 11,27 s |
| **Questo montaggio (7 pezzi)** | **13,50 s** (405 fotogrammi), più 1,0 s di fermo immagine finale aggiunto da `cut.py` per l'outro, quindi il file dura 14,43 s |

I 2,23 s in più rispetto all'automatico sono voluti. Vengono da:
- lo sguardo finale (+0,63 s);
- tre pause interne lasciate intere perché un taglio ci metteva un salto d'immagine a metà frase o su un battito di
  ciglia (+0,8 s);
- le pause prima di "Siete pronti?" e di "Prima però", che l'automatico riduceva a ~0,1 s (+0,25 s);
- le code delle parole che l'automatico mozzava ("voce", "ciao") e l'attacco di "siete" (+0,3 s).

## Pezzi tenuti

Tempi della sorgente in secondi, allineati ai fotogrammi (multipli di 1/30 s). I margini sono misurati
sull'inviluppo RMS a 5 ms dell'audio originale a 48 kHz.

| # | Sorgente | Durata | Timeline | Testo | Motivo |
|---|---|---|---|---|---|
| 1 | 4,033-7,500 | 3,467 | 0,000-3,467 | Oggi proveremo a fare il software per il nostro laser. | Si parte sulla voce: 47 ms prima della "O". Pezzo unico: vedi la pausa dopo "Oggi" più sotto. La coda arriva a 55 ms dopo la "r" di "laser" (a -48 dB), e a 7,50 s il livello è già a -60 dB |
| 2 | 8,100-9,900 | 1,800 | 3,467-5,267 | Utilizzeremo Claude Code | Testa di 65 ms sulla "u". Coda fino a 9,90 per arrivare agli occhi riaperti: dopo "Code" sbatte le palpebre (9,70-9,85) e non volevo una giunta a occhi socchiusi |
| 3 | 10,300-12,267 | 1,967 | 5,267-7,233 | e lo comanderemo con la voce. | Testa di 50 ms sulla "e". Coda di 170 ms: la "e" di "voce" si spegne piano fino a ~12,20 (l'automatico la tagliava a 12,11) e fa da pausa prima della domanda |
| 4 | 12,900-13,967 | 1,067 | 7,233-8,300 | Siete pronti? | Testa di 70 ms. **L'automatico partiva a 13,011 e mangiava la "s" di "siete"** (attacco sibilante a 12,97). Coda di 150 ms dopo "pronti?", che fa da battuta |
| 5 | 14,733-18,000 | 3,267 | 8,300-11,567 | Prima però dobbiamo aprire WhatsApp e scrivere: | Testa di 67 ms. Pezzo unico: le pause "però, … dobbiamo" (0,33 s) e "WhatsApp … e" (0,37 s) restano intere (motivi più sotto). Coda di 110 ms dopo "scrivere" |
| 6 | 18,433-18,933 | 0,500 | 11,567-12,067 | Ciao, | Testa di 82 ms sulla "C" (che è morbida). Coda di 73 ms: la "o" si spegne a -60 dB verso 18,90 (l'automatico tagliava a 18,83, a -51 dB) |
| 7 | 19,267-20,700 | 1,433 | 12,067-13,500 | come stai. + sguardo finale | Testa di 83 ms: alla "c" di "come" c'è uno schiocco di labbra (19,305), poi l'esplosiva (19,35). "stai" finisce a 20,05; poi restano 0,65 s di sguardo d'intesa. A 21,0 la mano prende il telefono e l'inquadratura si muove, quindi mi fermo a 20,70 |

## Cosa ho tolto e perché

| Sorgente | Durata | Cosa c'era | Perché |
|---|---|---|---|
| 0,000-4,033 | 4,03 s | Telefono che si sistema (mosso fino a 1,0 s), rumore di maneggio a 0,55-1,65 s, attesa con la bocca già aperta | Il video deve partire sulla prima parola |
| 7,500-8,100 | 0,60 s | Pausa dopo "laser." (0,72 s in tutto) | Cambio di frase: ne restano ~0,12 s. È la giunta più serrata ed è voluta, per spingere sulla promessa |
| 9,900-10,300 | 0,40 s | Pausa dopo "Claude Code" (0,58 s in tutto) | Troppo lunga a metà frase: ne restano ~0,18 s |
| 12,267-12,900 | 0,63 s | Pausa prima di "Siete pronti?" (0,87 s in tutto) | Accorciata ma **non** azzerata: restano ~0,24 s di respiro prima della domanda |
| 13,967-14,733 | 0,77 s | Pausa dopo "pronti?" (0,98 s in tutto). Guarda in camera, senza cenni né sorrisi da salvare | Ne restano ~0,21 s: il tempo di una risposta mentale, poi si riparte con "Prima però" |
| 18,000-18,433 | 0,43 s | Pausa "scrivere: … Ciao" (0,63 s in tutto) | Ne restano ~0,19 s, che fanno da "due punti" prima della citazione |
| 18,933-19,267 | 0,33 s | Pausa "Ciao, … come" (0,49 s in tutto) | Dentro la citazione: ne restano ~0,16 s, una virgola |
| 20,700-22,633 | 1,93 s | Prende il telefono per spegnere: inquadratura mossa da 21,0 e rumore a 21,5 | Fuori scena |

**Pause interne tenute apposta** (servono a non tagliare a metà frase):
- "Oggi, … proveremo" (0,39 s, 4,49-4,88): dentro c'è un battito di ciglia (4,70-4,80) e a 4,82 gli occhi sono ancora
  socchiusi. Tagliarla voleva dire un salto d'immagine a 0,5 s dall'inizio del video, su occhi a metà. L'automatico
  lo faceva. Detta così, "Oggi," ha la sua enfasi naturale.
- "però, … dobbiamo" (0,33 s): è una virgola. Toglierne 0,2 s non valeva un micro-salto a metà frase.
- "WhatsApp … e scrivere" (0,37 s): proprio lì sbatte le palpebre (16,87-16,97 s). L'automatico chiudeva il pezzo a
  16,93, cioè **a occhi chiusi**, e ripartiva a occhi aperti: sembrava un errore. Così il battito resta dentro il
  parlato, dove è naturale.

Non ci sono "ehm", false partenze, ripetizioni né respiri rumorosi. C'è **una sola presa** per ogni frase, quindi non
c'era da scegliere tra due versioni. Nei fotogrammi (uno ogni 0,5 s, poi a 10 e 30 fps attorno a ogni pausa) guarda
sempre in camera e non fa gesti con le mani in campo. Si muove solo la testa, un poco.

## Controllo delle giunte

Ho riascoltato ogni giunta su `01_montaggio.mp4`, analizzando l'inviluppo a 10 ms su ±150 ms e il salto massimo tra
campioni su ±10 ms. Le giunte cadono tutte nel silenzio: picco da -56 a -76 dBFS nei ±10 ms, fondo a -74/-86 dB nel
punto di taglio, salto massimo tra campioni ≤ 0,00015, cioè **nessun click**. In più `cut.py` mette un fade di
12/15 ms a ogni estremo. Nessuna parola è tagliata: tra la fine del parlato e la giunta ci sono sempre ≥ 55 ms, e tra
la giunta e la prima sillaba sempre ≥ 47 ms. Ho controllato anche i fotogrammi ai due lati di ogni giunta: occhi
aperti ovunque, nessun battito di ciglia sul taglio, spostamenti della testa piccoli.

Le quattro parole da controllare: nell'automatico "oggi" (attacco), "utilizzeremo" (attacco), "pronti" (coda) e
"stai" (coda) **erano già integre**. I tagli dentro le parole erano altrove: l'attacco di "siete" e le code di "voce"
e "ciao". Ora sono corretti.

## Correzioni di trascrizione (solo didascalie, l'audio non cambia)

Sono in `plan_IMG_0728.py` (`ren`), quindi `plan.json` e `parole.txt` hanno già il testo giusto:

| Whisper | Corretto | Nota |
|---|---|---|
| cloud | **Claude** | Era già in `RENAME` di plan.py |
| code | **Code** | Nome del prodotto: "Claude Code" |
| whatsapp | **WhatsApp** | |
| stare | **stai** | "Ciao, come stai." Nell'audio "sta-i" ha una piccola valle tra "ta" e "i" (19,82-19,85) e whisper l'ha sentita come "stare". **Non** l'ho messo in `RENAME` di plan.py, perché "stare" è una parola vera e cambierebbe altri video |

Ho corretto anche **i tempi delle parole**. Whisper faceva iniziare molte parole dentro i silenzi: per esempio
"utilizzeremo" a 7,36 contro 8,165 reale, "siete" a 12,68 contro 12,97, "ciao" a 17,78 contro 18,515, "come" a 18,74
contro 19,35, "e" a 9,66 contro 10,35. Nell'automatico "siete" sulla timeline durava 59 ms. Ora inizio e fine sono
misurati sull'inviluppo, quindi la parola gialla dei sottotitoli cade sulla sillaba giusta.

## Ritmo: dove fare jump cut e dove no

Timeline del montaggio (in secondi):

| Giunta | Tempo | Cosa succede | Trattamento |
|---|---|---|---|
| G1 | 3,467 | "…laser. / Utilizzeremo Claude Code" | **Jump cut con reinquadramento 1,00 → 1,08**: cambio di frase, entra lo strumento. Punch-in che dà ritmo |
| G2 | 5,267 | "Claude Code / e lo comanderemo con la voce" | **Jump cut 1,08 → 1,00**: rilancia la seconda metà della promessa |
| G3 | 7,233 | "…con la voce. / Siete pronti?" | **Jump cut 1,00 → 1,08**: domanda diretta allo spettatore, più vicino |
| G4 | 8,300 | "pronti? / Prima però…" | **Jump cut 1,08 → 1,00**: nuova sezione, qui può entrare il pannello di WhatsApp |
| G5 | 11,567 | "scrivere: / Ciao," | Il più **invisibile** possibile: è l'inizio della citazione. Meglio coperto dalla UI di WhatsApp che digita. Se il volto è pieno, 1,00 → 1,08 |
| G6 | 12,067 | "Ciao, / come stai." | **Invisibile**, senza reinquadramento: salto di 0,33 s con la testa quasi ferma. Cade dentro il messaggio che si scrive |

Le cesure dentro i pezzi 1 e 5 non sono giunte: lì l'immagine è continua.

## Cosa vorrei dal regista

- **La frase chiave è "Utilizzeremo Claude Code e lo comanderemo con la voce"** (3,47-7,23). È la promessa della
  puntata. "Claude Code" (4,32-5,14) e "con la voce" (6,33-7,07) sono le due parole da illustrare, una cosa alla volta.
- **"Siete pronti?"** (7,30-8,15) è una battuta a sé: lasciala respirare. La pausa di ~0,2 s prima e dopo c'è apposta.
  Meglio solo il volto o un reinquadramento che un'altra grafica.
- **Citazione "Ciao, come stai."** (11,65-12,85): è il testo da digitare in WhatsApp. Va scritto nella UI parola per
  parola mentre lo dice: "ciao" 11,65, "come" 12,15, "stai" 12,38. Nelle didascalie usa "Ciao, come stai." con la
  maiuscola e la virgola: in `plan.json` le parole sono senza punteggiatura, tranne "pronti?".
- **Lo sguardo finale** (12,85-13,50, poi 1 s di fermo immagine da `cut.py`) è una piccola reazione d'intesa. Tienilo
  libero da grafica sul volto: funziona da gancio verso il seguito. Se l'outro non lo vuole, si può chiudere a 13,00,
  cambiando l'ultimo pezzo in `(f(578), f(606))` dentro `plan_IMG_0728.py`.
- Il volto è al centro. Sul muro in alto ci sono scritte di città (San Francisco, Amsterdam, Las Vegas): col pannello
  che entra da sinistra e il volto che scorre a destra non danno fastidio, ma il riquadro non deve tagliare la testa
  in alto (il margine sopra i capelli è poco).
- **Per il fonico:** nel pezzo 1 (0-3,47 s) c'è un fondo d'aria costante a ~-50 dBFS che dal pezzo 2 sparisce (fondo a
  -78). Dopo la compressione e il loudnorm di `run.sh` potrebbe sentirsi un fruscio che si spegne alla giunta G1:
  basta un denoise leggero.
