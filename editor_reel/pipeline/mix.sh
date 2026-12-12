#!/usr/bin/env bash
# Mix finale: voce trattata + base musicale in ducking + effetti. Chiamato da run.sh, ma si lancia anche da solo
# (per provare l'audio senza rifare la grafica):
#   pipeline/mix.sh work/<nome>                 -> work/<nome>/voice.wav e work/<nome>/mix.wav
#   pipeline/mix.sh work/<nome> <cartella>      -> scrive voice.wav e mix.wav in <cartella> (prove)
# Legge dalla cartella di lavoro cut.mov (voce), music.wav e sfx.wav (pipeline/audio.py).
# Variabili (le passa run.sh, lette da scenes.json "audio"):
#   VOICE_PRE   filtri di pulizia della voce dopo il passa-alto (es. notch su un fischio)
#   VOICE_FX    intera catena della voce (sostituisce quella di default, per prove)
#   MUSIC       volume della base (default 0.16)
#   MUSIC_FADE  dissolvenza della base in coda, in secondi (default 0.6)
#   STEMS=1     scrive anche music_duck.wav (la base dopo il ducking, per misurarla)
# Due passaggi, non un grafo unico: con loudnorm (che tiene 3 s in memoria) dentro lo stesso filter_complex di
# sidechaincompress/amix, gli ultimi ~3 s della voce e della base andavano persi (IMG_0728 e IMG_0695, giro 2).
# Il mix dura quanto il video (traccia video di cut.mov): voce, base ed effetti portati a quella durata.
set -euo pipefail
W=$1; O=${2:-$1}; mkdir -p "$O"
VOICE_FX=${VOICE_FX:-highpass=f=80${VOICE_PRE:+,$VOICE_PRE},acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=7}
FADE=${MUSIC_FADE:-0.6}
# 1) voce finita su file
ffmpeg -v error -y -i "$W/cut.mov" -map 0:a:0 -af "pan=mono|c0=0.5*c0+0.5*c1,${VOICE_FX}" -ar 48000 -c:a pcm_s24le "$O/voice.wav"
# durata del mix = durata del video (traccia video di cut.mov, uguale a video_noaudio.mp4); se manca, quella della voce
DURA=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$W/cut.mov" | head -1)
case "$DURA" in ''|N/A) DURA=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$O/voice.wav");; esac
FST=$(python3 -c "import sys;d,f=map(float,sys.argv[1:]);print(f'{max(0.0,d-f):.4f}')" "$DURA" "$FADE")
# 2) base (portata alla durata del video, dissolvenza in coda) in ducking contro la voce, più effetti
MAP=(-map "[out]" -ar 48000 -c:a pcm_s16le "$O/mix.wav"); DUCK="[md]"; SPLIT=""
if [ "${STEMS:-}" = 1 ]; then SPLIT=";[md]asplit[md1][md2]"; DUCK="[md1]"; MAP+=(-map "[md2]" -ar 48000 -c:a pcm_f32le "$O/music_duck.wav"); fi
ffmpeg -v error -y -i "$O/voice.wav" -i "$W/music.wav" -i "$W/sfx.wav" -filter_complex \
 "[0:a]apad,atrim=end=${DURA},asplit[v][vs];[1:a]volume=${MUSIC:-0.16},lowpass=f=7000,apad,atrim=end=${DURA},afade=t=out:st=${FST}:d=${FADE}[m];[m][vs]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[md]${SPLIT};[2:a]volume=0.55,apad[s];[v]${DUCK}[s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,aformat=channel_layouts=stereo[out]" \
 "${MAP[@]}"
