import toolsData from '../data/tools.json';
import { escapeHtml, osLabel, safeHttpsUrl } from '../utils.js';

export function renderTools(container) {
  const tools = toolsData.tools || [];
  const categories = [...new Set(tools.map((t) => t.category))].sort();

  container.innerHTML = `
    <section class="page-intro">
      <h1>Companion read-only tools</h1>
      <p>
        ${tools.length} official community forensic utilities referenced by <code>tools.json</code> for manual deep-dives. Every listed entry is strictly read-only — no Defender-disabling scripts or system modifiers are included.
      </p>
    </section>

    <div class="filters">
      <input type="search" id="tool-q" class="search-input" placeholder="Search tools, authors, categories..." aria-label="Search tools" />
      <select id="tool-os" class="filter-select" aria-label="Filter tools by OS">
        <option value="">All OS</option>
        <option value="windows">Windows</option>
        <option value="macos">macOS</option>
        <option value="linux">Linux</option>
      </select>
      <select id="tool-cat" class="filter-select" aria-label="Filter tools by category">
        <option value="">All categories</option>
        ${categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
      </select>
    </div>

    <div id="tool-count" class="result-count"></div>
    <div id="tools-body"></div>
  `;

  const qEl = container.querySelector('#tool-q');
  const osEl = container.querySelector('#tool-os');
  const catEl = container.querySelector('#tool-cat');
  const countEl = container.querySelector('#tool-count');
  const bodyEl = container.querySelector('#tools-body');

  function apply() {
    const q = qEl.value.trim().toLowerCase();
    const os = osEl.value.toLowerCase();
    const cat = catEl.value;

    const filtered = tools.filter((t) => {
      if (os && !(t.os || []).includes(os)) return false;
      if (cat && t.category !== cat) return false;
      if (!q) return true;
      return [t.name, t.author, t.category, t.purpose, t.usageNotes].join(' ').toLowerCase().includes(q);
    });

    countEl.textContent = `Showing ${filtered.length} of ${tools.length} read-only tools.`;
    if (!filtered.length) {
      bodyEl.innerHTML = `<div class="callout">No tools match the active filters.</div>`;
      return;
    }

    const rows = filtered
      .map((t) => {
        const href = safeHttpsUrl(t.url);
        return `
          <tr>
            <td>
              <strong>${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.name)}</a>` : escapeHtml(t.name)}</strong>
              <div style="font-size:0.8rem;color:var(--subtle)">${escapeHtml(t.author)}</div>
            </td>
            <td><span class="badge">${escapeHtml(t.category)}</span></td>
            <td>${(t.os || []).map((o) => `<span class="badge">${escapeHtml(osLabel(o))}</span>`).join(' ')}</td>
            <td>${escapeHtml(t.purpose)}</td>
            <td style="color:var(--muted);font-size:0.85rem">${escapeHtml(t.usageNotes)}</td>
          </tr>`;
      })
      .join('');

    bodyEl.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tool</th>
              <th>Category</th>
              <th>OS</th>
              <th>Purpose</th>
              <th>When to use</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  qEl.addEventListener('input', apply);
  osEl.addEventListener('change', apply);
  catEl.addEventListener('change', apply);
  apply();
}
