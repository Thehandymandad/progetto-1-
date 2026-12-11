# Costruisce 04_voce.wav: catena voce sul sorgente continuo -> tagli EDL con crossfade 20 ms -> coda -> limiter TP -> loudnorm 2 passaggi.
import json, re, subprocess, sys, numpy as np
import tempfile; W=tempfile.mkdtemp(prefix="voce_")  # file intermedi
ROOT="/home/user/progetto-1-"
SRC=f"{ROOT}/raw_footage/IMG_0695.mov"
OUT=sys.argv[1] if len(sys.argv)>1 else f"{ROOT}/edit/IMG_0695/produzione/04_voce.wav"
SR=48000; FPS=30; H=0.010; D=0.020
CHAIN=("pan=mono|c0=0.5*c0+0.5*c1,apad=pad_dur=0.3,"
       "highpass=f=80:poles=2,"
       "afftdn=nr=6:nf=-62:tn=1,"
       "acompressor=threshold=-22dB:ratio=2.5:attack=10:release=150:knee=6:makeup=1")
def run(cmd): return subprocess.run(cmd,capture_output=True,text=True,check=True)
def readf(path):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",path,"-f","f32le","-ac","1","-"],capture_output=True,check=True).stdout,np.float32).copy()
def writef(path,x,ch=1):
    p=subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-ac",str(ch),"-c:a","pcm_f32le",path],input=x.astype(np.float32).tobytes(),check=True)
# 1) catena sul sorgente continuo (nessuna giunta dentro i filtri dinamici)
run(["ffmpeg","-v","error","-y","-i",SRC,"-vn","-af",CHAIN,"-ar",str(SR),"-c:a","pcm_f32le",f"{W}/proc_full.wav"])
x=readf(f"{W}/proc_full.wav")
# afftdn ha una latenza propria (~1200 campioni a 48 kHz) che ffmpeg non compensa: la misuro e la tolgo
ref=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",SRC,"-vn","-af","pan=mono|c0=0.5*c0+0.5*c1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
Lc=min(len(ref),len(x)); nf=1<<int(np.ceil(np.log2(2*Lc)))
cc=np.fft.irfft(np.fft.rfft(x[:Lc],nf)*np.conj(np.fft.rfft(ref[:Lc],nf)),nf); LAT=int(np.argmax(cc)); LAT=LAT if LAT<nf//2 else LAT-nf
x=np.concatenate([x[LAT:],np.zeros(LAT)]) if LAT>0 else x
# 2) tagli EDL (come render_edl.py): pezzi con 10 ms in piu' per lato, crossfade triangolare 20 ms centrato sulla giunta
edl=json.load(open(f"{ROOT}/edit/IMG_0695/produzione/edl.json"))
fr=[(round(r["start"]*FPS),round(r["end"]*FPS)) for r in edl["ranges"]]
n=len(fr); total_frames=sum(b-a for a,b in fr); total=total_frames/FPS; N=round(total*SR)
y=np.zeros(N+SR,np.float64); pos=0  # pos = inizio del pezzo sulla timeline in campioni
src_end=round(13.518333*SR)  # fine reale dell'audio sorgente (il resto e' riempitivo del decoder AAC)
joins=[]
for i,(a,b) in enumerate(fr):
    s0=round(a/FPS*SR); s1=round(b/FPS*SR)
    h=round(H*SR)
    ss=s0-(h if i>0 else 0); ee=min(s1+(h if i<n-1 else 0),src_end)
    seg=x[ss:ee].astype(np.float64)
    t0=pos-(h if i>0 else 0)
    L=len(seg); g=np.ones(L)
    if i>0:   g[:2*h]*=np.linspace(0,1,2*h,endpoint=False)+0.5/(2*h)
    if i<n-1: g[-2*h:]*=np.linspace(1,0,2*h,endpoint=False)-0.5/(2*h)
    y[t0:t0+L]+=seg*g
    if i>0: joins.append(pos/SR)
    pos+=s1-s0
y=y[:N]
vend=(pos-(round(fr[-1][1]/FPS*SR)-round(fr[-1][0]/FPS*SR)))+src_end-round(fr[-1][0]/FPS*SR)  # fine voce sulla timeline
# 3) coda morbida: prolungo la vocale finale ripetendo l'ultimo periodo di pitch fino alla fine del montaggio,
#    poi decadimento lineare in dB (esponenziale in ampiezza) da 'dec0' alla fine + coseno negli ultimi 4 ms.
tail=y[vend-int(0.06*SR):vend]
ac=np.correlate(tail-tail.mean(),tail-tail.mean(),"full")[len(tail)-1:]
lo,hi=int(SR/220),int(SR/70); P=lo+int(np.argmax(ac[lo:hi]))
need=N-vend
ext=np.zeros(need); per=y[vend-P:vend].copy(); k=0
while k<need:
    m=min(P,need-k); ext[k:k+m]=per[:m]; k+=m
# raccordo: crossfade di 3 ms tra fine originale e ripetizione
cf=int(0.003*SR); w=np.linspace(0,1,cf)
y[vend-cf:vend]=y[vend-cf:vend]*(1-w)+y[vend-cf-P:vend-P]*w
y[vend:N]=ext
dec0=vend-int(0.050*SR)
gdb=np.zeros(N); L=N-dec0; gdb[dec0:]=np.linspace(0,-36,L)
gain=10**(gdb/20); c=int(0.004*SR); gain[-c:]*=0.5*(1+np.cos(np.linspace(0,np.pi,c)))
y*=gain
writef(f"{W}/cut.wav",y,ch=2)
# 4) limiter true-peak (sovracampionato 4x) cosi' il loudnorm a due passaggi resta lineare; 5) loudnorm 2 passaggi
def lim_chain(pre_gain_db):
    return (f"volume={pre_gain_db}dB,aresample=192000:resampler=soxr,alimiter=limit=0.813:attack=1.5:release=80:level=false:latency=1,"
            f"aresample={SR}:resampler=soxr,volume={-pre_gain_db}dB")
def ln_measure(path,pre=""):
    e=run(["ffmpeg","-hide_banner","-i",path,"-af",pre+"loudnorm=I=-14:TP=-1:LRA=11:print_format=json","-f","null","-"]).stderr
    return json.loads(re.findall(r"\{[^{}]*\}",e)[-1])
m0=ln_measure(f"{W}/cut.wav")
# pre-gain = -14 - I: il limiter lavora al livello finale
pre=round(-14-float(m0["input_i"]),2)
# limiter di guardia a -1.8 dBFS (0.813) sul segnale gia' a ~-14 LUFS, sovracampionato 4x; poi si rientra di -pre
lc=lim_chain(pre)+","
m=ln_measure(f"{W}/cut.wav",lc)
af=(lc+f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
    f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=json")
e=run(["ffmpeg","-hide_banner","-y","-i",f"{W}/cut.wav","-af",af,"-ar",str(SR),"-c:a","pcm_s24le","-t",f"{total:.6f}",OUT]).stderr
m2=json.loads(re.findall(r"\{[^{}]*\}",e)[-1])
print(json.dumps({"latenza_catena_campioni":LAT,"total":total,"N":N,"joins":joins,"vend_s":vend/SR,"pitch_period_ms":P/SR*1000,"pre_gain":pre,
  "pass1_cut":{k:m0[k] for k in ("input_i","input_tp","input_lra","input_thresh")},
  "pass1_limited":{k:m[k] for k in ("input_i","input_tp","input_lra","input_thresh","target_offset")},
  "pass2":{k:m2[k] for k in ("output_i","output_tp","output_lra","normalization_type")}},indent=1))
