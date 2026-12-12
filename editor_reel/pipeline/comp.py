# Compositing: color grade + vignetta sul girato, zoom alternato a ogni stacco, spostamento nello split,
# grafiche (PNG trasparenti) sopra. Formato preso da <ov>/layout.json (reel 1080x1920 o youtube 1920x1080).
# Uso: python3 pipeline/comp.py <ov_dir> test|final [cut.mov] [plan.json] [uscita.mp4]
# Grade per video (facoltativo): variabile d'ambiente GRADE con un JSON, che run.sh prende dalla chiave "grade" di
# scenes.json. Su un girato SDR senza GRADE il risultato è identico a prima. Chiavi (tutte facoltative):
#   "gain": [R, G, B]  bilanciamento del bianco prima della LUT    "exposure": 1.0  guadagno su tutti i canali
#   "sat": 1.04        saturazione dopo la LUT                       "hdr": "auto" | "off"
# hdr "auto": se il girato è HDR (HLG o PQ, es. iPhone) lo converte in SDR bt709 con tonemap hable invece di leggerlo
# come se fosse SDR (slavato, muro bruciato). Sui girati SDR non cambia nulla.
# Inquadrature YouTube: se render.mjs ha scritto <ov>/cam.json ({frame: {x,y,w,h,r,a,c,z}}), il video non si sposta
# più con k ma va nella scheda del volto: a = 0 volto pieno (zoom per taglio ZOOMS x punch z), a = 1 video in scala
# "cover" sulla scheda c = [x,y,w,h], centrato sul volto rilevato (OpenCV Haar su qualche fotogramma; se fallisce, il
# "face" del layout). In mezzo la trasformazione è interpolata, quindi il passaggio è continuo.
# Scrive sempre <ov>/face.json: {frame: frazione del riquadro del volto (nella posizione finale, solo la parte visibile
# nella scheda, bordo escluso) coperta da grafica con alfa > 0,5}. tools/qc.py lo legge.
import cv2, numpy as np, json, sys, subprocess, os
ovdir, mode = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else 'work/cut.mov'
plan = json.load(open(sys.argv[4] if len(sys.argv) > 4 else 'work/plan.json'))
dst = sys.argv[5] if len(sys.argv) > 5 else 'work/video_noaudio.mp4'
L = json.load(open(f'{ovdir}/layout.json')) if os.path.exists(f'{ovdir}/layout.json') else {'W': 1080, 'H': 1920, 'video': {'dx': 0, 'dy': -460}}
W, H = L['W'], L['H']; DX, DY = L['video']['dx'], L['video']['dy']
FPS = float(os.environ.get('FPS', 30))
ks = json.load(open(f'{ovdir}/k.json')); frames = sorted(int(f) for f in ks)
CAM = json.load(open(f'{ovdir}/cam.json')) if os.path.exists(f'{ovdir}/cam.json') else None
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
def detect_face(p, samples=14):
    # centro e lato del volto (coordinate del fotogramma dopo cover) = mediana dei volti più grandi su qualche fotogramma.
    # 1) cv2.CascadeClassifier (Haar, OpenCV 4 / contrib); 2) se manca (OpenCV 5 senza contrib) il rilevatore YuNet
    # di OpenCV (cv2.FaceDetectorYN) con pipeline/models/face_detection_yunet_2023mar.onnx; 3) altrimenti il "face" del layout.
    try:
        hc = getattr(cv2, 'CascadeClassifier', None) and getattr(getattr(cv2, 'data', None), 'haarcascades', None)
        xml = os.path.join(hc, 'haarcascade_frontalface_default.xml') if hc else None
        yn = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'face_detection_yunet_2023mar.onnx')
        if xml and os.path.exists(xml):
            cc = cv2.CascadeClassifier(xml); kind = 'Haar'
            def det(f):
                g = cv2.equalizeHist(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY))
                return [tuple(r) for r in cc.detectMultiScale(g, 1.1, 5, minSize=(int(min(W, H) * 0.08),) * 2)]
        elif hasattr(cv2, 'FaceDetectorYN') and os.path.exists(yn):
            yd = cv2.FaceDetectorYN.create(yn, '', (W, H), 0.7); kind = 'YuNet'
            def det(f):
                yd.setInputSize((f.shape[1], f.shape[0])); _, fs = yd.detect(f)
                return [] if fs is None else [tuple(r[:4]) for r in fs]
        else: raise RuntimeError('nessun rilevatore di volti disponibile')
        cap = cv2.VideoCapture(p); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0); hits = []
        for i in range(samples):
            cap.set(cv2.CAP_PROP_POS_FRAMES, int((i + 0.5) * max(n, 1) / samples)); ok, f = cap.read()
            if not ok: continue
            fs = det(cover(f))
            if len(fs): x, y, w, h = max(fs, key=lambda r: r[2] * r[3]); hits.append((x + w / 2, y + h / 2, w, h))
        cap.release()
        if len(hits) >= max(2, samples // 4):
            m = np.median(np.array(hits, float), 0); return [float(v) for v in m], f'{kind}, rilevato su {len(hits)}/{samples} fotogrammi'
    except Exception as e: print('rilevamento volto non riuscito:', e)
    fc = L.get('face', {'x': W / 2, 'y': H * 0.4}); side = min(W, H) * 0.3
    return [float(fc['x']), float(fc['y']), side, side], 'non rilevato: uso il "face" del layout'
FACE, how = detect_face(src); FX, FY, FW, FH = FACE
print(f'volto: centro {FX:.0f},{FY:.0f} lato {FW:.0f}x{FH:.0f} ({how})')
# scala della scheda per pixel di altezza: volto alto ~36% della scheda, ma il video deve sempre coprire la scheda
# (anche con il volto al centro). ASP = larghezza/altezza massima delle schede.
ASP = 0.8
KC = max(0.36 / FH, ASP / W, 1 / H, ASP / (2 * FX), ASP / (2 * (W - FX)), 1 / (2 * FY), 1 / (2 * (H - FY)))
def cam_affine(c, t):  # (scala, tx, ty) del video per lo stato cam di questo fotogramma
    z = zoom_for(t) * c.get('z', 1); a = c['a']; P = (z, CX - z * CX, CY - z * CY)
    if not c.get('c') or a <= 0: return P
    x, y, w, h = c['c']; sc = KC * h; Q = (sc, x + w / 2 - FX * sc, y + h / 2 - FY * sc)
    return tuple(p + (q - p) * a for p, q in zip(P, Q))
def face_cover(ov, M, hole):  # frazione del riquadro del volto (trasformato) coperta da grafica opaca, dentro la scheda
    s, tx, ty = M[0][0], M[0][2], M[1][2]
    x0, y0 = s * (FX - FW / 2) + tx, M[1][1] * (FY - FH / 2) + ty; x1, y1 = x0 + s * FW, y0 + M[1][1] * FH
    hx, hy, hw, hh = hole; e = 8 if (hw, hh) != (W, H) else 0
    x0, y0 = max(x0, hx + e, 0), max(y0, hy + e, 0); x1, y1 = min(x1, hx + hw - e, W), min(y1, hy + hh - e, H)
    if ov is None or x1 - x0 < 2 or y1 - y0 < 2: return 0.0
    return float((ov[int(y0):int(y1), int(x0):int(x1), 3] > 127).mean())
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
    t = n / FPS; k = ks[str(n)]; c = CAM.get(str(n)) if CAM else None
    if c is None:
        z = zoom_for(t) * (1 - k) + 1.0 * k
        M = np.float32([[z, 0, CX - z * CX + DX * k], [0, z, CY - z * CY + DY * k]])
        o = cv2.warpAffine(grade(cover(f)), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        hole = (0, 0, W, H)
    else:  # inquadrature: video nella scheda del volto
        sc, tx, ty = cam_affine(c, t); M = np.float32([[sc, 0, tx], [0, sc, ty]]); g = grade(cover(f))
        if sc < 0.97:  # rimpicciolimento: prima INTER_AREA (niente scalettature), poi solo lo spostamento sub-pixel
            gs = cv2.resize(g, (max(1, round(W * sc)), max(1, round(H * sc))), interpolation=cv2.INTER_AREA)
            M2 = np.float32([[sc * W / gs.shape[1], 0, tx], [0, sc * H / gs.shape[0], ty]])
            o = cv2.warpAffine(gs, M2, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        else: o = cv2.warpAffine(g, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        hole = (c['x'], c['y'], c['w'], c['h'])
    p = ovpath(n); cov = 0.0
    if p:
        ov = cv2.imread(p, cv2.IMREAD_UNCHANGED); cov = face_cover(ov, M, hole)
        x, y, w, h = cv2.boundingRect(ov[..., 3])
        if w and h:
            ov = ov[y:y + h, x:x + w]; v = o[y:y + h, x:x + w]; a = ov[..., 3:4].astype(np.float32) / 255
            o[y:y + h, x:x + w] = (ov[..., :3].astype(np.float32) * a + v.astype(np.float32) * (1 - a)).astype(np.uint8)
    return n, (o.tobytes() if mode == 'final' else o), cov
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
n = 0; FC = {}
with mp.get_context('fork').Pool(NW) as pool:
    for n, o, cov in (pool.imap(process, source(), chunksize=2) if NW > 1 else map(process, source())):
        FC[str(n)] = round(cov, 4)
        if mode == 'final': enc.stdin.write(o)
        else: cv2.imwrite(f'{ovdir}/c_{n:05d}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 85])
cap.release()
if mode == 'final': enc.stdin.close(); enc.wait()
json.dump(FC, open(f'{ovdir}/face.json', 'w'))
if FC: print(f'volto coperto: max {max(FC.values()):.1%}, fotogrammi sopra il 2%: {sum(v > 0.02 for v in FC.values())}')
print('done', n + 1)
