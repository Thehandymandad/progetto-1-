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
| `07_climax_excel.png` | 7 "si collega direttamente ad Excel." | 11,40 s | La riga appena compilata: in alto la striscia WhatsApp (intestazione + bolla con il contorno neon), filo neon verticale con la scintilla a metà, sotto Excel: barra verde #107C41 "Messaggi WhatsApp.xlsx", colonne A/B, righe 1–5, riga 1 "Ora"/"Messaggio" in grassetto, riga 2 "9:41" e "Io sono Luca." con lampo verde chiaro, B2 col bordo di selezione verde e quadratino, intestazioni B e 2 evidenziate come in Excel. Didascalia "ad Excel." in verde. |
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
