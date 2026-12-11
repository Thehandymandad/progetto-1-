# Anteprima rapida delle grafiche su uno sfondo (fotogramma del tuo video, o un "volto" finto).
# Uso: python3 -I tools/preview.py <ov_dir> [sfondo.mov|.png] -> <ov_dir>/foglio.jpg (provino) + p_*.jpg
import cv2, numpy as np, json, sys, os, glob
ov = sys.argv[1]; bgp = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'work', 'IMG_0695', 'cut.mov')
L = json.load(open(f'{ov}/layout.json')); W, H = L['W'], L['H']; DX, DY = L['video']['dx'], L['video']['dy']
ks = json.load(open(f'{ov}/k.json'))
def cover(f):
    h, w = f.shape[:2]; sc = max(W / w, H / h); f = cv2.resize(f, (round(w * sc), round(h * sc))); h, w = f.shape[:2]
    return f[(h - H) // 2:(h - H) // 2 + H, (w - W) // 2:(w - W) // 2 + W]
bg = None
if os.path.exists(bgp):
    if bgp.endswith(('.png', '.jpg')): bg = cv2.imread(bgp)
    else:
        cap = cv2.VideoCapture(bgp); cap.set(cv2.CAP_PROP_POS_FRAMES, 40); ok, bg = cap.read(); bg = bg if ok else None
if bg is None:
    bg = np.full((H, W, 3), (70, 80, 92), np.uint8); cv2.ellipse(bg, (W // 2, int(H * 0.4)), (int(min(W, H) * 0.18), int(min(W, H) * 0.24)), 0, 0, 360, (150, 170, 200), -1)
bg = cover(bg)
outs = []
for f in sorted(ks, key=int):
    n = int(f); k = ks[f]; M = np.float32([[1, 0, DX * k], [0, 1, DY * k]])
    v = cv2.warpAffine(bg, M, (W, H), borderMode=cv2.BORDER_REFLECT)
    p = [q for q in (f'{ov}/{n:05d}.png', f'{ov}/{n:04d}.png') if os.path.exists(q)]
    if p:
        o = cv2.imread(p[0], cv2.IMREAD_UNCHANGED); a = o[..., 3:4].astype(np.float32) / 255
        v = (o[..., :3] * a + v * (1 - a)).astype(np.uint8)
    cv2.putText(v, f'{n/30:.2f}s', (20, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (0, 0, 0), 6); cv2.putText(v, f'{n/30:.2f}s', (20, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (255, 255, 255), 2)
    cv2.imwrite(f'{ov}/p_{n:05d}.jpg', v, [cv2.IMWRITE_JPEG_QUALITY, 88]); outs.append(v)
tw = 360 if H > W else 640; th = round(tw * H / W); cols = 6 if H > W else 3
ims = [cv2.resize(o, (tw, th)) for o in outs]
while len(ims) % cols: ims.append(np.zeros((th, tw, 3), np.uint8))
cv2.imwrite(f'{ov}/foglio.jpg', np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
print(f'{ov}/foglio.jpg', len(outs), 'fotogrammi')
