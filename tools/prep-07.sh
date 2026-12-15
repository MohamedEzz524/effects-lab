#!/usr/bin/env bash
# Effect 07 media: a head scan (CC BY 3.0) and a skull (CC0), simplified and
# packed into small position+index binaries. Raw downloads stay in _media-src/.
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=_media-src/raw07
OUT=effects/07-cursor-paint-reveal/media
mkdir -p "$RAW" "$OUT"
G="npx -y @gltf-transform/cli@4"

# Lee Perry-Smith head scan, Infinite Realities, CC BY 3.0 (via the three.js examples)
curl -sfL -o "$RAW/LeePerrySmith.glb" https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/LeePerrySmith/LeePerrySmith.glb
curl -sfL -o "$RAW/LeePerrySmith_License.txt" https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/LeePerrySmith/LeePerrySmith_License.txt
# Skull by Vladimir Petkovic / Adobe, CC0 (Khronos glTF Sample Assets)
curl -sfL -o "$RAW/ScatteringSkull.glb" https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ScatteringSkull/glTF-Binary/ScatteringSkull.glb

$G weld "$RAW/ScatteringSkull.glb" "$RAW/s1.glb"
$G simplify "$RAW/s1.glb" "$RAW/s2.glb" --ratio 0.06 --error 0.002
$G simplify "$RAW/LeePerrySmith.glb" "$RAW/h2.glb" --ratio 0.6 --error 0.0005

node tools/pack-07.mjs "$RAW/s2.glb" "$OUT/skull.bin"
node tools/pack-07.mjs "$RAW/h2.glb" "$OUT/head.bin"
