# Compositing: color grade + vignetta sul girato, zoom alternato a ogni stacco, spostamento nello split,
# grafiche (PNG trasparenti) sopra. Formato preso da <ov>/layout.json (reel 1080x1920 o youtube 1920x1080).
# Uso: python3 pipeline/comp.py <ov_dir> test|final [cut.mov] [plan.json] [uscita.mp4]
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
lut = np.stack([np.clip(s * 255 * f, 0, 255) for f in (1.02, 1.0, 0.97)], 1).astype(np.uint8).reshape(256, 1, 3)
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
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); hsv[..., 1] = cv2.convertScaleAbs(hsv[..., 1], alpha=1.04); f = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    return (f.astype(np.float32) * vig).astype(np.uint8)
def zoom_for(t):
    i = max(j for j, c in enumerate(cutstarts) if t >= c - 1e-6)
    pop = 0.035 * max(0, 1 - (t - cutstarts[i]) / 0.25) if i > 0 else 0
    return ZOOMS[i % 6] + pop
def ovpath(n):
    for p in (f'{ovdir}/{n:05d}.png', f'{ovdir}/{n:04d}.png'):
        if os.path.exists(p): return p
cap = cv2.VideoCapture(src)
if mode == 'final':
    enc = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
n = 0; want = set(frames); last = max(frames)
while True:
    ok, f = cap.read()
    if not ok or n > last: break
    if n in want:
        t = n / FPS; k = ks[str(n)]
        z = zoom_for(t) * (1 - k) + 1.0 * k
        M = np.float32([[z, 0, CX - z * CX + DX * k], [0, z, CY - z * CY + DY * k]])
        v = cv2.warpAffine(grade(cover(f)), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        p = ovpath(n)
        if p:
            ov = cv2.imread(p, cv2.IMREAD_UNCHANGED); a = ov[..., 3:4].astype(np.float32) / 255
            o = (ov[..., :3].astype(np.float32) * a + v.astype(np.float32) * (1 - a)).astype(np.uint8)
        else: o = v
        if mode == 'final': enc.stdin.write(o.tobytes())
        else: cv2.imwrite(f'{ovdir}/c_{n:05d}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 85])
    n += 1
if mode == 'final': enc.stdin.close(); enc.wait()
print('done', n)
