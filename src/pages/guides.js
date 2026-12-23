import osGuidesData from '../data/os-guides.json';
import { bindCopyButtons, escapeHtml, osLabel } from '../utils.js';

export function renderGuides(container) {
  const guides = osGuidesData.guides || [];

  const tocLinks = guides
    .map((g) => `<a href="#/guides" data-scroll="${escapeHtml(g.id)}">${escapeHtml(g.platform === 'all' ? 'Alt accounts' : osLabel(g.platform))}</a>`)
    .join('');

  const guideSections = guides
    .map((g) => {
      const stepsHtml = (g.steps || [])
        .map(
          (st) => `
          <details class="guide-step" open>
            <summary>
              <div class="entry-title-group">
                <span class="badge badge-accent">Phase ${escapeHtml(st.phase)}</span>
                <span class="entry-title">${escapeHtml(st.title)}</span>
              </div>
            </summary>
            <div class="entry-body">
              <p>${escapeHtml(st.details)}</p>
              ${(st.commands || [])
                .map(
                  (cmd) => `
                <div class="code-row">
                  <pre><code>${escapeHtml(cmd)}</code></pre>
                  <button type="button" class="copy-btn" data-copy="${escapeHtml(cmd)}">Copy</button>
                </div>`
                )
                .join('')}
            </div>
          </details>`
        )
        .join('');

      const limitationsHtml = (g.limitations || []).length
        ? `<div class="callout callout-warn"><strong>Limitations:</strong> ${escapeHtml(g.limitations.join(' '))}</div>`
        : '';

      return `
        <section id="${escapeHtml(g.id)}" class="guide-section">
          <h2>${escapeHtml(g.title)}</h2>
          <p>${escapeHtml(g.summary)}</p>
          ${limitationsHtml}
          <div class="step-list">${stepsHtml}</div>
        </section>`;
    })
    .join('');

  container.innerHTML = `
    <section class="page-intro">
      <h1>How to catch cheaters accurately</h1>
      <p>
        Consistent, read-only screenshare workflows generated directly from the scanner's own <code>os-guides.json</code>. Correlate independent artifacts before issuing any punishment.
      </p>
    </section>

    <div class="guide-layout">
      <aside class="guide-toc" aria-label="Guide sections">
        <a href="#/guides" data-scroll="reading-reports">Reading a scan report</a>
        ${tocLinks}
      </aside>

      <div>
        <section id="reading-reports" class="guide-section">
          <h2>How to read a scan report</h2>
          <p>Every finding is placed into one of four buckets so staff can separate active runtime injection from historical files and low-confidence review items.</p>

          <div class="grid-2">
            <div class="bucket-item">
              <h3>Active Injection / Payload</h3>
              <p>Live evidence inside <code>javaw.exe</code> or <code>java</code>: unbacked manual-mapped PE with JNI/MinHook traits, unsigned temp DLL tied to an unverified mod JAR, <code>DYLD_INSERT_LIBRARIES</code>, or Linux <code>/memfd:</code> / deleted <code>.so</code> mappings.</p>
            </div>
            <div class="bucket-item">
              <h3>Confirmed Cheat Artifact</h3>
              <p>Verified cheat bytecode inside a JAR, rotated <code>.log.gz</code> class references, or Defender/Prefetch/BAM/RecentDocs traces naming known prohibited clients. Does not prove active use when Minecraft is closed.</p>
            </div>
            <div class="bucket-item">
              <h3>Anti-Forensic Tampering</h3>
              <p>Cleared Event Logs (104/1102), USN Journal deletion/reset (3079), post-boot Prefetch edits or Read-Only/Hidden flags, Defender exclusions (5007), or core service restarts during the session.</p>
            </div>
            <div class="bucket-item">
              <h3>Suspicious / Needs Review</h3>
              <p>Isolated deleted JARs, unknown obfuscated mods, FAT32/exFAT flash drives, stopped services caused by Windows debloat scripts, or read-only PowerShell searches. Investigate manually before banning.</p>
            </div>
          </div>

          <div class="callout" style="margin-top:16px">
            <strong>Two-tier evidence grading &amp; per-instance verdicts (v5.1.0):</strong>
            <ul>
              <li><strong>Did a Hack Load in Each Instance?</strong> Check the Overview table first: <code>YES - VERIFIED LOADED</code> means live Metaspace/injection/cheat bytecode or cheat-log proof is tied directly to that instance; <code>NO - CLEAN</code> means the instance's mods were verified with zero cheat hits (external downloads or <code>Windows.old</code> traces are clearly separated).</li>
              <li><strong>Active vs. Historical/External Risk %:</strong> Expand <em>Why this score? Exact point breakdown</em> under the gauge to see the exact <code>+pts</code> added by every signal.</li>
              <li><strong>Verified Proof</strong> (file content, Modrinth/CurseForge hash, dual-mapping bytecode/Mixin hits, recovered VSS/MFT bytes, Amcache SHA-1, Defender/CI hashes, SRUM, or live <code>javaw.exe</code> Metaspace/CoW scars) is strictly separated from <strong>Unverified Historical Leads</strong> (filename/metadata-only USN, <code>RecentDocs</code>, <code>OpenSavePidlMRU</code>, Prefetch, or ShimCache entries with no surviving bytes).</li>
              <li><strong>Recency decay &amp; &lt;30% cap:</strong> Older artifacts decay across <em>Active Session</em>, <em>&lt;24h</em>, <em>&lt;7d</em>, <em>&lt;30d</em>, and <em>&gt;30d</em> tiers. Uncorroborated weak/filename-only signals (MRU/LNK, clean unverified mods, non-MC temp installers, <code>Windows.old</code> leftovers, audit utilities) are hard-capped below <strong>30%</strong> so noisy clean PCs cannot reach High or Very High.</li>
              <li><strong>Systemic whitelisting:</strong> Hash-verified Modrinth/CurseForge mods, renamed genuine mods, duplicate mod IDs, benign OS/cloud ADS streams, known screenshare/audit tools (<code>Audit/SS Utility</code>), OS shell/archive Prefetch apps, and validly Authenticode-signed trusted-publisher binaries (Microsoft, Intel, NVIDIA, AMD, Google, Discord, Roblox, Valve, JetBrains, HWiNFO, Logitech, Razer, Corsair — excluding BYOVD drivers) are automatically downgraded or excluded.</li>
              <li>Correlate timestamps in 12-hour IST alongside the session offset (<code>+Xm vs javaw</code>) across USN, Prefetch, BAM, Defender, SRUM, and compressed <code>.log.gz</code> session logs before taking action.</li>
            </ul>
          </div>
        </section>

        ${guideSections}
      </div>
    </div>
  `;

  bindCopyButtons(container);

  container.querySelectorAll('.guide-toc a[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(link.getAttribute('data-scroll'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
