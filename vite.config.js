import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, existsSync } from 'node:fs';

const root = import.meta.dirname;
const effectsDir = resolve(root, 'effects');

// Every effects/<slug>/index.html becomes its own page.
const input = { main: resolve(root, 'index.html') };
for (const slug of readdirSync(effectsDir)) {
  const page = resolve(effectsDir, slug, 'index.html');
  if (existsSync(page)) input[slug] = page;
}

export default defineConfig({
  base: '/effects-lab/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: { input },
  },
});
