# 03 - Motion design, giro 2: IMG_0728 (YouTube 16:9)

Rispondo alle correzioni di `05_revisione.md` (P1, P3, P4, P5, P6, P7 e la nota sul titolo). Non ho toccato `run.sh`
né `pipeline/`.

**Verifica sul video vero.** Non ho lanciato `run.sh`, perché riscrive `work/IMG_0728/mix.wav` e `out/`, su cui il
fonico lavora in parallelo. Ho fatto la stessa catena video nella scratchpad:
- `render.mjs … all` (435 fotogrammi, **0 errori**);
- `pipeline/comp.py … final` con il `grade` del file scene, sul `cut.mov` vero;
- da quel video (`IMG_0728_giro2_noaudio.mp4`, 14,50 s) ho estratto i fotogrammi con il pannello e il volto che si
  muovono davvero, non lo sfondo fisso di `preview.py`.

## Fogli (in questa cartella)

| File | Cosa mostra |
|---|---|
| `03_provino_giro2.jpg` | Foglio di consegna: 28 fotogrammi su tutto il video, tutti dal composito vero |
| `03_giro2_P1_titolo_0.73-1.30s.jpg` | Un fotogramma ogni 0,033 s, da 0,73 a 1,13 s, più 1,20 e 1,30 |
| `03_giro2_P1_telefono_9.40-10.00s.jpg` | Un fotogramma ogni 0,033 s, da 9,40 a 9,93 s, più 10,00 |
| `03_giro2_P3_titolo_finestra_3.40-3.93s.jpg` | Ogni 0,07-0,1 s, da 3,40 a 3,93 s |
| `03_giro2_P5_uscita_voce_6.90-7.93s.jpg` | Ogni 0,07-0,1 s, da 6,90 a 7,93 s (uscita e chiusura del pannello) |
| `03_giro2_P4_P7_zoom_11.80-14.47s.jpg` | Ogni 0,1 s, a 12,87-13,00 ogni 0,033 s, poi fino all'ultimo fotogramma |

## P1 (bloccante): le grafiche del palco seguono il pannello

- **File:** `editor_reel/gfx/core/engine.js` (`renderFrame`) e `editor_reel/gfx/blocks/data/_kit.js` (`clipPanel`).
  La correzione vale per tutti i video, reel compreso.
- **Cosa ho cambiato:** ho applicato la patch in due passaggi del supervisore, con due ritocchi.
  - Passaggio 1, blocchi `stage: true`: sono traslati di quanto manca al pannello per arrivare (`panelRect(L, k)`:
    in x su YouTube, in y nel reel) e ritagliati sul pannello (`roundRect` + `clip`). Il 3D è disegnato con
    `root.visible` acceso solo per questi blocchi.
  - Passaggio 2, blocchi `stage: false` (badge, emoji, lower_third): sono sopra il video, senza ritaglio. Il secondo
    render 3D parte solo se ce n'è uno attivo, quindi i video senza overlay non pagano il costo doppio.
  - **Ritocco in `clipPanel`** (usato da 7 blocchi `data/`): ritagliava sul pannello `panelRect(L, k)`. Dentro la
    traslazione questo rettangolo finiva spostato due volte e avrebbe tagliato i grafici mentre entrano. Ora usa il
    pannello a split completo (`k = 1`), che nelle coordinate traslate coincide con il pannello vero.
- **Verifica sul composito vero:**
  - 0,73-0,83: volto pieno, nessuna grafica;
  - 0,87-1,13: la lastra entra **insieme al pannello**, ritagliata sul suo bordo destro, mai sulla guancia;
  - 9,40-9,60: video pieno pulito;
  - 9,63-9,77: il telefono entra dentro il pannello, ritagliato sul bordo, mai sopra "DOBBIAMO";
  - chiusure a 7,50-7,93 e fine a 14,47: nessun pixel fuori dal pannello.
- **Reel (IMG_0695)**, provino sul piano vero a 0,35 / 0,45 / 0,55 / 0,70, 3,3-3,6, 4,0 / 4,2 (badge), 4,65-5,0 e
  12,0-12,45:
  - il telefono e app_link salgono e scendono con la giunta del pannello, in y;
  - il badge `stage:false` resta sopra il volto senza ritaglio, come prima.

## P3: il titolo e la finestra non si compenetrano più

- **File:** `scenes/IMG_0728.json` e `gfx/blocks/info/title.js`.
- **Cosa ho cambiato:**
  - `title` con `"outLead": 0.32`: esce da 3,21 a 3,51, e LASER è già scritto da 1,5 s;
  - `window` con `"lead": 0.02`: parte a 3,51.
- **Cosa ho aggiunto alla proposta:** con le sole chiavi, a 3,47-3,50 la lastra e l'icona laser erano ancora visibili
  sul fondo del pannello e sparivano di colpo a 3,512. In `title.js` l'uscita ora scende di 1150 unità (prima 700),
  la stessa corsa dell'uscita della finestra, così lastra e icona escono del tutto dal pannello entro la fine
  dell'animazione.
- **Verifica:** il titolo è fuori dal pannello dal 3,43 s, la finestra compare a 3,53 s. Tra 3,40 e 3,60 non c'è
  nessun fotogramma con lastra e finestra insieme. Il pannello resta vuoto per circa 0,1 s (3,43-3,53): è il cambio
  chiesto dallo storyboard ("la lastra esce, al suo posto sale la finestra").

## P4: zoom del telefono senza ritaglio (soluzione preferita: la schermata si ridisegna più grande)

- **File:**
  - `gfx/screens/whatsapp.js`, riscritto con il fattore `st.ts`;
  - `gfx/blocks/phone.js`, modalità testo grande;
  - `gfx/core/ui.js`, tastiera con il fattore d'altezza `ks`, compatibile con tutti gli altri schermi;
  - `gfx/screens/more/home.js`, che passa `ts` all'app aperta.
- **Come funziona:**
  - uno schermo che dichiara `textScale: true` (WhatsApp, e `home` quando apre WhatsApp) durante lo zoom non viene
    più ritagliato. Il blocco gli passa `st.ts`, che va da 1 a `TS = zoomText / (31 px × px del fotogramma per px
    dello schermo)`: circa 1,77 su YouTube e 1,85 nel reel;
  - intestazione, avatar, nome, "OGGI", avviso di crittografia, campo, bolle, ora, spunte e tasto invio/microfono
    crescono di `ts`;
  - il testo del campo e delle bolle va a capo dentro lo schermo, e il campo cresce in altezza come in WhatsApp;
  - nella bolla, ora e spunte vanno su una riga sotto quando non stanno accanto al testo, come nell'app vera;
  - la tastiera resta larga quanto lo schermo, con 10 tasti interi per riga, e cresce solo in altezza (`ks = 1 +
    (ts − 1)/2`);
  - la chat scorre: quando campo e bolle salgono, data e avviso passano sotto l'intestazione invece di essere coperti;
  - nell'intestazione l'icona videochiamata si nasconde se il nome grande non ci sta (resta il menu ⋮), così il nome
    non è mai troncato;
  - il telefono si raddrizza e cresce come prima, intero nel pannello.
- **Misure sul composito 1920x1080:**
  - testo nel campo: corpo di circa 40 px;
  - "Ciao, come stai?" nella bolla: circa 38 px (prima 33 px);
  - "Claude Code" nell'intestazione: circa 36 px;
  - "sta scrivendo…": circa 27 px;
  - margini del telefono dal pannello: 70 px sopra e circa 50 px sotto.
- **Verifica:** a 11,9 / 12,3 / 12,6 / 12,8 / 12,9 / 13,0 / 13,3 s nessun tasto, campo, tasto invio, ora o spunta
  è tagliato ai lati. Ho provato anche `scenes/prove/voce_zoom.json` nel 9:16 e nel 16:9 a 13,0-17,0 s.
- **A tema normale** (`ts = 1`) WhatsApp disegna come prima, misura per misura. Due sole differenze volute:
  - "sta scrivendo…" ora è verde (#21C063), come nell'app;
  - data e avviso scorrono sotto l'intestazione quando la chat è piena.
  Ho controllato `telefono_chat` nel reel e su YouTube.
- **Limite:** gli altri schermi del telefono (Telegram, Claude, Gmail…) non hanno ancora `textScale`, quindi con
  `zoom` usano ancora lo zoom a ritaglio. In LIBRERIA.md c'è scritto come aggiungerlo. In questo video si usa solo
  WhatsApp.

## P5: uscita di `voice_command` ordinata

- **File:** `gfx/blocks/desktop/voice_command.js`.
- **Cosa ho cambiato:**
  - microfono, alone, onda ed etichetta usano lo stesso spostamento della finestra: stessa curva `eio` su 0,3 s,
    `+1150` in v e `±120` in u. Ho usato 1150 e non i 700 indicati nella revisione, perché è la corsa vera della
    finestra in `window.js`;
  - niente più scala a zero: il gruppo scende intero;
  - l'etichetta sfuma con l'opacità (`1 − out`) e l'alone si spegne.
- **Verifica:** a 7,30 / 7,37 / 7,43 / 7,50 s finestra, microfono ed etichetta scendono insieme. "Con la voce" non
  passa mai sopra il testo della finestra. Il pannello è vuoto da 7,50 e si chiude a 7,53-7,91.

## P6: le parole atterrano nel cursore e il comando resta fermo 0,5 s

- **File:** `gfx/blocks/desktop/voice_command.js` (`prepare`, `over`) e `gfx/blocks/desktop/screens/terminal.js`
  (`st.askN`, digitazione a pezzi).
- **Il problema di tempi:** "voce" comincia a 6,69 s. Una pastiglia che parte su "voce" e vola almeno 0,25 s non può
  atterrare prima di circa 6,95. Con `outLead 0.15` (uscita a 7,15) il comando completo non poteva restare leggibile
  0,35-0,5 s. La patch alla lettera non si poteva applicare.
- **Cosa ho fatto:**
  1. **Pastiglie a frasi.** Le parole dette con inizi a meno di 0,45 s (al massimo 3) volano insieme, come una pagina
     di sottotitoli. È il nuovo parametro `group`, default 0,45; con `0` torna una pastiglia per parola. Qui le
     pastiglie sono "comanderemo" (parte a 5,70 e atterra a 6,12) e "con la voce" (parte a 6,33, insieme alla pagina
     di sottotitoli "CON LA VOCE", e atterra a 6,65).
  2. **Comando scritto a pezzi**, uno per pastiglia:
     - "costruisci il software" da 6,06 a 6,51, dopo l'arrivo di "comanderemo";
     - "del laser" da 6,59 a 6,80, insieme all'arrivo di "con la voce".
     Nessun carattere si scrive prima che arrivi la sua parola, e l'ultimo pezzo finisce 0,15 s dopo l'atterraggio.
  3. **Atterraggio a destra del cursore.** La pastiglia arriva con il bordo sinistro sul cursore, sempre dopo l'ultimo
     carattere scritto. Il volo sale prima in verticale e poi scivola in orizzontale sulla riga del cursore, quindi
     l'ultimo tratto non passa sopra le righe già scritte.
  4. **Scena:** `"outLead": 0` su `voice_command` (uscita a 7,30, sull'attacco di "siete", invece di 0,15). Il
     comando completo resta **fermo e leggibile 0,50 s**, da 6,80 a 7,30.
- **Verifica:** 6,20 / 6,50 / 6,80 / 7,10 / 7,37 s. A 6,50 "con la voce" atterra a destra di "software", senza
  coprirlo. Da 6,80 a 7,30 si legge "costruisci il software / del laser", fermo.
- **Costo:** il pannello si chiude a 7,53-7,91 e non più a 7,23-7,61, quindi la chiusura copre di più "siete" (7,30).
  Il volto resta libero nella metà destra e le emoji partono a 7,61, come prima. Ho scelto di garantire il mezzo
  secondo di lettura chiesto. Se il supervisore preferisce chiudere prima, `"outLead": 0.08` dà 0,42 s di lettura e la
  chiusura a 7,45-7,83.

## P7: il climax finisce grande

- **File:** `scenes/IMG_0728.json` e `gfx/blocks/phone.js` (nuovo `"zoomOut": "end"`).
- **Cosa ho fatto:** ho fatto meglio di `zoomOut: 13.9`. Con la schermata in testo grande tutta la chat è già in vista,
  quindi lo zoom non torna indietro: `"zoomOut": "end"` (o `false`) tiene il telefono grande fino all'ultimo
  fotogramma. Il finale (13,0-14,47 s) mostra:
  - la bolla "Ciao, come stai?" a circa 38 px, con l'ora e le spunte blu;
  - l'intestazione "Claude Code" (circa 36 px) con "sta scrivendo…" in verde (circa 27 px).
  Non serve un `zoomTo: "header"`: l'intestazione è già grande dentro la stessa inquadratura e il gancio resta
  insieme al messaggio.

## Nota minore: "ILSOFTWARE"

- **File:** `gfx/blocks/info/title.js`.
- **Causa:** il rimbalzo della molla (`back`, circa +10%) allargava le parole lunghe oltre lo spazio tra le parole.
- **Correzione:** il rimbalzo di ogni parola è limitato in proporzione al suo spazio, così il bordo di una parola non
  arriva mai alla parola vicina. Resta la molla, più morbida sulle parole lunghe.
- **Verifica:** a 1,20 / 1,27 / 1,30 / 1,37 s c'è sempre lo spazio tra "IL" e "SOFTWARE".

## Verifiche complessive

- `tools/prova_tutto.sh` rilanciato dopo l'ultima modifica: 20 file × 2 formati = **40 provini, righe errore 0 su
  40** (`editor_reel/work/prove/riepilogo.txt`). Ho guardato `telefono_chat` (reel), `dati_grafici` (YouTube, ritaglio
  `clipPanel`) e `voce_zoom` (reel e YouTube).
- Render completo di IMG_0728: 435 fotogrammi, 0 errori in console.
- Nessuna grafica sul volto in nessun fotogramma controllato. Tutte le UI sono intere, con il bordo visibile.

## File toccati

**Libreria:**
- `editor_reel/gfx/core/engine.js`: due passaggi, palco traslato e ritagliato sul pannello;
- `editor_reel/gfx/blocks/data/_kit.js`: `clipPanel` sul pannello a split completo;
- `editor_reel/gfx/blocks/info/title.js`: uscita a 1150 e rimbalzo limitato delle parole;
- `editor_reel/gfx/blocks/phone.js`: testo grande (`textScale` / `st.ts`) e `zoomOut: "end"`;
- `editor_reel/gfx/screens/whatsapp.js`: ridisegno con `ts`, scorrimento della chat, "sta scrivendo…" verde;
- `editor_reel/gfx/screens/more/home.js`: `textScaleOf` e `ts` all'app aperta;
- `editor_reel/gfx/core/ui.js`: `keyboard` / `keyboardAnim` con `ks`;
- `editor_reel/gfx/blocks/desktop/voice_command.js`: `group`, digitazione a pezzi, atterraggio a destra del cursore,
  uscita insieme alla finestra;
- `editor_reel/gfx/blocks/desktop/screens/terminal.js`: `st.askN`.

**Documentazione:** `editor_reel/LIBRERIA.md` (palco che segue il pannello, `voice_command`, testo grande e
`zoomOut: "end"`, `ks` della tastiera) e `editor_reel/catalogo/ELENCO.md` (rigenerato).

**Scene:** `editor_reel/scenes/IMG_0728.json`:
- `title` con `outLead: 0.32`;
- `window` con `lead: 0.02`;
- `voice_command` con `outLead: 0`;
- `phone` con `zoomOut: "end"`.

Nessun blocco nuovo: ho esteso quelli che c'erano.
