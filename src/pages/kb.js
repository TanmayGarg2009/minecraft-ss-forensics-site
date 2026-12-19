import bypassesData from '../data/bypasses.json';
import cheatsData from '../data/cheats.json';
import { escapeHtml, osLabel, riskBadgeClass } from '../utils.js';

export function renderKb(container) {
  const bypasses = bypassesData.entries || [];
  const families = cheatsData.families || [];

  const categories = [...new Set(bypasses.map((b) => b.category))].sort();
  const risks = ['Critical', 'High', 'Medium', 'Low'];

  container.innerHTML = `
    <section class="page-intro">
      <h1>Knowledge base</h1>
      <p>
        ${bypasses.length} bypass and evasion techniques plus ${families.length} cheat families loaded directly from the scanner's embedded JSON schema (updated ${escapeHtml(bypassesData.updatedAt)}).
      </p>
    </section>

    <div class="filters">
      <input type="search" id="kb-q" class="search-input" placeholder="Search techniques, rule IDs, artifacts, OS..." aria-label="Search knowledge base" />
      <select id="kb-os" class="filter-select" aria-label="Filter by operating system">
        <option value="">All OS</option>
        <option value="windows">Windows</option>
        <option value="macos">macOS</option>
        <option value="linux">Linux</option>
      </select>
      <select id="kb-cat" class="filter-select" aria-label="Filter by category">
        <option value="">All categories</option>
        ${categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
      </select>
      <select id="kb-risk" class="filter-select" aria-label="Filter by risk level">
        <option value="">All risk levels</option>
        ${risks.map((r) => `<option value="${r}">${r}</option>`).join('')}
      </select>
    </div>

    <div id="kb-count" class="result-count"></div>

    <h2 style="font-size:1.1rem;margin:0 0 10px">Cheat families</h2>
    <div id="kb-families" class="kb-list" style="margin-bottom:28px"></div>

    <h2 style="font-size:1.1rem;margin:0 0 10px">Bypass &amp; evasion techniques</h2>
    <div id="kb-bypasses" class="kb-list"></div>
  `;

  const qEl = container.querySelector('#kb-q');
  const osEl = container.querySelector('#kb-os');
  const catEl = container.querySelector('#kb-cat');
  const riskEl = container.querySelector('#kb-risk');
  const countEl = container.querySelector('#kb-count');
  const famEl = container.querySelector('#kb-families');
  const bypEl = container.querySelector('#kb-bypasses');

  function applyFilters() {
    const q = qEl.value.trim().toLowerCase();
    const os = osEl.value.toLowerCase();
    const cat = catEl.value;
    const risk = riskEl.value;

    const matchFamilies = families.filter((f) => {
      if (cat) return false;
      if (os && !(f.os || []).includes(os)) return false;
      if (risk && f.riskLevel !== risk) return false;
      if (!q) return true;
      const hay = [f.name, f.vector, f.summary, ...(f.behavioralSignals || []), ...(f.artifactsLeft || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });

    const matchBypasses = bypasses.filter((b) => {
      if (os && !(b.os || []).includes(os)) return false;
      if (cat && b.category !== cat) return false;
      if (risk && b.riskLevel !== risk) return false;
      if (!q) return true;
      const hay = [
        b.id,
        b.title,
        b.category,
        b.summary,
        b.howItWorks,
        b.falsePositiveNotes,
        ...(b.automatedIndicators || []),
        ...(b.manualVerification || []),
        ...(b.relatedRuleIds || [])
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    countEl.textContent = `Showing ${matchFamilies.length} cheat families and ${matchBypasses.length} bypass techniques.`;

    famEl.innerHTML = matchFamilies.length
      ? matchFamilies
          .map(
            (f) => `
          <details class="kb-entry">
            <summary>
              <div class="entry-title-group">
                <span class="badge badge-high">Family</span>
                <span class="entry-title">${escapeHtml(f.name)}</span>
              </div>
              <div class="entry-badges">
                ${(f.os || []).map((o) => `<span class="badge">${escapeHtml(osLabel(o))}</span>`).join('')}
                <span class="badge ${riskBadgeClass(f.riskLevel)}">${escapeHtml(f.riskLevel)}</span>
              </div>
            </summary>
            <div class="entry-body">
              <p><strong>Vector:</strong> ${escapeHtml(f.vector)}</p>
              <p>${escapeHtml(f.summary)}</p>
              <div><strong>Behavioral signals:</strong><ul>${(f.behavioralSignals || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul></div>
              <div><strong>Artifacts left behind:</strong><ul>${(f.artifactsLeft || []).map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul></div>
            </div>
          </details>`
          )
          .join('')
      : `<div class="callout">No cheat families match the active filters.</div>`;

    bypEl.innerHTML = matchBypasses.length
      ? matchBypasses
          .map(
            (b) => `
          <details class="kb-entry">
            <summary>
              <div class="entry-title-group">
                <span class="badge">${escapeHtml(b.category)}</span>
                <span class="entry-title">${escapeHtml(b.title)}</span>
              </div>
              <div class="entry-badges">
                ${(b.os || []).map((o) => `<span class="badge">${escapeHtml(osLabel(o))}</span>`).join('')}
                <span class="badge ${riskBadgeClass(b.riskLevel)}">${escapeHtml(b.riskLevel)}</span>
              </div>
            </summary>
            <div class="entry-body">
              <p>${escapeHtml(b.summary)}</p>
              <p><strong>How it works:</strong> ${escapeHtml(b.howItWorks)}</p>
              ${
                (b.automatedIndicators || []).length
                  ? `<div><strong>Detected automatically in v4.0.0:</strong><div class="rule-list">${b.automatedIndicators.map((r) => `<span class="rule-chip">${escapeHtml(r)}</span>`).join('')}</div></div>`
                  : ''
              }
              ${
                (b.manualVerification || []).length
                  ? `<div><strong>Manual verification steps:</strong><ul>${b.manualVerification.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul></div>`
                  : ''
              }
              ${b.falsePositiveNotes ? `<p><strong>False-positive notes:</strong> ${escapeHtml(b.falsePositiveNotes)}</p>` : ''}
              ${
                (b.relatedRuleIds || []).length
                  ? `<div><strong>Rule IDs:</strong><div class="rule-list">${b.relatedRuleIds.map((r) => `<span class="rule-chip">${escapeHtml(r)}</span>`).join('')}</div></div>`
                  : ''
              }
            </div>
          </details>`
          )
          .join('')
      : `<div class="callout">No bypass techniques match the active filters.</div>`;
  }

  qEl.addEventListener('input', applyFilters);
  osEl.addEventListener('change', applyFilters);
  catEl.addEventListener('change', applyFilters);
  riskEl.addEventListener('change', applyFilters);
  applyFilters();
}
