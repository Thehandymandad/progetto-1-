# Effetti sonori + base musicale, sintetizzati (niente file esterni, niente diritti).
# Gli effetti arrivano da sfx.json, scritto dal motore grafico: stessi tempi delle animazioni.
# Uso: python3 pipeline/audio.py [sfx.json] [plan.json] [cartella_uscita]
#   sfx.json: [{"name":"pop","t":2.99,"gain":0.9,"f":1100}, …]
#   nomi: whoosh_up whoosh_down thud click pop ding impact riser swoosh tick cash error notify type
import numpy as np, wave, json, sys, os
sfx_path = sys.argv[1] if len(sys.argv) > 1 else 'work/ov/sfx.json'
plan = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'work/plan.json'))
outdir = sys.argv[3] if len(sys.argv) > 3 else 'work'
EV = json.load(open(sfx_path)) if os.path.exists(sfx_path) else []
SR = 48000; DUR = plan['dur'] + float(os.environ.get('TAIL', 1.0)); N = int(SR * DUR)
rng = np.random.default_rng(3)
def tt(d): return np.arange(int(SR * d)) / SR
def bp_noise(d, f0, f1):
    n = int(SR * d); out = np.zeros(n); ch = 1024
    for i in range(0, n, ch):
        seg = rng.standard_normal(ch * 2); S = np.fft.rfft(seg); f = np.fft.rfftfreq(ch * 2, 1 / SR); fc = f0 + (f1 - f0) * (i / max(1, n))
        S *= np.exp(-((f - fc) / (fc * 0.6)) ** 2); s = np.fft.irfft(S)[:ch]; out[i:i + ch] = s[:len(out[i:i + ch])]
    return out / (np.abs(out).max() + 1e-9)
def whoosh(d=0.45, up=True):
    x = bp_noise(d, 300 if up else 3000, 3000 if up else 300); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2; return x * e * 0.5
def pop(f=900):
    t = tt(0.12); return np.sin(2 * np.pi * (f * np.exp(-t * 18) + f * 0.4) * t) * np.exp(-t * 35) * 0.6
def click():
    t = tt(0.035); return rng.standard_normal(len(t)) * np.exp(-t * 220) * 0.22 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) * 0.15
def ding(f=1318.5):
    t = tt(1.2); return sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2)) / h for h in (1, 2, 3, 4.2)) * 0.25
def impact():
    t = tt(1.0); k = np.sin(2 * np.pi * (45 + 120 * np.exp(-t * 25)) * t) * np.exp(-t * 4) * 0.9
    return k + bp_noise(1.0, 4000, 600) * np.exp(-t * 6) * 0.35
def riser(d=1.5):
    d = max(0.3, d); t = tt(d); f = 200 * np.power(8, t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * 0.12 + np.sign(np.sin(ph * 1.005)) * 0.03 + bp_noise(d, 500, 6000) * 0.18) * (t / d) ** 2
def thud():
    t = tt(0.3); return np.sin(2 * np.pi * (60 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 12) * 0.7
def tick():
    t = tt(0.02); return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 400) * 0.3
def cash():  # registratore di cassa: due ding acuti + fruscio
    return _mix([(ding(2637), 0), (ding(3520) * 0.7, 0.07), (bp_noise(0.25, 6000, 3000) * np.exp(-tt(0.25) * 14) * 0.2, 0)])
def error():
    t = tt(0.35); return np.sign(np.sin(2 * np.pi * 180 * t)) * np.exp(-t * 7) * 0.12 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 6) * 0.3
def notify():
    return _mix([(ding(1568) * 0.8, 0), (ding(2093) * 0.7, 0.11)])
def swoosh():
    return whoosh(0.3, True) * 0.8
def _mix(parts):
    n = max(len(x) + int(o * SR) for x, o in parts); y = np.zeros(n)
    for x, o in parts: i = int(o * SR); y[i:i + len(x)] += x
    return y
GEN = {'whoosh_up': lambda e: whoosh(e.get('d', 0.5), True), 'whoosh_down': lambda e: whoosh(e.get('d', 0.45), False),
       'whoosh': lambda e: whoosh(e.get('d', 0.5), True), 'thud': lambda e: thud(), 'click': lambda e: click(), 'type': lambda e: click(),
       'pop': lambda e: pop(e.get('f', 900)), 'ding': lambda e: ding(e.get('f', 1318.5)), 'impact': lambda e: impact(),
       'riser': lambda e: riser(e.get('d', 1.5)), 'tick': lambda e: tick(), 'cash': lambda e: cash(), 'error': lambda e: error(),
       'notify': lambda e: notify(), 'swoosh': lambda e: swoosh()}
sfx = np.zeros(N); cache = {}
def put(x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x));
    if j > i: sfx[i:j] += x[:j - i] * g
for e in EV:
    if e['name'] not in GEN: print('effetto sconosciuto', e['name']); continue
    key = json.dumps({k: v for k, v in e.items() if k not in ('t', 'gain')}, sort_keys=True)
    if key not in cache or e['name'] in ('click', 'type'): cache[key] = GEN[e['name']](e)
    put(cache[key], e['t'], e.get('gain', 1.0))
# musica: 124 bpm; la cassa si ferma al primo "impact" (il momento clou) per lasciare spazio
impacts = [e['t'] for e in EV if e['name'] == 'impact']
KICK_UNTIL = float(os.environ.get('KICK_UNTIL', impacts[0] - 0.02 if impacts else 1e9))
bpm = 124; beat = 60 / bpm; mus = np.zeros(N)
def kick(): t = tt(0.4); return np.sin(2 * np.pi * (50 + 110 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
def hat(): t = tt(0.06); return rng.standard_normal(len(t)) * np.exp(-t * 90) * 0.25
def bass(f, d): t = tt(d); return np.tanh(2 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 3) * 0.35
def pluck(f, d=0.3): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 9) * 0.12
prog = [(55.0, [220, 261.6, 329.6]), (43.65, [174.6, 220, 261.6]), (65.4, [196, 261.6, 329.6]), (49.0, [196, 246.9, 293.7])]
K, HT, BS = kick(), hat(), {r: bass(r * 2, beat * 0.9) for r, _ in prog}; PL = {}
def pm(x, a, g):
    i = int(a * SR); j = min(N, i + len(x))
    if i < N: mus[i:j] += x[:j - i] * g
for b in range(int(DUR / beat) + 1):
    at = b * beat; r, ch = prog[(b // 4) % 4]
    if at < KICK_UNTIL: pm(K, at, 0.8)
    pm(HT, at + beat / 2, 0.6); pm(HT, at + beat * 0.75, 0.3); pm(BS[r], at, 0.8)
    for s in range(2):
        f = ch[(b * 2 + s) % 3] * 2; PL.setdefault(f, pluck(f, 0.25)); pm(PL[f], at + s * beat / 2, 1.0)
def save(p, a):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767 * 0.8).astype(np.int16).tobytes()); w.close()
save(f'{outdir}/sfx.wav', sfx); save(f'{outdir}/music.wav', mus / (np.abs(mus).max() + 1e-9))
print('effetti', len(EV), 'durata', round(DUR, 2))
