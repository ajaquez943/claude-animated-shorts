#!/usr/bin/env bash
# Voice-first final mix (mandatory for every What If episode).
# Usage: final_mix.sh <video_in> <voice.wav> <sound.wav> <out.mp4>
#   video_in: the rendered picture (an .mp4/.mov, or a concat list .txt of parts)
# What it does:
#   - voice +11 dB, sound -9 dB (voice ends up ~12 dB above the effects/music)
#   - the sound ducks under the voice whenever he talks (sidechain), and comes back in pauses
#   - whole mix normalized to -14 LUFS (YouTube loudness), true peak -1.5 dB
#   - length is locked to the video (no trimmed endings)
# Check after: the printed I: line should read about -14 LUFS.
# If the voice is still buried, raise VOICE_DB; if the effects vanish, raise SOUND_DB.
set -euo pipefail
IN=$1 VOICE=$2 SOUND=$3 OUT=$4
VOICE_DB=${VOICE_DB:-11} SOUND_DB=${SOUND_DB:--9}
if [[ $IN == *.txt ]]; then SRC=(-f concat -safe 0 -i "$IN"); else SRC=(-i "$IN"); fi
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
if [[ $IN == *.txt ]]; then
  D=$(dirname "$IN"); DUR=0
  while read -r _ f; do DUR=$(python3 -c "print($DUR + $(dur "$D/${f//\'/}"))"); done < "$IN"
else DUR=$(dur "$IN"); fi
ffmpeg -loglevel error -y "${SRC[@]}" -i "$VOICE" -i "$SOUND" -filter_complex \
  "[1]volume=${VOICE_DB}dB,apad,asplit[v1][v2];[2]volume=${SOUND_DB}dB[s];[s][v1]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[sd];[v2][sd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${DUR}[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -t "$DUR" "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^\s+I:"
