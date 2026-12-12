# IMG_0728: consegna

Finale: `output/youtube/IMG_0728/IMG_0728_youtube_v3_finale.mp4` (1920x1080, 14,5 s, -14,9 LUFS, TP -2,9 dBTP).

- Giro 1: respinto (5,5). Grafiche del palco sopra il volto durante l'entrata del pannello; mix troncato negli ultimi ~3 s (voce e musica).
- Giro 2: approvato (8,5). Con due ritocchi facoltativi R1 e R2.
- v3: applicati R1 (`outLead` 0.08 su voice_command) e R2 (traiettoria delle pastiglie in `voice_command.js`).
  - `prova_tutto.sh`: 40/40 senza errori.
  - Controllo mirato (`06_controllo_v3.jpg`):
    - tra 6,40 e 6,60 s nessuna pastiglia copre il comando;
    - il pannello è vuoto a 7,43 s;
    - il volto è pieno a 7,83 s;
    - la prima emoji compare a 7,67 s.
  - Fuori da 6,3-8,0 s la differenza media dal v2 è al massimo 0,41/255.
  - Audio: -14,9 LUFS.
