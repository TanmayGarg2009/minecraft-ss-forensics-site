import fallbackData from '../data/release-fallback.json';
import bypassesData from '../data/bypasses.json';
import cheatsData from '../data/cheats.json';
import osGuidesData from '../data/os-guides.json';
import toolsData from '../data/tools.json';
import { bindCopyButtons, escapeHtml, formatBytes, formatDate, safeHttpsUrl } from '../utils.js';

const REPO = fallbackData.repo || 'TanmayGarg2009/minecraft-ss-forensics';
const BASE_LATEST = `https://github.com/${REPO}/releases/latest/download`;
const API_RELEASES = `https://api.github.com/repos/${REPO}/releases`;

function detectOs() {
  const ua = (navigator.userAgent || '').toLowerCase();
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('linux')) return 'linux';
  return 'windows';
}

function getPlatformConfig(os, version, checksums) {
  const tag = version || 'v5.2.0';
  const winVer = `MinecraftSsForensics-${tag}-win-x64.exe`;
  const macArm = `MinecraftSsForensics-${tag}-osx-arm64`;
  const macX64 = `MinecraftSsForensics-${tag}-osx-x64`;
  const linuxX64 = `MinecraftSsForensics-${tag}-linux-x64`;

  const configs = {
    windows: {
      title: 'Windows 10 / 11 (x64)',
      subtitle: 'Zero .NET runtime prerequisite. The launcher checks SHA-256 fail-closed and asks before elevating for Prefetch, USN Journal, and Event Logs.',
      primaryLabel: 'Download MinecraftSsLauncher.exe',
      primaryUrl: `${BASE_LATEST}/MinecraftSsLauncher.exe`,
      primaryMeta: '11 MB, self-contained',
      cmdLabel: 'Or run via verified PowerShell launcher (checks SHA-256 before executing)',
      cmd: `Invoke-WebRequest "https://raw.githubusercontent.com/${REPO}/master/launch.ps1" -OutFile "$env:TEMP\\launch.ps1"; powershell -ExecutionPolicy Bypass -File "$env:TEMP\\launch.ps1"`,
      verifyLabel: 'Verify SHA-256 manually in PowerShell',
      verifyCmd: `Get-FileHash .\\MinecraftSsForensics.exe -Algorithm SHA256`,
      directs: [
        { name: 'MinecraftSsLauncher.exe', url: `${BASE_LATEST}/MinecraftSsLauncher.exe`, hash: checksums['MinecraftSsLauncher.exe'] },
        { name: winVer, url: `${BASE_LATEST}/${winVer}`, hash: checksums[winVer] || checksums['MinecraftSsForensics.exe'] },
        { name: 'MinecraftSsForensics.exe', url: `${BASE_LATEST}/MinecraftSsForensics.exe`, hash: checksums['MinecraftSsForensics.exe'] }
      ]
    },
    macos: {
      title: 'macOS (Apple Silicon & Intel)',
      subtitle: 'Detects arm64 vs. x64 automatically, validates SHA-256 with shasum -a 256, clears quarantine on the scanner binary only, and runs read-only.',
      primaryLabel: 'Download MinecraftSsLauncher.command',
      primaryUrl: `${BASE_LATEST}/MinecraftSsLauncher.command`,
      primaryMeta: 'Shell launcher',
      cmdLabel: 'Download, verify, and run from Terminal',
      cmd: `curl -fsSL "https://raw.githubusercontent.com/${REPO}/master/install-mac.sh" -o /tmp/install-mac.sh && sh /tmp/install-mac.sh`,
      verifyLabel: 'Verify SHA-256 manually',
      verifyCmd: `shasum -a 256 "${macArm}"`,
      directs: [
        { name: 'MinecraftSsLauncher.command', url: `${BASE_LATEST}/MinecraftSsLauncher.command`, hash: '' },
        { name: macArm, url: `${BASE_LATEST}/${macArm}`, hash: checksums[macArm] },
        { name: macX64, url: `${BASE_LATEST}/${macX64}`, hash: checksums[macX64] }
      ]
    },
    linux: {
      title: 'Linux (x64)',
      subtitle: 'Covers standard ~/.minecraft, XDG paths, Flatpak, Snap, Prism, MultiMC, Modrinth, /proc mappings, shell histories, and X11/Wayland macro tools.',
      primaryLabel: 'Download minecraft-ss-launcher.sh',
      primaryUrl: `${BASE_LATEST}/minecraft-ss-launcher.sh`,
      primaryMeta: 'POSIX sh launcher',
      cmdLabel: 'Download, verify, and run from your shell',
      cmd: `curl -fsSL "${BASE_LATEST}/minecraft-ss-launcher.sh" -o /tmp/ss-launcher.sh && sh /tmp/ss-launcher.sh`,
      verifyLabel: 'Verify SHA-256 manually',
      verifyCmd: `sha256sum "${linuxX64}"`,
      directs: [
        { name: 'minecraft-ss-launcher.sh', url: `${BASE_LATEST}/minecraft-ss-launcher.sh`, hash: '' },
        { name: linuxX64, url: `${BASE_LATEST}/${linuxX64}`, hash: checksums[linuxX64] }
      ]
    }
  };

  return configs[os] || configs.windows;
}

function renderPlatformPanel(os, version, checksums) {
  const c = getPlatformConfig(os, version, checksums);
  return `
    <div class="download-header">
      <div>
        <h2>${escapeHtml(c.title)}</h2>
        <p>${escapeHtml(c.subtitle)}</p>
      </div>
      <a class="btn-primary" href="${escapeHtml(c.primaryUrl)}">${escapeHtml(c.primaryLabel)}</a>
    </div>

    <div class="cmd-block">
      <div class="cmd-label">${escapeHtml(c.cmdLabel)}</div>
      <div class="code-row">
        <pre><code>${escapeHtml(c.cmd)}</code></pre>
        <button type="button" class="copy-btn" data-copy="${escapeHtml(c.cmd)}">Copy</button>
      </div>
    </div>

    <div class="cmd-block">
      <div class="cmd-label">${escapeHtml(c.verifyLabel)}</div>
      <div class="code-row">
        <pre><code>${escapeHtml(c.verifyCmd)}</code></pre>
        <button type="button" class="copy-btn" data-copy="${escapeHtml(c.verifyCmd)}">Copy</button>
      </div>
    </div>

    <div class="direct-links">
      ${c.directs
        .map(
          (item) => `
        <div class="direct-row">
          <div>
            <a href="${escapeHtml(item.url)}"><strong>${escapeHtml(item.name)}</strong></a>
            ${
              item.hash
                ? `<div class="hash-line mono">SHA-256: ${escapeHtml(item.hash)}</div>`
                : `<div class="hash-line">Verified dynamically against <a href="${BASE_LATEST}/checksums.txt">checksums.txt</a></div>`
            }
          </div>
          <a class="btn-secondary" href="${escapeHtml(item.url)}">Download</a>
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderFallbackReleases() {
  const cs = fallbackData.checksums || {};
  const assetList = Object.entries(cs)
    .map(
      ([name, hash]) => `
      <tr>
        <td class="mono"><a href="${BASE_LATEST}/${escapeHtml(name)}">${escapeHtml(name)}</a></td>
        <td class="mono hash-line">${escapeHtml(hash)}</td>
      </tr>`
    )
    .join('');

  return `
    <details class="release-item" open>
      <summary>
        <div class="entry-title-group">
          <span class="entry-title">Minecraft SS Forensics ${escapeHtml(fallbackData.version)}</span>
          <span class="badge badge-ok">Latest</span>
        </div>
        <span class="badge">${escapeHtml(fallbackData.publishedAt)}</span>
      </summary>
      <div class="entry-body">
        <p>Universal multi-launcher discovery (OneClient <code>clusters/</code> + <code>hotwire/added</code>, GDLauncher Carbon/Next, XMCL, HMCL, PCL2, Salwyrr, multi-drive roots, dynamic runtime sibling walking), per-instance <strong>Hack Loaded?</strong> verdicts (<code>YES - VERIFIED LOADED</code> / <code>POSSIBLE - REVIEW</code> / <code>NO - CLEAN</code> / <code>UNVERIFIED</code>), Active vs. Historical/External risk split with exact point breakdown, fixed HotSpot Metaspace <code>maxLoaders</code> (256 → 8,192), eliminated false-positive <code>99%</code> spikes on <code>SetThreadContext</code>/<code>Windows.old</code>/OS Prefetch apps/glued installers/clean <code>$MFT</code> copies, and synced Knowledge Base (${bypassesData.entries.length} bypasses, ${cheatsData.families.length} cheat families, ${osGuidesData.guides.length} OS guides, ${toolsData.tools.length} tools).</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Asset</th><th>SHA-256</th></tr></thead>
            <tbody>${assetList}</tbody>
          </table>
        </div>
        <div><a href="https://github.com/${REPO}/releases/tag/${escapeHtml(fallbackData.version)}" target="_blank" rel="noopener noreferrer">View release on GitHub</a></div>
      </div>
    </details>
  `;
}

function renderLiveReleases(releases) {
  return releases
    .slice(0, 8)
    .map((rel, idx) => {
      const assets = Array.isArray(rel.assets) ? rel.assets : [];
      const releaseUrl = safeHttpsUrl(rel.html_url);
      const body = String(rel.body || '').trim();
      const rows = assets
        .map((a) => {
          const url = safeHttpsUrl(a.browser_download_url);
          return `
            <tr>
              <td class="mono">${url ? `<a href="${escapeHtml(url)}">${escapeHtml(a.name)}</a>` : escapeHtml(a.name)}</td>
              <td class="mono">${escapeHtml(formatBytes(a.size))}</td>
              <td class="mono">${escapeHtml(String(a.download_count ?? 0))}</td>
            </tr>`;
        })
        .join('');

      return `
        <details class="release-item" ${idx === 0 ? 'open' : ''}>
          <summary>
            <div class="entry-title-group">
              <span class="entry-title">${escapeHtml(rel.name || rel.tag_name)}</span>
              ${idx === 0 ? '<span class="badge badge-ok">Latest</span>' : ''}
              ${rel.prerelease ? '<span class="badge badge-medium">Pre-release</span>' : ''}
            </div>
            <span class="badge">${escapeHtml(formatDate(rel.published_at))}</span>
          </summary>
          <div class="entry-body">
            ${body ? `<pre class="release-notes">${escapeHtml(body)}</pre>` : ''}
            ${
              rows
                ? `<div class="table-wrap"><table><thead><tr><th>Asset</th><th>Size</th><th>Downloads</th></tr></thead><tbody>${rows}</tbody></table></div>`
                : ''
            }
            ${releaseUrl ? `<div><a href="${escapeHtml(releaseUrl)}" target="_blank" rel="noopener noreferrer">Open release on GitHub</a></div>` : ''}
          </div>
        </details>`;
    })
    .join('');
}

export function renderHome(container) {
  let activeOs = detectOs();
  const checksums = fallbackData.checksums || {};
  const kbCount = bypassesData.entries.length;
  const cheatCount = cheatsData.families.length;
  const toolCount = toolsData.tools.length;

  container.innerHTML = `
    <section class="page-intro">
      <h1>Read-only Minecraft screenshare forensics</h1>
      <p>
        A single-file local scanner for Windows 10/11, macOS, and Linux. Verifies mod hashes against Modrinth and CurseForge, checks digital signatures, inspects execution and deletion history, and produces a calibrated report you can review offline.
      </p>
      <div class="meta-strip">
        <span><strong>Latest:</strong> ${escapeHtml(fallbackData.version)}</span>
        <span><strong>Knowledge base:</strong> ${kbCount} bypasses, ${cheatCount} cheat families</span>
        <span><strong>Companion tools:</strong> ${toolCount} read-only</span>
        <span><strong>Privacy:</strong> zero tokens read, no settings modified</span>
      </div>
    </section>

    <section>
      <div class="os-tabs" role="tablist" aria-label="Operating system">
        <button type="button" role="tab" class="os-tab ${activeOs === 'windows' ? 'active' : ''}" data-os="windows" aria-selected="${activeOs === 'windows'}">Windows</button>
        <button type="button" role="tab" class="os-tab ${activeOs === 'macos' ? 'active' : ''}" data-os="macos" aria-selected="${activeOs === 'macos'}">macOS</button>
        <button type="button" role="tab" class="os-tab ${activeOs === 'linux' ? 'active' : ''}" data-os="linux" aria-selected="${activeOs === 'linux'}">Linux</button>
      </div>
      <div id="platform-panel" class="download-panel">${renderPlatformPanel(activeOs, fallbackData.version, checksums)}</div>
      <div class="callout">
        <strong>Always read-only:</strong> Minecraft SS Forensics never disables Windows Defender, modifies files or registry keys, installs drivers, or accesses OAuth/session tokens. Checksums live at
        <a href="${BASE_LATEST}/checksums.txt" target="_blank" rel="noopener noreferrer">checksums.txt</a> and
        <a href="${BASE_LATEST}/knowledge-base-bundle.json" target="_blank" rel="noopener noreferrer">knowledge-base-bundle.json</a>.
      </div>
    </section>

    <section class="section">
      <h2>Releases</h2>
      <p id="releases-status">Showing verified ${escapeHtml(fallbackData.version)} release metadata while checking GitHub Releases.</p>
      <div id="releases-feed" class="release-list">${renderFallbackReleases()}</div>
    </section>
  `;

  const panel = container.querySelector('#platform-panel');
  bindCopyButtons(panel);

  container.querySelectorAll('.os-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOs = btn.getAttribute('data-os');
      container.querySelectorAll('.os-tab').forEach((b) => {
        const selected = b === btn;
        b.classList.toggle('active', selected);
        b.setAttribute('aria-selected', String(selected));
      });
      panel.innerHTML = renderPlatformPanel(activeOs, fallbackData.version, checksums);
      bindCopyButtons(panel);
    });
  });

  // Live GitHub Releases fetch with silent fallback when rate-limited or offline.
  const statusEl = container.querySelector('#releases-status');
  const feedEl = container.querySelector('#releases-feed');
  fetch(API_RELEASES, { headers: { Accept: 'application/vnd.github+json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((releases) => {
      if (!Array.isArray(releases) || releases.length === 0) return;
      if (!feedEl.isConnected) return;
      feedEl.innerHTML = renderLiveReleases(releases);
      statusEl.textContent = `Loaded ${Math.min(8, releases.length)} release(s) live from GitHub.`;
    })
    .catch(() => {
      if (statusEl.isConnected) {
        statusEl.textContent = `Showing static ${fallbackData.version} fallback (GitHub API unavailable or rate-limited).`;
      }
    });
}
