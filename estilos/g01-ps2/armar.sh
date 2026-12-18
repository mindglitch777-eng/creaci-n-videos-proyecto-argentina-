#!/usr/bin/env bash
# arma g01: persecución (lenta) + kiosco + misión cumplida + CTA, con voz, sonido y subtítulos
set -e; cd "$(dirname "$0")"
F="-c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -r 30 -an"
ffmpeg -v error -y -ss 0 -t 2.2 -i chase.mp4 -vf "setpts=1.5*PTS" $F p1.mp4
ffmpeg -v error -y -ss 2.2 -t 0.75 -i chase.mp4 -vf "minterpolate=fps=90:mi_mode=blend,setpts=3*PTS,fps=30" $F p2.mp4
ffmpeg -v error -y -ss 0 -t 16.8 -i k.mp4 $F p3.mp4
ffmpeg -v error -y -ss 2.85 -t 1.55 -i chase.mp4 $F p4.mp4
ffmpeg -v error -y -ss 16.8 -t 2.9 -i k.mp4 $F p5.mp4
printf "file '%s'\n" p1.mp4 p2.mp4 p3.mp4 p4.mp4 p5.mp4 > lista.txt
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -i mix/mix.wav -vf "ass=subs.ass:fontsdir=fonts" -map 0:v -map 1:a -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -af "alimiter=limit=0.8,loudnorm=I=-14:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart g01.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 g01.mp4
