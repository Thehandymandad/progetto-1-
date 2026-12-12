# Compositing: color grade + vignetta sul girato, zoom alternato a ogni stacco, spostamento nello split,
# grafiche (PNG trasparenti) sopra. Formato preso da <ov>/layout.json (reel 1080x1920 o youtube 1920x1080).
# Uso: python3 pipeline/comp.py <ov_dir> test|final [cut.mov] [plan.json] [uscita.mp4]
# Grade per video (facoltativo): variabile d'ambiente GRADE con un JSON, che run.sh prende dalla chiave "grade" di
# scenes.json. Su un girato SDR senza GRADE il risultato è identico a prima. Chiavi (tutte facoltative):
#   "gain": [R, G, B]  bilanciamento del bianco prima della LUT    "exposure": 1.0  guadagno su tutti i canali
#   "sat": 1.04        saturazione dopo la LUT                       "hdr": "auto" | "off"
# hdr "auto": se il girato è HDR (HLG o PQ, es. iPhone) lo converte in SDR bt709 con tonemap hable invece di leggerlo
# come se fosse SDR (slavato, muro bruciato). Sui girati SDR non cambia nulla.
import cv2, numpy as np, json, sys, subprocess, os
ovdir, mode = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else 'work/cut.mov'
plan = json.load(open(sys.argv[4] if len(sys.argv) > 4 else 'work/plan.json'))
dst = sys.argv[5] if len(sys.argv) > 5 else 'work/video_noaudio.mp4'
L = json.load(open(f'{ovdir}/layout.json')) if os.path.exists(f'{ovdir}/layout.json') else {'W': 1080, 'H': 1920, 'video': {'dx': 0, 'dy': -460}}
W, H = L['W'], L['H']; DX, DY = L['video']['dx'], L['video']['dy']
FPS = float(os.environ.get('FPS', 30))
ks = json.load(open(f'{ovdir}/k.json')); frames = sorted(int(f) for f in ks)
cutstarts = [c[0] for c in plan['cuts']]
ZOOMS = [1.0, 1.13, 1.0, 1.10, 1.0, 1.12]
# grade: curva a S leggera + caldo
x = np.arange(256) / 255.0
s = np.clip((x - 0.5) * 1.10 + 0.5, 0, 1); s = 0.5 * s + 0.5 * (3 * s * s - 2 * s * s * s)
lut = np.stack([np.clip(s * 255 * f, 0, 255) for f in (1.02, 1.0, 0.97)], 1).astype(np.uint8).reshape(256, 1, 3)  # nota: ordine BGR
GR = json.loads(os.environ.get('GRADE') or '{}')
SAT = float(GR.get('sat', 1.04))
gain = np.array(GR.get('gain', [1, 1, 1]), float)[::-1] * float(GR.get('exposure', 1.0))  # BGR
if np.any(gain != 1):
    lut = np.stack([lut[np.clip(np.round(np.arange(256) * gain[c]), 0, 255).astype(int), 0, c] for c in range(3)], 1).astype(np.uint8).reshape(256, 1, 3)
CX, CY = W / 2, H * 0.47
yy, xx = np.mgrid[0:H, 0:W]; vig = 1 - 0.35 * np.clip(((xx - CX) / (W * 0.7)) ** 2 + ((yy - CY) / (H * 0.6)) ** 2, 0, 1) ** 1.5
vig = vig[..., None].astype(np.float32)
def cover(f):
    h, w = f.shape[:2]
    if (w, h) == (W, H): return f
    sc = max(W / w, H / h); f = cv2.resize(f, (round(w * sc), round(h * sc)), interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR)
    h, w = f.shape[:2]; x0, y0 = (w - W) // 2, (h - H) // 2
    return f[y0:y0 + H, x0:x0 + W]
def grade(f):
    f = cv2.LUT(f, lut)
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); hsv[..., 1] = cv2.convertScaleAbs(hsv[..., 1], alpha=SAT); f = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    return (f.astype(np.float32) * vig).astype(np.uint8)
def zoom_for(t):
    i = max(j for j, c in enumerate(cutstarts) if t >= c - 1e-6)
    pop = 0.035 * max(0, 1 - (t - cutstarts[i]) / 0.25) if i > 0 else 0
    return ZOOMS[i % 6] + pop
def ovpath(n):
    for p in (f'{ovdir}/{n:05d}.png', f'{ovdir}/{n:04d}.png'):
        if os.path.exists(p): return p
class HDRReader:  # girato HDR convertito in SDR bt709 da ffmpeg (zscale + tonemap hable), un fotogramma alla volta
    def __init__(self, p, tin):
        w, h = (int(v) for v in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                                '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.split(','))
        vf = (f'zscale=tin={tin}:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,'
              'tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=bgr24')
        self.shape, self.n = (h, w, 3), w * h * 3
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
        self.first = self._read()  # None se ffmpeg non riesce (per es. senza zscale)
    def _read(self):
        b = self.p.stdout.read(self.n)
        return np.frombuffer(b, np.uint8).reshape(self.shape) if len(b) == self.n else None
    def read(self):
        if self.first is not None: f, self.first = self.first, None
        else: f = self._read()
        return f is not None, f
    def release(self): self.p.kill(); self.p.wait()
def open_src(p):
    trc = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=color_transfer', '-of', 'csv=p=0', p],
                         capture_output=True, text=True).stdout.strip()
    if GR.get('hdr', 'auto') != 'off' and trc in ('arib-std-b67', 'smpte2084'):
        r = HDRReader(p, trc)
        if r.first is not None: print('girato HDR', trc, '-> SDR bt709 (tonemap hable)'); return r
        r.release(); print('attenzione: conversione HDR non riuscita (manca zscale in ffmpeg?), leggo il girato come SDR')
    return cv2.VideoCapture(p)
cap = open_src(src)
if mode == 'final':
    enc = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
def process(item):  # un fotogramma: grade + zoom/spostamento + grafiche sopra (solo nel riquadro dove l'alfa non è zero)
    n, f = item
    t = n / FPS; k = ks[str(n)]
    z = zoom_for(t) * (1 - k) + 1.0 * k
    M = np.float32([[z, 0, CX - z * CX + DX * k], [0, z, CY - z * CY + DY * k]])
    o = cv2.warpAffine(grade(cover(f)), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    p = ovpath(n)
    if p:
        ov = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        x, y, w, h = cv2.boundingRect(ov[..., 3])
        if w and h:
            ov = ov[y:y + h, x:x + w]; v = o[y:y + h, x:x + w]; a = ov[..., 3:4].astype(np.float32) / 255
            o[y:y + h, x:x + w] = (ov[..., :3].astype(np.float32) * a + v.astype(np.float32) * (1 - a)).astype(np.uint8)
    return n, (o.tobytes() if mode == 'final' else o)
want = set(frames); last = max(frames)
def source():
    n = 0
    while n <= last:
        ok, f = cap.read()
        if not ok: break
        if n in want: yield n, f
        n += 1
# I fotogrammi si lavorano in parallelo (COMP_WORKERS, default = core disponibili) e restano in ordine.
import multiprocessing as mp
NW = max(1, int(os.environ.get('COMP_WORKERS', os.cpu_count() or 1)))
cv2.setNumThreads(1 if NW > 1 else 0)
n = 0
with mp.get_context('fork').Pool(NW) as pool:
    for n, o in (pool.imap(process, source(), chunksize=2) if NW > 1 else map(process, source())):
        if mode == 'final': enc.stdin.write(o)
        else: cv2.imwrite(f'{ovdir}/c_{n:05d}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 85])
cap.release()
if mode == 'final': enc.stdin.close(); enc.wait()
print('done', n + 1)
