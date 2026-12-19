import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Resolve real path so junctioned directories (e.g. OneDrive\Desktop -> Desktop) build cleanly on Windows.
const root = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));

export default defineConfig({
  root,
  base: './',
  build: {
    outDir: path.join(root, 'dist'),
    emptyOutDir: true
  }
});
