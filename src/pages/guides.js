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
            <strong>Avoiding false bans:</strong>
            <ul>
              <li>A filename match, cloud-sync folder, or FAT32 USB drive is <strong>never</strong> standalone proof of cheating.</li>
              <li>Hash-verified Modrinth/CurseForge mods and validly Authenticode-signed GPU drivers (<code>DriverStore\FileRepository</code>) are automatically whitelisted.</li>
              <li>PowerShell Event <code>4104</code> flags include the exact matching line tagged <code>[Read-Only Text Search]</code> vs. <code>[Execution/Download Context]</code> so harmless greps are never confused with loaders.</li>
              <li>Correlate timestamps in 12-hour IST alongside the session offset (<code>+Xm vs javaw</code>) across USN, Prefetch, BAM, Defender, and rotated logs.</li>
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
