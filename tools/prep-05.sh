#!/usr/bin/env bash
# Prepare demo 05 media from Met Open Access (CC0, public domain) paintings.
# Scene A fills the screen: 1920px wide (1440 x 1.2 = 1728, rounded to the cap), WebP q64 (the painting is dense with detail).
# Scene B is height-fit on the right: 900px tall on screen x 1.2 = 1080px, WebP q78.
set -euo pipefail
cd "$(dirname "$0")/.."
R=_media-src/raw05
O=effects/05-layered-scroll-dive/media
F=/c/ffmpeg/bin/ffmpeg
mkdir -p "$R" "$O"
get() { [ -s "$R/$1.jpg" ] || curl -sL -o "$R/$1.jpg" "$2"; }
get harvesters https://images.metmuseum.org/CRDImages/ep/original/DP119115.jpg   # Bruegel, The Harvesters, 1565 (Met 435809)
get bronzino   https://images.metmuseum.org/CRDImages/ep/original/DP-14286-011.jpg # Bronzino, Portrait of a Young Man, 1530s (Met 435802)
"$F" -v error -y -i "$R/harvesters.jpg" -vf "crop=iw*0.986:ih*0.986,scale=1920:-2:flags=lanczos" -c:v libwebp -quality 64 "$O/scene-a.webp"
"$F" -v error -y -i "$R/bronzino.jpg" -vf "crop=iw*0.975:ih*0.982,scale=-2:1080:flags=lanczos" -c:v libwebp -quality 78 "$O/scene-b.webp"
# Phones: smaller copies (display ~430px wide x 1.2 x DPR 2 would still be ~1000px; height-fit 932 x 1.2).
"$F" -v error -y -i "$R/harvesters.jpg" -vf "crop=iw*0.986:ih*0.986,scale=-2:1120:flags=lanczos" -c:v libwebp -quality 62 "$O/scene-a-m.webp"
ls -la "$O"
# Each crop trims the photographed frame edge.
# Bronze cut-outs (Met Open Access, CC0), keyed off the studio sweep by tools/key-05.mjs.
get mercury https://images.metmuseum.org/CRDImages/es/original/DP-733-001.jpg # Giambologna, Mercury (Met 205648)
get horse   https://images.metmuseum.org/CRDImages/es/original/DP-227-002.jpg # after Giambologna, Trotting horse (Met 207007)
node tools/key-05.mjs "$R/mercury.jpg" "$O/mercury.webp" 1150 0.12 # shown ~78vh tall; base cropped off
node tools/key-05.mjs "$R/horse.jpg" "$O/horse.webp" 1100 0.2      # shown ~36vw wide; plinth cropped off
