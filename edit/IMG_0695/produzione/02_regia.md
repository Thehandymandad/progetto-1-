# 02 - Regia: IMG_0695

**Input:** `01_montaggio.md`, `edl.json`, `parole_montate.json`, anteprima `01_montaggio.mp4` (11,63 s, 349 fotogrammi),
stile da `readme_motion_style.txt`. Tutti i tempi sono **sulla timeline montata**, in secondi.

## Il messaggio in una riga

**Con Claude, il messaggio che scrivi su WhatsApp finisce da solo in una riga di un foglio Excel.**

Chi guarda, anche senza audio, deve aver visto tre cose in fila: (1) scrivo "Io sono Luca" su WhatsApp,
(2) scrivo a Claude "Ciao, adesso vieni qui con me" e Claude "viene con me", (3) quel messaggio di WhatsApp scende
lungo un filo e diventa una riga di Excel.

**Tono:** dimostrazione rapida e concreta, due passi semplici e poi una sorpresa finale. Niente effetti per fare
scena: ogni movimento è un'azione vera (tocco un'icona, scrivo, invio, il messaggio viaggia).

**Grammatica visiva (vale per tutto il video):**
- Ogni app entra come **icona 3D**; quando viene "aperta" l'icona si rimpicciolisce e si aggancia all'angolo in alto a
  sinistra della finestra che **si apre da lei** (resta lì come etichetta: si capisce sempre di che app si tratta).
- Si scrive **nel campo vero** dell'app, lettera per lettera a tempo di parlato; all'invio il testo **sale** nella
  bolla. Quello che lui dice tra virgolette è esattamente quello che compare scritto.
- La **scintilla arancio di Claude** è il filo conduttore: nasce nella finestra di Claude, "viene con lui" su
  WhatsApp e diventa la testa luminosa del filo che collega WhatsApp a Excel.
- Il messaggio "Io sono Luca" è **lo stesso oggetto** dall'inizio alla fine: scritto, inviato, spuntato, poi una sua
  copia scende in Excel e diventa la riga.
- **Una sola cosa in primo piano per volta.** Solo nel climax si vedono due finestre insieme, perché il punto è
  proprio il collegamento tra le due.

## Formato e zone (Reel 9:16, 1080×1920)

```
 y=0    ┌──────────────────────────────┐
        │  GRAFICA (palco scuro)       │  riquadro 1080×960
        │  zona utile y 30–830         │
 y=850  │ ─ ─ didascalie y 850–940 ─ ─ │  banda riservata alle didascalie: la grafica non ci entra
 y=960  ╞══════ linea arancio ═════════╡  giuntura: linea #FF9A4A 4 px con bagliore
        │                              │
        │  VOLTO (girato reinquadrato) │  1080×960: NIENTE sopra, nemmeno le didascalie
        │                              │
 y=1920 └──────────────────────────────┘
```

**Reinquadramento del volto** (misurato sui fotogrammi: attaccatura dei capelli ~y 340, occhi ~y 816, mento ~y 1300
nella sorgente 1080×1920):
- scala **1,00**: finestra sorgente x 0–1080, y 360–1320 (occhi a ~456 px dall'alto del riquadro, mento dentro);
- scala **1,08**: finestra sorgente 1000×889, x 40–1040, y 431–1320 (il bordo basso resta sotto il mento; si taglia
  un po' di capelli, non il mento).
- Alternanza come da montaggio: 1,00 (0–1,967) → 1,08 (1,967–3,300) → 1,00 (3,300–6,233) → 1,08 (6,233–8,133) →
  1,00 (8,133–fine). Dentro ogni pezzo un push lentissimo (+2%) perché il volto non sia mai fermo.
- La mano di Luca entra dal bordo destro del riquadro del volto da ~11,2 s a fine voce (si vede nello styleframe 07):
  è un suo gesto sul "Excel", non copre il volto e non tocca la grafica. **Resta così**: niente cambi di
  reinquadramento né di tempi (con 1,08 si taglierebbero solo 40 px per lato, la mano resterebbe comunque).

**Durata:** la voce finisce a 11,618 tronca su "Excel". Allungo il video a **12,40 s (372 fotogrammi)**: gli ultimi
0,77 s tengono la grafica finale (Excel compilato) e, sotto, il fermo sull'ultimo fotogramma del volto con il push
lento che continua, così il fermo non si nota. Audio: silenzio (o la coda del suono di atterraggio, vedi sotto).
*Da confermare con l'utente.*

## Storyboard

Coordinate nel riquadro grafico 1080×960 (x da sinistra, y dall'alto). "Molla" = spring sottosmorzato
(rimbalzo leggero) su posizione e scala; opacità e colori senza rimbalzo; uscite più brevi delle entrate.

| # | Tempo (s) | Parole dette | Cosa si vede | Perché | Entrata | Uscita / transizione | Camera |
|---|---|---|---|---|---|---|---|
| 1 | **0,000–1,967** | "Apri WhatsApp e scrivi:" | **0,000** l'icona 3D di WhatsApp (300 px) è già al centro (540, 400), galleggia sul palco scuro: il primo fotogramma non è mai vuoto. **0,45** (fine di "Apri") l'icona viene toccata: si schiaccia a 0,92 e un'onda bianca di tocco si allarga e svanisce. **0,587** ("WhatsApp") l'icona si apre: la finestra chat cresce da lei (0,45 s, molla) fino a 780×760 (x 150–930, y 50–810) mentre l'icona si riduce a 96 px e si aggancia all'angolo in alto a sinistra. Chat vuota: intestazione verde con nome "Claude", sfondo beige con i disegnini, barra in basso con campo "Messaggio" e tasto verde col microfono. **1,407** ("scrivi") la camera va sul campo di testo, il segnaposto "Messaggio" si attenua e compare il cursore verde che lampeggia (anche nella pausa 1,86–2,05). | "Apri" = tocco sull'icona; "WhatsApp" = l'app si apre ed è riconoscibile; "scrivi" = il campo è pronto per scrivere. | Icona già presente al fotogramma 0; finestra che cresce dall'icona con molla. | Nessuna uscita: si resta sul campo di testo per la battuta 2. | Galleggio leggero; **1,40–1,80** push-in morbido (×1,25) centrato davvero sulla barra di scrittura (camera y ≈ 556, misura definitiva dopo il secondo giro degli styleframe): l'intestazione esce di quadro, il bordo basso della finestra resta visibile, nulla entra nella banda delle didascalie. |
| 2 | **1,967–3,300** | "Io sono Luca." | Nel campo di WhatsApp si scrive **"Io sono Luca."** lettera per lettera a tempo: "Io" 2,055–2,36, "sono" 2,36–2,77, "Luca." 2,83–3,19. Alla prima lettera il tasto verde passa da microfono a freccia di invio (come nell'app vera). **3,19** il tasto si schiaccia (0,9) e il testo **sale** dal campo diventando la bolla verde chiaro a destra (x ~440–896, y ~558–654 nella finestra intera) con "9:41" e **due spunte grigie** sulla stessa riga del testo. Il campo torna vuoto con "Messaggio". | Il testo che lui detta è esattamente quello che si vede scritto e inviato: si capisce senza audio. | Lettere che appaiono a tempo (senza effetti); bolla che sale dal campo con molla. | La bolla resta: è l'oggetto principale del video. | **3,19–3,50** pull-back alla finestra intera, la bolla al centro dell'attenzione. |
| 3 | **3,300–4,837** | "Poi, una volta fatto," | Finestra WhatsApp intera, ferma, con la bolla "Io sono Luca.". **4,157** ("fatto") le due spunte diventano **blu** con un piccolo pop (×1,4 → 1, molla): il messaggio è arrivato, il passo 1 è fatto. **4,57–4,84** (pausa dopo "fatto,") la finestra si fa da parte: scivola a sinistra, scende a scala 0,5, ruota di ~8° verso il centro, prende un velo scuro al 68% (resta riconoscibile, non compete) e si parcheggia per metà fuori campo (x −200–190, y 250–630). | "Una volta fatto" = spunte blu, il gesto più chiaro di "messaggio consegnato". La finestra non sparisce perché tornerà nel finale. | Pop delle spunte. | Parcheggio a sinistra in 0,27 s (uscita breve), resta visibile in parte. | **3,30–4,15** push lentissimo sulla bolla; poi pan a destra che accompagna lo spostamento. |
| 4 | **4,837–6,233** | "apri Claude e scrivi:" | **4,837** ("apri") l'icona 3D di Claude (300 px, terracotta con la scintilla bianca) sale dal basso e si posa al centro (560, 400) con molla. **5,10** tocco (schiacciata + onda). **5,147** ("Claude") si apre la finestra di Claude con la stessa regola di WhatsApp (cresce dall'icona, 780×760, x 170–950, y 50–810; l'icona diventa l'etichetta in alto a sinistra). Dentro: barra in alto con "Claude", al centro la scintilla arancio e il saluto in serif "Come posso aiutarti oggi?", sotto il box di scrittura bianco con "Scrivi a Claude…". **5,547** ("scrivi") camera sul box, segnaposto attenuato, cursore che lampeggia (anche nella pausa 6,12–6,32). | Stessa grammatica del passo 1: chi guarda capisce subito "secondo passo, altra app". | Icona dal basso con molla; finestra che cresce dall'icona. | Nessuna: si resta sul box per la battuta 5. | Pan dalla posizione del parcheggio al centro; **5,55–5,95** push-in (×1,2) sul box di scrittura. |
| 5 | **6,233–8,250** | "Ciao, adesso vieni qui con me." | Nel box di Claude si scrive **"Ciao, adesso vieni qui con me."** a tempo: "Ciao," 6,315–6,60, "adesso" 6,71–7,09, "vieni" 7,09–7,48, "qui" 7,48–7,64, "con" 7,64–7,76, "me." 7,76–7,955 (va a capo dopo "qui"). Il tasto di invio arancio si accende alla prima lettera. **7,96** invio: il saluto e la scintilla centrale svaniscono (0,2 s), il testo sale nella bolla beige del messaggio dell'utente in alto a destra (x 360–900, y 140–290), il box si riduce in basso con "Rispondi a Claude…". **7,96–8,25** (pausa) sotto la bolla, a sinistra (230, 340), compare **solo la scintilla di Claude** che pulsa piano: Claude sta per rispondere. Nient'altro. | Il secondo messaggio dettato compare scritto, identico. La scintilla che pulsa è il modo vero in cui Claude "risponde": prepara il gesto "vieni con me". | Lettere a tempo; bolla che sale con molla. | La pausa resta di respiro: si muove solo la scintilla. | **7,96–8,20** pull-back alla finestra intera. |
| 6 | **8,250–9,740** | "Ora vedrai che WhatsApp" | **8,25** ("Ora", cambio di scena): la scintilla **si stacca** dalla finestra di Claude e vola via con la camera ("vieni qui con me"); la finestra di Claude si allontana a destra e svanisce (scala 0,85, 0,3 s). La finestra WhatsApp torna dal parcheggio al centro a grandezza piena (x 150–930, 0,5 s, molla; nello stesso 0,5 s il velo scuro si toglie) con la bolla "Io sono Luca." e le spunte blu. La scintilla vola sull'intestazione verde e **entra nell'avatar terracotta di "Claude"** (il cerchio a sinistra del nome, ~263, 108 nello styleframe 06): si rimpicciolisce fino alla misura della scintilla dell'avatar e ci si fonde; l'avatar fa un solo impulso di luce arancio #FF9A4A e resta con un alone tenue. Claude, il contatto della chat, ora è "acceso" dentro WhatsApp. Le icone videochiamata/telefono/⋮ restano dove sono. **8,43–9,03** ("vedrai che") quiete: si guarda la bolla. **9,08** ("WhatsApp") la scintilla arancio esce dall'avatar (l'avatar resta com'era, con la sua scintilla bianca, e l'alone si spegne), scende sulla bolla e ci traccia attorno un **contorno al neon arancio** (0,4 s), fermandosi al centro del lato basso: Claude "prende" quel messaggio. | Si vede Claude che segue Luca su WhatsApp e sceglie il messaggio: è la preparazione del climax, si torna all'oggetto da cui tutto parte. | Ritorno della finestra con molla; contorno neon che si disegna. | Nessuna: dal contorno della bolla parte il filo della battuta 7. | **8,25–8,75** pan a sinistra che segue la scintilla fino all'avatar; poi push lento verso la bolla. |
| 7 **CLIMAX** | **9,740–12,400** (voce fino a 11,618) | "si collega direttamente ad Excel." | **9,74** ("si collega") la finestra WhatsApp **si accorcia** (spariscono lo spazio vuoto e la barra di scrittura) e sale in alto: resta una striscia con intestazione e bolla (x 150–930, y 34–278). Il **contorno neon resta acceso** attorno alla bolla e dal centro del suo lato basso parte **un filo al neon arancio** dritto verso il basso (x ≈ 668, centro della bolla), con la scintilla di Claude come testa luminosa. **10,05** alla fine del filo (668, 600) compare con molla l'icona 3D di Excel (200 px). **10,28** ("direttamente") il filo tocca l'icona e **si apre Excel** (stessa regola: la finestra cresce dall'icona, x 120–960, y 400–830; l'icona si aggancia in alto a sinistra): barra verde con "Messaggi WhatsApp.xlsx", lettere di colonna A B, righe 1–5, riga 1 con "Ora" e "Messaggio", riga 2 vuota. La scintilla resta a metà del filo e brilla. **10,55–11,17** una **copia** della bolla si stacca (l'originale resta nella chat) e **scende lungo il filo**. **11,17** ("Excel") atterra nella riga 2 e si trasforma: il verde della bolla sfuma nel bianco della cella, **"Io sono Luca."** si posa in B2, **"9:41"** scivola in A2; B2 prende il bordo verde di selezione di Excel con il quadratino; la riga 2 lampeggia verde chiaro e torna bianca (0,6 s); la finestra di Excel fa un piccolo rimbalzo; da qui il contorno della bolla scende al 70% del bagliore (il punto d'attenzione è B2). **11,62–12,40** tenuta: WhatsApp sopra con la bolla contornata, filo con la scintilla, Excel sotto con la riga compilata. **11,80** il contorno della bolla si riaccende per un attimo e un impulso di luce scorre una volta lungo il filo dall'alto in basso fino a B2. | È la promessa del video: il messaggio di WhatsApp diventa, da solo, una riga di Excel, e il filo con la scintilla dice che a collegarli è Claude. Dall'alto (WhatsApp) al basso (Excel) si legge come una frase. | Filo che si disegna con testa luminosa; icona Excel con molla; bolla che scende e si trasforma. | Fine: tenuta sull'inquadratura finale (nessuna dissolvenza al nero; il loop del Reel riparte dall'icona WhatsApp). | **9,74–10,30** tilt in basso che segue la testa del filo fino a inquadrare WhatsApp sopra ed Excel sotto; **11,17** micro-scossa d'atterraggio (1–2 px, 0,15 s); **11,2–12,4** push lentissimo (×1,00 → ×1,03) centrato su (540, 430). |

### Didascalie, battuta per battuta

Bianche, Inter Display 600, 52 px, parola per parola con rimbalzo leggero, centrate nella banda y 850–940 del
riquadro grafico (sopra la linea arancio, **mai** sul volto). Massimo 4-5 parole per gruppo.

| Gruppo | Tempo | Testo | Parole chiave (colore) |
|---|---|---|---|
| 1 | 0,067–1,857 | Apri **WhatsApp** e scrivi: | WhatsApp `#25D366` |
| – | 2,055–3,19 | *(nessuna didascalia: il testo si sta scrivendo nella chat, quello è il sottotitolo)* | |
| 2 | 3,352–4,567 | Poi, una volta **fatto,** | fatto `#53BDEB` (il blu delle spunte) |
| 3 | 4,837–6,122 | apri **Claude** e scrivi: | Claude `#D97757` |
| – | 6,315–7,955 | *(nessuna didascalia: il testo si sta scrivendo nel box di Claude)* | |
| 4 | 8,25–9,55 | Ora vedrai che **WhatsApp** | WhatsApp `#25D366` |
| 5 | 9,55–10,87 | si **collega** direttamente | collega `#FF9A4A` (il colore del filo) |
| 6 | 10,88–12,40 | ad **Excel.** | Excel `#21A366` (verde Excel schiarito per il fondo scuro) |

Il colore della parola chiave è lo stesso dell'oggetto che in quel momento la illustra: spunte blu, scintilla
arancio, filo arancio, Excel verde.

**Correzioni di trascrizione** (solo testo a schermo, l'audio non si tocca):
- "Cloud" → **Claude** (5,147), ovunque compaia: didascalie, finestra, icona.
- "Whatsapp" → **WhatsApp** (0,587 e 9,08).
- Le due citazioni a schermo si scrivono con maiuscola e punto: "Io sono Luca." e "Ciao, adesso vieni qui con me."

## Elenco degli oggetti

Palco: fondo scuro caldo (#070505 → #4A2210 dal basso), polvere luminosa lenta e rada, luce arancio dal basso,
ombra morbida sotto ogni oggetto. Tutte le finestre: **spesse e lucide** (bordo con spessore visibile 10-12 px,
angoli arrotondati 48 px, un riflesso che scorre una volta quando la finestra si assesta), galleggio massimo ±2°.
UI chiare e fedeli alle app vere sul palco scuro. Testi da leggere ≥ 40 px; sotto i 40 px solo dettagli decorativi
(lettere di colonna, numeri di riga, ora nella bolla).

1. **Icona WhatsApp 3D**: squircle pieno verde (#25D366 → #1DA851), fumetto bianco con cornetta, smalto lucido,
   ombra sotto, riflesso che la attraversa. 300 px in scena, 96 px come etichetta della finestra.
2. **Chat WhatsApp** (780×760): intestazione verde #008069 alta 110 px con freccia indietro, avatar grigio rotondo
   64 px e nome **"Claude"** (40 px, bianco, semibold); corpo beige #EFEAE2 con i disegnini tenui tipici di
   WhatsApp; barra in basso con campo bianco a pillola, segnaposto **"Messaggio"** (40 px, grigio #667781), testo
   scritto 44 px #111B21, cursore verde #00A884; tasto rotondo verde #00A884 da 96 px con microfono bianco, che
   diventa freccia di invio quando c'è testo. **Bolla** in uscita verde chiaro #D9FDD3 a destra, con la codina,
   testo **"Io sono Luca."** 44 px, poi **"9:41"** e doppia spunta (34 px, dettaglio): spunte grigie #8696A0 all'invio,
   blu #53BDEB su "fatto". Bolla larga ~456 px (x ~440–896, y ~558–654 nella finestra intera). Nell'intestazione, a
   destra, le icone videochiamata, telefono e ⋮ dell'app vera; nel campo faccina, graffetta e fotocamera (la
   fotocamera sparisce quando c'è testo). Nel climax la finestra si accorcia a 780×244 (y 34–278: intestazione +
   bolla con il contorno neon).
3. **Icona Claude 3D**: squircle pieno terracotta #D97757, scintilla di Claude bianco-crema, stessi materiali di
   WhatsApp.
4. **Finestra Claude** (780×760): fondo crema #FAF9F5, barra alta 70 px con **"Claude"** (serif, 40 px, #3D3929);
   scintilla arancio #D97757 da 80 px e saluto serif **"Come posso aiutarti oggi?"** (48 px, #3D3929); box di
   scrittura bianco, bordo #E5E2D9, angoli 28 px, segnaposto **"Scrivi a Claude…"** (40 px, #8F8A7E), testo
   44 px #1F1E1D, tasto di invio quadrato arrotondato arancio #D97757 con freccia bianca in su. Dopo l'invio: bolla
   del messaggio utente beige #F0EEE6 a destra con **"Ciao, adesso vieni qui con me."** su due righe, box ridotto
   con **"Rispondi a Claude…"**. **Nessun testo di risposta di Claude**: solo la scintilla che pulsa.
5. **Scintilla di Claude** (oggetto che viaggia): la stessa scintilla arancio #D97757 con bagliore #FF9A4A; 72 px
   nella finestra; su WhatsApp entra nell'avatar di "Claude" (impulso + alone tenue, nessun distintivo separato),
   poi ne esce per tracciare il contorno (56 px), è la testa luminosa del filo, infine resta ferma a metà del filo.
6. **Contorno e filo al neon**: arancio #FF9A4A, 6 px con bagliore morbido, si disegnano con una testa luminosa
   (la scintilla). Il filo è **dritto** e verticale (x ≈ 668, dal centro del lato basso del contorno al bordo alto
   di Excel). Il contorno della bolla, una volta tracciato, **non si spegne più** fino alla fine (70% dopo
   l'atterraggio, impulso a 11,80).
7. **Icona Excel 3D**: squircle pieno verde Excel #107C41 con la "X" bianca su piastrina più scura, stessi materiali.
   200 px in scena, 96 px come etichetta.
8. **Foglio Excel** (840×430, bordo 10 px): barra del titolo verde #107C41 alta 58 px con **"Messaggi WhatsApp.xlsx"** (40 px,
   bianco, semibold); intestazioni di colonna **A**, **B** (28 px, #616161 su #F5F5F5) e numeri di riga 1–5 (28 px),
   triangolino d'angolo; griglia #D9D9D9; colonne 56 (numeri) + 196 (A) + 568 (B) px; righe alte 62 px. Riga 1: **"Ora"** e **"Messaggio"** (40 px,
   grassetto, #1F1F1F). Riga 2 dopo l'atterraggio: **"9:41"** in A2 (**allineato a destra**, come Excel fa con un orario) e **"Io sono Luca."** in B2 (40 px, #1F1F1F),
   bordo di selezione #107C41 3 px su B2 con quadratino di trascinamento, lampo di riga #DFF6DD → bianco.
9. **Onda di tocco**: cerchio bianco al 40% che si allarga da 0 a 1,6× la dimensione dell'icona e svanisce in
   0,3 s. Niente cursore del mouse: è un gesto da telefono.

**Suoni (proposta per il fonico, decide lui):** tocco morbido sulle due icone, tasti leggerissimi durante la
scrittura, "swoosh" breve all'invio, piccolo "pop" sulle spunte blu, un "tick" pulito all'atterraggio in Excel.
Niente suoni originali delle app.

## Layout per battuta (riquadro grafico 1080×960)

**Battuta 1, fotogramma 0 e 0,45 s (tocco)**
```
┌────────────────────────────────────────┐
│                                        │
│                                        │
│              ╭──────────╮              │
│              │  ( 📞 )  │  icona WA     │
│              │ WhatsApp │  300 px       │
│              ╰──────────╯  (540,400)    │
│                 ombra                  │
│                                        │
│                                        │
│- - - - - - - - didascalie - - - - - - -│ y 850–940
└────────────────────────────────────────┘
```

**Battuta 1 dopo 0,59 s, battuta 2 (finestra aperta; in 1,4–3,2 la camera è avvicinata alla barra di scrittura)**
```
┌────────────────────────────────────────┐
│ [WA]┌──────────────────────────────┐   │ y 50
│     │ ←  (o)  Claude               │   │ intestazione verde
│     ├──────────────────────────────┤   │ y 160
│     │  beige con disegnini         │   │
│     │                              │   │
│     │         ┌──────────────────┐ │   │
│     │         │ Io sono Luca.    │ │   │ bolla (dopo 3,19)
│     │         │      9:41 ✓✓     │ │   │ y ~558–654
│     │         └──────────────────┘ │   │
│     │ ( Messaggio            )  (➤)│   │ barra di scrittura y 690–810
│     └──────────────────────────────┘   │
│- - - - - - - - didascalie - - - - - - -│
└────────────────────────────────────────┘
```

**Battuta 3 (spunte blu su "fatto", poi parcheggio)**
```
┌────────────────────────────────────────┐
│     ┌──────────────────────────────┐   │
│     │ ←  (o)  Claude               │   │
│     │                              │   │
│     │         │ Io sono Luca.    │ │   │
│     │         │      9:41 ✓✓ blu │ │   │ ← unico movimento
│     │ ( Messaggio            )  (🎤)│   │
│     └──────────────────────────────┘   │
│    ...a 4,57 scivola a sinistra  ◄──   │
└────────────────────────────────────────┘
```

**Battuta 4 e 5 (Claude; WhatsApp parcheggiata a metà fuori campo)**
```
┌────────────────────────────────────────┐
│     [CL]┌────────────────────────────┐ │ y 50
│┐        │ Claude                     │ │
││WA      │                            │ │
││scuro   │          ✳ (arancio)       │ │
││0,5×    │ Come posso aiutarti oggi?  │ │ serif 48 px
││        │ ┌────────────────────────┐ │ │
│┘        │ │ Ciao, adesso vieni qui │ │ │ box di scrittura
│         │ │ con me.            [↑] │ │ │ y 560–780
│         │ └────────────────────────┘ │ │
│         └────────────────────────────┘ │ y 810
│- - - - - - - - didascalie - - - - - - -│
└────────────────────────────────────────┘
dopo 7,96:  bolla beige "Ciao, adesso vieni qui con me." in alto a destra,
            sotto a sinistra solo la scintilla ✳ che pulsa.
```

**Battuta 6 (si torna su WhatsApp, la scintilla arriva con lui)**
```
┌────────────────────────────────────────┐
│     ┌──────────────────────────────┐   │
│     │ ←  (✳)  Claude         ▭ ✆ ⋮ │   │ 8,25–9,08 la scintilla entra nell'avatar
│     │                              │   │
│     │                              │   │
│     │      ╔═══════════════════╗   │   │ y ~558
│     │      ║ Io sono Luca. ✓✓  ║   │   │ contorno neon su "WhatsApp" (9,08)
│     │      ╚═════════✳═════════╝   │   │ y ~654, scintilla al centro del lato basso
│     │                              │   │
│     │ ( Messaggio            )  (🎤)│   │
│     └──────────────────────────────┘   │
│- - - - - - - - didascalie - - - - - - -│
└────────────────────────────────────────┘
   (la finestra di Claude è uscita a destra a 8,25)
```

**Battuta 7, climax (inquadratura finale da 11,17 a 12,40)**
```
┌────────────────────────────────────────┐ y 0
│ [WA]┌──────────────────────────────┐   │ y 34
│     │ ←  (✳)  Claude         ▭ ✆ ⋮ │   │ intestazione
│     │      ╔ Io sono Luca. ✓✓ ╗    │   │ bolla col contorno neon acceso (l'originale resta qui)
│     └────────────────┬─────────────┘   │ y 278
│                      ┃                 │
│                      ✳  scintilla      │ filo neon arancio x≈668
│                      ┃                 │
│ [XL]┌────────────────┸─────────────┐   │ y 400
│     │  Messaggi WhatsApp.xlsx      │   │ barra verde
│     │    │   A    │       B        │   │ lettere di colonna
│     │  1 │  Ora   │  Messaggio     │   │
│     │  2 │   9:41 │▐Io sono Luca. ▌│   │ ← riga nuova, B2 selezionata, 9:41 a destra
│     │  3 │        │                │   │
│     │  4 │        │                │   │
│     └──────────────────────────────┘   │ y 830
│- - - - - - - - ad Excel.- - - - - - - -│ y 850–940
└────────────────────────────────────────┘ y 960 (linea arancio, poi il volto)
```

## Adattamento YouTube 16:9 (1920×1080)

- Il palco scuro riempie tutto il fotogramma. **Il volto sta a destra** in una finestra arrotondata 700×900
  (x 1180–1880, y 90–990, angoli 40 px, ombra morbida), stesso reinquadramento centrato sugli occhi e stessa
  alternanza di scala 1,00/1,08. Niente linea arancio di giuntura.
- **La grafica sta a sinistra**: si usa lo stesso identico riquadro 1080×960 del Reel, posato a x 40–1120,
  y 60–1020, con le stesse battute, gli stessi tempi e le didascalie nella sua banda bassa (sotto la grafica, mai
  sulla finestra del volto). Nessun passaggio a tutto schermo: anche il climax, verticale, ci sta comodo.
- Nel climax (da 9,74) la finestra del volto può scivolare di 40 px verso destra e scendere a 0,9 di scala, per
  lasciare respiro al filo; torna com'era alla fine.
- SRT a parte con le correzioni (Claude, WhatsApp).

## Cosa NON fare

- **Niente di quello che è stato bocciato:** nessuna scheda verde generica, nessun "Scrivi un messaggio" con
  pulsanti Testo/Foto/Audio/File, nessun chip, nessun pulsante rosa "Invia", nessun tasto 3D "Apri Claude", nessun
  giro a 360°, nessun tunnel di cornici al neon, nessuna fila di tre icone collegate da una linea decorativa. Il
  filo del climax esiste solo perché porta il messaggio da WhatsApp a Excel.
- Nessun oggetto che non sia nominato o che non serva alla frase: niente particelle extra, cuori, emoji, frecce
  decorative, finestre grigie di contorno, cursori del mouse.
- Nessun testo inventato al posto di quello detto: le due citazioni sono identiche al parlato; **nessuna risposta
  scritta di Claude** (lui non la dice); i testi delle UI sono quelli dell'elenco oggetti.
- Non scrivere mai "Cloud"; non scrivere "Whatsapp" minuscolo.
- Non far sparire la bolla dalla chat quando va in Excel: scende una copia, l'originale resta (i messaggi veri non
  spariscono).
- Non mostrare Excel prima di "si collega" (9,74): la sorpresa è quella.
- Non mettere due finestre in primo piano insieme prima del climax: quella parcheggiata è scura e per metà fuori campo.
- Non riempire la pausa prima di "Ora" (7,96–8,25): si muove solo la scintilla.
- Non scrivere le citazioni due volte (didascalia + chat): durante le citazioni la didascalia tace.
- Niente sul volto, nemmeno le didascalie o l'ombra di una finestra; nulla nella banda y 850–940 tranne le didascalie.
- Niente rotazioni gratuite: galleggio massimo ±2°, nessuna capriola; niente dissolvenza al nero finale.
- Nessun distintivo separato sull'intestazione di WhatsApp: la scintilla entra nell'avatar di "Claude". Non togliere
  le icone vere dell'app (videochiamata, telefono, ⋮) per fare spazio.
- Non spegnere il contorno neon della bolla nel climax: è il punto da cui nasce il filo.

## Decisioni confermate dall'utente (2026-12-11)

1. **Contatto nella chat WhatsApp: "Claude"** (il messaggio va al numero collegato a Claude), con avatar rotondo
   terracotta #D97757 e la scintilla bianca al posto dell'avatar grigio.
2. **Il foglio:** "Messaggi WhatsApp.xlsx", colonne "Ora" e "Messaggio". Va bene così.
3. **Durata 12,40 s** con 0,77 s di tenuta finale e fermo sul volto. Approvata.
4. **Didascalie spente durante le due citazioni.** Approvato.

## Risposte al motion designer (styleframe, 2026-12-11)

Visti `03_styleframe/00`–`07`, `foglio.png` e `note.md`. Lo storyboard sopra è già corretto con queste decisioni.

**Impressione generale:** approvati. Le UI si leggono e sono credibili, una cosa in primo piano per volta, le
didascalie stanno nella loro banda e nulla tocca il volto. Si può animare.

**I cinque dubbi**
1. **Distintivo della scintilla (battuta 6): né accanto al nome né via la ⋮.** La scintilla vola sull'intestazione
   ed **entra nell'avatar terracotta di "Claude"** (~263, 108 nello styleframe 06): si rimpicciolisce, ci si fonde,
   l'avatar fa un solo impulso arancio #FF9A4A e resta con un alone tenue fino a 9,08; a 9,08 la scintilla ne esce
   (l'avatar torna com'era, alone spento) e scende a tracciare il contorno. Perché: il contatto della chat è già
   Claude con la sua scintilla, quindi il gesto più chiaro di "Claude è venuto con me su WhatsApp" è che il contatto
   si accenda; un secondo distintivo accanto al nome sarebbe un doppione, e la ⋮ è un dettaglio vero dell'app.
2. **Contorno neon nel climax: resta acceso** per tutto il climax (il filo nasce dal centro del suo lato basso e
   dice quale messaggio è partito). Da 11,17 scende al 70% del bagliore, perché l'attenzione va su B2; a 11,80 si
   riaccende un attimo e da lì parte l'impulso che scorre lungo il filo fino a B2.
3. **La mano nel climax: va bene così.** È un gesto naturale di Luca proprio su "Excel", sta sul bordo destro, non
   copre il volto e non tocca la grafica. Nessun cambio di reinquadramento (1,00 da 8,133 alla fine) né di tempi
   dello styleframe; con 1,08 la mano resterebbe comunque (si tagliano solo 40 px per lato). Corretta la riga del
   reinquadramento che la dava fuori campo.
4. **Velo scuro al 68% sulla finestra parcheggiata: approvato.** Nello styleframe 04 la finestra si riconosce
   (verde dell'intestazione, "…ono Luca.") ma non compete con Claude: è l'effetto voluto. Il "60%" dello storyboard
   è sostituito da "velo scuro al 68%". Quando la finestra torna al centro (8,25) il velo si toglie nello stesso
   0,5 s del ritorno.
5. **Icona WhatsApp 3D da 300 px: materiale approvato** (squircle lucido, smalto, logo pulito, stessi materiali per
   Claude ed Excel come si vede in 04 e 07). Due ritocchi: (a) il riflesso bianco netto in alto deve essere quello
   che **passa una volta** (0,00–0,45 s), non una striscia ferma: a riposo resta solo una lucentezza morbida sul
   bordo alto; (b) sotto e dietro l'icona la **pozza di luce arancio calda** e l'ombra morbida devono vedersi come
   sotto le finestre (01, 06): oggi l'icona sembra sospesa nel nero. Il vuoto attorno va bene: è voluto, una cosa
   sola nel primo fotogramma.

**Scostamenti di `note.md`**
- **Bolla WhatsApp** ~456 px (x ~440–896, y ~558–654): accettato, aggiornato in storyboard ed elenco oggetti.
- **Striscia WhatsApp nel climax** y 34–278: accettata. Di conseguenza il filo parte da y ~262 (lato basso del
  contorno) e scende fino al bordo alto di Excel (y 400) a **x ≈ 668** (centro della bolla, non 685); l'icona di
  Excel compare a (668, 600). Aggiornato.
- **Excel** con righe 62 px, titolo 58 px, colonne 56 + 196 + 568, bordo 10 px: accettato. **"9:41" in A2 resta
  allineato a destra**, come fa Excel con un orario: è più vero e non toglie leggibilità.
- **Battuta 2** push ×1,25 centrato sulla barra (camera y ≈ 556, misura definitiva dopo il secondo giro degli styleframe), intestazione fuori quadro: accettato, è proprio
  quello che deve vedersi (il campo dove si scrive).
- **Dettagli veri delle app senza testo** (icone dell'intestazione WhatsApp, faccina/graffetta/fotocamera, menu e
  "nuova chat" di Claude, "+" nel box, triangolino di Excel): accettati. Restano piccoli e non si animano mai da
  soli: l'unica cosa che si muove è quella di cui si parla.

**"Cosa non è ancora reso bene"**
- Spessore letto come bordo lucido smussato di ~10 px: accettato; nei movimenti il riflesso sul bordo basterà.
- Ombra poco visibile sul palco nero: va bene che a staccare sia la pozza di luce arancio; solo per l'icona del
  frame 0 rinforzarla (punto 5).
- Scintilla disegnata a 12 raggi arrotondati: accettata (nel progetto non c'è il logo vettoriale ufficiale). Deve
  essere **lo stesso disegno ovunque**: icona, avatar, finestra di Claude, testa del filo.
- Disegnini di WhatsApp semplificati e font sostitutivi (Inter, Source Serif 4): accettati.


## Note del produttore dopo la seconda revisione degli styleframe (2026-12-11)

- Battuta 2: camera ×1,25 a y ≈ 556 (non 715).
- Battuta 3: push finale ×1,06 con camera (570, 492), icona agganciata ad almeno 16 px dai bordi (punto A3 del supervisore).
- In tutta l'animazione il punto più basso della grafica, fianco e galleggio compresi, resta a y ≤ 842 (punto A4).
