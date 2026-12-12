# Stile delle animazioni per YouTube

Questa guida dice **come** usare icone e UI della libreria. Le icone, le UI e i colori restano i nostri; cambia il modo di metterli in scena.

Riferimento indicato dall'utente: un video YouTube italiano di 15 minuti in cui un divulgatore AI confronta tre modelli. L'ho analizzato dalle 96 miniature (una ogni ~10 s) e dalla trascrizione. Non copiamo nulla di quel video: niente marchi, persone o grafiche. Prendiamo solo la grammatica.

Richiesta dell'utente, che vale come regola: **il volto a schermo intero deve esserci spesso. Animazioni e UI entrano solo quando servono, e il video deve risultare dinamico.**

## 1. Le tre inquadrature

Il riferimento alterna di continuo tre inquadrature. Noi ne usiamo tre, e la prima è quella di base.

| Modo | Cosa si vede | Quando |
|---|---|---|
| **PIENO** | Volto a tutto schermo, solo didascalie. Per dare ritmo: leggeri punch-in (zoom 1.0 → 1.12) sulle parole forti, alternati da un taglio all'altro. | Apertura, opinioni, emozioni, battute, frasi di collegamento, chiusura. Tutto ciò che non ha un dato o un oggetto da mostrare. |
| **SCHEDA** | Sfondo scuro caldo (marrone-nero con vignetta, griglia appena visibile). Il volto sta in una **scheda verticale** con angoli arrotondati (circa 26% della larghezza), bordo sottile e **alone caldo** del colore d'accento, centrata in verticale e appoggiata a **sinistra o a destra**. Nel resto dello schermo c'è la grafica. | Dati, numeri, confronti, elenchi, concetti, titoli di capitolo. |
| **SCHERMO** | Un'UI o una schermata (terminale, telefono, sito, foglio, finestra) a **tutto schermo o quasi**. Il volto resta in una **schedina** (circa 16%) nell'angolo in basso a destra, con lo stesso bordo e lo stesso alone. | Quando si mostra un'app o un risultato: "apriamo WhatsApp", "questo è il risultato". |

**Passaggi:** la scheda del volto non salta mai, si **trasforma**. In circa 0,5 s di ease-in-out passa da tutto schermo a scheda, da scheda a schedina, o da sinistra a destra. Lo sfondo scuro entra in dissolvenza insieme. È questo movimento continuo che dà dinamismo senza stacchi bruschi.

**Lato della scheda:** cambia a ogni nuovo argomento (sinistra → destra → sinistra). Dentro lo stesso argomento resta fermo e cambia solo la grafica.

## 2. Come entra la grafica (SCHEDA)

- **Segue la frase parola per parola.** Ogni numero detto diventa un numero grande; ogni confronto diventa barre; ogni domanda o capitolo diventa un titolo. Se nella frase non c'è niente da mostrare, si torna a PIENO.
- **Si costruisce a strati.** La stessa tavola resta in scena per 10-30 s e si arricchisce. Prima il titolo, poi la prima barra, poi la seconda con il suo valore, poi l'evidenziazione del vincitore. Non si cambia tavola a ogni frase: si aggiunge.
- **Gerarchia fissa della tavola:**
  1. **occhiello** piccolo in maiuscoletto grigio ("ESPERIMENTO 1 DI 5", "IL MODELLO"), a volte con un puntino d'accento;
  2. **titolo** grande e corto in bianco caldo, con **una sola parola nel colore d'accento** ("Tempi e **costi**", "Il **confronto**", "Le **scartoffie**", "La vera **domanda**");
  3. **contenuto**: numero gigante (1,1T, 400+, 5×) con didascalia piccola; barre orizzontali sottili con etichetta a sinistra e valore a destra; griglia di quadratini (waffle) dove una parte si accende; 2-3 colonne di confronto; diagramma a nodi (una scatola collegata a tre); elenco con date.
  4. **nota** in basso, piccola e grigia (fonte o dettaglio).
- **Palette:** fondo scuro caldo; testo bianco caldo e grigi; **un solo accento** (nel riferimento è rosso-arancio). Le nostre icone 3D e i nostri colori di marca si usano dentro questa sobrietà: un'icona per tavola al massimo, piccola, accanto al titolo o al nodo.
- **Tipografia:** sans pesante per titoli e numeri, mono piccolo per etichette e dati, e ogni tanto un **corsivo serif** per la seconda metà di un titolo ("Un documento entra. *Un dato esce.*").
- **Movimento:**
  - testi che salgono di pochi pixel in dissolvenza, sfalsati di 60-100 ms;
  - barre che crescono da sinistra con ease-out;
  - numeri che contano fino al valore;
  - evidenziatore che passa sotto una parola.
  - Niente rimbalzi vistosi, rotazioni 3D forti o oggetti che volano.
- **Spazio:** tanta aria. La grafica occupa al massimo ~60% dello schermo; UI piccole con bordi sempre interi.

## 3. Momenti speciali (pochi per video)

- **Parola-impatto:** una parola a tutto schermo nel colore d'accento ("AGISCE.") con lieve glitch o bagliore. Il volto va nella schedina d'angolo. Dura 1-1,5 s.
- **Titolo-cinema:** nome di un prodotto in grande, con bagliore e sottotitolo in corsivo. Il volto va nella schedina.
- **Capitolo chiaro:** per staccare una sezione, fondo crema con testi scuri e accento, stessa grammatica.

## 4. Sottotitoli

**Su YouTube niente sottotitoli**, per richiesta dell'utente: contano solo i testi delle grafiche (tavole, titoli, UI). Il motore li spegne da solo nel formato youtube; si riaccendono solo per un video specifico con `"captions": {"show": true}`. Nel reel restano.

## 5. Regole della troupe che restano

- Mai grafica sopra il volto.
- UI piccole con bordi interi anche negli zoom.
- Icone stilizzate, non loghi ufficiali.

**Ritmo indicativo per un pezzo da 15-60 s:** circa metà del tempo a PIENO e metà tra SCHEDA e SCHERMO, cambiando inquadratura ogni 3-8 s. Lo stesso modo non dura mai più di ~10 s se non entra niente di nuovo.
