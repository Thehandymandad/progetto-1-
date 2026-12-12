#!/usr/bin/env bash
# Pipeline completa.
#   ./run.sh video.mov scenes/mio.json            -> out/<nome>_<formato>.mp4
#   ./run.sh video.mov scenes/mio.json youtube    (formato: reel | youtube; default quello scritto in scenes.json)
#   ./run.sh video.mov                            solo trascrizione + tagli: stampa le parole numerate per scrivere scenes.json
# Regolazioni per video (facoltative), in scenes.json o come variabili d'ambiente (l'ambiente vince):
#   "audio": {"voice_pre": "<filtri ffmpeg>", "music": 0.16}  -> VOICE_PRE: filtri di pulizia della voce dopo il passa-alto
#                                                              (es. notch su un fischio); MUSIC: volume della base
#   VOICE_FX="<catena>"                                        -> sostituisce l'intera catena della voce (per prove)
#   Il mix audio è in pipeline/mix.sh (si prova da solo: pipeline/mix.sh work/<nome> [cartella]); MUSIC_FADE=0.6 di default
#   "grade": {"gain": [R,G,B], "exposure": 1.0, "sat": 1.04, "hdr": "auto"}  -> GRADE, letto da pipeline/comp.py
set -e
IN=$(realpath "$1"); SC=${2:+$(realpath "$2")}; FMT="$3"; NAME=$(basename "${IN%.*}")
cd "$(dirname "$0")"
W=work/$NAME; mkdir -p "$W" out
if [ ! -f "$W/plan.json" ] || [ "$IN" -nt "$W/plan.json" ]; then
  ffmpeg -v error -y -i "$IN" -ac 1 -ar 16000 "$W/a.wav"
  python3 pipeline/transcribe.py "$W/a.wav" "$W/words.tsv" "${WHISPER:-small}"
  python3 pipeline/plan.py "$W/words.tsv" "$W/a.wav" "$W/plan.json"
  python3 pipeline/cut.py "$IN" "$W/plan.json" "$W/cut.mov"
fi
python3 pipeline/parole.py "$W/plan.json" > "$W/parole.txt"
if [ -z "$SC" ]; then cat "$W/parole.txt"; echo "Ora scrivi scenes/$NAME.json e rilancia: ./run.sh $IN scenes/$NAME.json"; exit 0; fi
FMT=${FMT:-$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('format','reel'))" "$SC")}
cfg() { python3 -c "import json,sys;v=json.load(open(sys.argv[1])).get(sys.argv[2]);v=v.get(sys.argv[3]) if len(sys.argv)>3 and isinstance(v,dict) else v
print('' if v is None else v if isinstance(v,str) else json.dumps(v))" "$SC" "$@"; }
VOICE_PRE=${VOICE_PRE:-$(cfg audio voice_pre)}; MUSIC=${MUSIC:-$(cfg audio music)}; export GRADE=${GRADE:-$(cfg grade)}
cp "$W/plan.json" gfx/plan.json; cp "$SC" gfx/scenes.json
[ -d gfx/node_modules ] || ( cd gfx && npm install )
PORT=${PORT:-8765}
( cd gfx && exec python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 ) & echo $! > "$W/srv.pid"
sleep 1
rm -rf "$W/ov"; ( cd gfx && FORMAT=$FMT PORT=$PORT node render.mjs "../$W/ov" all ) || { kill "$(cat $W/srv.pid)"; exit 1; }
kill "$(cat $W/srv.pid)" || true
python3 pipeline/comp.py "$W/ov" final "$W/cut.mov" "$W/plan.json" "$W/video_noaudio.mp4"
python3 pipeline/audio.py "$W/ov/sfx.json" "$W/plan.json" "$W"
# mix in due passaggi (voce su work/<nome>/voice.wav, poi base in ducking + effetti): vedi pipeline/mix.sh
VOICE_PRE="$VOICE_PRE" MUSIC="$MUSIC" VOICE_FX="${VOICE_FX:-}" bash pipeline/mix.sh "$W"
ffmpeg -v error -y -i "$W/video_noaudio.mp4" -i "$W/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "out/${NAME}_${FMT}.mp4"
echo "Fatto: out/${NAME}_${FMT}.mp4"
# controllo qualità automatico (audio, silenzi, voce su ogni parola, volto coperto se comp scrive face.json, fogli contatto)
python3 tools/qc.py "out/${NAME}_${FMT}.mp4" "$W" "$W/qc" || echo "ATTENZIONE: il controllo automatico ha trovato difetti bloccanti, vedi $W/qc/qc.md"
