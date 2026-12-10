LINEE GUIDA MOTION — dallo stile del video di riferimento
(Michele Cotti, "Claude ha appena lanciato le App", primi 40 s: 50 fotogrammi forniti dall'utente.
I valori vivono in brand_kit/theme.json; la coreografia in pipeline/build_hf.py, il 3D in pipeline/hf_template/stage3d.js)

Cosa fa il riferimento (fotogramma per fotogramma)
1. Sul volto, una scheda 3D verde, spessa e lucida, sale dal basso inclinata; la camera ci "entra" e il girato
   lascia il posto a un palco scuro e caldo (nero-marrone, polvere luminosa, luce arancio dal basso, ombra morbida).
2. La scheda si compone pezzo per pezzo, sincronizzata al parlato: etichetta piccola con icona, titolo che entra
   con blur, pulsanti segmentati che scorrono da sinistra uno dopo l'altro, chip chiari che "poppano", grande
   pulsante rosa che cade dall'alto con una leggera rotazione.
3. Didascalie piccole, bianche, semibold: le parole arrivano a quote diverse e si allineano; le parole chiave si
   staccano dalla frase e volano dentro la scheda diventando chip ("WhatsApp", "Mail").
4. La scheda galleggia e ruota piano (mai ferma); un riflesso scorre sulla superficie.
5. Un tasto 3D bianco tipo keycap ("Installa"), visto in prospettiva; il cursore arriva dall'alto a destra, clicca,
   e un contorno al neon arancio si traccia lungo il bordo.
6. Contorno al neon tracciato anche attorno alla scheda; giro di 360° in 3D che mostra lo spessore e cambia
   contenuto (chrome macOS -> Windows).
7. Tunnel di cornici arrotondate al neon che vengono verso la camera; la scheda rimpicciolisce al centro e
   diventa un'icona app lucida, poi un contorno neon la ricalca.
8. Si torna sul volto con la scheda come finestra flottante (PiP) in alto a sinistra.

Sequenza esatta del riferimento (50 fotogrammi), da replicare nei Reel — UNA COSA ALLA VOLTA, mai tante finestre
 f00-01  sul volto: didascalie piccole a quote diverse; la scheda verde sale dal basso inclinata
 f02     palco scuro: scheda grande vista dal basso, il titolo entra con blur
 f03-05  scheda quasi frontale: etichetta, titolo, pulsanti segmentati che scorrono da sinistra uno dopo l'altro
 f06-07  la parola chiave nella didascalia prende una pillola grigia, si stacca e vola nella scheda (arriva grande,
         poi si rimpicciolisce) e diventa un chip con iniziale e spunta
 f08     il pulsante rosa cade dall'alto ruotato e si assesta con rimbalzo
 f09-13  la camera deriva di lato (la scheda attraversa l'inquadratura), riflesso che scorre, ombra morbida a terra
 f14-21  la camera si inclina in basso: tasto 3D bianco su piastra scura (tasto spento accanto); cursore da in alto
         a destra, clic, il neon arancio si disegna dal bordo sinistro attorno al tasto
 f22-24  la camera torna su: il neon ricalca il bordo della scheda; compaiono i "semafori" della finestra
 f25-30  giro 360° che mostra lo spessore e cambia il chrome della finestra
 f31-33  tunnel di cornici neon concentriche, la scheda piccola al centro diventa un'icona piena e lucida
         (verde, glifo bianco), con contorno luminoso
 f34-38  una linea neon si traccia con la testa luminosa; la scheda torna con il contorno neon e l'icona si aggancia
         al suo angolo (prima un riquadro vuoto, poi l'icona "poppa")
 f39-46  la camera arretra di lato: finestre grigie ai lati (solo in questa chiusura)
 f47-49  di nuovo sul volto con la scheda come finestra del browser in PiP
Icone: sempre piene (niente trasparenze), lucide, con ombra sotto e un riflesso di luce che le attraversa.

Come lo applichiamo (v2, dopo il feedback: "mai nulla sul volto", "manca l'UI di Claude", "effetto 3D nello spazio")
- Un MONDO 3D unico: le finestre stanno ferme nello spazio (chat Claude, schede Calendario/Priorità/Timer,
  finestre grigie di contorno, tunnel di cornici, icona ×2, tasto "Commenta") e la CAMERA vola da una
  all'altra con ease-in-out, un leggero arretramento a metà volo (parallasse tra i piani) e, ferma su
  un'inquadratura, un'orbita + push-in lento. Polvere luminosa e pozze di luce sul pavimento danno profondità.
- Tutto nasce da una chat in stile Claude (finestra scura, scintilla arancio, "Rispondi a Claude…"): le parole
  del prompt entrano nel box a tempo di parlato, il tasto invio pulsa, il messaggio sale nella bolla, la
  scintilla "pensa" e la risposta appare parola per parola in serif. La prima scheda vola fuori dalla chat.
- Mai nulla sul volto:
  · YouTube 16:9 — la grafica va DI LATO o SOTTO, oppure A TUTTO SCHERMO se è troppo grande:
    schede app a sinistra o a destra (alternate) con chi parla in una finestra arrotondata sul lato opposto, che
    scivola dall'altra parte quando la grafica cambia lato; tasto finale sotto con chi parla in alto; chat di
    Claude e tunnel (troppo grandi) a tutto schermo, con il girato che sparisce (push-in + blur) e torna pulito.
    La camera 3D sposta il centro ottico sulla metà libera, le didascalie stanno sotto la grafica. SRT a parte.
  · Reel 9:16 — SCHERMO DIVISO: animazioni sopra (1080×960), chi parla sotto (girato reinquadrato), una linea
    arancio luminosa sulla giuntura e i sottotitoli bouncy parola per parola centrati sulla giuntura.
    Hook leggibile a frame 0 (testo + icone app sulla mensola) nella metà alta.
- Chiusura: tasto 3D "Commenta" su piastra scura, il cursore arriva, clicca, il contorno neon si traccia.

Movimento
- Mai statico: sul volto reframing a ogni taglio + push lento + micro-zoom elastici; nel mondo 3D la camera
  è sempre in moto (volo, orbita, push-in), le finestre galleggiano, la luce scorre, la polvere sale.
- Molle (spring sottosmorzate, elastic/back) per posizione e scala; opacità e colori non rimbalzano.
- Uscite più brevi delle entrate; ingresso nel palco = push-in + blur del girato.

Palette: palco #070505–#4A2210 · schede #1E6B45 (verde), #4A35A0 (viola), #7E1F33 (vino) · chip #EAF6CF ·
pulsante #E8506A · neon #FF9A4A · accento testo #F27A1A
Font: Inter Display (800 titoli, 700 chip, 600 didascalie); risposta di Claude in Source Serif 4; accento della
miniatura in Playfair Display corsivo (entrambi OFL, in pipeline/vendor/fonts).
