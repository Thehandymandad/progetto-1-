# 01 - Montaggio: IMG_0695

**Clip:** `raw_footage/IMG_0695.mov`: 1080×1920, 30 fps, 13,53 s, un uomo parla in camera in italiano.
**Consegna:** `edl.json`, `01_montaggio.mp4` (solo tagli, H.264 crf 18 + AAC 192k, crossfade audio di 20 ms
centrato su ogni giunta), `parole_montate.json` (tempi delle parole sulla timeline montata).

## Cosa vuole dire

Sono istruzioni in due passi, ognuno con un messaggio da scrivere, e poi la promessa:

1. "Apri WhatsApp e scrivi: *Io sono Luca.*"
2. "Poi, una volta fatto, apri Claude e scrivi: *Ciao, adesso vieni qui con me.*"
3. "Ora vedrai che WhatsApp si collega direttamente ad Excel." (la frase chiave)

Le due frasi in corsivo sono **citazioni**, cioè il testo da digitare. La pausa che le precede fa da "due punti":
non l'ho tolta, l'ho accorciata a circa 0,2 s.

## Durata

| | Durata |
|---|---|
| Grezzo | **13,53 s** |
| Montaggio automatico precedente (`edl_reel_g030.json`) | 10,95 s |
| **Questo montaggio** | **11,63 s** (349 fotogrammi) |

Sono 0,68 s in più rispetto al montaggio automatico, e sono voluti: l'automatico tagliava dentro "fatto",
mangiava l'attacco di "apri" e "Io" e toglieva tutte le pause, compresa quella che dà enfasi alla frase chiave.

## Pezzi tenuti

Tempi della sorgente in secondi, tagli allineati ai fotogrammi (multipli di 1/30 s).

| # | Inizio | Fine | Durata | Sulla timeline | Testo | Motivo |
|---|---|---|---|---|---|---|
| 1 | 0,433 | 2,400 | 1,967 | 0,000-1,967 | Apri WhatsApp e scrivi. | Parte subito sulla voce (67 ms prima della "A"); la coda di 110 ms fa parte della pausa "due punti" |
| 2 | 2,667 | 4,000 | 1,333 | 1,967-3,300 | Io sono Luca. | Prima citazione; testa di 88 ms, coda di 110 ms sulla "a" di "Luca", che scende piano |
| 3 | 4,533 | 7,467 | 2,933 | 3,300-6,233 | Poi, una volta fatto, apri Claude e scrivi. | Un pezzo unico: la pausa dopo "fatto," (0,27 s) è una virgola, non vale un salto d'immagine a metà frase |
| 4 | 7,633 | 9,533 | 1,900 | 6,233-8,133 | Ciao, adesso vieni qui con me. | Seconda citazione; testa di 82 ms (la "c" di "Ciao" è morbida); coda lunga (178 ms) per la pausa prima della frase chiave |
| 5 | 10,033 | 13,533 | 3,500 | 8,133-11,633 | Ora vedrai che WhatsApp si collega direttamente ad Excel. | Frase chiave, tenuta intera fino all'ultimo fotogramma |

## Cosa ho tolto e perché

| Sorgente | Durata | Cosa c'era | Perché |
|---|---|---|---|
| 0,000-0,433 | 0,43 s | Silenzio iniziale con uno scatto/rumore a 0,00 | Un Reel deve partire sulla prima parola |
| 2,400-2,667 | 0,27 s | Pausa dopo "scrivi." (era 0,46 s in tutto) | Troppo lunga; ne resta ~0,20 s che fa da "due punti" prima della citazione |
| 4,000-4,533 | 0,53 s | Pausa dopo "Luca." (era 0,70 s) | Passaggio al passo 2; ne resta ~0,16 s |
| 7,467-7,633 | 0,17 s | Pausa dopo "scrivi." (era 0,36 s) | Come sopra: ~0,19 s di "due punti" prima di "Ciao" |
| 9,533-10,033 | 0,50 s | Pausa dopo "me." (era 0,79 s) | Accorciata ma **non** azzerata: restano ~0,30 s di respiro prima della frase chiave |

Non ci sono "ehm", false partenze, ripetizioni né respiri rumorosi: la ripresa è pulita e c'è una sola
presa per ogni frase. Nei fotogrammi (uno ogni 0,25 s) guarda sempre in camera, niente occhi chiusi né
movimenti bruschi. L'unico movimento è la mano destra che entra ed esce dal bordo a destra mentre gesticola.

Pause interne tenute perché naturali: "WhatsApp … e" (0,18 s), "Ciao, … adesso" (0,11 s), "ad … Excel" (0,15 s),
"fatto, … apri" (0,27 s).

## Controllo delle giunte

Ogni taglio cade nel silenzio, tra -60 e -75 dBFS, con almeno 52 ms di margine prima della prima sillaba e
almeno 110 ms dopo l'ultima. Ho riascoltato 0,3 s attorno a ogni giunta sull'anteprima: nessuna parola tagliata,
nessun click (il salto massimo tra due campioni a ±20 ms dalla giunta è di 32 su 32768). Ho anche controllato
l'immagine: tutti i 349 fotogrammi dell'anteprima corrispondono esattamente a quelli attesi della sorgente, quindi
audio e video sono a sincrono.

**Nota sul finale:** la registrazione si interrompe mentre dice "-cel" di "Excel" (l'audio finisce a 13,518 s con
la voce ancora a circa -24 dB). Non si può recuperare. Ho messo una dissolvenza audio di 40 ms che si chiude
proprio lì, per togliere il click: la parola si capisce, ma la "l" finale è corta.

## Correzioni di trascrizione (solo didascalie, l'audio non si tocca)

| Trascrizione | Corretto | Dove (sorgente) |
|---|---|---|
| Cloud | **Claude** | 6,38 s |
| Whatsapp | **WhatsApp** (maiuscola del marchio) | 1,02 s e 10,98 s |

Ho anche **riallineato i tempi delle parole** sull'inviluppo audio (a passi di 10 ms, più la banda alta per
le "s"), perché quelli di faster-whisper erano spostati: per esempio "Apri" risultava 0,00-0,82 ma la voce parte a
0,50; "Poi/una" e "qui/con/me" erano sfasati di 50-100 ms. I tempi corretti sulla timeline montata sono in
`parole_montate.json`: precisione di circa ±40 ms, sufficiente per le didascalie parola per parola.

## Jump cut e reinquadramento

La ripresa è a mano libera: a ogni giunta la testa si sposta un po' e alla prima e alla terza giunta entra o esce
la mano dal bordo destro. Nessun taglio quindi può essere invisibile senza aiuto. Propongo di **alternare la scala**
a ogni giunta, in modo che i salti sembrino voluti e seguano il senso:

| Taglio (timeline) | Scala | Senso |
|---|---|---|
| 0,000 | 1,00 | Istruzione: "Apri WhatsApp e scrivi" |
| **1,967** | 1,00 → **1,08** | Entra la citazione "Io sono Luca." |
| **3,300** | 1,08 → **1,00** | Nuovo passo: "Poi, una volta fatto…" |
| **6,233** | 1,00 → **1,08** | Entra la citazione "Ciao, adesso vieni qui con me." |
| **8,133** | 1,08 → **1,00** | Frase chiave: "Ora vedrai…" |

Lo schema è semplice: **le istruzioni stanno a 1,00, i messaggi da scrivere a 1,08**. Non c'è nessun taglio dentro
una frase, quindi non serve nessun taglio nascosto.

## Cosa vorrei dal regista

- **La frase chiave è "Ora vedrai che WhatsApp si collega direttamente ad Excel"** (8,25-11,62). Ho lasciato
  ~0,3 s di silenzio prima di "Ora": usalo per il cambio di scena, cioè dalla chat ai due mondi WhatsApp ↔ Excel.
  Non riempirlo e lascialo respirare.
- Le due citazioni ("Io sono Luca." a 2,06-3,19 e "Ciao, adesso vieni qui con me." a 6,32-7,96) sono il testo che lo
  spettatore deve vedere **scritto**: la prima in una chat WhatsApp vera, la seconda nella chat di Claude vera. La
  pausa di ~0,2 s prima di ognuna è il momento giusto per far comparire la tastiera o il campo di testo.
- Il nome detto è "Cloud" ma va scritto **Claude** ovunque compaia a schermo.
- Il finale è tronco (la registrazione finisce su "Excel"): conviene chiudere con la grafica, cioè Excel che si
  riempie, che resta 0,5-1 s dopo la fine della voce, oppure con un fermo immagine sull'ultimo fotogramma.
  Non c'è girato in più da usare.
- Se nel Reel a schermo diviso il volto sta nella metà bassa, il reinquadramento 1,00 ↔ 1,08 va applicato a quella
  metà, centrato sugli occhi, senza tagliare il mento.
