# Põe o ffmpeg/ffprobe de reels/node_modules no PATH (os scripts Python chamam "ffmpeg").
#   source reels/env.sh      (a partir da raiz do repositório; depois de cd reels && npm install)
if [ -n "${BASH_SOURCE:-}" ]; then _f="${BASH_SOURCE[0]}"; elif [ -n "${ZSH_VERSION:-}" ]; then eval '_f="${(%):-%x}"'; else _f="$0"; fi
_r="$(cd "$(dirname "$_f")" && pwd)"
_p="$_r/node_modules/ffmpeg-static"
for d in "$_r"/node_modules/@ffprobe-installer/*/; do [ -f "$d/ffprobe" ] && _p="$_p:${d%/}"; done
export PATH="$_p:$PATH"
unset _f _r _p d
