# Workflow

## Repo layout (recommended): one `effects-lab` repo

One public repo, `MohamedEzz524/effects-lab`, with a folder per effect and an index page that links them all. The designer gets a single link: `https://mohamedezz524.github.io/effects-lab/`.

Why one repo instead of one per demo: a single index, one deploy, shared dev tooling (Vite, GSAP, Three.js, Lenis) installed once, and no repo sprawl on the profile. Each effect still stands alone in its own folder, so it can be lifted into a theme on its own.

```
effects-lab/
  index.html                  # index page: a card per effect, links to ./<slug>/
  vite.config.js
  package.json
  shared/                     # tiny helpers only (reduced-motion check, lenis setup)
  effects/
    01-letter-window-intro/
      index.html
      main.js
      style.css
      README.md               # what it does, how to port it, credit line
      media/                  # our own or free-licensed media, already sized
    02-.../
```

Folder names: two-digit number, then a kebab-case effect name, all lowercase. Pages paths are case-sensitive, so never mix case.

### Vite config
- `base: '/effects-lab/'` (the repo name).
- Multi-page build: list every `effects/*/index.html` plus the root `index.html` in `build.rollupOptions.input`. Use a small glob in `vite.config.js` so new folders are picked up.
- Each effect builds to `dist/effects/<slug>/index.html` and is served at `/effects-lab/effects/<slug>/`.
- Link from the index page with relative paths (`./effects/<slug>/`), never root-absolute (`/effects/...`).
- Import media from JS or CSS so Vite rewrites the path with `base`. For files fetched at runtime (image sequences, textures), build the URL with `new URL('./media/x.webp', import.meta.url)` or `import.meta.env.BASE_URL`. Paths in JS resolve from the page URL, so use `./`, not `../`.

### If one demo needs its own repo
Only when a demo is heavy (large image sequence, big model). Name it `effect-<slug>`, set `base: '/effect-<slug>/'`, and link it from the lab index.

## Media
- Our own media, or free-licensed (Unsplash, Pexels, Poly Haven, own renders). Record the source and license in the demo README.
- Images: width = display width x 1.2, max 1920px, WebP q about 80. SVG for logos and icons.
- Video: MP4 H.264 with a WebP poster. Image sequences: WebP frames, keep the total small.
- Never copy fonts. Use Google Fonts or other open-license fonts.

## Build and deploy (GitHub Pages)
Build on this PC and push `dist` to the `gh-pages` branch.

1. `npm install` (if npm is flaky, run tools from `node_modules/.bin` directly).
2. `npm run build` (or `node_modules/.bin/vite build`).
3. Add `dist/.nojekyll` (empty) and `dist/404.html` (copy of the index or a simple page that links home).
4. Push `dist` to `gh-pages`:
   - `git -C dist init`, `git -C dist checkout -b gh-pages`, add, commit, then `git -C dist push -f https://github.com/MohamedEzz524/effects-lab.git gh-pages`.
   - Or use the `gh-pages` package: `node_modules/.bin/gh-pages -d dist --dotfiles`.
5. First deploy only: set Pages to the `gh-pages` branch, root folder: `gh api -X POST repos/MohamedEzz524/effects-lab/pages -f source[branch]=gh-pages -f source[path]=/`.
6. Wait for the Pages build, then open the live URL.

`main` holds the source. `gh-pages` holds only the built files. Never commit `.env*` or `node_modules`.

## Done check (a demo counts as done only when all pass)
Run on the live Pages URL, not on `localhost` or `vite preview`.

1. The demo page and the index page load with zero failed requests (no 404s, no CORS errors) and zero console errors. Check in Claude in Chrome (`chrome-browser` skill): network and console.
2. The effect works at desktop width (1440) and mobile width (390). On touch, hover effects have a tap or scroll fallback.
3. `prefers-reduced-motion: reduce` gives a calm version (no large motion, content still visible).
4. All images are 1920px wide or less and in WebP, SVG or MP4. No file over 2 MB unless the README says why.
5. The README names the inspiration site with a link, the award or source, says "our own recreation", lists media sources and licenses, and gives a short "how to port to Shopify / Salla / Zid" note.
6. The index page links the demo, and `targets.md` shows its status as `live` with the URL.
7. No copied third-party code, media, fonts, logos or copy in the repo.
