## Session 1 — 2026-12-10

**Strategy:** pipeline automatica su clip di TEST (il girato reale non era nel repo). Taglio di silenzi e intercalari da
trascrizione Whisper locale; base graded e normalizzata; YouTube 16:9 con lower thirds e 4 scene grafiche 3D con il girato
in card; Reel 9:16 con hook a frame 0, sottotitoli bouncy parola per parola e 10 varianti A/B.
**Decisions:** Whisper locale invece di ElevenLabs Scribe (scelta dell'utente); soglia taglio 0,45 s YouTube, 0,22–0,30 s Reel;
"priorità / max 3 al giorno" unito nella scena 02 (troppo denso per un lower third separato); card del Reel a scala 0,5 in basso
per non coprire il viso con i sottotitoli; drop shadow 3D proiettata su un piano dietro l'icona (il piano a terra si vedeva di taglio).
**Reasoning log:** reframing alternato a ogni taglio per nascondere i jump cut; uscite delle card 0,6 s prima del ritorno camera.
**Outstanding:** stile definitivo dal video YouTube di riferimento dell'utente; girato reale; correzioni ASR ("time"→"timer",
"raddupeato"→"raddoppiato") sono specifiche della clip di test in auto_cut.py CORRECTIONS.
