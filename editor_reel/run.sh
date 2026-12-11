#!/usr/bin/env bash
# Pipeline completa: ./run.sh mio_video.mov
set -e
IN="$1"; mkdir -p work out
ffmpeg -v error -y -i "$IN" -ac 1 -ar 16000 work/a.wav
python3 pipeline/transcribe.py work/a.wav work/words.tsv
python3 pipeline/plan.py work/words.tsv work/a.wav work/plan.json
python3 pipeline/cut.py "$IN" work/plan.json work/cut.mov
cp work/plan.json gfx/plan.json
( cd gfx && [ -d node_modules ] || npm install && npx playwright install chromium )
( cd gfx && python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & echo $! > ../work/srv.pid )
sleep 1
( cd gfx && node render.mjs ../work/ov all )
kill "$(cat work/srv.pid)"
python3 pipeline/comp.py work/ov final
python3 pipeline/audio.py
ffmpeg -v error -y -i work/cut.mov -i work/music.wav -i work/sfx.wav -filter_complex \
 "[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=7,asplit[v][vs];[1:a]volume=0.16,lowpass=f=7000[m];[m][vs]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[md];[2:a]volume=0.55[s];[v][md][s]amix=inputs=3:normalize=0,alimiter=limit=0.95,aformat=channel_layouts=stereo[out]" \
 -map "[out]" -ar 48000 -c:a pcm_s16le work/mix.wav
ffmpeg -v error -y -i work/video_noaudio.mp4 -i work/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/finale.mp4
echo "Fatto: out/finale.mp4"
