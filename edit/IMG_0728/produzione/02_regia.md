# 02 - Regia: IMG_0728

**Formato:** YouTube 16:9 (1920x1080). Il pannello entra da sinistra, largo 1100 px, e il volto scorre a destra di 510 px.
**Durata:** 13,50 s di montaggio più 1,0 s di fermo immagine finale.
**File scene:** `editor_reel/scenes/IMG_0728.json`
**Provino:** `editor_reel/work/IMG_0728/prova/foglio.jpg`, fatto sul video vero, con 0 errori in console.

## Il messaggio in una riga

> "Oggi costruiamo il software del nostro laser con Claude Code, dandogli gli ordini a voce, e si comincia da un
> messaggio WhatsApp."

**Tono:** apertura di puntata con energia. È una promessa in tre colpi (laser, Claude Code, voce), poi una domanda
allo spettatore e poi il primo gesto concreto. Il **climax** è il messaggio "Ciao, come stai?" che si scrive e parte
nella chat. È la prima azione vera della puntata, e la chat resta aperta sul "sta scrivendo…" come gancio verso il
seguito.

## Decisioni di regia (prese da me, con il motivo)

1. **Il contatto WhatsApp è "Claude Code"**, con avatar arancio "CC". La storia lo chiede: comanderemo Claude Code
   e il primo messaggio va a lui. Così il terminale della battuta 2 e la chat della battuta 5 parlano della stessa
   cosa. È la continuità del racconto, anche se l'oggetto cambia.
2. **"Siete pronti?" resta solo volto.** Il pannello si chiude prima di "siete" e la domanda va in camera, piena.
   A lato del volto (a destra, sul muro) salgono 5 emoji 🚀🔥. È una reazione, non una grafica che spiega.
3. **"Prima però dobbiamo" resta volto pieno** (8,37-9,5 s): non illustra niente. Il pannello riapre su "aprire".
4. **"Aprire WhatsApp" si mostra letteralmente**: il telefono sale sulla schermata Home e su "WhatsApp" il dito
   tocca l'icona, che si ingrandisce e apre la chat (schermo `home` con `open:"whatsapp"`).
5. **Il messaggio nella UI è "Ciao, come stai?"**, con il punto di domanda, come si scrive davvero su WhatsApp.
   Nelle didascalie è una citazione tra virgolette: “CIAO COME STAI”, su una sola pagina.
6. **Niente risposta inventata dal bot.** Lui non dice cosa risponde. Dopo l'invio l'intestazione mostra da sola
   "sta scrivendo…", e questo basta come gancio.
7. **Il laser non ha un'icona in libreria.** Nel titolo la parola LASER è colorata di rosso e sull'angolo c'è
   l'icona `code` (il software). Ho chiesto l'icona "laser" (vedi sotto). Quando c'è, va sostituita a `code`.

## Storyboard

Tempi in secondi, dopo il montaggio. "Split" significa pannello a sinistra e volto a destra.

| # | Tempo | Parole dette | Cosa si vede | Perché | Blocco | Entrata | Uscita / transizione | Camera |
|---|---|---|---|---|---|---|---|---|
| 0 | 0,00-0,76 | "Oggi," | Solo il volto, a tutto schermo. Didascalia "OGGI". | Attacco sulla voce: prima la persona, poi la grafica | — | — | Il pannello entra da sinistra a 0,76 | Volto pieno, fermo |
| 1 | 0,76-3,45 | "proveremo a fare il software per il nostro laser." | Lastra-titolo scura con bordo rosso. Kicker rosso **"OGGI"**, poi il titolo che entra parola per parola: **"IL SOFTWARE PER IL NOSTRO LASER"**, con SOFTWARE e LASER in rosso #FF5A4D. Icona 3D `code` sull'angolo in alto a sinistra | Dice di cosa parla la puntata: il soggetto è il software del laser | `title` | La lastra si ribalta in avanti e le parole entrano una a una (whoosh, thud) | La lastra esce in 0,3 s. Al suo posto, nello stesso pannello, sale la finestra (G1 a 3,47) | Split aperto |
| 2 | 3,43-5,47 | "Utilizzeremo Claude Code" | Finestra macOS scura del terminale, titolo **"Claude Code — ~/laser"**. Su "utilizzeremo" si digita `claude`. Su "Claude" parte l'Invio, la finestra zooma (1,75x) sulle righe di uscita: **"✻ Benvenuto in Claude Code!"** (4,5 s), poi in verde con spunta **"✓ Pronto per il laser"** (4,85 s) | Mostra cos'è Claude Code (un assistente che si apre nel terminale) e che è pronto a lavorare sul laser | `window` + schermo `terminal` | Sale dal basso con rotazione 3D (0,45 s) | Esce in 0,3 s. Sotto sale il microfono, stessa inquadratura, bordo che passa da arancio a rosa | Split aperto, zoom interno sulle righe |
| 3 | 5,49-7,00 | "e lo comanderemo con la voce." | Icona 3D **microfono** rosa al centro del pannello con onda di luce, sotto **"Con la voce"** e la riga piccola **"diamo i comandi a Claude Code parlando"** | Spiega il "come" della puntata: niente tastiera, si parla | `icon_pop` (icon `mic`) | Entrata elastica con giro e schegge rosa (pop, ding) | Esce a 7,0 e il pannello si chiude prima di "siete" | Split aperto, poi si chiude (7,23-7,61) |
| 4 | 7,30-8,15 | "Siete pronti?" | Solo il volto, a tutto schermo. A destra del volto, sul muro, salgono 5 emoji 🚀🔥🚀 (da 7,61 a ~9,3) | Domanda diretta allo spettatore: il volto è il protagonista | `emoji` (sopra il video, a lato) | Pop leggeri | Si spengono da sole | Volto pieno |
| 5 | 8,37-9,50 | "Prima però dobbiamo" | Solo il volto | Respiro prima del passo pratico | — | — | Il pannello riapre su "aprire" | Volto pieno |
| 6 | 9,51-11,0 | "aprire WhatsApp" | Il telefono sale con la schermata Home (meteo, griglia di app). Su **"WhatsApp"** (9,89) il dito tocca l'icona verde, che si ingrandisce fino a riempire lo schermo: si apre la chat con **"Claude Code"** (avatar arancio "CC", "online") | Mostra letteralmente l'azione "aprire WhatsApp" | `phone` + schermo `home` (`open:"whatsapp"`) | Il telefono sale con la molla, poi il tap e lo zoom dell'icona | Continuità: lo stesso telefono resta in scena per la battuta dopo | Split aperto |
| 7 ★ | 11,0-12,88 | "e scrivere: Ciao, come stai." | Su "scrivere" sale la tastiera. Su "ciao…stai" (11,65-12,83) nel campo si digita **"Ciao, come stai?"**, lettera per lettera con il tasto premuto. A 12,88 la bolla verde parte con le spunte blu | **Climax:** il primo messaggio della puntata, scritto mentre lo dice | stesso `phone` | Tastiera dal basso | La bolla resta | Split aperto, piccolo rimbalzo del telefono all'invio |
| 8 | 12,88-14,45 | (sguardo d'intesa e fermo immagine) | La chat resta con la bolla inviata. In alto, sotto "Claude Code", compare **"sta scrivendo…"** | Gancio verso il seguito: Claude Code sta per rispondere | stesso `phone` | — | Fine video (`until:"end"`) | Split aperto fino alla fine |

**Il punto di attenzione è sempre uno solo:** titolo, poi terminale, poi microfono, poi volto, poi telefono. Il volto
sta sempre nella metà destra, senza nulla sopra. Le emoji sono a destra del volto, sul muro bianco.

## Elenco degli oggetti

- **Titolo (`title`)**: lastra scura spessa con bordo e kicker rossi (#FF5A4D). Kicker "OGGI", titolo
  "Il *software* per il nostro *laser*" (le parole tra asterischi sono in rosso), icona `code` sull'angolo, nessun
  sottotitolo.
- **Terminale Claude Code (`window` / `terminal`)**: finestra macOS scura, accento arancio Claude #D97757, barra con
  il titolo "Claude Code — ~/laser". Riga di login "Ultimo accesso: gio 11 dic 18:43 su ttys001", comando `claude`,
  uscita "✻ Benvenuto in Claude Code!" e "✓ Pronto per il laser" (verde, con la spunta). Zoom 1,75x sulle righe di
  uscita, da "Claude" fino all'uscita.
- **Microfono (`icon_pop`)**: icona `mic` rosa (#F472B6), label "Con la voce", sub "diamo i comandi a Claude Code
  parlando".
- **Emoji (`emoji`)**: 🚀 🔥 🚀, 5 in tutto, una ogni 0,16 s, a destra del volto.
- **Telefono (`phone`, scala 0,91)**: schermata Home stile iOS, poi WhatsApp a tema scuro. Contatto "Claude Code",
  avatar "CC" su cerchio #D97757, ora 18:43. Testo digitato "Ciao, come stai?". Bolla verde a destra con le spunte
  blu, poi "sta scrivendo…" nell'intestazione. Accento del pannello verde WhatsApp #25D366.

## Didascalie

- **Pagine** (fissate in `captions.pages`): OGGI / PROVEREMO A FARE IL SOFTWARE / PER IL NOSTRO LASER / UTILIZZEREMO /
  CLAUDE CODE / E LO COMANDEREMO / CON LA VOCE / SIETE PRONTI / PRIMA PERÒ / DOBBIAMO APRIRE WHATSAPP /
  E SCRIVERE / “CIAO COME STAI”.
- **Parole chiave colorate** (`brand`): **Claude** e **Code** in arancio #FF8A5B, **laser** in rosso #FF5A4D,
  **voce** in rosa #F472B6, **WhatsApp** in verde (già nel motore). Sono gli stessi colori dei pannelli, così la
  parola e la grafica si legano.
- **Citazione:** "ciao come stai" (parole 28-30) va tra virgolette. La mette da sola il blocco phone (`type`).
  `"quote": false` sul terminale, perché "utilizzeremo" **non** deve finire tra virgolette.
- **Correzioni di trascrizione:** sono già in `plan.json` (cloud → Claude, code → Code, whatsapp → WhatsApp,
  stare → stai). Le ripeto in `rename` per sicurezza. Il motore toglie la punteggiatura finale nelle didascalie,
  quindi "Ciao, come stai." si legge come “CIAO COME STAI”.

## Blocchi nuovi da creare (per il motion designer)

1. **Blocco `voice_command`** (il "come" della battuta 3, al posto dell'`icon_pop` del microfono). È la finestra
   del terminale di Claude Code della battuta 2, che **resta in scena**. Davanti, in basso a destra, sale un
   microfono 3D rosa con un'onda sonora (barrette che pulsano a tempo con la voce, dall'RMS di `a.wav`). Le parole
   dette in quel momento volano dentro il prompt e diventano un comando scritto. Testo per questo video: "costruisci
   il software del laser". Etichetta sotto il microfono: "Con la voce".
   Parametri: `at`, `say` (parole della voce), `text` (comando che si scrive), `window` (stessa app/testi della scena
   prima, per la continuità). Così le battute 2 e 3 diventano un'unica inquadratura, senza stacco.
2. **Icona `laser`** in `core/icons.js`: testa di un incisore laser con il raggio rosso che scende su una lastra e
   fa scintille. Fondo rosso/arancio. Alias "incisore". Poi va messa al posto di `code` nel titolo della battuta 1.
3. **Zoom sul blocco `phone`** (`"zoom":"stai"`, come nel `window`): la camera si avvicina alla bolla inviata o al
   campo di testo. Oggi a 1920x1080 "Ciao, come stai?" sul telefono è di circa 15 px, meno dei 36 px chiesti. Si
   legge solo grazie alla didascalia.
4. **Bug da sistemare:** nel blocco `window` il parametro `dir` è la direzione dell'entrata (±1), ma lo schermo
   `terminal` usa `dir` per la cartella del prompt. Se nel file scene si scrive `"dir":"~/laser"`, la finestra non
   si vede più (rotazioni NaN, senza errori in console). Va rinominato uno dei due (per esempio `cwd` per il
   terminale). Per questo il prompt mostra ancora "~/automazioni": appena è sistemato, va messo `"cwd":"~/laser"`.

## Cosa NON fare

- Niente grafica su "Oggi," (0-0,76 s), su "Siete pronti?" e su "Prima però dobbiamo": lì parla il volto.
- Niente laser "decorativi", raggi o tunnel che attraversano lo schermo. Il laser è il soggetto e si nomina nel
  titolo, non si mette in scena.
- Niente risposta inventata da Claude Code nella chat: non l'ha detta.
- Il microfono non deve uscire dal pannello verso il volto, e le emoji non vanno sopra la testa né sulla bocca.
- Non mettere "utilizzeremo" o "claude" tra virgolette nelle didascalie: la citazione è solo "Ciao, come stai".
- Non riaprire il pannello prima di "aprire": il "Prima però" è la pausa che prepara il gesto.
- Il riquadro non deve tagliare la testa in alto (il margine sopra i capelli è poco), e nessuno zoom sul volto
  durante lo split.

## Verifica fatta

Provino a fotogrammi sul video vero (`render.mjs … scenes`, poi `tools/preview.py`): 15 fotogrammi più altri controlli
a 4,0 / 4,5 / 4,8 / 5,2 / 9,7 / 10,2 / 11,1 / 12,4 / 13,2 / 14,3 s, con 0 errori in console.
- Ogni scena parte sulla sua parola: il titolo su "proveremo", il terminale su "utilizzeremo" (l'Invio su
  "Claude"), il microfono su "comanderemo", le emoji su "pronti?", il tap su "WhatsApp", la tastiera su "scrivere"
  e la digitazione su "ciao…stai".
- Le finestre sono intere dentro il pannello. Il telefono a scala 0,91 ha più di 130 px di margine sopra e sotto.
- Il volto è sempre libero nella metà destra. Le didascalie stanno sotto il mento.

Limite che resta: i testi dentro il telefono sono piccoli (vedi il punto 3 dei blocchi nuovi).
