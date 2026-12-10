"""Genera un girato di test (talking head stilizzato + voce TTS con pause).

Uso: python3 -I pipeline/make_test_footage.py <voice.onnx> <out.mp4>
"""
import subprocess, sys, wave, tempfile, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

LINES = [
    ("Ciao a tutti! Oggi vi mostro tre strumenti che uso ogni giorno per lavorare meglio.", 1.6),
    ("Ehm... allora.", 1.3),
    ("Il primo è il calendario. Blocco ogni mattina due ore solo per il lavoro profondo, senza notifiche.", 2.1),
    ("Il secondo strumento è una lista di priorità: massimo tre cose al giorno.", 1.5),
    ("Il terzo è il timer. Venticinque minuti di concentrazione, cinque di pausa.", 1.9),
    ("Con questi tre strumenti ho raddoppiato la mia produttività. Provateli, e fatemi sapere nei commenti!", 1.2),
]
SR, FPS, W, H = 22050, 30, 1920, 1080

def tts(voice, text, out):
    subprocess.run([sys.executable, "-m", "piper", "-m", voice, "-f", str(out)], input=text.encode(), check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def main(voice, out):
    tmp = Path(tempfile.mkdtemp())
    chunks = [np.zeros(int(SR * 0.8), np.float32)]
    for i, (text, pause) in enumerate(LINES):
        p = tmp / f"l{i}.wav"; tts(voice, text, p)
        with wave.open(str(p)) as w:
            a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
            rate = w.getframerate()
        if rate != SR:
            a = np.interp(np.linspace(0, len(a), int(len(a) * SR / rate), endpoint=False), np.arange(len(a)), a)
        # leggero rumore di stanza nelle pause, come un girato vero
        chunks += [a * 0.55, (np.random.default_rng(i).standard_normal(int(SR * pause)) * 0.002).astype(np.float32)]
    audio = np.concatenate(chunks)
    audio += (np.random.default_rng(99).standard_normal(len(audio)) * 0.0015).astype(np.float32)
    wav = tmp / "voice.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    n = int(len(audio) / SR * FPS)
    hop = SR // FPS
    env = np.array([np.sqrt(np.mean(audio[i*hop:(i+1)*hop] ** 2) + 1e-9) for i in range(n)])
    env = np.clip(env / (env.max() * 0.6), 0, 1)

    # sfondo "studio" piatto e leggermente caldo (così il grade si vede)
    yy, xx = np.mgrid[0:H, 0:W]
    vign = 1 - 0.35 * (((xx - W/2) / W) ** 2 + ((yy - H/2) / H) ** 2) * 2.2
    base = np.stack([118 * vign, 104 * vign, 92 * vign], -1).clip(0, 255).astype(np.uint8)
    bg = Image.fromarray(base)
    d = ImageDraw.Draw(bg)
    d.rectangle([1380, 180, 1700, 760], fill=(92, 82, 76))      # libreria
    for k in range(5): d.rectangle([1395, 200 + k*110, 1685, 214 + k*110], fill=(70, 60, 55))
    d.ellipse([160, 640, 420, 900], fill=(80, 98, 70))          # pianta
    bg = bg.filter(ImageFilter.GaussianBlur(6))                 # profondità di campo

    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-i", str(wav), "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "22", "-g", str(FPS), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                           "-shortest", str(out)], stdin=subprocess.PIPE)
    for f in range(n):
        t = f / FPS
        im = bg.copy(); d = ImageDraw.Draw(im)
        cx = W/2 + math.sin(t * 0.7) * 14; cy = 430 + math.sin(t * 1.3) * 6 - env[f] * 4
        d.ellipse([cx-330, 700, cx+330, 1300], fill=(40, 52, 78))            # spalle / maglia
        d.rectangle([cx-55, 590, cx+55, 720], fill=(196, 150, 122))          # collo
        d.ellipse([cx-150, cy-190, cx+150, cy+190], fill=(214, 168, 138))    # testa
        d.chord([cx-160, cy-215, cx+160, cy+40], 180, 360, fill=(58, 40, 30))  # capelli
        for ex in (-55, 55):
            blink = 2 if (f % 110) in (0, 1, 2) else 11
            d.ellipse([cx+ex-13, cy-15-blink, cx+ex+13, cy-15+blink], fill=(35, 28, 26))
        m = 6 + env[f] * 34
        d.ellipse([cx-42, cy+80-m/2, cx+42, cy+80+m/2], fill=(110, 45, 45))
        ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()
    print(f"ok: {out} ({n/FPS:.1f}s)")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
