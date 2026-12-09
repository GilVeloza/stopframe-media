#!/bin/bash
# Cleans the Soul 2.0 avatars (v2) with GPT Image 2.6: removes the fake app interface and any print on the clothes,
# keeps the same person, and pushes a fully real, unretouched look (Gil, 08/12/2026). 0.75 credits each.
#   bash avatares/limpar.sh   (from ai-ads-agency)
set -uo pipefail
cd "$(dirname "$0")/img"
EDIT="Edit this photo. 1) Remove every app interface element: bars, buttons, icons, circles, grid lines and all overlaid text, so the image is only the photograph; continue the clothes and the room naturally to fill the whole frame. 2) Remove any print, logo or text from the clothes so they are plain. 3) Keep exactly the same person: identical face, eyes, eyebrows, nose, mouth, expression, hair, clothes, pose, framing, lighting and background. 4) It must look completely real, like an unedited photo taken at home or at work: natural skin texture with pores and tiny imperfections, soft real light, slight sensor grain, no retouching, no beauty filter."
for n in 02-ines 03-rafa 04-marta 05-duarte; do
  [ -f "$n-limpo.jpg" ] && { echo "$n already done"; continue; }
  higgsfield generate create gpt_image_2_6 --prompt "$EDIT" --image "$n-v2.jpg" --aspect_ratio 9:16 --resolution 2k --quality high \
    --output_format jpeg --wait --json > "$n-limpo.json" 2> "$n-limpo.err" || { echo "$n failed"; tail -2 "$n-limpo.err"; continue; }
  python3 -c "
import re, urllib.request
u = re.findall(r'https://[^\"]+\.(?:png|jpe?g|webp)', open('$n-limpo.json').read())[0]
open('$n-limpo.jpg', 'wb').write(urllib.request.urlopen(u, timeout=60).read())" && echo "$n ok"
done
