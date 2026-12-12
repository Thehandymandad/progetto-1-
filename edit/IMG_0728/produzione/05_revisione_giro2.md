# 05 - Revisione, giro 2: IMG_0728 (YouTube 16:9)

**Controllato:** il render vero `editor_reel/out/IMG_0728_youtube.mp4`, identico byte per byte (md5 `ccf3952a…`) a
`output/youtube/IMG_0728/IMG_0728_youtube_v2.mp4`. È 1920x1080, 30 fps, 435 fotogrammi, 14,500 s; l'audio è AAC
48 kHz stereo, 14,500 s. Ho estratto tutti i 435 fotogrammi. Li ho guardati ogni 0,25 s su tutto il video e
**fotogramma per fotogramma (0,033 s)** in tutte le transizioni toccate dal giro 2. Per i tratti non toccati ho
confrontato v1 e v2 fotogramma per fotogramma (differenza media dei pixel). Per l'audio ho estratto la traccia del
file finale e l'ho confrontata con `work/IMG_0728/voice.wav`, `music.wav` e `sfx.wav`.

**Fogli contatto** (in questa cartella):

| File | Cosa mostra |
|---|---|
| `05g2_panoramica_0.25s.jpg` | Tutto il video, un fotogramma ogni 0,25 s |
| `05g2_P1_titolo_0.70-1.40s.jpg` | Entrata del pannello e della lastra, ogni fotogramma |
| `05g2_P3_titolo_finestra_3.30-3.70s.jpg` | Uscita della lastra ed entrata della finestra, ogni fotogramma |
| `05g2_P6_voce_5.40-6.40s.jpg` | Microfono e pastiglia "comanderemo", ogni 2 fotogrammi |
| `05g2_P6_pastiglie_dettaglio_5.67-6.73s.jpg` | Ingrandimento del riquadro del prompt durante i voli |
| `05g2_P5_P6_uscita_6.40-7.95s.jpg` | Comando completo, uscita del gruppo e chiusura del pannello |
| `05g2_P1_telefono_9.43-10.10s.jpg` | Entrata del telefono con il pannello, ogni fotogramma |
| `05g2_P4_tastiera_zoom_10.80-12.00s.jpg` | Tastiera e zoom in testo grande |
| `05g2_P4_digitazione_invio_12.00-13.20s.jpg` | Digitazione, invio e uscita della tastiera |
| `05g2_P4_invio_fotogramma_12.80-13.37s.jpg` | L'invio a piena risoluzione, fotogramma per fotogramma |
| `05g2_P7_finale_13.10-14.40s.jpg` | Finale, che resta grande |

## Verdetto: **APPROVATO**

Tutti i difetti del giro 1 sono corretti sul render vero. Il volto non è mai coperto e ogni UI resta intera, con i
bordi ad almeno 40 px. Il climax ora si legge da solo. L'audio è completo fino all'ultimo campione. Non ci sono
regressioni fuori dai tratti toccati.

Restano due ritocchi **non bloccanti** (R1 e R2, sotto), da fare in un ultimo render v3 con un controllo mirato.
R1 contiene la decisione su `outLead` che mi era stata chiesta. Il v2 è già consegnabile. Il v3 lo sostituisce solo
se passa il controllo mirato descritto in fondo; se non lo passa, resta il v2.

## Voti

| Ruolo | Giro 1 | **Giro 2** | In breve |
|---|---|---|---|
| Montaggio | 9 | **9** | Invariato: tagli puliti, giunte senza click, didascalie a tempo |
| Regia | 8 | **8,5** | Il climax ora finisce grande ("zoomOut: end"). Resta il pannello che si chiude durante "siete pronti?" (R1) |
| Motion | 5 | **8,5** | P1, P3, P4, P5, P6, P7 e "ILSOFTWARE" risolti; WhatsApp in testo grande credibile. Un fotogramma con la pastiglia sopra "software" (R2) |
| Audio | 5 | **9** | -14,9 LUFS, -2,9 dBTP, voce intera fino a "stai", base continua con dissolvenza, nessun click |
| Colore | 8,5 | **8,5** | Invariato |
| **Complessivo** | 5,5 | **8,5** | |

Voti per criterio (scheda del supervisore): senso 9, fedeltà 8,5, leggibilità 8,5, movimento 8, qualità visiva
8,5, audio 9.

## Verifica dei punti del giro 1

### P1 (era bloccante): il palco segue il pannello. **RISOLTO**
- **Titolo:** da 0,70 a 0,83 s il volto è pieno e non c'è nessuna grafica. Il pannello entra da 0,87 s e la lastra
  entra **con** lui, ritagliata sul suo bordo destro (0,93-1,07). Non c'è un solo pixel sulla guancia o sulla
  felpa, in nessun fotogramma.
- **Telefono:** da 9,43 a 9,60 s il video pieno è pulito, con "DOBBIAMO" libero. Da 9,63 a 9,77 il telefono entra
  dentro il pannello, ritagliato sul bordo, e non va mai sopra la didascalia né sul volto.
- **Regressioni:** fuori dai tratti modificati v1 e v2 coincidono (differenza media ≤ 0,6 su 255, cioè solo la
  ricodifica). Questo vale per 0-0,8 / 1,2-3,2 / 3,9-5,8 / 8,0-9,6 / 10,0-11,6 s.

### P3: titolo e finestra non si compenetrano più. **RISOLTO**
- La lastra esce da 3,21 a 3,40 s scendendo. Resta un angolo dell'icona sul bordo basso in un solo fotogramma
  (3,40) ed è accettato.
- A 3,43-3,50 il pannello è vuoto (0,1 s).
- La finestra compare a 3,53 s, sulla "u" di "utilizzeremo" (3,53), e il prompt digita "c" da 3,60 s.
- Non c'è nessun fotogramma con lastra e finestra insieme.

### P4: WhatsApp ridisegnato in testo grande. **RISOLTO**, ed è il miglioramento più grande del giro
- Lo zoom parte a 11,73 s, su "ciao" (11,65), e arriva a 12,05.
- **Bordi del telefono misurati sui pixel** da 12,1 a 14,47 s: sopra 63-69 px, sotto 40-48 px (minimo 40 px a
  13,00, durante il rimbalzo dell'invio), a sinistra circa 305 px. Il lato destro è a circa 785 px, cioè 315 px
  dentro il pannello. Il limite dei 40 px è rispettato in ogni fotogramma.
- Ai lati non c'è niente di tagliato:
  - 10 tasti interi nella prima riga, con la "p" intera;
  - campo, cerchio emoji e tasto invio/microfono interi;
  - ora e spunte della bolla intere.
- Il testo nel campo va a capo dentro lo schermo ("Ciao, come / stai?"), come nell'app.
- **Misure:** "Ciao, come stai?" nella bolla circa 38 px; "Claude Code" circa 36 px; il testo del campo circa 40 px;
  "sta scrivendo…" circa 28 px (21 px dalla cima della "t" alla linea di base).
- **Invio, fotogramma per fotogramma** (12,80-13,37):
  - a 12,90 la bolla compare piccola, a circa il 50%, ed è già piena a 12,93: è il pop d'invio, coerente con il suono;
  - da 12,93 a 13,07 la tastiera scende dentro lo schermo e la chat si ricompone;
  - da 13,10 è tutto fermo.
  - Non ci sono scatti né elementi che saltano di posto.
- **Una nota di fedeltà, che accetto:** dopo l'invio la tastiera si chiude, mentre nell'app vera resterebbe aperta.
  È una licenza utile, perché la chiusura lascia la bolla grande per il finale. Non lo segnalo come difetto.

### P5: uscita di `voice_command` ordinata. **RISOLTO**
- Da 7,30 a 7,50 s finestra, microfono, onda ed etichetta scendono insieme, con la stessa curva.
- "Con la voce" sfuma e non passa mai sopra il testo della finestra.

### P6: le parole non coprono più il comando. **RISOLTO**, con un residuo di un fotogramma (R2)
- **Pastiglia "comanderemo":**
  - compare a 5,73 s (la parola è a 5,55);
  - atterra a destra del cursore a 6,00 e la digitazione parte dopo, da 6,06.
- **Pastiglia "con la voce":**
  - parte a 6,33, sulla pagina "CON LA VOCE";
  - atterra a destra di "software" a 6,53;
  - "del laser" si scrive da 6,59 a 6,80.
- **Comando completo** "costruisci il software / del laser" fermo e leggibile da 6,80 a 7,30 s. Il corpo è di circa
  40 px.
- **Residuo:** a 6,50 s (fotogramma 195, uno solo) la pastiglia "con la voce" è già sulla riga del cursore ma
  ancora a sinistra del bersaglio, e copre "tware". Vedi R2.

### P7: il climax finisce grande. **RISOLTO**
- Da 13,10 a 14,47 il telefono resta grande e fermo, con una leggerissima deriva.
- Si leggono la bolla "Ciao, come stai?" con ora e spunte blu e l'intestazione "Claude Code · sta scrivendo…" in
  verde.
- Il gancio si legge da solo, anche senza la didascalia, che sparisce a 13,5.

### Nota "ILSOFTWARE". **RISOLTA**
Da 1,20 a 1,40 s lo spazio tra "IL" e "SOFTWARE" c'è in ogni fotogramma.

### P2 (audio). **RISOLTO**
- **Loudness** (`ebur128=peak=true` sull'audio del file finale): **-14,9 LUFS** integrati, LRA 3,6 LU, **true peak
  -2,9 dBTP**. Il picco campione più alto è -3,1 dBFS (11,6-11,9 s, il clic della prima lettera sopra "ciao").
  Dentro i limiti.
- **Durate:** audio 14,507 s decodificato e video 14,500 s; l'ultimo campione non nullo è a 14,506 s. Non c'è
  **nessun** tratto di silenzio digitale ≥ 20 ms in tutto il file.
- **Voce:** ho proiettato il mix su `voice.wav`, con 239 campioni di ritardo dovuti ad `alimiter`, su finestre da
  0,5 s. Il risultato è 1,01-1,06 in **ogni** finestra da 0 a 13,0 s, compresi 11,5-13,0 s, cioè **"ciao, come
  stai"** è intero. Dopo 13,0 s la voce di partenza è finita (-66 dBFS, poi lo zero del fermo).
- **Base:**
  - nel fermo, a passi di 0,1 s da 13,5: -28 / -29 / -35 / -37 / -42 dBFS;
  - la dissolvenza va da 13,9 a 14,5: -30 (colpo di cassa) / -34 / -42 / -49 / -61;
  - gli ultimi 10 ms sono a -97 dBFS.
  - Non ci sono buchi: la base c'è dal primo all'ultimo campione.
- **Click:** nelle giunte (3,467 / 5,267 / 7,233 / 8,300 / 11,567 / 12,067 / 13,5), su ±10 ms, il salto massimo tra
  campioni va da 0,0004 a 0,028, contro un 99° percentile di 0,036 nel parlato. Nella coda (da 13,8 s) è 0,009. I
  transitori più forti del file sono tutti clic voluti di `sfx.wav` (4,16 Invio; 6,40 digitazione; 9,89 tap;
  11,73-12,69 tasti). L'attacco è uguale al giro 1: primo campione a -57 dBFS, poi il colpo della base a 5 ms.
- **Bip a 2373 Hz:** nel sorgente (`cut.mov`) è a -57 dBFS, 34-42 dB sopra il fondo, da 0,5 a 1,0 s. Nel mix è a
  -69 / -81 / -82 / -53 dBFS, cioè 0-3 dB sopra la banda vicina, quindi è sparito sotto la base. A 0,00 s resta una
  traccia a -67 dBFS: non si sente, come nel giro 1. Il notch a 4746 Hz è pulito.
- Tra 6,80 e 7,25 s `sfx.wav` non ha niente: è giusto, perché il comando è fermo. Lo swoosh d'uscita è a 7,30.

## Controllo generale

- **Volto:** non è mai coperto in nessuno dei 435 fotogrammi. Nello split le grafiche restano ritagliate dentro il
  pannello (x ≤ 1100). Le emoji salgono sul muro a destra, a x ≥ 1640, e nel primo fotogramma (7,67 s) il razzo è a
  destra di "PRONTI", senza toccare la didascalia.
- **Bordi delle UI:**
  - terminale: intero e centrato;
  - finestra con il microfono: intera, perché il microfono che copre l'angolo in basso a destra è voluto dallo
    storyboard;
  - telefono: vedi le misure in P4.
  - Nessun bordo è tagliato fuori dalle uscite, che sono animazioni ritagliate sul pannello.
- **Testi:** terminale circa 36-40 px, comando circa 40 px, "Con la voce" circa 50 px, WhatsApp 36-40 px. Fa
  eccezione "sta scrivendo…" a circa 28 px: si legge bene (verde su scuro) ed è accettato.
- **Didascalie:** testo, colori e accento di "PERÒ" come nel giro 1, e le virgolette solo sulla citazione.
- **Colore:** non è cambiato (confronto pixel con v1 nei tratti fermi).
- **Libreria:**
  - `group` (default 0,45), `zoomOut: "end"` e `textScale`/`st.ts` hanno valori di default e sono documentati in
    `LIBRERIA.md`;
  - `tools/prova_tutto.sh` dà 40 provini su 40 con 0 errori (`work/prove/riepilogo.txt`, 00:17);
  - è tutto riusabile in reel e YouTube, e non c'è niente cucito su questo video.

## Decisione su `outLead` di `voice_command` (P6): **0.08**

Fra 0 (scelta del motion designer) e 0.08 **scelgo 0.08**. I motivi:
1. Con 0.08 il comando completo resta fermo 0,42 s (6,80-7,22), sopra il minimo di 0,35 s che avevo chiesto. In
   più "costruisci il software" è già scritto e fermo da 6,51 s: l'ultima informazione nuova è solo "del laser",
   tre sillabe, e 0,42 s bastano.
2. Lo storyboard (decisione 2 della regia) vuole "Siete pronti?" con il volto pieno, e il pannello chiuso **prima**
   di "siete". Nessuno dei due valori ci arriva, ma 0.08 ci va più vicino: chiusura 7,45-7,83 invece di 7,53-7,91.
   Il pannello vuoto e rosa che occupa mezzo schermo mentre lui dice "pronti?" (7,66 s, vedi il fotogramma 7,67 nel
   foglio `05g2_P5_P6_uscita…`) dura 80 ms in meno.
3. Con 0.08 l'uscita parte a 7,22, nel respiro tra "voce" e "siete", sulla giunta di montaggio a 7,233. Il cambio
   cade sul taglio e non sull'attacco della domanda.

## Ritocchi per il v3 (non bloccanti)

### R1 - `outLead` 0.08 - motion designer
- **File:** `editor_reel/scenes/IMG_0728.json`, scena `voice_command`.
- **Cambio:** `"outLead": 0.0` diventa **`"outLead": 0.08`**. Nient'altro.

### R2 - La pastiglia non deve mai passare sul testo della riga del cursore - motion designer, libreria
- **Tempo:** 6,50 s (fotogramma 195). "costruisci il sof[con la voce]": la pastiglia copre "tware".
- **Causa:** in `editor_reel/gfx/blocks/desktop/voice_command.js`, in `over()`, la y arriva sulla riga del cursore
  prima della x (`eout(min(1, p*1.5))` contro `eio(p)`). Qui il microfono è a sinistra del bersaglio (sx < gx),
  quindi la pastiglia arriva sulla riga mentre è ancora a sinistra del cursore, cioè sopra il testo già scritto.
  Con "comanderemo" non succede, perché il bersaglio è a sinistra del microfono.
- **Correzione esatta:** quando la partenza è a sinistra del bersaglio, inverti l'ordine degli assi: prima la
  pastiglia scivola in orizzontale sotto il testo, poi sale in verticale a destra del cursore. Al posto della riga
  `const cx = mix(sx, gx, eio(p)), cy = mix(sy, ty, eout(Math.min(1, p * 1.5)));` metti:
  ```js
  const hFirst = sx < gx;   // partenza a sinistra del bersaglio: prima in orizzontale (sotto il testo), poi su
  const cx = mix(sx, gx, hFirst ? eout(Math.min(1, p * 1.5)) : eio(p));
  const cy = mix(sy, ty, hFirst ? eio(p) : eout(Math.min(1, p * 1.5)));
  ```
  Il default e il comportamento per `sx >= gx` restano identici. Aggiorna il commento sopra la riga.
- **Verifica:** `tools/prova_tutto.sh` deve dare 40 provini su 40 senza errori. Su IMG_0728, nei fotogrammi
  190-200 (6,33-6,67 s), il bordo sinistro della pastiglia non deve mai essere a sinistra del cursore quando la
  pastiglia è all'altezza di una riga scritta.

### Render e controllo mirato del v3
- **Render:** `./run.sh ../raw_footage/IMG_0728.MOV scenes/IMG_0728.json`, poi la copia in
  `output/youtube/IMG_0728/IMG_0728_youtube_v3.mp4`.
- **Controllo**, che può fare la sessione principale (non serve un terzo giro completo). Il v3 passa se:
  1. a 6,40-6,60 s nessuna pastiglia copre lettere scritte;
  2. il gruppo comincia a scendere a 7,22 s (fotogramma 217), il pannello è vuoto entro 7,43 e il volto è pieno
     entro 7,83 (fotogramma 235);
  3. la prima emoji compare a 7,61-7,67;
  4. fuori da 6,3-8,0 s la differenza media dei pixel contro il v2 è ≤ 1 su 255 in ogni fotogramma;
  5. l'audio è a -14,9 ± 0,3 LUFS, il true peak ≤ -1,5 dBTP, l'ultimo campione non nullo ≥ 14,4 s e non c'è
     silenzio digitale.
- **Esito:** se il v3 passa, si consegna il v3. Se non passa, si consegna il v2, che è approvato così com'è.

## Chi fa cosa
1. **Motion designer:** R1 (una chiave) e R2 (una riga di libreria), poi `tools/prova_tutto.sh`.
2. **Sessione principale:** render v3 e controllo mirato come sopra. Fonico, regista, montatore e colorista non
   hanno niente da rifare.
