# Script: "Registro sabato sera, esce domenica mattina: il mio editor automatico con Claude Code"

**Durata stimata:** 8,5-10 minuti, letto con calma (~1.350 parole, a 135-160 parole al minuto).

**Tono:** semplice, come se lo spiegassi a un amico che non ha mai programmato.

Tra parentesi quadre c'è cosa si vede, già pensato per il nostro stile:
- **PIENO**: tu a schermo intero;
- **SCHEDA**: tu nel riquadro e accanto una tavola;
- **SCHERMO**: l'app grande e tu nel riquadrino.

---

## 1. Apertura: il gancio (0:00 – 1:00)

[PIENO – inquadratura un po' più stretta, luce di casa, sera]
È sabato sera. Sto registrando questo video adesso, e domani mattina, domenica, sarà già online.

[PIENO]
Questa settimana ho lavorato tutti i giorni e non ho avuto un minuto per fare un video per YouTube. Chi lavora lo sa: le idee ti vengono, ma il tempo per montarle non c'è mai. Registrare è la parte facile. Il montaggio, tagliare, mettere le grafiche, sistemare l'audio, ti porta via ore. E di solito è lì che il video muore.

[SCHEDA – titolo: "Sabato sera → *domenica mattina*"; tre righe che entrano una alla volta con un'icona ciascuna: "Registro stasera" (luna), "Si monta di notte" (ingranaggio), "Esce domattina" (sole)]
Stavolta però va diversamente. Io registro stasera. Poi lo do al mio editor, che lavora mentre dormo: taglia le pause, mette le grafiche, sistema colore e audio. Domattina lo riguardo, e se va bene lo pubblico.

[PIENO]
E l'editor non l'ho comprato: me lo sono costruito, con l'intelligenza artificiale. Se sei come me, lavori tutta la settimana e i progetti li porti avanti la sera o nel weekend, questo cambia le cose. Ti viene un'idea, la registri e il resto lo fa lui.

[SCHEDA – titolo: "Un editor *tutto mio*"]
Oggi ti faccio vedere come l'ho costruito, cosa devi installare e a cosa serve ogni pezzo. Niente di complicato: te lo spiego passo per passo, e alla fine potrai farlo anche tu.

[PIENO]
Partiamo.

---

## 2. L'idea (1:00 – 1:50)

[PIENO]
L'idea è semplicissima. Quando monti un video a mano fai sempre le stesse cose:
- tagli le pause e gli errori;
- metti una grafica quando nomini un'app o un numero;
- sistemi colore e volume.

Sono lavori ripetitivi, e i lavori ripetitivi li può fare un computer.

[SCHEDA – tavola con 4 righe che entrano una alla volta: "Taglia", "Grafiche", "Colore", "Audio"]
Il mio editor fa quattro cose:
1. **taglia** le pause e i pezzi venuti male;
2. **aggiunge le grafiche**, agganciate alle parole che dico: se dico "WhatsApp", compare WhatsApp;
3. **sistema il colore**;
4. **sistema l'audio**: voce pulita, musica sotto, effetti sonori.

[PIENO]
E lo fa sia in verticale, per i reel, sia in orizzontale, per YouTube.

---

## 3. Il cervello: Claude Code (1:40 – 2:40)

[SCHERMO – terminale con Claude Code aperto]
Il cuore di tutto è **Claude Code**. È un assistente di intelligenza artificiale che lavora dentro il computer: legge i file, li scrive, lancia i programmi. Gli spieghi cosa vuoi in italiano e lui scrive il codice.

[PIENO]
Io non ho scritto il codice riga per riga. Ho fatto il regista: "voglio che quando dico un numero compaia grande", "questo è troppo lento", "la grafica non deve mai coprirmi la faccia". E lui ha costruito.

[SCHEDA – tavola "La *troupe*": cinque nodi: Montatore, Regista, Motion designer, Fonico, Supervisore]
Gli ho anche dato una troupe, come in una vera produzione. Ogni membro è un assistente con un solo compito:
- il **montatore** decide i tagli;
- il **regista** decide cosa si vede su ogni frase;
- il **motion designer** costruisce le grafiche;
- il **fonico** sistema audio e colore;
- il **supervisore** controlla tutto e rimanda indietro quello che non va.

[PIENO]
Così il lavoro è più ordinato e gli errori si trovano prima.

---

## 4. Cosa installare (2:40 – 4:10)

[SCHEDA – titolo: "Cosa *installare*"; l'elenco si costruisce voce per voce]
Ora la parte pratica. Ti servono sei cose, tutte gratuite tranne Claude.

1. **Claude Code.** È il cervello, quello a cui parli. Serve un abbonamento Claude.
2. **ffmpeg.** È il coltellino svizzero del video: taglia, unisce, converte, mixa l'audio. Ogni programma di montaggio lo usa sotto il cofano.
3. **Python.** È il linguaggio con cui sono scritti i pezzi che lavorano sul video. Con Python installi anche:
   - **faster-whisper**, che trascrive quello che dici, parola per parola e con il tempo esatto di ogni parola;
   - **OpenCV**, che lavora sulle immagini: colore, zoom, e trova dov'è la tua faccia, così le grafiche non ci finiscono sopra.
4. **Node.js.** Fa girare il motore delle grafiche.
5. **three.js.** È la libreria che disegna le grafiche in 3D: il telefono, le finestre, le icone lucide.
6. **Playwright con Chromium.** È un browser invisibile. Le grafiche sono pagine web animate: Chromium le disegna fotogramma per fotogramma e le salva come immagini trasparenti.

[SCHERMO – terminale, i comandi compaiono uno alla volta]
Su Mac bastano pochi comandi:
- `brew install ffmpeg python node` installa i primi tre;
- `pip install faster-whisper opencv-python numpy` aggiunge i pezzi di Python;
- `npm install` e `npx playwright install chromium`, nella cartella delle grafiche, aggiungono il resto.

[PIENO]
Se non vuoi scriverli a mano, chiedi a Claude Code: "installami tutto quello che serve". Lo fa lui.

---

## 5. Come funziona, passo per passo (4:10 – 6:40)

[PIENO]
Adesso ti faccio vedere cosa succede quando gli do un video. Sono sei passaggi e si lanciano con un solo comando.

[SCHEDA – titolo: "Passo *1*: ascolta"; una riga di parole con i tempi]
**Uno: ascolta.** Estrae l'audio e Whisper lo trascrive. Il risultato è un elenco di parole, e per ognuna sa quando inizia e quando finisce, al centesimo di secondo. È la base di tutto: ogni grafica si aggancia a una parola.

[SCHEDA – titolo: "Passo *2*: taglia"; una linea del tempo con i buchi delle pause che si chiudono]
**Due: taglia.** Trova le pause e i pezzi da buttare e li toglie. Alle giunte mette dissolvenze di pochi millesimi, così l'audio non fa "clic".

[SCHERMO – il file delle scene, con le righe evidenziate]
**Tre: decide cosa mostrare.** Qui entra il regista. Scrive un file semplice, una specie di lista: "sulla parola *WhatsApp* apri il telefono con WhatsApp", "sulla parola *laser* mostra il titolo". Niente tempi a mano: basta la parola, il resto lo calcola da solo.

[SCHEDA – titolo: "Passo *4*: disegna"; tre icone: telefono, finestra, grafico]
**Quattro: disegna.** Il browser invisibile disegna tutte le grafiche, un fotogramma alla volta, su più finestre in parallelo per fare prima. Ho costruito una libreria con:
- più di 60 blocchi pronti: telefono con WhatsApp, Telegram, Gmail, finestre del computer, terminale, grafici, contatori, titoli;
- circa 140 icone.

Così per un video nuovo non si parte da zero: si sceglie.

[PIENO]
**Cinque: compone.** Prende il video, corregge il colore e mette le grafiche sopra. Decide anche come inquadrarti: a schermo intero quando parli, in un riquadro di lato quando c'è un dato da mostrare, in un riquadrino in angolo quando c'è un'app grande.

[SCHEDA – titolo: "Passo *6*: audio"; tre barre: Voce, Musica, Effetti]
**Sei: l'audio.** Pulisce la voce, mette la musica sotto e la abbassa da sola quando parlo. Aggiunge gli effetti sonori sui movimenti: il "whoosh" quando entra una finestra, il clic dei tasti. Poi porta tutto al volume giusto per YouTube.

---

## 5b. Un esempio vero (6:40 – 7:50)

[PIENO]
Facciamo un esempio concreto. Ho registrato un pezzo di quindici secondi in cui dico: "Oggi proveremo a fare il software per il nostro laser. Utilizzeremo Claude Code e lo comanderemo con la voce. Siete pronti? Prima però dobbiamo aprire WhatsApp e scrivere: ciao, come stai".

[SCHERMO – il girato grezzo, poi lo stesso pezzo montato, affiancati]
Questo è il girato com'era: pause, una partenza sbagliata, il colore un po' spento. E questo è quello che è uscito dall'editor.
- Su "il software per il nostro laser" il mio volto scivola in un riquadro di lato e compare il titolo, con la parola "laser" colorata.
- Su "Claude Code" si apre il terminale e si scrive il comando.
- Su "con la voce" arriva un microfono e le parole diventano testo.
- Su "siete pronti?" torno a schermo intero, perché lì non c'è niente da mostrare: conto solo io.
- Su "WhatsApp" si apre il telefono e si scrive davvero "Ciao, come stai?".

[PIENO]
Nessuna di queste grafiche l'ho posizionata a mano. Ho solo detto quale grafica volevo e su quale parola. Il resto, cioè quando entra, quanto dura, dove si mette per non coprirmi la faccia, l'ha calcolato il programma.

[SCHEDA – titolo: "Un *consiglio*"]
Un consiglio, se ci provi: quando registri, parla in modo chiaro e fai una piccola pausa tra le frasi. Le pause le taglia lui, ma lo aiutano a capire dove finisce una frase e dove inizia la successiva. E dì sempre i nomi delle app per intero: se dici "WhatsApp", lui sa che deve mostrarti WhatsApp.

---

## 6. Il controllo automatico (7:50 – 8:30)

[PIENO]
L'ultima cosa che ho aggiunto mi ha salvato più di una volta: **il controllo automatico**.

[SCHEDA – tavola con spunte verdi che si accendono: "Volume", "Voce su ogni parola", "Niente silenzi", "Faccia libera"]
Alla fine il programma riguarda il video da solo e controlla:
- che il volume sia giusto;
- che ci sia la voce su ogni parola;
- che non ci siano buchi di silenzio;
- che nessuna grafica mi copra la faccia.

[PIENO]
Una volta l'audio si interrompeva tre secondi prima della fine e non me n'ero accorto. Adesso lo trova in pochi secondi.

---

## 7. Quanto ci mette (8:30 – 9:15)

[SCHEDA – titolo: "Quanto ci *mette*"; due numeri che contano]
Per un pezzo da 15 secondi il computer impiega circa **due minuti** a fare tutto: grafiche, colore, audio e controllo.

[PIENO]
È più lento del tempo reale, quindi un video lungo come questo richiede un po' di tempo. Ma è proprio il punto: lo lancio stasera, lui lavora di notte, e io intanto dormo. Non devo stare ore sulla timeline.

[PIENO]
E lo stile resta sempre uguale: stessi colori, stesse animazioni, stessa qualità. Il canale ha un'identità riconoscibile, anche quando hai poco tempo.

---

## 8. Chiusura (9:15 – 10:00)

[PIENO]
Ricapitolando:
- **Claude Code** è il cervello;
- **ffmpeg** taglia e mixa;
- **Whisper** ascolta;
- **three.js** e il browser invisibile disegnano;
- **Python** mette tutto insieme e controlla.

[SCHEDA – titolo: "Prova *tu*"]
Non serve saper programmare: serve sapere cosa vuoi e spiegarlo bene. Il resto lo costruisce Claude Code.

[PIENO]
Questo video l'ho registrato sabato sera, dopo una settimana di lavoro, e se lo stai guardando vuol dire che domenica mattina era online. Se anche tu hai mille idee e poco tempo, ecco da dove partire.

[PIENO]
Se vuoi che faccia un video su un pezzo in particolare, come le grafiche o l'audio, scrivimelo nei commenti. Ci vediamo nel prossimo video. Buona domenica, ciao!

---

### Note per la registrazione

- **Il gancio:** registra davvero il sabato sera e dillo con naturalezza, senza leggere. Per il titolo YouTube, per esempio: "Registro sabato sera, pubblico domenica: il mio editor automatico".
- **Inquadrature:** le parti [PIENO] sono il 50% circa. Lì guarda in camera e parla tranquillo.
- **Durata:** se una sezione ti viene lunga, la prima da accorciare è la 5, che ha più dettagli tecnici.
- **Nomi corretti per la trascrizione:** Claude Code, ffmpeg, Python, Node.js, three.js, Playwright, Chromium, Whisper, OpenCV. Se Whisper li scrive male (per esempio "cloud code"), li sistema il montatore nella chiave `rename` del file delle scene.
