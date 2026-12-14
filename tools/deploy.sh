#!/usr/bin/env bash
# Build and publish dist/ to the gh-pages branch of MohamedEzz524/effects-lab.
# Usage: bash tools/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="https://github.com/MohamedEzz524/effects-lab.git"

node_modules/.bin/vite build

# Pages extras: skip Jekyll, and a 404 that sends people back to the lab index.
touch dist/.nojekyll
cat > dist/404.html <<'HTML'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Not found | Effects Lab</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#f2efe9;color:#111}a{color:#ff4a1c}</style></head>
<body><p>That page is not here. <a href="/effects-lab/">Back to the Effects Lab</a></p></body></html>
HTML

cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -q -f "$REPO" gh-pages
rm -rf .git
echo "Deployed: https://mohamedezz524.github.io/effects-lab/"
