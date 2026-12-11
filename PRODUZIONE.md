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

| # | Ruolo | Cosa fa | Consegna (in `edit/<clip>/produzione/`) | Controllo |
|---|---|---|---|---|
| 1 | **Montatore** (`montatore`) | Controlla trascrizione e tagli di `run.sh` (pause, errori, ripetizioni, nomi delle app in `rename`), corregge `plan.json` se serve | `01_montaggio.md` + `work/<clip>/plan.json` + `parole.txt` | supervisore |
| 2 | **Regista** (`regista`) | Capisce cosa si vuole comunicare e decide, frase per frase, **cosa vede lo spettatore e perché**, scegliendo i blocchi dalla libreria | `02_regia.md` (storyboard) + `editor_reel/scenes/<clip>.json` | supervisore |
| 3 | **Motion designer** (`motion-designer`) | Rifinisce le scene (parametri, testi delle UI), crea nella libreria i blocchi mancanti, fa il provino | `03_provino/foglio.jpg` (da `tools/prova.sh` o render a fotogrammi) | supervisore sul provino, poi sul render |
| 4 | **Fonico e colorista** (`fonico-colorista`) | Controlla mix (voce, base in ducking, effetti) e colore di `run.sh`: -14/-15 LUFS, niente click | `04_audio_colore.md` | supervisore |
| 5 | **Supervisore** (`supervisore`) | Controlla ogni scena contro lo storyboard e le regole; respinge ciò che non va | `05_revisione.md` con voto e correzioni | il produttore consegna all'utente |

## Regole che valgono per tutti

1. **Ogni animazione deve avere un senso.** Mostra quello che la persona sta dicendo in quel momento, in modo
   che chi guarda senza audio capisca. Se non illustra la frase, non c'è.
2. **Una cosa alla volta.** Un solo punto di attenzione per inquadratura. Niente oggetti decorativi a caso.
3. **Lo stile è quello di `editor_reel/`** (il reel "WhatsApp → Claude → Excel" dell'utente): materiali spessi e
   lucidi, palco scuro con griglia e bordo nel colore della scena, entrate con molla, fluttuazione leggera,
   sottotitoli parola per parola. Il riferimento in `motion_graphic_style_references/` resta come ispirazione.
4. **Mai nulla sul volto.** Reel 9:16: il pannello sale dal basso e il volto sale sopra. YouTube 16:9: il pannello
   entra da sinistra e il volto scorre a destra. Badge e reazioni solo a lato del volto.
5. **Le finestre si vedono sempre intere**: in ogni inquadratura, anche durante zoom e push della camera, tutti e
   quattro i bordi di ogni UI (angoli arrotondati, spessore e ombra compresi) restano dentro il riquadro, con almeno
   40 px di margine. Per questo le UI si disegnano piccole e si avvicina la camera, mai il contrario.
6. **Le UI devono sembrare vere**: WhatsApp sembra WhatsApp, Claude sembra Claude, Excel sembra Excel (ricostruzioni
   in stile, glifi stilizzati, mai loghi ufficiali). Il testo che lo spettatore deve leggere è grande (≥ 36 px sul
   fotogramma finale); i dettagli d'atmosfera possono essere piccoli come nel telefono dell'utente.
7. Il lavoro si salva sempre in git: clip, trascrizioni, documenti di ogni passo e video finali.

## Come si lancia

Si dice a Claude Code: "Produci `<clip>`". Claude fa da **produttore**: lancia un ruolo alla volta, fa controllare
ogni consegna al supervisore, rimanda indietro ciò che non passa e alla fine consegna all'utente il video finito
con un breve resoconto. Nessuna domanda all'utente: i dubbi li risolve il ruolo responsabile (il regista per il
racconto, nomi e testi; il montatore per i tagli; il motion designer per l'aspetto).
