# 05 - Revisione del render: IMG_0695 (giro 1 dell'animazione)

**Video controllato:** `output/reels/IMG_0695/IMG_0695_reel_troupe.mp4`: 1080×1920, 30 fps, 372 fotogrammi (12,40 s),
H.264 High BT.709, AAC 48 kHz stereo.

**Riferimenti:** `02_regia.md` (con le risposte del regista), `parole_montate.json`, `edl.json`, `04_audio_colore.md`,
`05_revisione_styleframe.md` (punti A1–A5), snapshot in `03_animazione/`, composizione in `hf/`.

**Metodo:**
- Estratti **tutti i 372 fotogrammi** del render.
- Fogli ogni 0,25 s su tutto il video e ogni 0,033–0,067 s nei momenti chiave: tocchi 0,45 e 5,10, invii 3,19 e 7,96,
  spunte 4,157, apertura di Claude 5,147, scintilla nell'avatar 8,4–9,1, discesa della copia e riga di Excel
  10,3–11,4, impulso 11,8–12,2.
- Ritagli a piena risoluzione e immagini schiarite ×3,5 per cercare artefatti.
- Misure automatiche:
  - banda delle didascalie fotogramma per fotogramma;
  - tempi dei tagli del volto confrontati con il montaggio;
  - sincrono voce–volto per correlazione del movimento della bocca;
  - loudness, picco vero e giunte audio sul file finale.

## Misure

| Controllo | Risultato |
|---|---|
| Loudness integrata (`ebur128`) | **-14,0 LUFS** (LRA 1,5 LU) ✔ |
| Picco vero | **-1,7 dBTP** (picco di campione -1,76 dBFS a 11,528 s) ✔ |
| Audio del render contro `04_voce.wav` | scarto **0 campioni** in tutti i tratti (0, 2, 3,3, 6,3, 8,2, 10,5 s) ✔ |
| Sincrono labiale (movimento della bocca nel render contro `01_montaggio.mp4`) | massima correlazione a **0 fotogrammi** (r 0,73, contro 0,21 a ±1) ✔ |
| Giunte audio 1,967 / 3,300 / 6,233 / 8,133 | derivata seconda / contesto 7,9 / 7,5 / 6,9 / 5,0 a -54…-60 dBFS: livello del rumore di fondo, nessun click ✔ |
| Fine della voce (11,628 s) | piccolo gradino nella forma d'onda (già in `04_voce.wav`): energia sopra 4 kHz -66 dBFS, non udibile. Nessuna correzione |
| Silenzio da 11,636 a 12,40 | digitale (zero), nessun click alla giunta col silenzio ✔ |
| Banda didascalie y 850–945 | in nessuno dei 372 fotogrammi entra grafica; punto più basso della grafica **y 836** (regola A4: ≤ 842) ✔ |
| Volto | niente sopra il volto in nessun fotogramma; giuntura arancio a y 958–962 ✔ |
| Jump cut del volto | 3,300, 6,233 e 8,133 esatti; **1,967 in ritardo di un fotogramma** ✘ (vedi R1) |
| Tenuta finale 11,633–12,40 | fermo sull'ultimo fotogramma del volto con push lento (variazione 0,07–0,12 per fotogramma: si muove, non scatta) ✔ |

## Tempi sulle parole (tolleranza ±0,1 s)

| Evento | Parola / storyboard | Render | Esito |
|---|---|---|---|
| Didascalie, parola per parola | inizio di ogni parola | stessi tempi di `parole_montate.json` (da `caps.html`, verificati sui fotogrammi) | ✔ |
| Tocco WhatsApp | 0,45 | schiacciata 0,47, onda 0,53–0,60 | ✔ |
| Finestra WhatsApp che cresce | 0,587 | 0,60–0,87 | ✔ |
| Campo pronto + push | 1,407 / 1,40–1,80 | cursore 1,47, push 1,47–1,73 | ✔ |
| Lettere "Io sono Luca." | 2,055–3,19 | a tempo, punto a 3,13 | ✔ |
| Invio e bolla | 3,19 | 3,20 campo vuoto, 3,23 la bolla sale da dietro la barra | ✔ |
| Spunte blu con pop | 4,157 | **4,167** (primo fotogramma dopo la parola), pop fino a 4,23 | ✔ |
| Parcheggio di WhatsApp | 4,57–4,84 | 4,63–4,80 | ✔ |
| Icona Claude | 4,837 | 4,867 | ✔ |
| Tocco / apertura di Claude | 5,10 / 5,147 | 5,13 / 5,17 | ✔ |
| Lettere "Ciao, adesso vieni qui con me." | 6,315–7,955 | a tempo | ✔ |
| Invio a Claude | 7,96 | 7,97 | ✔ |
| Scintilla che pulsa (pausa) | 7,96–8,25 | 8,07–8,25, nient'altro si muove | ✔ |
| Cambio di scena e scintilla nell'avatar | 8,25 / ~8,43 | 8,27 parte, entra nell'avatar a 8,43–8,47, alone fino a 9,07 | ✔ |
| Scintilla esce e traccia il contorno | 9,08 (+0,4 s) | esce a 9,10, contorno 9,25–9,60 | ✔ (chiude 0,1 s dopo, al limite) |
| La finestra si accorcia | 9,74 | 9,77–9,93 | ✔ |
| Icona Excel | 10,05 | 10,07 | ✔ |
| Si apre Excel | 10,28 | 10,30 | ✔ |
| Copia che parte | 10,55 | 10,57 | ✔ |
| Atterraggio in B2 | 11,17 | bordo di selezione 11,20, "9:41" in A2 a 11,27 | ✔ |
| Impulso lungo il filo | 11,80 | 11,83–12,07 | ✔ |

## Punti A1–A5 della revisione degli styleframe

- **A1 Scintilla:** fatto. Raggi pieni e assottigliati, nucleo caldo: a grandezza telefono ora si legge come la
  scintilla di Claude, uguale in icona, avatar, finestra e filo. ✔
- **A2 Banda di luce nel climax:** la banda orizzontale larga del primo giro è sparita e il fondo è liscio (misurato).
  **Al suo posto c'è un nuovo artefatto** (vedi R2). ✘
- **A3 Icona agganciata in 03:** a 4,33 s sta a 28 px da sinistra e 20 px dall'alto, bordo basso della finestra a
  y≈835. ✔
- **A4 Margine sopra le didascalie:** punto più basso y 836 su tutti i fotogrammi. ✔
- **A5 Ordine di importanza nel climax:**
  - lampo della riga e bordo di selezione arrivano insieme;
  - contorno al 70%, chiaramente secondario;
  - la riaccensione a 11,80 è breve e passa subito all'impulso.

  ✔

**Resa 3D nel render:** uguale agli snapshot (`03_animazione/battuta_7.png` contro i fotogrammi 10,2–12,35: stesse
finestre spesse, stessa pozza di luce, stessi colori).

## Scelte del motion designer: decisioni

| Scelta | Decisione | Motivo |
|---|---|---|
| Camera battuta 3 a (570, 482) invece di (570, 492) | **Accettata** | Icona a 28/20 px dai bordi (≥ 16), bordo basso a 835 (≤ 842). |
| Spinta battuta 2 a y 562 | **Accettata** | Barra a y≈700, bordo basso della finestra ≈800, niente palco vuoto. |
| Spinta finale del climax a ×1,015 invece di ×1,03 | **Accettata** | Con ×1,03 il bordo basso di Excel si avvicinerebbe alla banda; il push resta percepibile e il fermo non si nota. |
| Icona di Claude che sale da y 660 piccola | **Accettata** | Si legge come "sale dal basso". Partire più in basso vorrebbe dire attraversare la banda delle didascalie. |
| Finestra di Claude che esce a destra in 0,3 s senza dissolvenza | **Accettata** | È l'uscita a destra dello storyboard, breve come deve essere un'uscita; a 8,53 è fuori. |
| Didascalie centrate a x 500 invece di 540 | **Respinta** (R3) | Il motivo dichiarato ("zona sicura delle app, x ≤ 780 sotto y 840") non vale per la banda y 850–940. Nei Reel la colonna di icone (mi piace, commenti, condividi) e il testo del post stanno nella parte bassa dello schermo, cioè sopra il volto, non a metà altezza. Lo spostamento di 40 px decentra ogni didascalia rispetto alle finestre (centrate a 540), alla giuntura e al volto: si vede in "ad Excel." sotto Excel per tutta la tenuta finale. |

## Voti

| Voce | Voto | In breve |
|---|---|---|
| Senso | 9 | Senza audio si capisce tutto: WhatsApp → "Io sono Luca." inviato e consegnato → Claude → "vieni qui con me" → la scintilla entra nel contatto Claude → il messaggio scende in Excel. |
| Fedeltà | 9 | Battute, tempi e oggetti come da storyboard e risposte del regista; scostamenti motivati e accettati (tranne R3). |
| Leggibilità | 8 | Tutti i testi da leggere ≥ 40 px, Excel leggibile su telefono; didascalie decentrate di 40 px (R3). |
| Movimento | 7 | Doppio scatto del volto a 1,967 (R1); la copia passa sotto la scintilla (R4); testi sovrapposti per 3 fotogrammi all'invio a Claude (R5). |
| Qualità visiva | 7 | Rettangolo scuro attorno alla scintilla per tutto il climax, compresa la tenuta finale (R2). |
| Audio | 9 | -14,0 LUFS, -1,7 dBTP, sincrono esatto, giunte pulite. |

## Verdetto: **DA RIFARE**

Movimento e qualità visiva sono sotto 8. Volto, leggibilità e audio sono a posto. Le correzioni sono tutte del
**motion designer**, sono piccole e non toccano composizioni, tempi né audio. Si rifà solo il render, poi un nuovo
controllo di R1–R5.

## Problemi e correzioni

**R1 · 1,967 s · Volto: doppio scatto al primo jump cut. Ruolo: motion designer.**
Nel montaggio il taglio è al fotogramma 59 (1,9667 s). Nel render il fotogramma 59 mostra già il nuovo pezzo ma
ancora a scala 1,00, e la scala passa a 1,08 solo al fotogramma 60 (2,000 s). Ne escono due scatti in 33 ms: il
volto "tremola". Causa: in `hf/index.html` `tl.set("#facejump", …, 1.967)`, ma 59/30 = 1,96667 < 1,967. Gli altri tre
tagli cadono giusti per arrotondamento.
Correzione: per tutti e quattro i tagli usare i tempi esatti dei fotogrammi, **59/30, 99/30, 187/30, 244/30**
(1,96667 / 3,3 / 6,23333 / 8,13333), nei `tl.set` e nei `tl.to` del push di `#facejump` e `#facepush`.
Verifica: la differenza tra i fotogrammi 58→59 del volto deve essere l'unico salto, e il 59→60 deve essere normale.

**R2 · 10,1–12,40 s (tutto il climax e la tenuta) · Rettangolo scuro attorno alla scintilla. Ruolo: motion designer.**
Il filo è fatto di due mesh separate (`wireA`, `wireB` in `scene.js` riga ~324), ognuna con il suo bagliore dentro un
piano largo 160 px. Nell'interruzione sotto la scintilla (2×28 px) manca il bagliore del filo, e i bordi dei due piani
lo tagliano di netto. Ne esce un rettangolo più scuro di **160×56 px** centrato sulla scintilla (≈x 580–740,
y≈335–395), con bordi orizzontali netti, circa il 12% più scuro del bagliore attorno. Si vede nel fotogramma più
guardato del video.
Correzione in `makeWire` (`stage.js`) e nella chiamata:
- il **bagliore** (i due tratti con `shadowBlur` 34 e 12) si disegna **continuo** su tutta la lunghezza, con una sola
  mesh;
- l'**interruzione di 28 px** si applica solo alla **linea piena da 6 px e all'anima chiara** (#FFF0DE);
- se restano due mesh, ogni canvas va allungato di almeno 48 px oltre l'estremità del tratto, così il bagliore sfuma
  da solo e non viene tagliato dal bordo del piano.

Verifica sull'immagine schiarita: nessun bordo orizzontale attorno alla scintilla.

**R3 · Tutte le didascalie · Centro a x 500. Ruolo: motion designer.**
In `hf/compositions/caps.html`, `.capin`: togliere `padding-right:80px`, così il gruppo si centra a **x 540** come
finestre, giuntura e volto. La riga più lunga ("si collega direttamente", ≈560 px) va da x≈260 a 820: nessun
problema di spazio.

**R4 · 10,80–10,93 s · La copia della bolla passa sotto la scintilla. Ruolo: motion designer.**
A 10,867 s la scintilla copre il testo della copia ("Io sono ✳a."): la copia è a z 30 e la scintilla a z 44.
Correzione: durante la discesa (10,55–11,17) la copia sta **sopra** la scintilla (z ≥ 50) e la scintilla resta ferma
e accesa dietro di lei. Il messaggio è il protagonista: non deve mai essere coperto.

**R5 · 7,97–8,07 s · Due testi sovrapposti all'invio su Claude. Ruolo: motion designer.**
Per 3 fotogrammi la bolla che sale passa sopra il saluto "Come posso aiutarti oggi?" ancora visibile (a 8,03 si
leggono tutti e due, uno sopra l'altro).
Correzione:
- saluto e scintilla centrale svaniscono in **0,12 s** da 7,96 (via del tutto a 8,08);
- la salita della bolla parte a **8,00**;
- in nessun fotogramma il saluto deve superare il 25% di opacità mentre la bolla lo attraversa.

Il pull-back resta 7,96–8,20.

### Notati e accettati (nessuna correzione)

- 3,20 s: un fotogramma con il campo vuoto prima che la bolla spunti da dietro la barra. Si legge come "il testo è
  partito".
- 8,27–8,37 s: per 0,1 s si vedono due finestre (WhatsApp che rientra scura dietro Claude che esce). È il cambio di
  scena; il velo si toglie entro 8,63.
- 10,93 s: la copia passa sopra il titolo di Excel scendendo verso la riga 2: è il percorso giusto.
- 11,633–12,40 s: volto fermo con la bocca socchiusa. È il fermo approvato dall'utente; il push lento lo tiene vivo.
- Nessun effetto sonoro: lo storyboard li proponeva e il fonico ha deciso di non metterli. La voce sola è pulita e il
  finale in silenzio non ha click.

## Cosa si consegna nel prossimo giro

Solo il nuovo render (stessa composizione con R1–R5). Il supervisore ricontrolla:
- i fotogrammi 57–61;
- i fotogrammi 238–244;
- il climax 10,5–12,4 a piena risoluzione e schiarito;
- le didascalie centrate;
- le misure audio, che non devono cambiare (-14,0 LUFS, -1,7 dBTP, sincrono 0).

---

# Giro 2 (render rifatto con R1–R5)

**Video controllato:** `output/reels/IMG_0695/IMG_0695_reel_troupe.mp4`, nuovo render: 1080×1920, 30 fps, 372
fotogrammi, 12,40 s.

**Metodo:**
- Estratti di nuovo tutti i 372 fotogrammi.
- Ognuno confrontato pixel per pixel con quello del giro 1, così si vede esattamente cosa è cambiato.
- Controllati fotogramma per fotogramma 57–61 (R1), 236–247 (R5) e 316–337 (R4).
- Climax schiarito ×3,5 a 10,7, 11,5 e 12,3 s (R2).
- Misurata la posizione di ogni gruppo di didascalie (R3).
- Rifogli ogni 0,25 s su tutto il video, per cercare regressioni.
- Ripetute tutte le misure audio e di sincrono.

## Correzioni

| # | Esito | Verifica |
|---|---|---|
| R1 doppio scatto del volto | **risolto** | Unico salto del volto tra 58 e 59 (differenza 33,5), poi 59→60 normale (2,0). Gli altri tagli restano a 98→99, 186→187, 243→244. Tra i fotogrammi del volto l'unico cambiato rispetto al giro 1 è il 59. |
| R2 rettangolo attorno alla scintilla | **risolto** | Anche schiarito ×3,5 non c'è più nessun bordo orizzontale: il bagliore del filo passa continuo sotto la scintilla, che resta sopra e piena. Uguale a 10,7, 11,5 e 12,3 s. |
| R3 didascalie centrate | **risolto** | Centro misurato dei gruppi: 539,5 / 540 / 539 / 540 / 540 / 539 px. Riga più lunga x 240–840. L'avviso `outside_safe_zone` su "direttamente" non riguarda questa banda: a y 850–940 nei Reel non ci sono elementi dell'app. Lo confermo **non pertinente**. |
| R4 copia sotto la scintilla | **risolto** | 10,80–10,90: la copia passa sopra la scintilla e il testo "Io sono Luca." resta sempre intero. Tra 10,60 e 10,70 la copia si stacca e copre in parte l'originale per 2–3 fotogrammi: è il gesto dello "staccarsi", accettato. |
| R5 testi sovrapposti all'invio su Claude | **risolto** | A 8,03 il saluto è già tenue e sta sopra la bolla senza toccarla; a 8,07 è sparito. Nessun fotogramma con due testi sovrapposti. |

## Regressioni

Nessuna.
- I fotogrammi cambiati rispetto al giro 1 sono solo quelli attesi:
  - 18–55, 101–136, 147–183: didascalie ricentrate;
  - 59: R1;
  - 239–371: R5, didascalie, filo, copia.
- Banda delle didascalie pulita in tutti i fotogrammi; punto più basso della grafica y 836, come prima.
- Tempi sulle parole invariati (tabella del giro 1).
- Volto mai coperto.

## Audio (invariato)

- -14,0 LUFS integrati, LRA 1,5 LU, picco vero -1,7 dBTP.
- Traccia audio **identica campione per campione** a quella del giro 1 (differenza massima 0,0).
- Scarto con `04_voce.wav` 0 campioni.
- Sincrono labiale: correlazione massima a 0 fotogrammi (r 0,81).
- Giunte senza click, come misurato al giro 1.

## Voti (giro 2)

| Voce | Voto |
|---|---|
| Senso | 9 |
| Fedeltà | 9 |
| Leggibilità | 9 |
| Movimento | 9 |
| Qualità visiva | 9 |
| Audio | 9 |

## Verdetto: **APPROVATO**

Tutti i voti sono ≥ 8. Niente sul volto, testi leggibili e centrati, audio a norma e in sincrono. Il video si può
consegnare all'utente.

---

# Giro 3 (UI più piccole, regola 5 «finestre intere»)

Controllato sul render nuovo `output/reels/IMG_0695/IMG_0695_reel_troupe.mp4` (372 fotogrammi, 12,40 s), estratti
tutti i fotogrammi e guardati in fogli ogni fotogramma su 4,4–8,8 s e ogni 0,25 s nel resto.

## Finestre intere (punto 4b): OK

Misura automatica dei riquadri di ogni finestra in **tutti i 372 fotogrammi** (componenti chiare o sature > 3000 px²,
sopra y 846), più un secondo passaggio a soglia bassa sui fotogrammi 130–261 per prendere anche la WhatsApp
parcheggiata e scurita:

| Bordo | Minimo misurato | Regola |
|---|---|---|
| Sinistro | 82 px (WA parcheggiata) / 97 px (finestre in primo piano) | ≥ 40 |
| Alto | 70 px | ≥ 40 |
| Destro | 138 px | ≥ 40 |
| Basso | y max 838 | ≤ 842 |

Nessun bordo tagliato, nemmeno durante push e zoom. Angoli, spessore e ombra sempre dentro il quadro. Il margine
dichiarato dal motion designer (63 px) è rispettato: il minimo reale è più largo.

## Regressioni rispetto al giro 2: nessuna

- **Audio** identico campione per campione al giro 2 (differenza massima 0,0): -14,0 LUFS, LRA 1,5 LU, picco vero
  -1,7 dBTP. Giunte invariate.
- **Volto** identico al giro 2 (scarto medio massimo 0,24 livelli, rumore di codifica). Quindi:
  - R1 resta a posto (stacchi a 59/99/187/244);
  - sincrono labiale invariato (0 fotogrammi, r 0,81).
- **R2** bagliore continuo attorno alla scintilla: OK.
- **R3** didascalie centrate a x 540: OK.
- **R4** copia sopra la scintilla: OK.
- **R5** saluto e scintilla spariti 7,96–8,08, fumetto da 8,00: OK.
- **A1–A5** come al giro 2.
- **Tempi sulle parole** come nella tabella del giro 1: spunte, apertura di Claude su «Claude» 5,15, scintilla
  nell'avatar ~8,43, Excel 10,07/10,30, atterraggio ~11,2.

## Movimento 1: parcheggio di WhatsApp 4,57–8,25 — ACCETTATO

- WhatsApp scende al 50%, si scurisce e va a sinistra; l'icona di Claude sale.
- Dopo l'apertura, WhatsApp sporge ~95 px a sinistra della finestra di Claude con la sua icona verde
  (x ≈ 62–107, y ≈ 262–305).
- Si legge «WhatsApp aspetta dietro», e l'attenzione resta su una cosa sola (Claude).
- Il bordo della WA parcheggiata sta a 82 px dal lato sinistro.
- Decisione: va bene così. Anzi, prepara meglio il ritorno di WhatsApp rispetto al giro 2.

## Movimento 2: uscita di Claude 8,25–8,55 — DA RIFARE

Fotogramma per fotogramma, 246–261:

| Fotogramma | Tempo | Cosa si vede |
|---|---|---|
| 247 | 8,20 | Claude a tutto quadro, pulito. |
| 250–251 | 8,33–8,37 | Claude inizia a rimpicciolire; WhatsApp ritorna da dietro. |
| 252–254 | 8,40–8,47 | Claude resta **davanti** a WhatsApp e diventa una finestrella bianca sopra la chat. Nello stesso momento la scintilla vola nell'avatar: **due punti di attenzione**. |
| 255 | 8,50 | La finestrella di Claude **copre il fumetto «Io sono Luca.»**, cioè il protagonista. |
| 256 | 8,53 | Rettangolino bianco sopra WhatsApp, poi sparisce. |

**Come si legge:** sembra un popup o un'anteprima di Claude dentro WhatsApp, non «Claude se ne va». Non è quello che
dice lo storyboard («si allontana a destra e svanisce»), e copre il fumetto.

## Leggibilità dei testi rimpiccioliti — SOTTO SOGLIA

La regola 6 chiede minimo 40 px nel Reel. Ho misurato l'altezza delle maiuscole a schermo (Inter: maiuscola ≈ 0,727 em,
quindi font ≈ altezza / 0,727) a finestra ferma:

| Testo | Dove / quando | Maiuscola | ≈ Font a schermo |
|---|---|---|---|
| Fumetto «Io sono Luca.» | 3,67 s | 28 | 38 ✘ |
| Fumetto «Io sono Luca.» | 9,00 s | 26 | 36 ✘ |
| B2 «Io sono Luca.» | climax 11,5 s | 26 | 36 ✘ |
| Fumetto nella striscia | climax 11,5 s | 26 | 36 ✘ |
| Titolo Excel | climax 11,5 s | 27 | 37 ✘ |
| «Ora» | climax 11,5 s | 27 | 37 ✘ |
| Intestazione WA «Claude» | 1,0 / 9,0 / 11,5 s | 24–25 (con ascendente) | ≈ 33 ✘ |
| Segnaposto «Messaggio» | 1,0 s | 23 | 32 ✘ |
| Fumetto di Claude «Ciao, adesso vieni qui…» | 8,20 s | 26 | 36 ✘ |
| Segnaposto «Rispondi a Claude…» | 8,20 s | 24 | 33 ✘ |
| Titolo «Claude» (serif) | 8,20 s | 24 | ≈ 34 ✘ |
| Testo digitato in WA / in Claude | 2,33 / 7,67 s | 30–31 | 41 ✔ |

I testi che portano il senso (il nome, il messaggio, Excel) stanno a 33–38 px. È lo stesso intervallo 36–41 che il motion
designer ha dichiarato, ma 36 non è 40. Su telefono il fumetto del climax, che è la frase del video, diventa piccolo.
Per la regola del verdetto è un problema di leggibilità.

## Correzioni

### G3-1 — Leggibilità (motion designer, `hf/assets/lib/ui.js` e stili delle UI)

**Cosa fare:** ingrandire **i caratteri dentro le UI**.

**Cosa non toccare:**
- le finestre e gli zoom, così la regola 5 resta rispettata;
- i margini misurati sopra.

**Obiettivo:** ogni testo di contenuto deve stare **≥ 40 px a schermo** in ogni fotogramma in cui la sua finestra è
ferma. Per Inter vuol dire maiuscola ≥ 29 px.

Fattori minimi da applicare al font attuale:

| Testo | Fattore minimo |
|---|---|
| Fumetto «Io sono Luca.» (in tutti i momenti, nella striscia e in B2) | ×1,12 |
| Fumetto di Claude | ×1,12 |
| Titolo Excel e cella «Ora» | ×1,10 |
| Intestazione WA «Claude» | ×1,22 |
| Titolo «Claude» della finestra Claude | ×1,18 |
| Segnaposto «Messaggio» | ×1,25 |
| Segnaposto «Rispondi a Claude…» / «Scrivi a Claude…» | ×1,22 |
| «Messaggio» e «9:41» in A2 | portare a ≥ 40 px |

**Spazio:** ci sta.
- Il fumetto si allarga di ~11%: nella striscia diventa x ≈ 392–845, dentro la finestra 220–860.
- Le righe Excel (~57 px a schermo) contengono un testo da 40 px.

**Cosa non fare:** non risolvere con uno zoom del climax. La pila è alta 730 px; ×1,11 la porta a 810 px, oltre gli
802 px disponibili, e violerebbe la regola 5.

**Esclusi perché decorativi:** l'ora e le spunte dentro il fumetto, le lettere di colonna, i numeri di riga.

**Come verificare:** ripetere la misura dei margini. Un font più grande non deve far crescere le finestre.

### G3-2 — Uscita di Claude 8,25–8,50 (motion designer, `hf/index.html`)

- Da 8,25 la finestra di Claude va disegnata **dietro** WhatsApp (ordine di disegno più basso del pannello WA che
  ritorna).
- Movimento, con un solo tween di 0,25 s (8,25 → 8,50), ease `power2.in`:
  - scala 1 → 0,85;
  - x +40…60 px verso destra;
  - opacità 1 → 0.
- Niente rimpicciolimento fino a «finestrella».
- In nessun fotogramma Claude deve coprire il fumetto «Io sono Luca.».
- In 8,40–8,50 l'attenzione deve andare solo a due cose collegate: la scintilla che entra nell'avatar e WhatsApp che
  ritorna.
- Il bordo destro di Claude in uscita deve restare ≥ 40 px dal lato destro. Oggi il minimo è 138 px, quindi +60 px
  bastano.
- **Come verificare:** fotogrammi 246–261 uno per uno.

### Accettati senza modifiche

- Parcheggio di WhatsApp 4,57–8,25.
- Nuove proporzioni delle finestre.
- Margini.
- Audio.
- Volto.

## Voti (giro 3)

| Voce | Voto | Perché |
|---|---|---|
| Senso | 8 | La storia si legge. L'uscita di Claude a 8,4–8,5 sembra un popup. |
| Fedeltà | 8 | L'uscita non è «si allontana a destra e svanisce». |
| Leggibilità | 6 | Testi chiave a 33–38 px, sotto i 40 della regola 6. |
| Movimento | 7 | Uscita di Claude confusa, due punti di attenzione, fumetto coperto. |
| Qualità visiva | 8 | UI credibili, finestre intere, materiali come al giro 2. |
| Audio | 9 | Invariato e a norma. |

## Verdetto: **DA RIFARE**

- Leggibilità sotto 8, con testi sotto i 40 px (correzione G3-1).
- Movimento sotto 8 (correzione G3-2).
- La regola 5 è rispettata in tutti i fotogrammi e il volto non è mai coperto.
- Dopo G3-1 e G3-2 serve un nuovo render. Ricontrollerò:
  - margini;
  - fotogrammi 246–261;
  - misura dei testi.

---

# Giro 4 (G3-1 testi ≥ 40 px, G3-2 uscita di Claude)

Controllo mirato sul render nuovo (372 fotogrammi, 12,40 s), più un foglio d'insieme ogni 8 fotogrammi.

## Margini: OK

Misura su tutti i 372 fotogrammi:

| Bordo | Minimo misurato |
|---|---|
| Sinistro | 97 px (82 la WhatsApp parcheggiata) |
| Alto | 70 px |
| Destro | 137 px |
| Basso | y max 837 |

Finestre e zoom invariati: nessun bordo tagliato.

## G3-1, leggibilità: RISOLTO

Altezza delle maiuscole a finestra ferma. Font a schermo ≈ maiuscola / 0,727; per la C c'è da togliere ~1 px di
sporgenza.

| Testo | Tempo | Maiuscola | ≈ Font |
|---|---|---|---|
| «Io sono Luca.» nel fumetto | 3,67 / 9,0 / 12,17 s | 32 / 30 / 30 | 41–44 ✔ |
| Fumetto nella striscia | climax 11,5 s | 30 | 41 ✔ |
| B2 «Io sono Luca.» | climax 11,5 s | 30 | 41 ✔ |
| «9:41» in A2 | climax 11,5 s | 31 | 42 ✔ |
| «Ora» | climax 11,5 s | 31 | 42 ✔ |
| «Messaggio» | climax 11,5 s | 30 | 41 ✔ |
| Titolo Excel | climax 11,5 s | 30 | 41 ✔ |
| Intestazione WA «Claude» | 1,0 / 11,5 s | 31–32 con sporgenza | ≈ 42 ✔ |
| Segnaposto «Messaggio» | 1,0 s | 29 | 40 ✔ |
| Saluto «Come posso aiutarti oggi?» | 7,17 s | — | ≥ 44 ✔ |
| Testo digitato | 7,17 s | — | ≥ 44 ✔ |
| Fumetto di Claude | 8,2 s | 31 con sporgenza | ≈ 41 ✔ |
| «Rispondi a Claude…» | 8,2 s | 31 | 42 ✔ |
| Titolo «Claude» (serif) | 8,2 s | 30 | ≥ 40 ✔ |

Bolle e celle sono state allargate dentro le finestre. Nessun testo tagliato o sovrapposto.

## G3-2, uscita di Claude (fotogrammi 246–261): RISOLTO

| Tempo | Cosa si vede |
|---|---|
| 8,17–8,23 | Claude pulita a tutto quadro. |
| 8,27 | La WhatsApp parcheggiata passa davanti (effetto collaterale dichiarato). |
| 8,27–8,50 | WhatsApp cresce e torna al suo posto, portando la scintilla verso l'avatar. Claude, dietro, arretra a destra (+50) e svanisce: è sparita a 8,50. |
| 8,53 | WhatsApp ferma, pulita. |

- Claude non copre mai il fumetto.
- Si legge «si torna a WhatsApp», con un solo protagonista: WhatsApp con la scintilla.
- È quello che chiede lo storyboard.

**Nota non bloccante, accettata.** Il passaggio di WhatsApp davanti a Claude avviene in un fotogramma: a 8,27 la
finestrella intera compare sopra il testo di Claude. Cade sulla parola «Ora» ed è l'inizio del ritorno di WhatsApp,
quindi a velocità normale si legge come uno stacco voluto e non come un errore. Non chiedo un altro giro per questo.

## Copia del fumetto che atterra in B2 (fotogrammi 335–342): OK

- Il testo della copia si posa esattamente sopra il testo della cella: stessa posizione e stesso corpo, quindi niente
  doppio testo sfalsato.
- A 11,23–11,27 si dissolvono solo l'ora e le spunte della copia, in 2 fotogrammi.
- Da 11,30 la cella B2 è pulita.

## Regressioni: nessuna

- **Audio** identico campione per campione al giro 3 (differenza 0,0): -14,0 LUFS, LRA 1,5 LU, picco vero -1,7 dBTP.
- **Volto** identico al giro 3 (scarto medio massimo 0,73 livelli, rumore di codifica). R1 e sincrono labiale invariati.
- **Foglio d'insieme:** tempi sulle parole, parcheggio, scintilla, didascalie centrate e climax come al giro 3.

## Voti (giro 4)

| Voce | Voto |
|---|---|
| Senso | 9 |
| Fedeltà | 9 |
| Leggibilità | 9 |
| Movimento | 8 |
| Qualità visiva | 9 |
| Audio | 9 |

## Verdetto: **APPROVATO**

Tutti i voti sono ≥ 8. Finestre sempre intere, testi di senso ≥ 40 px, volto mai coperto, audio a norma. Il video si
può consegnare all'utente.
