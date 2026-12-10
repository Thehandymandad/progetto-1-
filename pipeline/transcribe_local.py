"""Trascrizione locale word-level con faster-whisper, nel formato JSON di
ElevenLabs Scribe che gli helper di video-use si aspettano
(words[] con type 'word' | 'spacing', start, end, speaker_id).

Cache: se edit/transcripts/<stem>.json esiste, salta (Hard Rule 9 di video-use).

Uso: python3 -I pipeline/transcribe_local.py <video> [--edit-dir edit] [--model small] [--language it]
"""
import argparse, json, subprocess, tempfile
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", type=Path)
    ap.add_argument("--edit-dir", type=Path, default=Path("edit"))
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default="it")
    a = ap.parse_args()
    out = a.edit_dir / "transcripts" / f"{a.video.stem}.json"
    if out.exists():
        print(f"cached: {out}"); return
    out.parent.mkdir(parents=True, exist_ok=True)
    from faster_whisper import WhisperModel
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "a.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(a.video), "-vn", "-ac", "1", "-ar", "16000",
                        "-c:a", "pcm_s16le", str(wav)], check=True)
        import wave, numpy as np
        with wave.open(str(wav)) as wf:
            pcm = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
        model = WhisperModel(a.model, device="cpu", compute_type="int8")
        # initial_prompt con intercalari: spinge Whisper a trascriverli invece di normalizzarli
        segs, info = model.transcribe(pcm, language=a.language, word_timestamps=True, vad_filter=False,
                                      condition_on_previous_text=False,
                                      initial_prompt="Ehm, allora, uhm... cioè, ecco.")
        words, prev_end = [], 0.0
        for s in segs:
            for w in s.words:
                txt = w.word.strip()
                if not txt:
                    continue
                if w.start > prev_end:
                    words.append({"text": " ", "start": round(prev_end, 3), "end": round(w.start, 3),
                                  "type": "spacing", "speaker_id": "speaker_0"})
                words.append({"text": txt, "start": round(w.start, 3), "end": round(w.end, 3), "type": "word",
                              "speaker_id": "speaker_0", "logprob": round(w.probability, 3)})
                prev_end = w.end
    data = {"language_code": info.language, "language_probability": info.language_probability,
            "text": " ".join(w["text"] for w in words if w["type"] == "word"), "words": words,
            "engine": f"faster-whisper/{a.model}"}
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"ok: {out} ({sum(w['type']=='word' for w in words)} parole)")


if __name__ == "__main__":
    main()
