#!/bin/bash
# Five AI presenters for Stopframe Media (growth marketing and content creation), Higgsfield Soul 2.0, 9:16, 2k.
# Front-facing, chest-up, mouth closed, phone-selfie framing: ready to become talking avatars (Intone / Seedance lip sync).
# Always labelled as AI when used in content.   bash avatares/gerar.sh   (from ai-ads-agency)
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p img
COMMON="clean vertical portrait photograph taken with a phone front camera at eye level, chest-up framing, looking straight into the lens, mouth closed with a slight natural smile, nothing in the mouth, relaxed shoulders, real skin texture, natural soft window light, shallow depth of field, photorealistic. The image is only the photo: no app interface, no buttons, no icons, no captions, no text anywhere, no logos, no prints on clothing, no watermark"
while IFS='|' read -r id prompt; do
  [ -z "$id" ] && continue
  [ -f "img/$id.json" ] && { echo "$id already done"; continue; }
  higgsfield generate create text2image_soul_v2 --prompt "$prompt. $COMMON" --aspect_ratio 9:16 --quality 2k --wait --json > "img/$id.json" 2> "img/$id.err" \
    && echo "$id ok" || { echo "$id failed"; cat "img/$id.err" | tail -3; rm -f "img/$id.json"; }
done <<'EOF'
01-tomas-v2|Tomás, 26-year-old Portuguese man from Lisbon, growth marketer, short dark curly hair, light stubble, navy hoodie and a plain black cap, sitting in a small modern apartment with a white wall and a plant behind him
02-ines-v2|Inês, 29-year-old Portuguese woman, content strategist, shoulder-length chestnut hair tucked behind one ear, small gold hoops, cream linen shirt, bright minimal home studio with warm wood shelf and soft beige tones behind her
03-rafa-v2|Rafa, 24-year-old Portuguese man of Cape Verdean descent, energetic UGC creator, short twists, plain oversized pastel green t-shirt with no print and a thin silver chain, colourful bedroom studio with a soft pink LED strip glow in the background
04-marta-v2|Marta, 34-year-old Portuguese woman, performance marketing lead, sleek dark hair in a low ponytail, tailored charcoal blazer over a white t-shirt, modern glass office with blurred city view behind her
05-duarte-v2|Duarte, 31-year-old Portuguese founder and storyteller, short beard, warm brown eyes, olive overshirt, cosy podcast corner with acoustic panels and a warm amber lamp glowing behind him
EOF
