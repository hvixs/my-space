/* ==========================================================================
   MY SPACE — Settings, Account, Cloud Sync & Backup View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const { escapeHtml, getTodayISO } = NS.Utils;
  const { icon } = NS.Icons;

  function render(container) {
    const state = NS.Store.getState();
    const s = state.settings;
    const cloudMode = NS.Store.isCloudMode();
    const user = NS.Cloud.getUser();
    const sync = NS.Cloud.getSyncState();
    const backup = NS.Store.getBackupInfo();
    const localData = NS.Store.getRawLocalData();
    const localCount = localData
      ? localData.events.length + localData.tasks.length + localData.transactions.length + localData.notes.length
      : 0;

    const accountHtml = cloudMode && user
      ? `
        <div class="account-row">
          <div>
            <div style="font-weight:600;font-size:13.5px">${escapeHtml(user.email)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary)">
              UID: <code>${escapeHtml(user.uid)}</code> · Status: <strong>${escapeHtml(sync.message)}</strong>
            </div>
            ${sync.lastSyncedAt ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px">Last synced: ${escapeHtml(new Date(sync.lastSyncedAt).toLocaleString())}</div>` : ''}
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-sign-out">Sign out</button>
        </div>
        ${localCount > 0 ? `
          <div style="padding:10px 12px;border-radius:var(--radius-xs);background:var(--yellow-soft);border:1px solid var(--yellow);font-size:12.5px;margin-bottom:12px">
            <strong>${localCount}</strong> local record(s) found on this device. You can safely merge them into your cloud account without deleting existing cloud data.
            <div style="margin-top:8px">
              <button type="button" class="btn btn-pastel btn-sm" id="btn-open-migration">Review & merge local data</button>
            </div>
          </div>
        ` : ''}
      `
      : `
        <div class="account-row">
          <div>
            <div style="font-weight:600;font-size:13.5px">Local-only preview</div>
            <div style="font-size:12px;color:var(--text-secondary)">
              Connect Firebase in <code>js/firebase-config.js</code> (see <code>FIREBASE_SETUP.md</code>) to enable private sign-in and cross-device sync.
            </div>
          </div>
          <span class="badge badge-yellow">Not connected</span>
        </div>
      `;

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Settings</h2>
          <p>Personalize your space, manage your cloud account, and keep safe backups.</p>
        </div>
      </div>

      <div class="settings-grid">
        <section class="card" style="grid-column:1 / -1">
          <div class="card-header">
            <h3 class="card-title">Account & cloud sync</h3>
          </div>
          ${accountHtml}
          <div style="font-size:12px;color:var(--text-secondary)">
            ${cloudMode
              ? `Firestore offline cache: <strong>${NS.Cloud.isPersistenceEnabled() ? 'Enabled (IndexedDB)' : 'Active memory mode'}</strong> · Local backup saved: <strong>${backup ? escapeHtml(new Date(backup.backedUpAt).toLocaleString()) : 'Created automatically on migration'}</strong>`
              : 'Data is currently stored only in this browser’s localStorage.'}
          </div>
        </section>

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
            Export a full JSON backup anytime. Importing a JSON file <strong>merges</strong> records without overwriting or deleting existing entries.
          </p>
          <div class="settings-data-actions">
            <button type="button" class="btn btn-sage" id="btn-export-json">${icon('download')} Export JSON</button>
            <label class="btn btn-secondary" style="cursor:pointer">
              ${icon('upload')} Import JSON (Merge)
              <input type="file" id="inp-import-json" accept="application/json,.json" hidden />
            </label>
          </div>

          <hr style="border:none;border-top:1px dashed var(--border-strong);margin:20px 0 16px" />

          <h4 style="margin:0 0 6px;font-size:13px;font-weight:600">Current records</h4>
          <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-secondary)">
            ${state.events.length} events · ${state.tasks.length} tasks · ${state.transactions.length} transactions · ${state.notes.length} notes.
          </p>
          <div class="settings-data-actions">
            ${!cloudMode ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-load-demo">Restore sample data</button>` : ''}
            <button type="button" class="btn btn-danger btn-sm" id="btn-clear-all">${icon('trash')} Clear all data</button>
          </div>
        </section>
      </div>
    `;

    container.querySelector('#btn-sign-out')?.addEventListener('click', () => {
      NS.Cloud.signOut().then(() => NS.Modals.toast('Signed out'));
    });

    container.querySelector('#btn-open-migration')?.addEventListener('click', () => {
      NS.App.checkAndShowMigration(true);
    });

    container.querySelector('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      NS.Store.updateSettings({
        name: container.querySelector('#set-name').value.trim(),
        currency: container.querySelector('#set-currency').value,
        dateFormat: container.querySelector('#set-datefmt').value,
      }).then(() => NS.Modals.toast('Preferences saved')).catch(() => {});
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
      reader.onload = async () => {
        try {
          const res = await NS.Store.importJSONMerge(String(reader.result));
          NS.Modals.toast(`Imported ${res.added} new record(s) (${res.skipped} duplicate(s) skipped)`);
        } catch (err) {
          NS.Modals.toast(`Import failed: ${err?.message || 'invalid JSON'}`);
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btn-load-demo')?.addEventListener('click', () => {
      NS.Modals.confirmDelete('Replace local preview records with fresh sample data?', () => {
        NS.Store.loadDemoData();
        NS.Modals.toast('Sample data restored');
      });
    });

    container.querySelector('#btn-clear-all').addEventListener('click', () => {
      NS.Modals.confirmDelete(
        cloudMode
          ? 'All events, tasks, transactions, notes, and monthly goal in your CLOUD account'
          : 'All local events, tasks, transactions, notes, and monthly goal',
        () => {
          NS.Store.clearAllData()
            .then(() => NS.Modals.toast('All data cleared'))
            .catch(() => {});
        }
      );
    });
  }

  NS.Views.settings = { render };
})(window.MySpace);
