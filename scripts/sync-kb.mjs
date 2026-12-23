import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, '..');
const dataDir = path.join(siteRoot, 'src', 'data');

// Default sibling scanner repo path; override via --source <path> or SS_FORENSICS_REPO env var.
const argIdx = process.argv.indexOf('--source');
const sourceRepo =
  argIdx >= 0 && process.argv[argIdx + 1]
    ? path.resolve(process.argv[argIdx + 1])
    : process.env.SS_FORENSICS_REPO
      ? path.resolve(process.env.SS_FORENSICS_REPO)
      : path.resolve(siteRoot, '..', 'ssing tool');

const kbSource = path.join(sourceRepo, 'knowledge-base');
const bundleSource = path.join(sourceRepo, 'release', 'win-x64', 'knowledge-base-bundle.json');
const checksumSource = path.join(sourceRepo, 'release', 'win-x64', 'checksums.txt');

fs.mkdirSync(dataDir, { recursive: true });

for (const file of ['bypasses.json', 'cheats.json', 'os-guides.json', 'tools.json']) {
  const src = path.join(kbSource, file);
  if (!fs.existsSync(src)) {
    console.error(`Missing source file: ${src}`);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(dataDir, file));
  console.log(`Synced ${file}`);
}

if (fs.existsSync(bundleSource)) {
  fs.copyFileSync(bundleSource, path.join(dataDir, 'knowledge-base-bundle.json'));
  console.log('Synced knowledge-base-bundle.json');
}

if (fs.existsSync(checksumSource)) {
  const raw = fs.readFileSync(checksumSource, 'utf8').replace(/^\uFEFF/, '');
  const checksums = {};
  let detectedVersion = 'v5.0.0';
  for (const line of raw.split(/\r?\n/)) {
    const match = line.trim().match(/^([0-9a-fA-F]{64})\s+\*?(\S+)$/);
    if (match) {
      checksums[match[2]] = match[1].toLowerCase();
      const verMatch = match[2].match(/^MinecraftSsForensics-(v\d+\.\d+\.\d+)-win-x64\.exe$/);
      if (verMatch) detectedVersion = verMatch[1];
    }
  }
  let publishedAt = new Date().toISOString().slice(0, 10);
  if (fs.existsSync(bundleSource)) {
    try {
      const bundle = JSON.parse(fs.readFileSync(bundleSource, 'utf8').replace(/^\uFEFF/, ''));
      if (bundle?.generatedAt) publishedAt = bundle.generatedAt;
    } catch {}
  }
  fs.writeFileSync(
    path.join(dataDir, 'release-fallback.json'),
    JSON.stringify(
      {
        version: detectedVersion,
        repo: 'TanmayGarg2009/minecraft-ss-forensics',
        publishedAt,
        checksums
      },
      null,
      2
    ) + '\n',
    'utf8'
  );
  console.log(`Synced release-fallback.json (${detectedVersion}, ${publishedAt})`);
}
