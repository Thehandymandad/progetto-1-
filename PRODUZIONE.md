# Produzione video: la troupe, passo per passo

Il video non lo fa più una sola persona in un colpo solo. Lo fa una troupe, e ogni ruolo ha un compito e un
documento da consegnare. **L'utente non deve toccare niente né scegliere niente**: ogni decisione la prende il
ruolo che ne è responsabile, e tra un passo e l'altro il **supervisore** controlla il lavoro. Se un passo non
supera il controllo, si rifà quel passo (al massimo 3 giri), non tutto il video. L'utente riceve il video finito.

I ruoli sono definiti in `.claude/agents/`: Claude Code li carica come sotto-agenti, anche sul Mac.

## Lo strumento: `editor_reel/` (la base giusta, data dall'utente)

Tutta la produzione passa dal motore in `editor_reel/` (vedi `editor_reel/README.md` e `editor_reel/LIBRERIA.md`):
- `./run.sh <clip> ` → trascrizione, tagli, `work/<clip>/parole.txt` (parole numerate con i tempi);
- `scenes/<clip>.json` → quali **blocchi** della libreria e su quali **parole** (tempi, split, colori, sottotitoli,
  effetti sonori si calcolano da soli);
- `./run.sh <clip> scenes/<clip>.json [reel|youtube]` → video finito in `editor_reel/out/`;
- `tools/prova.sh` → provino veloce di un file scene senza video.
Lo stile (sottotitoli Montserrat 900 con parola gialla, pannello scuro a griglia, oggetti 3D lucidi, telefono che sale
nel palco) è fisso: è quello dell'utente. Se un blocco che serve non esiste, il motion designer lo aggiunge alla
libreria (non lo fa "a mano" per un solo video).

## Il flusso veloce (stessa qualità, molto meno tempo)

Il primo video IMG_0728 ha richiesto più di un'ora e mezza, quasi tutta in passaggi in serie e controlli a mano. Da qui in avanti vale questo flusso:

| Passo | Chi | In parallelo con | Consegna |
|---|---|---|---|
| A | **Montatore**: controlla e corregge i tagli automatici di `run.sh` (≤ 10 minuti) | **Fonico-colorista**: misura il girato grezzo (HDR, rumori, bip) e scrive le chiavi `audio` e `grade` | `01_montaggio.md`, `plan.json` · `04_audio_colore.md` + le chiavi da mettere in `scenes.json` |
| B | **Regista**: scrive `scenes.json` **solo con i blocchi della libreria** seguendo `editor_reel/STILE.md`, lancia `./run.sh` e legge `work/<clip>/qc/` | – | `02_regia.md`, `scenes/<clip>.json`, primo render |
| C | **Supervisore**: guarda **solo** `qc.md`, `qc_foglio.jpg` e `qc_transizioni.jpg` (≤ 10 minuti). I ritocchi di parametri li applica il produttore direttamente, senza un nuovo giro della troupe | – | `05_revisione.md` |

- **`run.sh` è veloce e si controlla da solo.**
  - Le grafiche si disegnano su più pagine in parallelo e il compositing usa tutti i core: circa 110 s per 15 s di video, contro i 150 di prima.
  - Alla fine `tools/qc.py` controlla in pochi secondi durate, loudness, true peak, silenzio digitale, voce presente su ogni parola (trova i mix troncati) e volto coperto. Prepara anche i fogli contatto.
  - Un difetto bloccante lo segnala subito, quindi non serve guardare 435 fotogrammi a mano.
- **La libreria non si costruisce durante una produzione.** Se manca un blocco, il regista usa il più vicino che esiste e annota la mancanza in `02_regia.md`. Il motion designer lo aggiunge dopo la consegna, in un lavoro a parte.
- **Il motion designer entra in produzione solo se un blocco è rotto.**
- **Nessun giro completo per ritocchi.** Si rifà solo il passo che ha il difetto, e solo per un difetto bloccante.
- Ogni sotto-agente riceve un tempo massimo e un compito chiuso.

### Ruoli (i dettagli sono in `.claude/agents/`)

| # | Ruolo | Cosa fa |
|---|---|---|
| 1 | **Montatore** (`montatore`) | Trascrizione e tagli di `run.sh` (pause, errori, ripetizioni, nomi delle app in `rename`) |
| 2 | **Regista** (`regista`) | Frase per frase decide **cosa vede lo spettatore e perché**: volto PIENO, SCHEDA o SCHERMO (vedi `STILE.md`), con i blocchi della libreria |
| 3 | **Motion designer** (`motion-designer`) | Fuori dalle produzioni: nuovi blocchi e correzioni della libreria e del motore |
| 4 | **Fonico e colorista** (`fonico-colorista`) | Voce, base in ducking, effetti, colore: -14/-15 LUFS, niente click |
| 5 | **Supervisore** (`supervisore`) | Controlla il render su `qc.md` e sui fogli contatto, contro lo storyboard e le regole |

## Regole che valgono per tutti

1. **Ogni animazione deve avere un senso.** Mostra quello che la persona sta dicendo in quel momento, in modo
   che chi guarda senza audio capisca. Se non illustra la frase, non c'è.
2. **Una cosa alla volta.** Un solo punto di attenzione per inquadratura. Niente oggetti decorativi a caso.
3. **Lo stile è quello di `editor_reel/`** (il reel "WhatsApp → Claude → Excel" dell'utente): materiali spessi e
   lucidi, palco scuro con griglia e bordo nel colore della scena, entrate con molla, fluttuazione leggera,
   sottotitoli parola per parola. Il riferimento in `motion_graphic_style_references/` resta come ispirazione.
4. **Mai nulla sul volto.** Reel 9:16: il pannello sale dal basso e il volto sale sopra. YouTube 16:9: tre
   inquadrature (volto PIENO, SCHEDA, SCHERMO) descritte in `editor_reel/STILE.md`, con animazioni e UI **solo
   quando servono** e il volto a schermo intero spesso. Badge e reazioni solo a lato del volto.
5. **Le finestre si vedono sempre intere**: in ogni inquadratura, anche durante zoom e push della camera, tutti e
   quattro i bordi di ogni UI (angoli arrotondati, spessore e ombra compresi) restano dentro il riquadro, con almeno
   40 px di margine. Per questo le UI si disegnano piccole e si avvicina la camera, mai il contrario.
6. **Le UI devono sembrare vere**: WhatsApp sembra WhatsApp, Claude sembra Claude, Excel sembra Excel (ricostruzioni
   in stile, glifi stilizzati, mai loghi ufficiali). Il testo che lo spettatore deve leggere è grande (≥ 36 px sul
   fotogramma finale); i dettagli d'atmosfera possono essere piccoli come nel telefono dell'utente.
7. Il lavoro si salva sempre in git: clip, trascrizioni, documenti di ogni passo e video finali.

## Come si lancia

Si dice a Claude Code: "Produci `<clip>`". Claude fa da **produttore** e segue il flusso veloce qui sopra: montatore e
fonico in parallelo, poi il regista, poi `run.sh` con il controllo automatico e un supervisore breve sui fogli contatto.
I ritocchi di parametri li applica direttamente. Alla fine consegna all'utente il video finito con un breve resoconto.
Nessuna domanda all'utente: i dubbi li risolve il ruolo responsabile (il regista per il racconto, nomi e testi; il
montatore per i tagli; il fonico per audio e colore).
