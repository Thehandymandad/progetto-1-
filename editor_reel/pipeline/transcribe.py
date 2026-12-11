# Trascrizione con timestamp parola per parola (faster-whisper).
# Uso: python3 pipeline/transcribe.py work/a.wav work/words.tsv [modello]
import sys, wave, numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "small"   # "medium" o "large-v3" se hai GPU
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel(model, device="auto", compute_type="int8")
segs, _ = m.transcribe(a, language="it", word_timestamps=True, beam_size=5)
with open(out, "w") as f:
    for s in segs:
        for x in s.words:
            f.write(f"{x.start:.2f}\t{x.end:.2f}\t{x.word.strip()}\n")
