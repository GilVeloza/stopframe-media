#!/bin/bash
# Check sheet: first frame and a frame at 70% of every cut fragment, in cutting order.
#   bash scripts/folha.sh OUT.jpg   (from reels/penrose-b)
set -euo pipefail
OUT="$1"
TMP=$(mktemp -d)
i=0
for f in c-hook c-gancho c-dor-a c-dor-b c-segredo c-mec-a c-mec-b c-dia1 c-dia4 c-dia9 c-volta c-preco-a c-preco-b c-licao c-fim; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "assets/clips/$f.mp4")
  m=$(python3 -c "print(round($d*0.7,2))")
  for t in 0.05 "$m"; do
    i=$((i+1))
    ffmpeg -nostdin -v error -y -ss "$t" -i "assets/clips/$f.mp4" -frames:v 1 \
      -vf "scale=180:320,drawtext=text='$f':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7" \
      "$TMP/$(printf %03d $i).jpg"
  done
done
ffmpeg -nostdin -v error -y -i "$TMP/%03d.jpg" -vf tile=10x3 "$OUT"
echo "$OUT ($i frames)"
