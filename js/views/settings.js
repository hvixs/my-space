/* ==========================================================================
   MY SPACE — Settings & Backup View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const { escapeHtml, getTodayISO } = NS.Utils;
  const { icon } = NS.Icons;

  function render(container) {
    const state = NS.Store.getState();
    const s = state.settings;

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Settings</h2>
          <p>Personalize your space and keep safe backups of your journal.</p>
        </div>
      </div>

      <div class="settings-grid">
        <section class="card">
          <div class="card-header">
            <h3 class="card-title">Personal preferences</h3>
          </div>
          <form id="settings-form">
            <div class="form-field" style="margin-bottom:13px">
              <label class="form-label" for="set-name">Your name (shown in greeting)</label>
              <input class="input" id="set-name" value="${escapeHtml(s.name)}" placeholder="e.g. Sasha" />
            </div>
            <div class="form-field" style="margin-bottom:13px">
              <label class="form-label" for="set-currency">Default currency</label>
              <select class="select" id="set-currency">
                <option value="UAH" ${s.currency === 'UAH' ? 'selected' : ''}>UAH (₴) — Ukrainian Hryvnia</option>
                <option value="USD" ${s.currency === 'USD' ? 'selected' : ''}>USD ($) — US Dollar</option>
                <option value="EUR" ${s.currency === 'EUR' ? 'selected' : ''}>EUR (€) — Euro</option>
              </select>
            </div>
            <div class="form-field" style="margin-bottom:16px">
              <label class="form-label" for="set-datefmt">Date format</label>
              <select class="select" id="set-datefmt">
                <option value="DD.MM.YYYY" ${s.dateFormat === 'DD.MM.YYYY' ? 'selected' : ''}>DD.MM.YYYY (25.12.2026)</option>
                <option value="YYYY-MM-DD" ${s.dateFormat === 'YYYY-MM-DD' ? 'selected' : ''}>YYYY-MM-DD (2026-12-25)</option>
                <option value="MMM D, YYYY" ${s.dateFormat === 'MMM D, YYYY' ? 'selected' : ''}>MMM D, YYYY (Dec 25, 2026)</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary">Save preferences</button>
          </form>
        </section>

        <section class="card">
          <div class="card-header">
            <h3 class="card-title">Backup & data</h3>
          </div>
          <p style="margin:0 0 12px;font-size:13px;color:var(--text-secondary)">
            All your data is stored locally in your browser (<code>localStorage</code>). Export a JSON backup anytime to keep it safe or move it to another device.
          </p>
          <div class="settings-data-actions">
            <button type="button" class="btn btn-sage" id="btn-export-json">${icon('download')} Export JSON</button>
            <label class="btn btn-secondary" style="cursor:pointer">
              ${icon('upload')} Import JSON
              <input type="file" id="inp-import-json" accept="application/json,.json" hidden />
            </label>
          </div>

          <hr style="border:none;border-top:1px dashed var(--border-strong);margin:20px 0 16px" />

          <h4 style="margin:0 0 6px;font-size:13px;font-weight:600">Demo & reset</h4>
          <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-secondary)">
            Current records: ${state.events.length} events · ${state.tasks.length} tasks · ${state.transactions.length} transactions · ${state.notes.length} notes.
          </p>
          <div class="settings-data-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-load-demo">Restore sample data</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-clear-all">${icon('trash')} Clear all data</button>
          </div>
        </section>
      </div>
    `;

    container.querySelector('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      NS.Store.updateSettings({
        name: container.querySelector('#set-name').value.trim(),
        currency: container.querySelector('#set-currency').value,
        dateFormat: container.querySelector('#set-datefmt').value,
      });
      NS.Modals.toast('Preferences saved');
    });

    container.querySelector('#btn-export-json').addEventListener('click', () => {
      const json = NS.Store.exportJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-space-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      NS.Modals.toast('Backup downloaded');
    });

    container.querySelector('#inp-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          NS.Store.importJSON(String(reader.result));
          NS.Modals.toast('Backup imported successfully');
        } catch (err) {
          NS.Modals.toast('Could not import file: invalid JSON');
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btn-load-demo').addEventListener('click', () => {
      NS.Modals.confirmDelete('Replace current records with fresh sample data?', () => {
        NS.Store.loadDemoData();
        NS.Modals.toast('Sample data restored');
      });
    });

    container.querySelector('#btn-clear-all').addEventListener('click', () => {
      NS.Modals.confirmDelete('All events, tasks, transactions, notes, and monthly goal', () => {
        NS.Store.clearAllData();
        NS.Modals.toast('All data cleared');
      });
    });
  }

  NS.Views.settings = { render };
})(window.MySpace);
