#!/usr/bin/env bash
# Prepare demo 01 photos from _media-src/raw (Unsplash renditions, not committed).
# Each product: a 3:4 front shot and a tighter 3:4 detail crop for the hover swap.
# Display width up to 676px (8 of 16 columns at 1440) x 1.2 = 812px -> 800x1068.
set -euo pipefail
cd "$(dirname "$0")/.."
R=_media-src/raw
D=effects/01-letter-window-intro/media
mkdir -p "$D"

# name | source | front centre x (0..1) | alt zoom (fraction of 3:4 frame) | alt centre x | alt centre y
while IFS='|' read -r name src fx z ax ay; do
  [ -z "$name" ] && continue
  # Front: largest 3:4 window, centred at fx horizontally.
  front="crop='min(iw,ih*3/4)':'min(ih,iw*4/3)':'max(0,min(iw-min(iw,ih*3/4),iw*$fx-min(iw,ih*3/4)/2))':'(ih-min(ih,iw*4/3))/2'"
  # Alt: a 3:4 window z times the front size, centred at (ax, ay).
  alt="crop='min(iw,ih*3/4)*$z':'min(ih,iw*4/3)*$z':'max(0,min(iw-out_w,iw*$ax-out_w/2))':'max(0,min(ih-out_h,ih*$ay-out_h/2))'"
  ffmpeg -v error -y -i "$R/$src.jpg" -vf "$front,scale=800:1068:flags=lanczos" -c:v libwebp -quality 80 "$D/$name.webp"
  ffmpeg -v error -y -i "$R/$src.jpg" -vf "$front,scale=400:534:flags=lanczos" -c:v libwebp -quality 78 "$D/$name-sm.webp"
  if [ "$z" != "pair" ]; then
    ffmpeg -v error -y -i "$R/$src.jpg" -vf "$alt,scale=800:1068:flags=lanczos" -c:v libwebp -quality 80 "$D/$name-alt.webp"
  fi
  echo "$name"
done <<'EOF'
blazer|p-blazer|0.5|0.55|0.5|0.38
lounge|p-pink|0.5|0.6|0.5|0.55
shell|p-black|0.5|0.5|0.5|0.42
field|p-beige|0.5|0.55|0.5|0.35
crouch|p-kneel|0.52|0.5|0.5|0.45
tee|p-braids|0.5|0.55|0.5|0.45
gloss|p-orange|0.5|0.6|0.5|0.55
jersey|p-jersey2|0.5|pair|0|0
EOF

# The jersey hover uses the second shot from the same session.
ffmpeg -v error -y -i "$R/p-jersey1.jpg" -vf "crop='min(iw,ih*3/4)':'min(ih,iw*4/3)':'(iw-min(iw,ih*3/4))/2':'(ih-min(ih,iw*4/3))/2',scale=800:1068:flags=lanczos" -c:v libwebp -quality 80 "$D/jersey-alt.webp"
ls -la "$D"

# Small hover crops for the narrow grid slots (srcset 400w).
for f in "$D"/*-alt.webp; do
  ffmpeg -v error -y -i "$f" -vf "scale=400:534:flags=lanczos" -c:v libwebp -quality 78 "${f%-alt.webp}-alt-sm.webp"
done
