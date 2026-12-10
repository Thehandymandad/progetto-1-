"""Mastering voce: catena EQ/compressore dal brand kit + loudnorm a due passate (-14 LUFS, TP -1).
Uso: python3 -I pipeline/audio_master.py <in.mp4> <out.mp4> [--theme brand_kit/theme.json]"""
import argparse, json, re, subprocess
from pathlib import Path

ap = argparse.ArgumentParser(); ap.add_argument("inp"); ap.add_argument("out")
ap.add_argument("--theme", default="brand_kit/theme.json")
ap.add_argument("--loudnorm-only", action="store_true", help="solo loudnorm (export finali: niente doppia compressione)")
a = ap.parse_args()
au = json.loads(Path(a.theme).read_text())["audio"]
chain = "" if a.loudnorm_only else au["voice_chain"] + ","
base = f"{chain}loudnorm=I={au['lufs']}:TP={au['true_peak']}:LRA=11"
err = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.inp, "-af", base + ":print_format=json", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
m = json.loads(re.findall(r"\{[^{}]*\}", err)[-1])
af = (f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.inp, "-c:v", "copy", "-af", af, "-ar", "48000",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.out], check=True)
print("ok:", a.out)
