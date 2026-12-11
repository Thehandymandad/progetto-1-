# 03 - Styleframe: IMG_0695

Formato Reel 1080×1920: grafica nel riquadro alto 1080×960, linea arancio #FF9A4A sulla giuntura (y 960), volto
sotto preso dal fotogramma corrispondente di `01_montaggio.mp4` con il reinquadramento dello storyboard (scala 1,00
= sorgente y 360–1320; scala 1,08 = sorgente x 40–1040, y 431–1320). Didascalie Inter Display 600, 52 px, nella banda
y 850–940, spente durante le due citazioni. Foglio d'insieme: `foglio.png`.

Sorgenti in `src/` (riusabili per l'animazione): `index.html?shot=N`, `lib/ui.js` (disegno delle UI: WhatsApp,
Claude, Excel, scintilla, neon), `lib/stage.js` (palco three.js: finestre spesse con bordo smussato lucido, ombra
morbida e pozza di luce calda; icone squircle portate da `pipeline/hf_template/stage3d.js`; scintilla; filo neon;
polvere), `shots.js` (stato di ogni battuta), `shoot.cjs` (foto con Playwright: `node shoot.cjs [n…] [--sheet]`).

## I fotogrammi

| File | Battuta | Istante | Cosa mostra |
|---|---|---|---|
| `01_apri_whatsapp.png` | 1 "Apri WhatsApp e scrivi:" | 1,45 s | Chat appena aperta (780×760), icona WhatsApp 96 px agganciata all'angolo in alto a sinistra. Intestazione #008069 con freccia, avatar terracotta con scintilla bianca, "Claude"; sfondo #EFEAE2 con i disegnini; barra con "Messaggio" attenuato, cursore verde, tasto verde col microfono. Volto 1,00. |
| `02_io_sono_luca.png` | 2 "Io sono Luca." | 3,15 s | Camera avvicinata (×1,25) sulla barra di scrittura: "Io sono Luca." scritto, cursore verde, il tasto è passato alla freccia di invio, la fotocamera nel campo sparisce come nell'app vera. Nessuna didascalia. Volto 1,08. |
| `03_fatto_spunte_blu.png` | 3 "Poi, una volta fatto," | 4,35 s | Finestra intera, bolla #D9FDD3 "Io sono Luca." con 9:41 e spunte blu #53BDEB nel pop (×1,18). Didascalia con "fatto," in blu. Push lentissimo (×1,03). |
| `04_apri_claude.png` | 4 "apri Claude e scrivi:" | 5,65 s | Finestra Claude crema #FAF9F5 (icona terracotta agganciata): "Claude" in serif, scintilla arancio, "Come posso aiutarti oggi?" in serif 48 px, box bianco con "Scrivi a Claude…" attenuato, cursore, tasto arancio spento. A sinistra WhatsApp parcheggiata (0,5×, ruotata 8°, scurita) per metà fuori campo. |
| `05_vieni_qui_con_me.png` | 5 "Ciao, adesso vieni qui con me." | 8,12 s | Dopo l'invio: bolla beige #F0EEE6 "Ciao, adesso vieni qui / con me." in alto a destra, sotto a sinistra solo la scintilla che pulsa con un alone tenue, box ridotto "Rispondi a Claude…". Nessuna risposta scritta. Nessuna didascalia. Volto 1,08. |
| `06_ora_vedrai_whatsapp.png` | 6 "Ora vedrai che WhatsApp" | 9,50 s | WhatsApp tornata al centro; contorno al neon arancio appena chiuso attorno alla bolla, la scintilla (56 px) ferma al centro del lato basso del contorno, dove nascerà il filo. |
| `07_climax_excel.png` | 7 "si collega direttamente ad Excel." | 11,40 s | La riga appena compilata: in alto la striscia WhatsApp (intestazione + bolla con il contorno neon al 70%, secondario), filo neon verticale di ~200 px con la scintilla a metà, sotto Excel (y 462–830): barra verde #107C41 "Messaggi WhatsApp.xlsx", colonne A/B, righe 1–4, riga 1 "Ora"/"Messaggio" in grassetto, riga 2 "9:41" e "Io sono Luca." con lampo verde chiaro, B2 col bordo di selezione verde e quadratino, intestazioni B e 2 evidenziate come in Excel. Didascalia "ad Excel." in verde. |
| `00_extra_icona_whatsapp.png` | (extra, battuta 1) | 0,30 s | Non richiesto: l'icona WhatsApp 3D da 300 px sul palco, per approvare il materiale delle icone prima di animare. |

## Scostamenti piccoli dallo storyboard (per far stare le cose)

- **Bolla WhatsApp**: con il testo a 44 px più "9:41" e spunte sulla stessa riga serve una bolla di ~456 px, quindi va
  da x ~440 a 896 (non 470–900). Nella finestra intera l'ho alzata di ~20 px (y ~558–654) per lasciare posto alla
  scintilla sotto il contorno senza coprire la barra di scrittura.
- **Striscia WhatsApp nel climax**: y 34–278 invece di 20–240. Con intestazione 110 px + bolla + contorno neon,
  220 px non bastavano (la bolla veniva tagliata), e a y 20 l'icona agganciata usciva dal bordo alto.
- **Excel**: per stare in 840×430 con il bordo di 10 px, righe da 62 px (non 65), barra del titolo 58, colonne
  56 + 196 + 568. "9:41" in A2 è **allineato a destra**, come fa Excel con un orario; se il regista lo vuole a
  sinistra è una riga.
- **Battuta 2**: il push ×1,25 "centrato sulla barra" l'ho centrato davvero sulla barra (camera y 715): l'intestazione
  esce di quadro, il bordo basso della finestra resta visibile e la grafica non entra nella banda delle didascalie.
- Ho aggiunto i dettagli veri delle app che non sono testo: icone videochiamata/telefono/⋮ nell'intestazione
  WhatsApp, faccina, graffetta e fotocamera nel campo; menu e "nuova chat" nella barra di Claude, "+" nel box; il
  triangolino d'angolo di Excel. Nessun testo inventato.

## Dubbi per il regista

1. **Distintivo della scintilla su WhatsApp (battuta 6, 8,43–9,03)**: a (860, 105) cade proprio sopra l'icona ⋮
   dell'intestazione. Proposte: posarla accanto al nome "Claude" (x ~ 520), oppure togliere l'icona ⋮.
   Non è nello styleframe (a 9,50 la scintilla è già scesa sulla bolla).
2. **Contorno neon nel climax**: lo storyboard dice che il filo parte "dal contorno della bolla" ma lo schema del
   climax non lo disegna. L'ho tenuto acceso (il filo nasce da lì). Va bene, o va spento quando parte il filo?
3. **La mano nel climax**: a 11,40 s la mano di Luca entra nel riquadro del volto sul lato destro (lo storyboard
   la dava fuori inquadratura). Non è un problema di grafica, ma va saputo: con la scala 1,08 si vedrebbe meno.
4. **"Si scurisce al 60%"** per la finestra parcheggiata: l'ho letto come velo scuro al 68% (resta leggibile la
   bolla ma non compete). Da confermare.
5. **Frame 0**: l'extra `00_` mostra l'icona da 300 px; il palco scuro è molto vuoto attorno. È quello che dice lo
   storyboard (una cosa sola), ma conviene che il regista lo veda prima dell'animazione.

## Cosa non è ancora reso bene

- Lo **spessore** delle finestre si legge come un bordo lucido smussato di ~10 px attorno alla faccia (perla, con
  luce calda sotto), non come un fianco visto di scorcio: con la camera frontale e il galleggio di ±2° il fianco
  vero non si vede. In animazione, col galleggio e i pan, il riflesso sul bordo si muoverà e aiuterà.
- L'**ombra morbida** sul palco quasi nero si vede poco; quello che stacca le finestre dal fondo è la pozza di luce
  arancio dietro e sotto.
- La **scintilla di Claude** è un'approssimazione disegnata (12 raggi arrotondati), non il logo vettoriale ufficiale.
- I **disegnini** di WhatsApp sono un motivo semplificato (note, nuvole, stelle, fotocamere, fumetti, faccine), tenue
  come nell'app ma non identico.
- Font: Inter per le UI di WhatsApp ed Excel (l'app vera usa Roboto/SF e Segoe/Aptos), Source Serif 4 al posto del
  serif di Claude.

## Secondo giro (revisione `05_revisione_styleframe.md` + risposte del regista), 2026-12-11

Rifatti 00–07 e `foglio.png`. Una riga per correzione:

| # | Fatto | Come |
|---|---|---|
| C1 | sì | Excel x 120–960, **y 462–830**, righe **1–4** (titolo 58 + intestazioni 38 + 4×62 dentro il bordo da 10); icona Excel agganciata più in basso di conseguenza. Il filo va dal lato basso del contorno (y ≈ 264) al bordo di Excel (462): **≈ 200 px**. Per l'animazione: la copia scende scalata a 0,6 e torna a 1,0 mentre diventa la riga 2. Riga 5 tolta (accettato dal produttore). |
| C2 | sì | Scintilla del climax **72 px** disegnata **sopra** il filo; il filo si **interrompe** sotto di lei. Raggi #D97757 con centro caldo #FFB27A, bagliore #FF9A4A radiale di raggio 90 px al 50% (fusione normale, non additiva). Unico scarto: l'interruzione ha raggio **28 px** invece di 20, perché con 20 il filo si vedeva passare tra i raggi lunghi (che arrivano a 36 px). |
| C3 | sì, come deciso dal produttore/regista | Contorno **acceso** ma al **70% del bagliore** (alone al 49%, tratto più sottile 4,2 px, anima più calda e meno bianca): nello styleframe 07 è chiaramente secondario rispetto alla riga 2 di Excel. Non al 40% del supervisore. |
| C4 | sì | Logo WhatsApp rifatto (`drawWALogo` in `lib/stage.js`): anello + **codina a cuneo corto** (base sull'anello tra 215° e 245°, punta a (−0,95 R, +1,0 R), stesso spessore del tratto, punta arrotondata dal giunto tondo), cornetta più grande e centrata, glifo intero centrato nello squircle. |
| C5 | sì | Riflesso che passa: banda **18%** del lato, sfumata, fusione normale con picco ~55% di bianco (mai bruciato); a riposo resta solo una lucentezza morbida in alto (come chiesto dal regista). In 00 il riflesso è nel terzo destro, non sopra il glifo; nelle icone agganciate (01–07) è a riposo. Fianchi pieni: WhatsApp #0E7A3E → #0A5C2F, Claude #A9502F, Excel #0B5A2F (emissivo, non vira al grigio). Un solo contorno (tolto lo scuro in basso), superellisse n = 5 più fitta. Ombra sotto rgba(0,0,0,.55) sfocata, 14 px più in basso; per l'icona grande del frame 0 anche la pozza di luce arancio calda sotto (punto 5 del regista). Claude: scintilla al **55%** del lato, senza disco. Excel: stesso fianco e stesso riflesso delle altre. |
| C6 | sì | `drawSpark` rifatta: 12 raggi che alternano **1,00 / 0,70** (±8%), **assottigliati** da 0,16 r a 0,09 r con punta tonda, angoli ±4°, **niente disco centrale**. È lo **stesso disegno ovunque**: icona Claude, avatar WhatsApp, finestra di Claude (saluto e scintilla che pulsa), scintilla che viaggia / testa del filo (lì con il centro caldo). |
| C7 | sì | Ogni finestra ha: **fianco inferiore di 11 px** (finta estrusione) sfumato #E9DFD3 → #B98A66 con il filo arancio #FF9A4A al 35% sullo spigolo; **filo speculare** 2 px bianco al 90% sullo spigolo alto che sfuma verso gli angoli; linea rgba(0,0,0,.12) da 1 px tra cornice e faccia; **ombra di contatto** ellittica rgba(0,0,0,.55), larga il 90%, sfocata 50 px, 30 px più in basso (oltre alla pozza calda). Il fianco della finestra parcheggiata prende lo stesso velo scuro. Misurato: nessun pixel chiaro della grafica sotto y 844 in nessun fotogramma; la banda 850–940 ai lati resta al livello del fondo (luminanza media 11–17). |
| C8 | sì | Zoom ×1,25 con camera **[540, 556]** invece di 541: con 541 restava una striscia verde dell'intestazione in cima (sembrava un errore). Barra di scrittura a y ≈ 725, bordo basso della finestra (fianco compreso) a y ≈ 812, sopra solo i disegnini. Nota: lo storyboard aggiornato dal regista dice ancora "camera y ≈ 715"; ho seguito il supervisore come indicato dal produttore. |
| C9 | sì | Doppia spunta **44 px**, tratto **3,5 px**, **8 px** dopo "9:41" (ora a 34 px, come da elenco oggetti); pop a ×1,18 nell'istante scelto. Push ×1,08 con camera **(575, 488)** invece di (585, 490): con 585 l'icona agganciata usciva a sinistra e in alto. Intestazione e icona in quadro (5 px dal bordo alto), bordo basso a y ≈ 836. |
| C10 | sì | Scintilla di 06 **64 px** con bagliore #FF9A4A radiale di raggio 64 px (2× il raggio) al 45%; bolla e contorno alzati di altri 14 px (bolla y ≈ 544–640): tra scintilla e campo "Messaggio" restano più di 7 px. |
| C11 | sì | Il contorno segue la **sagoma della bolla con la codina**, a 8 px, raggio d'angolo 16 + 8 (stessa funzione `bubblePath` della bolla, allargata). |
| Regista, punto 1 | non visibile negli styleframe | La scintilla che entra nell'avatar terracotta (8,43–9,03) cade fuori dagli istanti fotografati: a 9,50 è già uscita e l'avatar è tornato normale. Si fa in animazione. |
| Regista, punto 5 | sì | Frame 0: riflesso solo di passaggio e morbido, pozza di luce arancio e ombra sotto l'icona. |

Altri ritocchi di questo giro: l'icona agganciata sta 24 px più in basso rispetto al primo giro (centro a 48 px dal bordo alto della faccia), così non viene tagliata nelle inquadrature avvicinate (03) né nella striscia del climax; le icone agganciate non hanno più pozza/alone propri (facevano macchie arancio sul bordo sinistro). Ho provato una maschera CSS per tenere la banda delle didascalie pulita, ma creava un gradino visibile nel fondo: tolta, la banda è pulita già così (misurato).
