import numpy as np,wave,json,subprocess
SR=48000;DUR=json.load(open('work/plan.json'))['dur']+1.0;N=int(SR*DUR)
rng=np.random.default_rng(3)
def tt(d):return np.arange(int(SR*d))/SR
def env(n,a,r):e=np.ones(n);ai=int(a*SR);e[:ai]=np.linspace(0,1,ai) if ai else 1;e*=np.exp(-np.arange(n)/SR/r);return e
def lp(x,c):  # one-pole lowpass
    a=np.exp(-2*np.pi*c/SR);y=np.zeros_like(x);s=0.
    for i in range(len(x)):s=(1-a)*x[i]+a*s;y[i]=s
    return y
def bp_noise(d,f0,f1):
    n=rng.standard_normal(int(SR*d));X=np.fft.rfft(n);fr=np.fft.rfftfreq(len(n),1/SR)
    # moving band: approximate via split into chunks
    out=np.zeros_like(n);ch=1024
    for i in range(0,len(n),ch):
        seg=rng.standard_normal(ch*2);S=np.fft.rfft(seg);f=np.fft.rfftfreq(ch*2,1/SR);fc=f0+(f1-f0)*(i/len(n))
        S*=np.exp(-((f-fc)/(fc*0.6))**2);s=np.fft.irfft(S)[:ch];out[i:i+ch]=s[:len(out[i:i+ch])]
    return out/ (np.abs(out).max()+1e-9)
def whoosh(d=0.45,up=True):
    x=bp_noise(d,300 if up else 3000,3000 if up else 300);e=np.sin(np.linspace(0,np.pi,len(x)))**2;return x*e*0.5
def pop(f=900):
    t=tt(0.12);return np.sin(2*np.pi*(f*np.exp(-t*18)+f*0.4)*t)*np.exp(-t*35)*0.6
def click():
    t=tt(0.035);return (rng.standard_normal(len(t))*np.exp(-t*220)*0.22+np.sin(2*np.pi*2400*t)*np.exp(-t*300)*0.15)
def ding(f=1318.5):
    t=tt(1.2);return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(3+h*2))/h for h in (1,2,3,4.2))*0.25
def impact():
    t=tt(1.0);k=np.sin(2*np.pi*(45+120*np.exp(-t*25))*t)*np.exp(-t*4)*0.9
    n=bp_noise(1.0,4000,600)*np.exp(-t*6)*0.35;return k+n
def riser(d):
    t=tt(d);f=200*np.power(8,t/d);ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)*0.12+np.sign(np.sin(ph*1.005))*0.03+bp_noise(d,500,6000)*0.18)*(t/d)**2
def thud():
    t=tt(0.3);return np.sin(2*np.pi*(60+80*np.exp(-t*30))*t)*np.exp(-t*12)*0.7
sfx=np.zeros(N)
def put(x,at,g=1.0):
    i=int(at*SR);j=min(N,i+len(x));sfx[i:j]+=x[:j-i]*g
put(whoosh(0.5,True),0.22,0.9);put(thud(),0.62,0.8)
for i in range(12): put(click(),1.96+i*(0.98/12),0.8)
put(pop(1100),2.99,0.9);put(whoosh(0.45,False),3.10,0.8)
put(pop(700),3.80,0.8);put(ding(1568),3.86,0.55)
put(whoosh(0.5,True),4.50,0.9);put(thud(),4.92,0.8)
for i in range(29): put(click(),5.82+i*(1.58/29),0.75)
put(pop(1000),7.45,0.9);put(whoosh(0.45,False),7.92,0.8)
put(pop(500),8.18,1.0);put(thud(),8.2,0.6)
put(riser(1.62),8.90,0.9);put(impact(),10.52,1.0);put(ding(1760),10.56,0.5)
put(pop(1300),10.95,0.5);put(pop(1500),11.22,0.5);put(ding(2093),11.55,0.45)
# music: 124 bpm beat
bpm=124;beat=60/bpm;mus=np.zeros(N)
def kick():t=tt(0.4);return np.sin(2*np.pi*(50+110*np.exp(-t*30))*t)*np.exp(-t*9)
def hat():t=tt(0.06);return rng.standard_normal(len(t))*np.exp(-t*90)*0.25
def bass(f,d):t=tt(d);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*3)*0.35
def pluck(f,d=0.3):t=tt(d);return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*2*f*t))*np.exp(-t*9)*0.12
prog=[(55.0,[220,261.6,329.6]),(43.65,[174.6,220,261.6]),(65.4,[196,261.6,329.6]),(49.0,[196,246.9,293.7])]
nb=int(DUR/beat)+1
for b in range(nb):
    at=b*beat;bar=(b//4)%4;r,ch=prog[bar]
    def pm(x,a,g):
        i=int(a*SR);j=min(N,i+len(x));
        if i<N: mus[i:j]+=x[:j-i]*g
    if at<10.5: pm(kick(),at,0.8)
    pm(hat(),at+beat/2,0.6);pm(hat(),at+beat*0.75,0.3)
    pm(bass(r*2,beat*0.9),at,0.8)
    for s in range(2): pm(pluck(ch[(b*2+s)%3]*2,0.25),at+s*beat/2,1.0)
mus=lp(mus,6000) if False else mus
w=wave.open('work/sfx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
w.writeframes((np.clip(sfx,-1,1)*32767*0.8).astype(np.int16).tobytes());w.close()
mus/=np.abs(mus).max()
w=wave.open('work/music.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
w.writeframes((mus*32767*0.8).astype(np.int16).tobytes());w.close()
