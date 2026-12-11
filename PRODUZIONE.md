# Produzione video: la troupe, passo per passo

Il video non lo fa più una sola persona in un colpo solo. Lo fa una troupe, e ogni ruolo ha un compito e un
documento da consegnare. **L'utente non deve toccare niente né scegliere niente**: ogni decisione la prende il
ruolo che ne è responsabile, e tra un passo e l'altro il **supervisore** controlla il lavoro. Se un passo non
supera il controllo, si rifà quel passo (al massimo 3 giri), non tutto il video. L'utente riceve il video finito.

I ruoli sono definiti in `.claude/agents/`: Claude Code li carica come sotto-agenti, anche sul Mac.

| # | Ruolo | Cosa fa | Consegna (in `edit/<clip>/produzione/`) | Controllo |
|---|---|---|---|---|
| 1 | **Montatore** (`montatore`) | Sceglie le parti buone, toglie pause, errori e ripetizioni, decide il ritmo dei tagli | `01_montaggio.md` + `edl.json` + anteprima `01_montaggio.mp4` | supervisore |
| 2 | **Regista** (`regista`) | Capisce cosa si vuole comunicare e decide, frase per frase, **cosa vede lo spettatore e perché** | `02_regia.md` (storyboard) | supervisore |
| 3 | **Motion designer** (`motion-designer`) | Disegna i fotogrammi chiave (styleframe) di ogni scena, poi li anima | `03_styleframe/*.png`, poi la composizione HyperFrames | supervisore sugli styleframe, poi sull'animazione |
| 4 | **Fonico e colorista** (`fonico-colorista`) | Audio pulito a -14 LUFS, voce chiara, colore del girato | `04_audio_colore.md` | supervisore |
| 5 | **Supervisore** (`supervisore`) | Controlla ogni scena contro lo storyboard e le regole; respinge ciò che non va | `05_revisione.md` con voto e correzioni | il produttore consegna all'utente |

## Regole che valgono per tutti

1. **Ogni animazione deve avere un senso.** Mostra quello che la persona sta dicendo in quel momento, in modo
   che chi guarda senza audio capisca. Se non illustra la frase, non c'è.
2. **Una cosa alla volta.** Un solo punto di attenzione per inquadratura. Niente oggetti decorativi a caso.
3. **Il riferimento** (primi 40 s di youtu.be/Hs9pXtXYvVs, fotogrammi in `motion_graphic_style_references/`
   e nella descrizione `readme_motion_style.txt`) dà lo **stile**: materiali spessi e lucidi, luce calda, palco
   scuro, movimenti morbidi con molle. **Non** dà il contenuto: tunnel, giri a 360°, tasti 3D si usano solo se
   la regia li giustifica con la frase.
4. **Mai nulla sul volto.** Reel 9:16: schermo diviso, grafica sopra e chi parla sotto. YouTube 16:9: grafica di
   lato o sotto, a tutto schermo solo se è troppo grande.
5. **Le finestre si vedono sempre intere**: in ogni inquadratura, anche durante zoom e push della camera, tutti e
   quattro i bordi di ogni UI (angoli arrotondati, spessore e ombra compresi) restano dentro il riquadro, con almeno
   40 px di margine. Per questo le UI si disegnano piccole e si avvicina la camera, mai il contrario.
6. **Le UI devono sembrare vere**: WhatsApp sembra WhatsApp, Claude sembra Claude, Excel sembra Excel. Testi
   leggibili su telefono (minimo 40 px nel Reel).
7. Il lavoro si salva sempre in git: clip, trascrizioni, documenti di ogni passo e video finali.

## Come si lancia

Si dice a Claude Code: "Produci `<clip>`". Claude fa da **produttore**: lancia un ruolo alla volta, fa controllare
ogni consegna al supervisore, rimanda indietro ciò che non passa e alla fine consegna all'utente il video finito
con un breve resoconto. Nessuna domanda all'utente: i dubbi li risolve il ruolo responsabile (il regista per il
racconto, nomi e testi; il montatore per i tagli; il motion designer per l'aspetto).
