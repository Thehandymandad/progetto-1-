# Taglia le pause secondo plan.json (micro-fade audio contro i click) + 1s di coda per l'outro.
# Uso: python3 pipeline/cut.py input.mov work/plan.json work/cut.mov
import sys, json, subprocess
src, plan, out = sys.argv[1:4]
segs = json.load(open(plan))["segs"]
f, v = [], []
for i, (s, e) in enumerate(segs):
    d = e - s
    f.append(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,"
             f"afade=t=in:d=0.012,afade=t=out:st={d-0.015:.3f}:d=0.015[a{i}]")
    v.append(f"[v{i}][a{i}]")
fc = ";".join(f) + ";" + "".join(v) + f"concat=n={len(segs)}:v=1:a=1[cv][ca];" \
     "[cv]fps=30,tpad=stop_mode=clone:stop_duration=1.0[ov];[ca]apad=pad_dur=1.0[oa]"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-filter_complex", fc, "-map", "[ov]", "-map", "[oa]",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p",
                "-c:a", "pcm_s16le", out], check=True)
