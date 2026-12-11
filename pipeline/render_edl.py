import json, subprocess, sys
# Rende un edl.json (sources/ranges) come anteprima di solo montaggio, con crossfade audio di 20 ms alle giunte.
# Scritto dal montatore per IMG_0695; percorsi fissi in testa al file.
ROOT="/home/user/progetto-1-"
edl=json.load(open(f"{ROOT}/edit/IMG_0695/produzione/edl.json"))
src=edl["sources"]["IMG_0695"]
R=edl["ranges"]; n=len(R); FPS=30; H=0.010; D=0.020
fr=[(round(r["start"]*FPS), round(r["end"]*FPS)) for r in R]
total=sum(b-a for a,b in fr)/FPS
SRC_AEND=13.518333
aend=min(total, total-(fr[-1][1]/FPS-SRC_AEND))
f=[]
for i,(a,b) in enumerate(fr):
    f.append(f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]")
    s=a/FPS-(H if i>0 else 0); e=b/FPS+(H if i<n-1 else 0)
    f.append(f"[0:a]atrim=start={s:.4f}:end={e:.4f},asetpts=PTS-STARTPTS[a{i}]")
f.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0[vc]")
prev="a0"
for i in range(1,n):
    f.append(f"[{prev}][a{i}]acrossfade=d={D}:c1=tri:c2=tri[x{i}]"); prev=f"x{i}"
f.append(f"[{prev}]apad,atrim=end={total:.4f},afade=t=out:st={aend-0.04:.4f}:d=0.04[ac]")
cmd=["ffmpeg","-hide_banner","-loglevel","error","-y","-i",src,"-filter_complex",";".join(f),
 "-map","[vc]","-map","[ac]","-c:v","libx264","-preset","slow","-crf","18","-pix_fmt","yuv420p",
 "-r","30","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
 "-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",sys.argv[1]]
print(";\n".join(f)); subprocess.run(cmd,check=True); print("total",total)
