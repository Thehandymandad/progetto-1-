# 05 - Revisione styleframe: IMG_0695 (fase A del motion designer)

Materiale controllato: `03_styleframe/00…07*.png` (1080×1920, guardati a piena risoluzione e con ritagli
ingranditi ×2–×4 di icone, bolle, spunte, filo, Excel, finestra parcheggiata), `foglio.png` (controllo a
grandezza telefono), `note.md`, `src/shots.js` (posizioni camera), `02_regia.md`, `PRODUZIONE.md`,
`readme_motion_style.txt` e fotogrammi di riferimento.

Controlli misurati:
- Banda didascalie y 850–940: in tutti i fotogrammi ci sono solo le didascalie (nessuna finestra, ombra o
  bagliore). Bordi bassi della grafica: 01 y≈812, 03 y≈832, 06 y≈835, 07 y≈830. OK.
- Volto: niente sopra il volto in nessun fotogramma. OK.
- Testi da leggere ≥ 40 px: tutti rispettati ("Claude", "Messaggio", testi scritti 44 px, saluto serif 48 px,
  "Messaggi WhatsApp.xlsx", "Ora/Messaggio", "9:41" e "Io sono Luca." in Excel 40 px). Sotto i 40 px solo
  dettagli ammessi (lettere di colonna, numeri di riga, ora e spunte nella bolla).
- Didascalie: testi, colori delle parole chiave e silenzi durante le citazioni come da storyboard.

## Voti

| Voce | Voto | In breve |
|---|---|---|
| Senso | 8 | Si capisce senza audio: WhatsApp → messaggio → Claude → "vieni con me" → riga di Excel. Punto debole: le spunte blu (unico gesto della battuta 3) sono troppo piccole. |
| Fedeltà | 8 | Scostamenti dichiarati tutti giustificati e accettati. Manca il bagliore della scintilla in 06; inquadratura di 02 diversa dall'intento. |
| Leggibilità | 8 | Tutti i testi ≥ 40 px, contrasti buoni, niente tagliato o sovrapposto. |
| Movimento (implicito nelle composizioni) | 6 | Il filo del climax è lungo 138 px: la copia della bolla (456×96) non può "scendere lungo il filo" in modo leggibile. 02 lascia 250 px di palco vuoto. |
| Qualità visiva | 6 | UI credibili e pulite, ma: logo WhatsApp sbagliato nell'icona, riflessi bruciati sulle icone, scintilla di Claude troppo "asterisco", difetto di sovrapposizione filo/scintilla, finestre che si leggono piatte (cornice bianca, nessuno spessore né ombra). |
| Audio | n.v. | Non c'è audio negli styleframe. |

## Verdetto: **DA RIFARE**

Movimento e qualità visiva sotto 8. Volto e leggibilità sono a posto. Si rifanno solo le correzioni elencate
sotto (non tutto il lavoro): impaginazione, testi, colori e UI delle app sono approvati.

## Problemi e correzioni (tutte del **motion designer**)

### Bloccanti

**C1 · 07 climax, 11,40 s: filo troppo corto per la discesa.** Il filo va da y≈262 (fondo del contorno della
bolla) a y≈400 (bordo alto di Excel): 138 px, meno di una volta e mezza l'altezza della bolla. In animazione la
copia non "scende lungo il filo": passa da una finestra all'altra. Il climax si legge come due riquadri
impilati e perde forza.
Correzione:
- Excel mostra le **righe 1–4** (non 1–5): finestra x 120–960, **y 462–830** (altezza ≈368 = bordo 10 +
  barra del titolo 58 + intestazioni di colonna 40 + 4×62 + bordo 12). L'icona Excel agganciata scende di
  conseguenza (angolo alto a sinistra a y≈447). Il filo diventa 278→462 = **184 px**.
- Striscia WhatsApp invariata (y 34–278).
- Per l'animazione (già da ora, così lo styleframe è coerente): la copia scende **scalata a 0,6** (≈274×58)
  e torna a 1,0 mentre si trasforma nella riga 2.
- Da comunicare al regista come scostamento: riga 5 tolta per dare spazio al gesto principale del video.

**C2 · 07 climax: difetto filo/scintilla.** Dentro la scintilla si vede il filo come barra verticale più
scura e più spessa (x≈662, y≈300–365): il filo passa sopra o attraverso la scintilla.
Correzione: la scintilla si disegna **sopra** il filo; il filo si **interrompe** sotto la scintilla (spazio
di raggio 20 px attorno al centro). Scintilla **72 px** (ora ≈60), raggi #D97757 con centro caldo #FFB27A,
bagliore #FF9A4A radiale di raggio 90 px al 50%. Sul fondo scuro l'arancio terracotta piatto si spegne:
ha bisogno di quel centro caldo per brillare.

**C3 · 07 climax: due protagonisti.** A 11,40 il contorno neon della bolla in alto è acceso al 100% e
attira l'occhio quanto la riga 2 di Excel. Decisione sul dubbio 2 del motion designer: il contorno resta
acceso finché il filo si disegna e la copia parte (9,74–10,55), poi **scende al 40% di opacità tra 10,55 e
10,85** e resta al 40% fino alla fine. Il filo resta al 100%. Nello styleframe 07: contorno al 40%.

**C4 · 00/01/03/06/07: logo WhatsApp sbagliato nell'icona 3D.** La codina del fumetto è un tratto lungo e
quasi orizzontale che esce di ≈60 px dal cerchio (punta a ≈1,4 R dal centro): si legge come una "Q" o una
lente, non come WhatsApp.
Correzione: la codina è un **cuneo corto** attaccato all'anello: base larga ≈0,45 R sull'anello tra 215° e
245°, punta a (cx − 0,95 R, cy + 1,0 R), punta arrotondata raggio 6 px (su icona da 300 px), stesso spessore
del tratto dell'anello. L'intero glifo (anello + codina) va **centrato** nello squircle: ora è spostato a
destra.

**C5 · Icone 3D (WhatsApp, Claude, Excel): materiale.**
- WhatsApp 00: il riflesso in alto è una striscia bianca bruciata (≈12.500 pixel quasi bianchi nell'area
  dell'icona, compreso il glifo), il fianco in basso è grigio-marrone (sembra sporco) e il profilo in basso a
  sinistra ha un doppio contorno. Correzione: riflesso al massimo **85% di bianco**, larghezza ≤ 18% dell'icona,
  sfumato ai bordi; fianco **verde scuro #0E7A3E → #0A5C2F** (non grigio); profilo a superellisse pulita
  (n≈5), un solo contorno; ombra sotto rgba(0,0,0,.55) sfocata 30 px, spostata di 14 px in basso.
- Claude 04/05: il riflesso cade sulla scintilla bianca e ne brucia i raggi in alto; il disco centrale la fa
  sembrare una margherita. Correzione: riflesso spostato nel terzo destro o al 60%, mai sopra il glifo;
  scintilla al 55% del lato dell'icona, **senza disco centrale**; fianco #A9502F, non rosa.
- Excel 07: più opaca delle altre due. Correzione: stesso riflesso che scorre e stesso fianco smussato delle
  altre (fianco #0B5A2F), così le tre icone sembrano della stessa famiglia.

**C6 · Scintilla di Claude (04, 05, 06, 07, avatar, icona): troppo "asterisco".** 12 raggi quasi uguali
(lunghezze 0,80–1,00) con disco centrale: è un asterisco generico, mentre è il filo conduttore del video.
Correzione in `drawSpark`: lunghezze che alternano con più stacco (≈1,00 / 0,70, con ±8% di variazione
casuale), raggi **assottigliati** verso la punta (larghi 0,16 r alla base, 0,09 r in punta, punta
arrotondata), angoli con variazione ±4°, **niente disco centrale** (i raggi si incontrano al centro). Vale per
tutte le occorrenze.

**C7 · Finestre: lo spessore non si vede.** Le finestre si leggono come schermate piatte con una cornice
bianca da 10 px; l'ombra sul palco quasi non c'è. Lo stile chiesto (`PRODUZIONE.md`, punto 3) è "materiali
spessi e lucidi".
Correzione (senza superare il galleggio di ±2°):
- **Fianco inferiore visibile da 10–12 px** sotto ogni finestra (estrusione vista dal basso o finta
  estrusione), sfumato da #E9DFD3 a #B98A66, con il filo di luce arancio dal basso (#FF9A4A al 35%) sullo
  spigolo: è la luce del palco che lo fa leggere come spessore.
- Spigolo alto: linea di luce speculare 2 px bianco al 90%, che sfuma verso gli angoli.
- Una linea sottile rgba(0,0,0,.12) da 1 px tra la cornice e la faccia dell'UI.
- Ombra di contatto sotto ogni finestra: ellisse rgba(0,0,0,.55), larga il 90% della finestra, sfocata 50 px,
  spostata di 30 px in basso, oltre alla pozza di luce calda che c'è già. Deve restare sopra y 850.

### Da correggere (non bloccanti da soli, ma vanno fatti in questo giro)

**C8 · 02 "Io sono Luca.", 3,15 s: metà bassa del riquadro vuota.** Con camera [540, 715, ×1,25] la barra
sta a y≈503 e sotto restano ≈250 px di palco nero (y 600–850), mentre in alto la finestra è tagliata.
Correzione: stesso zoom ×1,25, camera **[540, 541, 1,25]**: barra di scrittura centrata a **y≈720**, bordo
basso della finestra a y≈820 (comunque ≤ 840), in alto si vedono i disegnini della chat. Il testo scritto
resta a 55 px effettivi.

**C9 · 03 "fatto", 4,35 s: spunte blu troppo piccole.** Sono l'unico gesto della battuta ma sono larghe
≈38 px con un tratto sottile, attaccate al "9:41". Sul telefono il passaggio grigio → blu quasi non si vede.
Correzione: doppia spunta larga **44 px**, tratto 3,5 px, **8 px di spazio** dopo "9:41"; il pop deve
arrivare davvero a ×1,4 come da storyboard (nello styleframe è a ×1,18, va bene per l'istante scelto); push
della battuta da ×1,03 a **×1,08** con camera (585, 490): bordo basso della finestra ≤ 835, intestazione
ancora in quadro. Il "9:41" resta a 34 px.

**C10 · 06, 9,50 s: scintilla senza bagliore e attaccata alla barra.** La scintilla da 56 px è terracotta
piatta, senza il bagliore #FF9A4A chiesto, e il suo bordo basso (y≈707) tocca il campo "Messaggio" (y≈708).
Correzione: scintilla **64 px** con bagliore #FF9A4A radiale di raggio 2× al 45% (stesso trattamento di C2);
bolla e contorno alzati di altri **14 px** (bolla y≈544–640), così tra scintilla e campo restano ≥ 7 px.

**C11 · 06 e 07: il contorno neon taglia la codina della bolla.** In alto a destra la punta della codina
esce dal contorno. Correzione: il contorno segue la **forma della bolla compresa la codina**, a 8 px di
distanza, stesso raggio d'angolo + 8.

## Decisioni sui dubbi del motion designer (`note.md`)

1. **Distintivo della scintilla (8,43–9,03):** non sopra il ⋮ e senza togliere il ⋮ (l'UI deve restare vera).
   La scintilla da 64 px si posa **a destra del nome "Claude"**, 24 px dopo l'ultima lettera, centrata sulla
   riga del nome (y 105 nel riquadro). Non sull'avatar: l'avatar è già la scintilla bianca e due scintille
   nello stesso punto creerebbero confusione quando a 9,08 parte verso la bolla. Va segnalato al regista come
   scostamento di posizione (860,105 → accanto al nome).
2. **Contorno neon nel climax:** vedi C3 (acceso fino a 10,55, poi al 40%).
3. **La mano a 11,40:** accettata. È un gesto naturale nel girato, sta al bordo destro e non copre il volto;
   con la scala 1,08 (sorgente x 40–1040) si vedrebbe comunque, e cambiare l'alternanza toccherebbe il
   montaggio senza motivo. Nessuna correzione.
4. **Velo scuro al 68% sulla finestra parcheggiata:** accettato. Il frammento "ono Luca." si legge ma non
   compete con Claude.
5. **Fotogramma 0 con la sola icona:** accettato, è la scelta dello storyboard (una cosa sola). Il frame 0 va
   rifatto solo per C4/C5 (icona).

## Approvato così com'è

- Impaginazione dello schermo diviso, linea arancio, didascalie (dimensione, colori, banda, silenzi).
- UI di WhatsApp (intestazione, avatar Claude confermato, disegnini, campo, microfono/freccia, fotocamera
  che sparisce mentre si scrive), UI di Claude (barra, saluto serif, box con "+" e invio arancio, bolla
  utente, "Rispondi a Claude…", nessuna risposta scritta), foglio Excel (angolo di selezione, intestazioni
  B e 2 evidenziate, bordo di selezione con quadratino, "9:41" allineato a destra).
- Scostamenti dichiarati in `note.md` (bolla 440–896, striscia y 34–278, righe 62 px, dettagli non testuali
  delle app).
- "Io" in Inter senza grazie, che somiglia a "lo": nessuna correzione. È lo stesso nelle app vere (Roboto,
  SF), e un carattere diverso renderebbe le UI meno credibili.

## Cosa consegnare nel prossimo giro

Rifare **00, 01, 03, 06, 07** (icone e finestre per C4–C7, più C9–C11), **02** (C8), **04 e 05** (icona
Claude C5, scintilla C6, spessore C7) e `foglio.png`. In `note.md` aggiungere una riga per ogni correzione
Cn con quello che è stato fatto.

---

# Secondo giro (2026-12-11)

Materiale ricontrollato: `00`–`07` e `foglio.png` rifatti, `note.md` sezione "Secondo giro", `02_regia.md` sezione
"Risposte al motion designer". Ogni PNG guardato a piena risoluzione, con ritagli ingranditi ×2 di icone, bolla e
spunte, contorno, filo e scintilla, Excel, e una versione schiarita ×4 dello spazio tra le finestre del climax.
Non ripropongo i due punti decisi dal produttore a favore del regista: scintilla dentro l'avatar e contorno al 70%.

Misure:
- **Banda didascalie y 846–945:** in tutti i fotogrammi ci sono solo le didascalie.
- **Ultima riga di grafica:** 01 y 821, 02 y 811, 03 y 839, 04/05 y 821, 06 y **845**, 07 y 838.
- **Volto:** niente sopra il volto. La mano in 07 è accettata, come al primo giro.
- **Testi da leggere:** tutti ≥ 40 px.

## Verifica delle correzioni

| # | Esito | Note |
|---|---|---|
| C1 | fatto | Excel y 462–830, righe 1–4, filo ≈200 px: ora la discesa della copia (scalata a 0,6, ≈58 px di altezza) ha spazio per leggersi. |
| C2 | fatto, con un residuo | Scintilla sopra il filo e interruzione ok; raggio 28 px accettato. Residuo: vedi A1. |
| C3 | fatto (contorno al 70%) | Verificato che sia **secondario**: tratto 4,2 px senza alone forte; la riga 2 ha bordo verde scuro da 3 px, velatura verde e intestazioni "B" e "2" evidenziate, ed è l'oggetto più grande e più contrastato del quadro. L'occhio va prima su B2. OK. |
| C4 | fatto | Logo WhatsApp corretto: codina a cuneo corto, glifo centrato. Si legge WhatsApp al primo colpo. |
| C5 | fatto | Riflessi morbidi e mai bruciati, fianchi colorati, un solo contorno, pozza di luce calda sotto l'icona di 00. Le tre icone sono della stessa famiglia. |
| C6 | fatto alla lettera, ma la mia misura era sbagliata | Vedi A1. |
| C7 | fatto | Fianco inferiore, filo speculare e ombra di contatto: le finestre ora si leggono come lastre spesse sul palco. |
| C8 | fatto | Camera [540, 556] accettata (con 541 restava una striscia verde dell'intestazione in cima). Niente più palco vuoto: barra a y≈725, testo a 55 px. Il produttore aggiorni la riga "camera y ≈ 715" in `02_regia.md`. |
| C9 | fatto | Spunte 44 px, tratto 3,5, spazio dopo "9:41": il blu si vede. Camera (575, 488) accettata, con un residuo (A3). |
| C10 | fatto | Bagliore presente, scintilla staccata dal campo "Messaggio". |
| C11 | fatto | Il contorno segue la bolla compresa la codina, in 06 e in 07. |

## Voti (secondo giro)

| Voce | Voto | In breve |
|---|---|---|
| Senso | 9 | Racconto leggibile senza audio in tutti e otto i quadri; spunte blu ora evidenti. |
| Fedeltà | 9 | Scostamenti tutti motivati e accettati; decisioni del regista rispettate. |
| Leggibilità | 9 | Excel nel climax ben leggibile: titolo 40 px semibold, "Ora/Messaggio" grassetto, "9:41" e "Io sono Luca." a 40 px; a grandezza telefono (`foglio.png`, 1/3) si leggono tutte le parole del foglio. |
| Movimento (implicito nelle composizioni) | 8 | Filo e spazi del climax ora adatti alla discesa; 02 senza vuoti. Margini stretti su 03 e 06 da tenere d'occhio col galleggio (A3, A4). |
| Qualità visiva | 8 | Icone e finestre al livello del riferimento; resta la scintilla troppo sottile (A1) e una banda di luce nel climax (A2). |
| Audio | n.v. | Non c'è audio negli styleframe. |

**Impatto del climax 07.** Funziona: dall'alto in basso si legge WhatsApp → filo con la scintilla → Excel. La riga
compilata è il punto più forte del quadro e il foglio (840×368) è abbastanza grande: occupa il 38% dell'altezza e il 78% della larghezza del riquadro
grafico e i suoi testi sono tutti ≥ 40 px. Da questo styleframe il foglio non va ingrandito. Il resto dell'impatto
lo daranno il lampo della riga, il rimbalzo e l'impulso lungo il filo, da controllare in animazione.

## Verdetto: **APPROVATO**

Tutti i voti sono ≥ 8, non ci sono problemi sul volto né di leggibilità e restano solo ritocchi di parametri che
non cambiano nessuna composizione. Il motion designer li applica **all'inizio dell'animazione**. Io li ricontrollo
nella revisione del render: se non sono fatti, lì è DA RIFARE.

## Da fare in animazione (motion designer)

**A1 · Scintilla di Claude troppo sottile (tutte le occorrenze, soprattutto 06 e 07).** Con raggi da 0,16 r a 0,09 r,
come avevo chiesto io in C6, la scintilla si legge come una stellina sottile e non come il segno di Claude. In 06 sul
verde della bolla quasi sparisce, e nel climax il filo interrotto sembra rotto attorno a una stellina.
Correzione in `drawSpark`, uguale ovunque:
- larghezza dei raggi **0,30 r alla base → 0,20 r in punta** (punta tonda);
- raggi corti a **0,72** (lunghi 1,00, ±8% come ora);
- i raggi partono dal **centro** (0), così si fondono in un nucleo pieno senza disco aggiunto;
- angoli ±4° come ora.

Le dimensioni restano (72 px testa del filo, 64 px in 06, 80 px nel saluto, 55% del lato nell'icona e nell'avatar).
Nel climax l'interruzione del filo resta a 28 px: con i raggi spessi la copre. Controllo: a grandezza telefono (1/3)
la scintilla deve leggersi come una macchia raggiata piena, non come linee.

**A2 · 07: banda di luce orizzontale.** Tra le due finestre, a **y ≈ 390–402 e x ≈ 150–930**, c'è una banda con bordi
netti, più chiara di circa 3 livelli rispetto al fondo; si vede schiarendo l'immagine e su schermi OLED luminosi.
Va tolta, oppure va sfumata con bordi gaussiani di almeno 40 px. Va aggiunto un dithering leggero (±1 livello) a tutti
i gradienti del palco, contro le bande nella compressione del Reel.

**A3 · 03: icona agganciata troppo vicina al bordo.** A camera (575, 488) ×1,08 l'icona sta a **5 px dal bordo alto e
12 px da sinistra**: sembra schiacciata nell'angolo. Durante il push della battuta 3 lo zoom finale passa da
**×1,08 a ×1,06** e la camera da (575, 488) a **(570, 492)**. Icona ≥ 16 px dai bordi, bordo basso della finestra
≤ 840.

**A4 · Margine sopra la banda delle didascalie con il galleggio.** In 06 la grafica arriva a **y 845** (03: 839,
07: 838). Con il galleggio di ±2° l'angolo basso di una finestra larga 780 px si sposta in verticale fino a ±14 px
ed entrerebbe nella banda 850–940. Regola per tutta l'animazione: il punto più basso della grafica, fianco e
galleggio compresi, resta **≤ 842**. In pratica:
- 06: finestra alzata di **12 px**, oppure galleggio limitato a ±1° nelle battute 6–7;
- 03 e 07: verificare il fotogramma peggiore;
- in caso di conflitto vince la banda.

**A5 · Climax, ordine di importanza da mantenere nel movimento.** Il contorno al 70% è secondario nello
styleframe; in animazione deve restarlo:
- il lampo della riga 2 (#DFF6DD → bianco, 0,6 s) e il bordo di selezione arrivano **insieme** a 11,17;
- la riaccensione del contorno a 11,80 dura ≤ 0,2 s e passa subito all'impulso sul filo, senza superare il
  bagliore che aveva prima di 11,17.

**Al produttore:** in `02_regia.md` aggiornare la camera della battuta 2 (y 556, non 715) e annotare la battuta 3
(×1,06, A3).
