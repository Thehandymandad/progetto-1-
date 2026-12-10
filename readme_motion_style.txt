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

Come lo applichiamo
- Palco 3D unico dal "primo strumento" a "provateli": scheda Calendario -> giro 360° -> Priorità -> giro 360°
  -> Timer -> tunnel -> icona ×2; poi l'icona vola in alto a sinistra come badge sul volto.
- Chiusura: tasto 3D "Commenta" con cursore che clicca e contorno neon.
- YouTube: didascalie 3D nello stile del riferimento (sul palco sopra la scheda, sul volto in alto a sinistra)
  con le parole chiave che volano nei chip; sottotitoli completi anche come file .srt.
- Reel: hook leggibile a frame 0 con le icone app sulla mensola di vetro (stile miniatura), sottotitoli bouncy
  parola per parola sotto la scheda, tutto nella zona sicura comune (x 120–888, y 288–1248).

Movimento
- Mai statico: sul volto reframing a ogni taglio + push lento + micro-zoom elastici; sul palco la scheda
  galleggia/ruota, la luce scorre, la polvere sale, le cornici avanzano.
- Molle (spring sottosmorzate, elastic/back) per posizione e scala; opacità e colori non rimbalzano.
- Uscite più brevi delle entrate; ingresso nel palco = push-in + blur del girato.

Palette: palco #070505–#4A2210 · schede #1E6B45 (verde), #4A35A0 (viola), #7E1F33 (vino) · chip #EAF6CF ·
pulsante #E8506A · neon #FF9A4A · accento testo #F27A1A
Font: Inter Display (800 titoli, 700 chip, 600 didascalie); accento della miniatura in Playfair Display corsivo.
