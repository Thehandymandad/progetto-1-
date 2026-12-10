"""SRT per l'upload su YouTube (sottotitoli non bruciati nel 16:9) dalle parole sulla timeline di output.
Stile "natural-sentence": 4-7 parole, si spezza su punteggiatura e pause.
Uso: python3 -I pipeline/make_srt.py edit/words_output_youtube.json output/youtube/YouTube_16x9_v01.srt"""
import json, re, sys

def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

words = json.load(open(sys.argv[1])); cues, cur = [], []
for i, w in enumerate(words):
    cur.append(w); nxt = words[i + 1] if i + 1 < len(words) else None
    if not nxt or len(cur) >= 7 or (len(cur) >= 2 and re.search(r"[.,!?;:]$", w["text"])) or nxt["start"] - w["end"] > 0.4:
        cues.append(cur); cur = []
with open(sys.argv[2], "w") as f:
    for n, c in enumerate(cues, 1):
        end = c[-1]["end"] + 0.15
        if n < len(cues):
            end = min(end, cues[n][0]["start"] - 0.01)  # nessuna sovrapposizione tra cue
        f.write(f"{n}\n{ts(c[0]['start'])} --> {ts(end)}\n{' '.join(x['text'] for x in c)}\n\n")
print("ok:", sys.argv[2], len(cues), "cue")
