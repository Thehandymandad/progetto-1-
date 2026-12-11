#!/usr/bin/env bash
# Prova veloce di un file scene SENZA video: usa "script" (testo finto) del file al posto della trascrizione.
#   tools/prova.sh scenes/prove/mio.json [reel|youtube] [scenes|all|t1 t2 …]  -> work/prove/<nome>_<formato>/foglio.jpg
# Con "all" crea anche il video di prova <nome>_<formato>.mp4 (grafica su sfondo fisso, con effetti sonori).
set -e
cd "$(dirname "$0")/.."
SC=$(realpath "$1"); FMT=${2:-reel}; shift; shift || true; WHAT=${@:-scenes}
NAME=$(basename "${SC%.*}"); OUT=work/prove/${NAME}_$FMT; rm -rf "$OUT"; mkdir -p "$OUT"
PORT=${PORT:-$((8800 + RANDOM % 900))}
( cd gfx && exec python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 ) & SRV=$!
trap "kill $SRV 2>/dev/null" EXIT
sleep 0.8
mkdir -p gfx/_prove; REL=_prove/${NAME}.json; cp "$SC" "gfx/$REL"   # il server vede solo gfx/
( cd gfx && SCENES="$REL" PLAN=auto FORMAT=$FMT PORT=$PORT node render.mjs "../$OUT" $WHAT )
python3 -I tools/preview.py "$OUT" ${BG:-}
if [ "$WHAT" = "all" ]; then
  python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));json.dump({'dur':d['dur']-1.0,'cuts':[[0,0,0]],'words':[]},open(sys.argv[2],'w'))" "$OUT/scenes_timing.json" "$OUT/plan.json"
  python3 -I pipeline/audio.py "$OUT/sfx.json" "$OUT/plan.json" "$OUT" >/dev/null
  ffmpeg -v error -y -framerate 30 -pattern_type glob -i "$OUT/p_*.jpg" -i "$OUT/sfx.wav" -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -shortest "$OUT/${NAME}_$FMT.mp4"
  echo "$OUT/${NAME}_$FMT.mp4"
fi
