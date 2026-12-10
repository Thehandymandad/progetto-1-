"""Pipeline completa: raw_footage/<clip> -> output/youtube + output/reels (+ varianti A/B).

  FASE 1  trascrizione locale (faster-whisper, cache) -> tagli silenzi/intercalari (EDL)
          -> render base con video-use (grade per segmento, fade 30 ms, concat lossless)
          -> mastering voce (EQ/compressore + loudnorm 2 passate -14 LUFS / -1 dBTP)
  FASE 2  progetti HyperFrames: YouTube 16:9 + Reel 9:16 (una per variante A/B)
  FASE 3  hyperframes check (errori = stop) -> render paralleli -> verifica ffprobe/loudness

Uso:
  python3 -I pipeline/run_pipeline.py raw_footage/clip.mp4                # tutto
  python3 -I pipeline/run_pipeline.py raw_footage/clip.mp4 --only youtube
  python3 -I pipeline/run_pipeline.py raw_footage/clip.mp4 --only reels --variants v01,v03 --jobs 3
  python3 -I pipeline/run_pipeline.py raw_footage/IMG_0695.mov --only reels --plan wa_excel --name IMG_0695 \
          --variants-file brand_kit/reel_variants_IMG_0695.json      # clip diversa dal test
"""
from __future__ import annotations
import argparse, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PY = [sys.executable, "-I"]
VIDEO_USE = Path(os.environ.get("VIDEO_USE_DIR", Path.home() / "Developer/video-use"))
HF_CLI = Path(os.environ.get("HF_SKILLS", Path.home() / ".claude/skills")) / "hyperframes/scripts/plugin-cli.mjs"
YT_GAP = 0.45


def sh(cmd, **kw):
    print("  $", " ".join(map(str, cmd))[:160], flush=True)
    return subprocess.run(list(map(str, cmd)), check=True, **kw)


def base_for(src: Path, edit: Path, tag: str, gap: float) -> Path:
    """FASE 1 per un formato/soglia: EDL + base graded + mastering (cache su disco)."""
    out = edit / f"base_{tag}.mp4"
    if out.exists() and (edit / f"edl_{tag}.json").exists():
        return out
    sh(PY + [ROOT / "pipeline/auto_cut.py", "--edit-dir", edit, "--source", src, "--gap", gap, "--tag", tag])
    raw = edit / f"base_{tag}_raw.mp4"
    sh([sys.executable, VIDEO_USE / "helpers/render.py", edit / f"edl_{tag}.json", "-o", raw, "--no-loudnorm"],
       stdout=subprocess.DEVNULL)
    sh(PY + [ROOT / "pipeline/audio_master.py", raw, out])
    return out


def check(project: Path):
    r = subprocess.run(["node", HF_CLI, "check", "--json"], cwd=project, capture_output=True, text=True)
    t = r.stdout
    d = json.loads(t[t.index("{"):t.rindex("}") + 1])
    if not d.get("ok"):
        sys.exit(f"hyperframes check FALLITO in {project}: vedi .hyperframes/artifacts/checks/")
    print(f"  check ok: {project.name}")


def render(project: Path, out: Path):
    out.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["node", HF_CLI, "render", ".", "-o", out], cwd=project, capture_output=True, text=True)
    if r.returncode != 0 or not out.exists():
        raise RuntimeError(f"render fallito: {project}\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}")
    # il mix di HyperFrames cambia il livello: ri-normalizza l'export a -14 LUFS / -1 dBTP (video in copia)
    tmp = out.with_suffix(".premaster.mp4"); out.rename(tmp)
    sh(PY + [ROOT / "pipeline/audio_master.py", tmp, out, "--loudnorm-only"], stdout=subprocess.DEVNULL)
    tmp.unlink()
    dur = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).decode().strip()
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"],
                        capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1]
    pk = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1]
    print(f"  ✓ {out.relative_to(ROOT)}  {float(dur):.2f}s  {i} LUFS  peak {pk} dBTP", flush=True)
    return dict(file=str(out.relative_to(ROOT)), duration=float(dur), lufs=float(i), true_peak=float(pk))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source", type=Path)
    ap.add_argument("--only", choices=["youtube", "reels", "all"], default="all")
    ap.add_argument("--variants", default="", help="id separati da virgola (default: tutte)")
    ap.add_argument("--jobs", type=int, default=3, help="render HyperFrames in parallelo")
    ap.add_argument("--build-only", action="store_true", help="genera e verifica i progetti senza renderizzare")
    ap.add_argument("--plan", default="demo", help="coreografia in build_hf.py (demo, wa_excel, …)")
    ap.add_argument("--variants-file", type=Path, default=ROOT / "brand_kit/reel_variants.json")
    ap.add_argument("--name", default="", help="clip diversa dal test: cartella di lavoro edit/<name>/ e output in output/*/<name>/")
    a = ap.parse_args()
    src = a.source.resolve()
    edit = ROOT / "edit" / a.name if a.name else ROOT / "edit"
    out_sub = Path(a.name) if a.name else Path()
    os.chdir(ROOT)

    print("FASE 1 · trascrizione")
    sh(PY + [ROOT / "pipeline/transcribe_local.py", src, "--edit-dir", edit])
    sh([sys.executable, VIDEO_USE / "helpers/pack_transcripts.py", "--edit-dir", edit], stdout=subprocess.DEVNULL)

    jobs = []  # (project_dir, output_file)
    if a.only in ("youtube", "all"):
        print("FASE 1/2 · YouTube 16:9")
        base = base_for(src, edit, "youtube", YT_GAP)
        proj = edit / "hf/youtube"
        sh(PY + [ROOT / "pipeline/build_hf.py", "--format", "youtube", "--base", base, "--edl", edit / "edl_youtube.json",
                 "--words", edit / "words_output_youtube.json", "--plan", a.plan, "--out", proj])
        check(proj)
        jobs.append((proj, ROOT / "output/youtube" / out_sub / "YouTube_16x9_v01.mp4"))
    if a.only in ("reels", "all"):
        variants = json.loads(a.variants_file.read_text())["variants"]
        if a.variants:
            keep = set(a.variants.split(","))
            variants = [v for v in variants if v["id"] in keep]
        for i, v in enumerate(variants):
            print(f"FASE 1/2 · Reel 9:16 {v['id']}")
            gap = v.get("gap", 0.30)
            tag = f"reel_g{int(round(gap * 100)):03d}"
            base = base_for(src, edit, tag, gap)
            proj = edit / f"hf/reel_{v['id']}"
            sh(PY + [ROOT / "pipeline/build_hf.py", "--format", "reel", "--base", base, "--edl", edit / f"edl_{tag}.json",
                     "--words", edit / f"words_output_{tag}.json", "--variant", json.dumps(v, ensure_ascii=False), "--plan", a.plan, "--out", proj])
            check(proj)
            # la variante principale va anche in output/reels/, tutte in trial_reels_ab/
            name = f"Reel_9x16_{v['id']}.mp4"
            jobs.append((proj, ROOT / "output/reels" / out_sub / "trial_reels_ab" / name))
    if a.build_only:
        return
    print(f"FASE 3 · render ({len(jobs)} video, {a.jobs} in parallelo)")
    with ThreadPoolExecutor(a.jobs) as ex:
        results = list(ex.map(lambda j: render(*j), jobs))
    for r in results:
        if "Reel_9x16_v01" in r["file"]:
            main_reel = ROOT / "output/reels" / out_sub / "Reel_9x16_v01.mp4"
            main_reel.write_bytes((ROOT / r["file"]).read_bytes())
    report = ROOT / "output/render_report.json"
    old = json.loads(report.read_text()) if report.exists() else []
    merged = {x["file"]: x for x in old + results}
    report.write_text(json.dumps(sorted(merged.values(), key=lambda x: x["file"]), indent=1))
    print("fatto:", report.relative_to(ROOT))


if __name__ == "__main__":
    main()
