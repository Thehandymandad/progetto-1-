# Controllo qualità automatico di un render, in pochi secondi.
# Uso: python3 tools/qc.py out/<nome>_<fmt>.mp4 work/<nome> [cartella_uscita]
# Scrive <uscita>/qc.md, <uscita>/qc_foglio.jpg (un fotogramma ogni 0,5 s) e <uscita>/qc_transizioni.jpg
# (fotogrammi fitti attorno a ogni entrata e uscita del pannello). Esce con 1 se trova un difetto bloccante.
# Controlli:
# - durata di audio e video;
# - loudness e true peak;
# - silenzio digitale;
# - voce presente su ogni parola del piano (trova i mix troncati);
# - copertura del volto, se comp.py ha scritto <ov>/face.json.
import json, os, subprocess, sys, re
import numpy as np, cv2

mp4, W = sys.argv[1], sys.argv[2].rstrip('/')
OUT = sys.argv[3] if len(sys.argv) > 3 else W
os.makedirs(OUT, exist_ok=True)
plan = json.load(open(f'{W}/plan.json'))
probs, notes = [], []

def run(*a): return subprocess.run(a, capture_output=True, text=True)
def dur(kind):
    r = run('ffprobe', '-v', 'error', '-select_streams', kind, '-show_entries', 'stream=duration', '-of', 'csv=p=0', mp4).stdout.split()
    return float(r[0]) if r else 0.0
dv, da = dur('v:0'), dur('a:0')
notes.append(f'durata video {dv:.3f} s, audio {da:.3f} s')
if abs(dv - da) > 0.05: probs.append(f'BLOCCANTE: audio e video hanno durate diverse ({da:.3f} / {dv:.3f} s)')

e = run('ffmpeg', '-nostats', '-i', mp4, '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
notes.append(f'loudness {I:.1f} LUFS, true peak {TP:.1f} dBTP')
if not -16 <= I <= -13.5: probs.append(f'loudness {I:.1f} LUFS fuori da -16/-13,5')
if TP > -1.0: probs.append(f'true peak {TP:.1f} dBTP sopra -1')

# audio mono a 16 kHz per le misure
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
SR = 16000
# silenzio digitale >= 0,1 s (non nella prima e ultima mezza frame)
z = np.abs(x) < 1e-5
runs, i = [], 0
while i < len(z):
    if z[i]:
        j = i
        while j < len(z) and z[j]: j += 1
        if j - i >= SR * 0.1: runs.append((i / SR, j / SR))
        i = j
    else: i += 1
for a, b in runs: probs.append(f'BLOCCANTE: silenzio digitale da {a:.2f} a {b:.2f} s')

# voce sulle parole: la voce di riferimento (voice.wav di mix.sh, altrimenti l'audio di cut.mov) deve ritrovarsi nel
# file finale. Per ogni parola si misura la correlazione tra le due: se la voce manca (mix troncato) scende a ~0,
# anche se sopra ci sono effetti o musica.
ref = f'{W}/voice.wav' if os.path.exists(f'{W}/voice.wav') else f'{W}/cut.mov'
rv = subprocess.run(['ffmpeg', '-v', 'error', '-i', ref, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
xv = np.frombuffer(rv, np.int16).astype(np.float32) / 32768
words = plan.get('words', [])
mute = []
for w in words:
    s, en, tx = (w[0], w[1], w[2]) if isinstance(w, (list, tuple)) else (w.get('start'), w.get('end'), w.get('word', '?'))
    if s is None or en is None: continue
    a, b = int(s * SR), max(int(en * SR), int(s * SR) + 160)
    r, m = xv[a:b], x[a:b]
    if len(r) < 160 or len(m) < len(r): mute.append(f"{tx}@{s:.2f}"); continue
    # inviluppi (|x| mediato su 10 ms): non dipendono da fase e polarità di filtri e codifica
    k = np.ones(160) / 160
    r, m = np.convolve(np.abs(r), k, 'same'), np.convolve(np.abs(m), k, 'same')
    r, m = r - r.mean(), m - m.mean()
    c = float(np.dot(r, m) / (np.linalg.norm(r) * np.linalg.norm(m) + 1e-9))
    if c < 0.3: mute.append(f"{tx}@{s:.2f}({c:.2f})")
if mute: probs.append('BLOCCANTE: parole senza voce (mix troncato?): ' + ', '.join(mute[:12]))
notes.append(f'parole controllate {len(words)}, senza voce {len(mute)}')

# copertura del volto (scritta da comp.py se disponibile)
for ov in ('ov',):
    fj = f'{W}/{ov}/face.json'
    if os.path.exists(fj):
        fc = json.load(open(fj))  # {frame: frazione del volto coperta da grafica opaca}
        bad = [(int(k), v) for k, v in fc.items() if v > 0.02]
        if bad:
            bad.sort(); fr = [b[0] for b in bad]
            probs.append(f'BLOCCANTE: volto coperto in {len(bad)} fotogrammi (primo {fr[0] / 30:.2f} s, max {max(b[1] for b in bad):.0%})')
        notes.append(f'volto controllato su {len(fc)} fotogrammi')
    else: notes.append('copertura del volto: face.json assente, controllo saltato')

# fogli contatto
def grab(ts, path, cols, w=480):
    cap = cv2.VideoCapture(mp4); fps = cap.get(cv2.CAP_PROP_FPS) or 30; tiles = []
    for t in ts:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps))); ok, f = cap.read()
        if not ok: continue
        f = cv2.resize(f, (w, int(f.shape[0] * w / f.shape[1])))
        cv2.putText(f, f'{t:.2f}', (8, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 4); cv2.putText(f, f'{t:.2f}', (8, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)
        tiles.append(f)
    if not tiles: return
    while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
    rows = [np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]
    cv2.imwrite(path, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82])
grab(list(np.arange(0.25, dv, 0.5)), f'{OUT}/qc_foglio.jpg', 6, 400)
st = f'{W}/ov/scenes_timing.json'
if os.path.exists(st):
    ts = []
    for a, b in json.load(open(st)).get('splits', []):
        for c in (a, b): ts += [c + d for d in (-0.1, 0.0, 0.1, 0.2, 0.3, 0.45) if 0 <= c + d < dv]
    grab(ts, f'{OUT}/qc_transizioni.jpg', 6, 400)

blocking = [p for p in probs if p.startswith('BLOCCANTE')]
md = ['# Controllo automatico', '', f'File: `{mp4}`', '', *[f'- {n}' for n in notes], '',
      '## Problemi' if probs else '## Nessun problema trovato', *[f'- {p}' for p in probs], '',
      'Fogli: `qc_foglio.jpg` (ogni 0,5 s), `qc_transizioni.jpg` (entrate e uscite del pannello).']
open(f'{OUT}/qc.md', 'w').write('\n'.join(md) + '\n')
print('\n'.join(md))
sys.exit(1 if blocking else 0)
