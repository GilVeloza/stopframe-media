#!/bin/bash
# Cuts the short fragments of the Penrose Skin ad used in the breakdown reel (video only, no audio).
#   bash scripts/cortar.sh   (from reels/penrose-b)
set -euo pipefail
SRC=fonte/penrose-gimnasio.mp4
OUT=assets/clips
mkdir -p "$OUT"
# name  start  length (seconds in the original ad)
while read -r name ss len; do
  [ -z "$name" ] && continue
  ffmpeg -nostdin -v error -y -ss "$ss" -i "$SRC" -t "$len" -an -vf "scale=720:1280,fps=30" \
    -c:v libx264 -crf 17 -preset slow -g 15 -pix_fmt yuv420p -movflags +faststart "$OUT/$name.mp4"
  echo "$name $ss +$len"
done <<'EOF'
c-hook 0.0 4.2
c-gancho 2.4 4.6
c-dor-a 28.6 2.4
c-dor-b 47.0 2.4
c-segredo 80.5 4.8
c-mec-a 95.0 2.4
c-mec-b 107.0 2.4
c-dia1 119.6 1.4
c-dia4 122.6 1.4
c-dia9 125.6 1.4
c-volta 159.0 4.6
c-preco-a 193.6 2.0
c-preco-b 197.0 2.4
c-licao 179.5 4.0
c-fim 199.7 1.6
EOF
