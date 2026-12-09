#!/bin/bash
# Renders the 4 looks of Tomás drawn in code, normalizes each to −14 LUFS and builds a 2×2 comparison (plano | cómic / papel | lápis).
#   bash render-todos.sh   (from animacoes)
set -uo pipefail
cd "$(dirname "$0")"
HF="$(cd ../.. && pwd)/hf"   # reels/hf (cd reels && npm install once)
mkdir -p out
for s in plano comic papel lapis; do
  node build.mjs "$s" || exit 1
  sh "$HF" render --quality delivery -o "out/$s-raw.mp4" > "out/$s-render.log" 2>&1 || { echo "$s render failed"; tail -5 "out/$s-render.log"; continue; }
  I=$(ffmpeg -nostdin -hide_banner -i "out/$s-raw.mp4" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
  G=$(python3 -c "print(round(-14 - ($I), 2))")
  ffmpeg -nostdin -v error -y -i "out/$s-raw.mp4" -c:v copy -af "volume=${G}dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 192k "out/tomas-$s.mp4" && rm -f "out/$s-raw.mp4"
  echo "$s ok (I $I, gain $G dB)"
done
ffmpeg -nostdin -v error -y -i out/tomas-plano.mp4 -i out/tomas-comic.mp4 -i out/tomas-papel.mp4 -i out/tomas-lapis.mp4 -filter_complex \
  "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[2:v]scale=540:960[c];[3:v]scale=540:960[d];[a][b]hstack[t];[c][d]hstack[u];[t][u]vstack[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy out/tomas-4-estilos.mp4 && echo "grid ok"
