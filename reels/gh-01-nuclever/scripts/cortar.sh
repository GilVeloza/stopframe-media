#!/bin/bash
# Cuts the ad clips the phone shows (1080x1920, 30 fps, no sound) + the hook sound. Times match assets/voz.json (see build.mjs).
set -e
cd "$(dirname "$0")/.."
N=fonte/nuclever-01.mp4; S=fonte/sacred-roots-20.mp4; A=reel-plano/assets
V="scale=1080:1920:flags=lanczos,fps=30,setsar=1"
E="-an -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -g 15"
ffmpeg -v error -y -ss 0 -i $N -t 9.8 -vf "$V" $E $A/ad-a.mp4                      # the ad from 0 s (full screen, then the phone)
ffmpeg -v error -y -ss 0 -i $N -t 4.75 -vn -ac 2 -ar 48000 $A/ad-audio.wav         # its sound for the full-screen hook
# ad-b: «corpo transparente… quatro fases: o sono, o estresse, a barriga e a energia» (cuts on the words)
ffmpeg -v error -y -i $N -filter_complex "
[0:v]trim=9.8:13.09,setpts=PTS-STARTPTS[s1];[0:v]trim=0.6:3.71,setpts=PTS-STARTPTS[s2];
[0:v]trim=13.6:14.22,setpts=PTS-STARTPTS[s3];[0:v]trim=24.2:24.99,setpts=PTS-STARTPTS[s4];
[0:v]trim=36.3:37.13,setpts=PTS-STARTPTS[s5];[0:v]trim=48.0:49.2,setpts=PTS-STARTPTS[s6];
[s1][s2][s3][s4][s5][s6]concat=n=6:v=1:a=0,$V[v]" -map "[v]" $E $A/ad-b.mp4
ffmpeg -v error -y -ss 64.0 -i $N -t 4.6 -vf "$V" $E $A/ad-c.mp4                  # «não dá pra filmar»: skeletons at the bar
ffmpeg -v error -y -ss 4.8 -i $S -t 4.6 -vf "$V" $E $A/ad-c2.mp4                  # the other brand's skeleton (Sacred Roots)
ffmpeg -v error -y -ss 78.5 -i $N -t 6.4 -vf "$V" $E $A/ad-d.mp4                  # «coloca a câmera lá dentro»: the glowing gut
for f in a b c c2 d; do printf "ad-$f %s\n" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 $A/ad-$f.mp4)"; done
