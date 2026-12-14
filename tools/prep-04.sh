#!/usr/bin/env bash
# Prepare demo 04 media.
# Full-bleed heads: 1920px wide (1440 x 1.2 = 1728, rounded to the 1920 cap), WebP q72.
# Room cards: shown about 700px wide, so 840px, WebP q78.
# Deer clip (Pexels 20170979): 1.5 s to 11.5 s (one deer in frame), snow band cropped, H.264 CRF 28, no audio, plus a WebP poster.
set -euo pipefail
cd "$(dirname "$0")/.."
R=_media-src/raw04
O=effects/04-preloader-blinds-transition/media
F=/c/ffmpeg/bin/ffmpeg
mkdir -p "$R" "$O"

img() { # name, cdn key, width, quality
  [ -s "$R/$1.jpg" ] || curl -s -o "$R/$1.jpg" "https://images.unsplash.com/$2?w=2400&q=85&fm=jpg"
  "$F" -v error -y -i "$R/$1.jpg" -vf "scale=$3:-2:flags=lanczos" -c:v libwebp -quality "$4" "$O/$1.webp"
}
img hero  photo-1783165838270-9f6a59d47719 1920 72
img rooms photo-1774627868171-0a08bcc8d9ca 1920 72
img about photo-1484911501340-37fbfd715b41 1920 72
img room1 photo-1550514704-91c29ba3442a 840 78
img room2 photo-1631630259742-c0f0b17c6c10 840 78
img room3 photo-1712659606957-b7395ba9ebb2 840 78
img room4 photo-1517404656827-b10222b9ec59 840 78

[ -s "$R/deer.mp4" ] || curl -s -o "$R/deer.mp4" "https://videos.pexels.com/video-files/20170979/20170979-sd_540_960_30fps.mp4"
"$F" -v error -y -ss 1.5 -t 10 -i "$R/deer.mp4" -vf "crop=540:300:0:330" -an -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart "$O/deer.mp4"
"$F" -v error -y -ss 2 -i "$O/deer.mp4" -frames:v 1 -c:v libwebp -quality 75 "$O/deer-poster.webp"

ls -la "$O"
