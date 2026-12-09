#!/bin/bash
# Tomás, the presenter Gil picked (01/12 → 08/12/2026), made more attractive: 4 variations, Higgsfield Soul 2.0, 9:16, 2k.
# No names or places in the prompt either: the model prints them on clothes. Plain photo wording only: «phone», «selfie», «Instagram» or «front camera» make the model draw app interfaces on top.
#   bash avatares/tomas.sh   (from ai-ads-agency)
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p img
BASE="A strikingly handsome 26-year-old Portuguese man, model-like face with a sharp jawline, warm hazel eyes, styled dark curly hair, neatly groomed short stubble, athletic build, confident charismatic expression, looking straight into the camera, mouth closed with a warm subtle smile"
LOOK="professional portrait photograph shot on a full-frame camera with a 50mm lens at eye level, vertical composition, chest-up framing, centred, real skin texture, flattering soft light, shallow depth of field with creamy background blur, photorealistic, magazine quality. Only the photograph: no user interface, no buttons, no icons, no captions, no text anywhere, no logos, no prints on clothing, no watermark"
while IFS='|' read -r id prompt; do
  [ -z "$id" ] && continue
  [ -f "img/$id.json" ] && { echo "$id already done"; continue; }
  higgsfield generate create text2image_soul_v2 --prompt "$BASE, $prompt. $LOOK" --aspect_ratio 9:16 --quality 2k --wait --json > "img/$id.json" 2> "img/$id.err" \
    && echo "$id ok" || { echo "$id failed"; tail -3 "img/$id.err"; }
done <<'EOF'
tomas-a2|wearing a completely plain unbranded navy hoodie and a completely plain black cap, bright modern city apartment with white walls and a plant, soft morning window light
tomas-b|wearing a fitted cream knit sweater, no cap, golden hour sunlight coming through a window, warm old city rooftops softly blurred behind him
tomas-c2|wearing a crisp white t-shirt under an open black overshirt, no cap, stylish creative studio with warm lamps and wood shelves softly blurred behind him
tomas-d2|wearing a completely plain unbranded black hoodie and a completely plain dark cap, minimal home office at dusk with a soft pink and orange glow on the wall behind him
EOF
