# Calcola i tagli (via le pause) dai timestamp delle parole e rimappa i tempi sul video tagliato.
# Uso: python3 pipeline/plan.py work/words.tsv work/a.wav work/plan.json
import sys, json, subprocess, re
words_tsv, wav, out = sys.argv[1:4]
PAD = 0.07          # margine prima/dopo ogni blocco parlato
MAX_GAP = 0.28      # pause più lunghe di così vengono tagliate
RENAME = {"whatsapp": "WhatsApp", "clod": "Claude", "cloud": "Claude", "excel": "Excel"}  # correzioni nomi app

# Whisper a volte fa iniziare una parola dentro un silenzio: usiamo silencedetect per correggere
log = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=n=-35dB:d=0.2", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)],
               [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]))
words = []
for l in open(words_tsv):
    s, e, w = l.rstrip("\n").split("\t"); s, e, w = float(s), float(e), w.strip()
    for a, b in sil:
        if a <= s < b < e: s = b      # sposta l'inizio alla fine del silenzio
    words.append([s, e, RENAME.get(w.lower().strip(".,!?"), w)])

# Segmenti parlati = tutto ciò che NON è silenzio (più lungo di MAX_GAP)
dur = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).expand(r"\3")) + \
      60 * int(re.search(r"Duration: (\d+):(\d+)", log).group(2)) + 3600 * int(re.search(r"Duration: (\d+)", log).group(1))
segs, cur = [], 0.0
for a, b in sil:
    if b - a < MAX_GAP: continue
    if a - cur > 0.15: segs.append([max(0, cur - PAD), a + PAD])
    cur = b
if dur - cur > 0.15: segs.append([max(0, cur - PAD), dur])

def remap(t):
    o = 0
    for a, b in segs:
        if t < a: return o
        if t <= b: return o + t - a
        o += b - a
    return o
cuts, o = [], 0
for a, b in segs: cuts.append([round(o, 3), a, b]); o += b - a
json.dump({"segs": segs, "cuts": cuts, "dur": round(o, 3),
           "words": [[round(remap(s), 3), round(remap(e), 3), w] for s, e, w in words]},
          open(out, "w"), indent=1)
print(f"durata tagliata: {o:.2f}s, {len(segs)} segmenti")
