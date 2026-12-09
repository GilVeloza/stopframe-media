#!/bin/bash
# Cuts what the reel shows from the 4 Sacred Roots ads (GetHookd 20, 21, 23, 28): the full-screen hook with its sound,
# muted sticker clips (540x960) and still frames. Run from anywhere: bash scripts/cortar.sh
set -e
cd "$(dirname "$0")/.."
F=fonte; A=reel/assets
E="-an -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -g 15"
FULL="scale=1080:1920:flags=lanczos,fps=30,setsar=1"; ST="scale=540:960:flags=lanczos,fps=30,setsar=1"
ffmpeg -v error -y -i $F/sacred-roots-28.mp4 -t 5.6 -vf "$FULL" $E $A/hook.mp4                       # «Don't buy Tri-Haritaki… here's why»
ffmpeg -v error -y -i $F/sacred-roots-28.mp4 -t 5.75 -vn -ac 2 -ar 48000 -af "afade=t=out:st=5.45:d=0.3" $A/hook-audio.wav
ffmpeg -v error -y -i $F/sacred-roots-28.mp4 -frames:v 1 -vf "$FULL" -q:v 2 $A/loop.jpg                # first frame again at the end (loop)
ffmpeg -v error -y -i $F/sacred-roots-28.mp4 -t 7 -vf "$ST" $E $A/s28.mp4                              # the press
ffmpeg -v error -y -i $F/sacred-roots-21.mp4 -t 7 -vf "$ST" $E $A/s21.mp4                              # the man with the pouch
ffmpeg -v error -y -i $F/sacred-roots-23.mp4 -t 7 -vf "$ST" $E $A/s23.mp4                              # the drawing, «3 warning signs»
ffmpeg -v error -y -ss 5 -i $F/sacred-roots-20.mp4 -t 7 -vf "$ST" $E $A/s20.mp4                        # the transparent skeleton (skips the 2-4.5 s sludge)
g() { ffmpeg -v error -y -ss $2 -i $F/sacred-roots-$1.mp4 -frames:v 1 -vf "$3" -q:v 2 $A/$4; }
g 23 16.5 "crop=720:600:0:0,scale=480:-1" pouch.jpg                                                     # the product
g 28 13.5 "crop=720:720:0:280,scale=300:300" m28.jpg; g 23 25.3 "crop=720:720:0:280,scale=300:300" m23.jpg; g 20 18.3 "crop=720:720:0:280,scale=300:300" m20.jpg   # the middles: crystals in the kidneys
g 28 1.5 "crop=720:720:0:200,scale=300:300" f28.jpg; g 23 0.6 "crop=720:720:0:200,scale=300:300" f23.jpg; g 20 6 "crop=720:720:0:200,scale=300:300" f20.jpg      # the beginnings
ls $A
