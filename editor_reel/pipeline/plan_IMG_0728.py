# Montaggio a mano di IMG_0728 (montatore). Sostituisce i tagli automatici di plan.py.
# Uso (da editor_reel/): python3 pipeline/plan_IMG_0728.py
#   poi: python3 pipeline/cut.py ../raw_footage/IMG_0728.MOV work/IMG_0728/plan.json work/IMG_0728/cut.mov
#        python3 pipeline/parole.py work/IMG_0728/plan.json > work/IMG_0728/parole.txt
# Tempi sul girato originale, allineati ai fotogrammi (multipli di 1/30 s). Margini misurati sull'inviluppo
# RMS a 5 ms dell'audio a 48 kHz: 47-70 ms prima della prima sillaba, 55-150 ms dopo l'ultima.
import json
W = 'work/IMG_0728/'
f = lambda n: round(n / 30, 4)          # fotogramma n -> secondi
segs = [
    (f(121), f(225)),   # 4.033-7.500   Oggi proveremo a fare il software per il nostro laser.
    (f(243), f(297)),   # 8.100-9.900   Utilizzeremo Claude Code
    (f(309), f(368)),   # 10.300-12.267 e lo comanderemo con la voce.
    (f(387), f(419)),   # 12.900-13.967 Siete pronti?
    (f(442), f(540)),   # 14.733-18.000 Prima però dobbiamo aprire WhatsApp e scrivere:
    (f(553), f(568)),   # 18.433-18.933 Ciao,
    (f(578), f(621)),   # 19.267-20.700 come stai.  + sguardo d'intesa finale
]
# Inizio/fine reali delle parole (whisper fa partire molte parole dentro i silenzi): misurati sull'inviluppo.
fix = {0: (4.08, 4.49), 1: (4.875, 5.38), 9: (6.92, 7.44), 10: (8.165, 8.93), 11: (8.95, 9.30),
       12: (9.30, 9.77), 13: (10.35, 10.44), 18: (11.72, 12.10), 19: (12.97, 13.30), 20: (13.33, 13.82),
       21: (14.80, 15.04), 22: (15.04, 15.46), 23: (15.785, 16.04), 25: (16.32, 16.87), 26: (17.24, 17.40),
       27: (17.43, 17.89), 28: (18.515, 18.86), 29: (19.35, 19.58), 30: (19.58, 20.05)}
# Correzioni di trascrizione (solo testo delle didascalie, l'audio non cambia).
ren = {10: None, 11: 'Claude', 12: 'Code', 25: 'WhatsApp', 30: 'stai'}
words = []
for i, l in enumerate(open(W + 'words.tsv')):
    s, e, w = l.rstrip('\n').split('\t'); s, e, w = float(s), float(e), w.strip()
    if i in fix: s, e = fix[i]
    if ren.get(i): w = ren[i]
    words.append([s, e, w])

def m(t):
    o = 0
    for a, b in segs:
        if t < a: return o
        if t <= b: return o + t - a
        o += b - a
    return o
cuts, o = [], 0
for a, b in segs: cuts.append([round(o, 3), a, b]); o += b - a
out = [[round(m(s), 3), round(m(e), 3), w] for s, e, w in words]
json.dump({"segs": [list(s) for s in segs], "cuts": cuts, "dur": round(o, 3), "words": out},
          open(W + 'plan.json', 'w'), indent=1)
print(f"durata tagliata: {o:.3f}s, {len(segs)} segmenti")
