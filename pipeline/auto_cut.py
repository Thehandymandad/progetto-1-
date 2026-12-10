"""Taglio automatico di silenzi, pause e intercalari -> edit/edl.json (formato video-use)
+ edit/words_output.json (parole rimappate sulla timeline di output, Hard Rule 5).

Regole (da video-use SKILL.md): tagli solo su confini di parola, padding 30-200 ms,
le pause >= GAP_CUT diventano tagli, le frasi composte solo da intercalari vengono rimosse.

Uso: python3 -I pipeline/auto_cut.py --edit-dir edit --source raw_footage/x.mp4 [--gap 0.30]
"""
import argparse, json, re, subprocess
import numpy as np
from pathlib import Path

FILLERS = {"ehm", "uhm", "eh", "ehh", "mmm", "uhm", "cioè", "allora", "ecco", "boh", "um", "uh"}
# correzioni di riconoscimento: testo mostrato a schermo (i tempi restano quelli di Whisper)
CORRECTIONS = {"time,": "timer.", "raddupeato": "raddoppiato", "time": "timer"}
PAD_BEFORE, PAD_AFTER = 0.05, 0.08


def norm(t):
    return re.sub(r"[^\wàèéìòù]", "", t.lower())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--edit-dir", type=Path, default=Path("edit"))
    ap.add_argument("--source", type=Path, required=True)
    ap.add_argument("--gap", type=float, default=0.30, help="pausa minima che diventa un taglio (s)")
    ap.add_argument("--threshold-db", type=float, default=-42.0, help="soglia minima di parlato (dBFS)")
    ap.add_argument("--tail", type=float, default=0.9, help="coda dopo l'ultima parola (s), per il finale")
    ap.add_argument("--tag", default="", help="suffisso: edl_<tag>.json / words_output_<tag>.json")
    ap.add_argument("--theme", type=Path, default=Path("brand_kit/theme.json"))
    a = ap.parse_args()
    stem = a.source.stem
    tr = json.loads((a.edit_dir / "transcripts" / f"{stem}.json").read_text())
    words = [dict(w) for w in tr["words"] if w["type"] == "word"]
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                         "-of", "csv=p=0", str(a.source)]).decode())

    # 0) Whisper allunga spesso la prima parola dopo una pausa inglobando silenzio (e a volte l'ultima):
    #    rifinisco i bordi di ogni parola sull'energia reale dell'audio (RMS a 10 ms).
    pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(a.source), "-vn", "-ac", "1",
                                                 "-ar", "16000", "-f", "s16le", "-"]), np.int16).astype(np.float32) / 32768
    hop = 160
    rms = np.sqrt(np.convolve(pcm ** 2, np.ones(hop * 2) / (hop * 2), mode="same")[::hop] + 1e-12)
    db = 20 * np.log10(rms)
    thr = max(a.threshold_db, float(np.percentile(db, 10)) + 12)  # sopra il rumore di fondo della stanza
    active = db > thr
    moved = 0.0
    for w in words:
        i0, i1 = int(w["start"] * 100), max(int(w["start"] * 100) + 1, int(w["end"] * 100))
        idx = np.flatnonzero(active[i0:i1])
        if idx.size == 0:
            continue
        ns, ne = (i0 + idx[0]) / 100, (i0 + idx[-1] + 1) / 100
        if ns - w["start"] > 0.03 and ns < w["end"] - 0.05:
            moved += ns - w["start"]; w["start"] = round(ns, 3)
        if w["end"] - ne > 0.03 and ne > w["start"] + 0.05:
            moved += w["end"] - ne; w["end"] = round(ne, 3)
    print(f"  bordi rifiniti sull'energia (soglia {thr:.1f} dBFS): {moved:.2f}s di silenzio tolto dalle parole")

    # 1) frasi = gruppi di parole separati da pause >= gap
    groups, cur = [], [words[0]]
    for prev, w in zip(words, words[1:]):
        if w["start"] - prev["end"] >= a.gap:
            groups.append(cur); cur = []
        cur.append(w)
    groups.append(cur)
    # 2) scarta i gruppi fatti solo di intercalari; togli intercalari a inizio gruppo
    kept = []
    for g in groups:
        while g and norm(g[0]["text"]) in FILLERS and len(g) > 1 and norm(g[1]["text"]) in FILLERS | {""}:
            g = g[1:]
        if all(norm(w["text"]) in FILLERS for w in g):
            print("  taglio intercalare:", " ".join(w["text"] for w in g)); continue
        kept.append(g)
    # 3) range con padding, senza invadere il gruppo vicino (metà della pausa al massimo)
    ranges = []
    all_starts = [g[0]["start"] for g in groups]; all_ends = [g[-1]["end"] for g in groups]
    for g in kept:
        s, e = g[0]["start"], g[-1]["end"]
        i = all_starts.index(s)
        prev_end = all_ends[i - 1] if i > 0 else 0.0
        next_start = all_starts[i + 1] if i + 1 < len(groups) else dur
        s2 = max(s - PAD_BEFORE, (prev_end + s) / 2, 0.0)
        e2 = min(e + PAD_AFTER, (e + next_start) / 2, dur)
        ranges.append({"source": stem, "start": round(s2, 3), "end": round(e2, 3),
                       "quote": " ".join(w["text"] for w in g), "words": g})
    if ranges:  # finale: lascia respirare l'ultima inquadratura (CTA leggibile >= 2 s)
        ranges[-1]["end"] = round(min(dur, kept[-1][-1]["end"] + a.tail), 3)
    # 4) parole sulla timeline di output: out = word.start - seg_start + seg_offset
    out_words, off = [], 0.0
    for r in ranges:
        for w in r.pop("words"):
            txt = CORRECTIONS.get(w["text"], w["text"])
            out_words.append({"id": f"w{len(out_words)}", "text": txt,
                              "start": round(w["start"] - r["start"] + off, 3),
                              "end": round(w["end"] - r["start"] + off, 3)})
        r["reason"] = "auto: frase continua, pause >= %.2fs rimosse" % a.gap
        off += r["end"] - r["start"]
    theme = json.loads(a.theme.read_text())
    edl = {"version": 1, "sources": {stem: str(a.source.resolve())}, "ranges": ranges,
           "grade": theme["grade_filter"], "overlays": [], "total_duration_s": round(off, 3)}
    (a.edit_dir / f"edl{'_' + a.tag if a.tag else ''}.json").write_text(json.dumps(edl, ensure_ascii=False, indent=1))
    (a.edit_dir / f"words_output{'_' + a.tag if a.tag else ''}.json").write_text(json.dumps(out_words, ensure_ascii=False, indent=1))
    print(f"ok: {len(ranges)} segmenti, {dur:.2f}s -> {off:.2f}s (-{dur-off:.2f}s di tempi morti)")


if __name__ == "__main__":
    main()
