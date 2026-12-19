# Minecraft SS Forensics — Companion Website

Fast, read-only documentation, downloads, guides, and searchable knowledge base for [Minecraft SS Forensics](https://github.com/TanmayGarg2009/minecraft-ss-forensics).

## Local Development

```sh
npm install
npm run dev
```

## Sync Knowledge Base from the Scanner Repo

All bypasses, cheat families, OS checklists, tool references, and fallback SHA-256 checksums come straight from the main scanner repository (`knowledge-base/*.json` + `release/win-x64/checksums.txt`):

```sh
npm run sync-kb
# or pass a custom checkout path:
node scripts/sync-kb.mjs --source /path/to/minecraft-ss-forensics
```

## Build & Deploy

```sh
npm run build
npm run preview
```

- **GitHub Pages:** `.github/workflows/deploy.yml` builds and publishes `dist/` automatically on pushes to `main`.
- **Vercel:** `vercel.json` is preconfigured for zero-config static deployment.
