import cv2,numpy as np,json,sys,subprocess,os
plan=json.load(open('work/plan.json'))
ovdir=sys.argv[1]; mode=sys.argv[2]  # 'test' or 'final'
ks=json.load(open(f'{ovdir}/k.json')); frames=sorted(int(f) for f in ks)
cutstarts=[c[0] for c in plan['cuts']]
W,H=1080,1920
# grade LUT: gentle S-curve + warm
x=np.arange(256)/255.0
s=x+0.10*np.sin(2*np.pi*x)*(-0.5)  # mild contrast
s=np.clip((x-0.5)*1.10+0.5+0.0,0,1); s=0.5*s+0.5*(3*s*s-2*s*s*s)
lut=np.stack([np.clip(s*255*f,0,255) for f in (1.02,1.0,0.97)],1).astype(np.uint8).reshape(256,1,3)  # BGR
yy,xx=np.mgrid[0:H,0:W];vig=1-0.35*np.clip(((xx-540)/760)**2+((yy-900)/1150)**2,0,1)**1.5
vig=vig[...,None].astype(np.float32)
def grade(f):
    f=cv2.LUT(f,lut)
    hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);hsv[...,1]=cv2.convertScaleAbs(hsv[...,1],alpha=1.04);f=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    return (f.astype(np.float32)*vig).astype(np.uint8)
def zoom_for(t):
    i=max(j for j,c in enumerate(cutstarts) if t>=c-1e-6)
    base=[1.0,1.13,1.0,1.10,1.0,1.12][i%6]
    pop=0.035*max(0,1-(t-cutstarts[i])/0.25) if i>0 else 0
    return base+pop
cap=cv2.VideoCapture('work/cut.mov')
if mode=='final':
    enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-',
        '-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','work/video_noaudio.mp4'],stdin=subprocess.PIPE)
n=0; want=set(frames)
while True:
    ok,f=cap.read()
    if not ok or n>max(frames): break
    if n in want:
        t=n/30; k=ks[str(n)]
        z=zoom_for(t)*(1-k)+1.0*k
        dy=-460*k
        cx,cy=540,900
        M=np.float32([[z,0,cx-z*cx],[0,z,cy-z*cy+dy]])
        v=cv2.warpAffine(grade(f),M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        ov=cv2.imread(f'{ovdir}/{n:04d}.png',cv2.IMREAD_UNCHANGED)
        a=ov[...,3:4].astype(np.float32)/255
        o=(ov[...,:3].astype(np.float32)*a+v.astype(np.float32)*(1-a)).astype(np.uint8)
        if mode=='final': enc.stdin.write(o.tobytes())
        else: cv2.imwrite(f'{ovdir}/c_{n:04d}.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,85])
    n+=1
if mode=='final': enc.stdin.close(); enc.wait()
print('done',n)
