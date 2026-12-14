#!/usr/bin/env bash
# Prepare demo 03 photos (Unsplash renditions) into WebP.
# Tunnel planes: 512px long side (a plane rarely shows wider than ~420px before it passes the camera).
# Collections: 1920px wide (full-bleed 1440 x 1.2 = 1728, rounded up to the 1920 cap).
set -euo pipefail
cd "$(dirname "$0")/.."
R=_media-src/raw03
O=effects/03-floating-product-cloud/media
F=/c/ffmpeg/bin/ffmpeg
mkdir -p "$R" "$O"

fetch() { # name, cdn key, width
  [ -s "$R/$1.jpg" ] || curl -s -o "$R/$1.jpg" "https://images.unsplash.com/$2?w=$3&q=85&fm=jpg"
}

while read -r name key; do
  [ -z "$name" ] && continue
  fetch "$name" "$key" 1000
  "$F" -v error -y -i "$R/$name.jpg" -vf "scale='if(gt(iw,ih),512,-2)':'if(gt(iw,ih),-2,512)':flags=lanczos" -c:v libwebp -quality 78 "$O/$name.webp"
done < tools/media-03-tunnel.txt

while read -r name key; do
  [ -z "$name" ] && continue
  fetch "$name" "$key" 2400
  "$F" -v error -y -i "$R/$name.jpg" -vf "scale=1920:-2:flags=lanczos" -c:v libwebp -quality 70 "$O/$name.webp"
done < tools/media-03-collections.txt

ls -la "$O"
