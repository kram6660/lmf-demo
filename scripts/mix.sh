#!/usr/bin/env bash
# mix voices (placed at their slot start) over bgm, mux onto silent video
set -e
V=${1:-out/video_silent.mp4}; O=${2:-out/lmf_demo.mp4}
args=(-i audio/bgm.wav); filt=""; n=2; labels=""
for row in $(python3 -c "import json;[print(f\"{l['id']},{int(l['from']/30*1000)}\") for l in json.load(open('timeline.json'))['lines']]"); do
  id=${row%,*}; ms=${row#*,}; args+=(-i audio/$id.wav)
  filt+="[$n:a]adelay=${ms}|${ms},volume=1.6[v$n];"; labels+="[v$n]"; n=$((n+1))
done
filt+="[1:a]volume=0.8[bg];${labels}amix=inputs=$((n-2)):normalize=0,asplit[vo1][vo2];[bg][vo1]sidechaincompress=threshold=0.05:ratio=4:release=300[bgd];[bgd][vo2]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
ffmpeg -y -loglevel error -i "$V" "${args[@]}" -filter_complex "$filt" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$O"
echo done "$O"
