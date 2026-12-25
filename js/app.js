/* ==========================================================================
   MY SPACE — App Coordinator, Auth Gate, Sync Indicator & Safe Migration
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  let currentTab = 'home';
  let appMounted = false;
  let migrationPromptedForUid = null;

  function updateHeader() {
    const state = NS.Store.getState();
    const today = NS.Utils.getTodayISO();
    const greetEl = document.getElementById('header-greeting');
    const dateEl = document.getElementById('header-date');
    if (greetEl) greetEl.textContent = NS.Utils.getGreeting(state.settings.name);
    if (dateEl) dateEl.textContent = NS.Utils.formatLongKyivDate(today);

    const todayEvents = state.events.filter((e) => e.date === today).length;
    const todayPendingTasks = state.tasks.filter((t) => t.dueDate === today && t.status !== 'Done').length;
    const pinnedNotes = state.notes.filter((n) => n.pinned).length;

    const overviewEl = document.getElementById('overview-text');
    if (overviewEl) {
      const taskWord = todayPendingTasks === 1 ? 'task' : 'tasks';
      const eventWord = todayEvents === 1 ? 'event' : 'events';
      const rememberWord = pinnedNotes === 1 ? 'pinned note' : 'pinned notes';
      overviewEl.innerHTML = `Today: <strong>${todayPendingTasks}</strong> ${taskWord}, <strong>${todayEvents}</strong> ${eventWord}, <strong>${pinnedNotes}</strong> ${rememberWord}.`;
    }

    const footerCap = document.getElementById('footer-caption');
    if (footerCap) {
      footerCap.textContent = NS.Store.isCloudMode()
        ? 'my space · synced with Firebase Cloud · Europe/Kyiv time'
        : 'my space · local-only preview · Europe/Kyiv time';
    }
  }

  function updateSyncBadge(syncState) {
    const pill = document.getElementById('sync-status-pill');
    const txt = document.getElementById('sync-status-text');
    const banner = document.getElementById('cloud-error-banner');
    const bannerText = document.getElementById('cloud-error-text');
    if (!pill || !txt) return;

    pill.className = `sync-pill status-${syncState.status}`;
    const shortLabels = {
      unconfigured: 'Local',
      connecting: 'Connecting…',
      synced: 'Synced',
      syncing: 'Syncing…',
      offline: 'Offline',
      error: 'Sync error',
    };
    txt.textContent = shortLabels[syncState.status] || syncState.status;
    pill.title = syncState.message || 'Cloud sync status';

    if (banner && bannerText) {
      if (syncState.status === 'error' && NS.Store.isCloudMode()) {
        bannerText.textContent = syncState.message || 'Cloud synchronization failed.';
        banner.hidden = false;
      } else {
        banner.hidden = true;
      }
    }
  }

  function renderCurrentView() {
    const container = document.getElementById('main-content');
    if (!container) return;
    const activeEl = document.activeElement;
    const wasQuickNote = activeEl && activeEl.id === 'home-quick-note';
    const qnVal = wasQuickNote ? activeEl.value : null;
    const qnStart = wasQuickNote ? activeEl.selectionStart : null;
    const qnEnd = wasQuickNote ? activeEl.selectionEnd : null;

    const view = NS.Views[currentTab] || NS.Views.home;
    view.render(container);

    if (wasQuickNote) {
      const nextQn = document.getElementById('home-quick-note');
      if (nextQn) {
        nextQn.value = qnVal;
        nextQn.focus();
        try { nextQn.setSelectionRange(qnStart, qnEnd); } catch (_) {}
      }
    }

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-tab') === currentTab);
    });
    const settingsBtn = document.getElementById('btn-open-settings');
    if (settingsBtn) settingsBtn.classList.toggle('active', currentTab === 'settings');
  }

  function navigate(tab) {
    if (!NS.Views[tab]) tab = 'home';
    currentTab = tab;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showAuthGate(mode) {
    const gate = document.getElementById('auth-gate');
    const shell = document.getElementById('app-shell');
    const fab = document.getElementById('quick-add-wrapper');
    const loading = document.getElementById('auth-loading');
    const form = document.getElementById('auth-form');
    const unconf = document.getElementById('auth-unconfigured');

    gate.hidden = false;
    shell.hidden = true;
    fab.hidden = true;

    loading.hidden = mode !== 'loading';
    form.hidden = mode !== 'login';
    unconf.hidden = mode !== 'unconfigured';
  }

  function showAppShell() {
    document.getElementById('auth-gate').hidden = true;
    document.getElementById('app-shell').hidden = false;
    document.getElementById('quick-add-wrapper').hidden = false;
    updateHeader();
    renderCurrentView();
  }

  async function checkAndShowMigration(manual = false) {
    const user = NS.Cloud.getUser();
    if (!user) return;
    if (!manual && migrationPromptedForUid === user.uid) return;
    const localData = NS.Store.getRawLocalData();
    if (!localData) {
      if (manual) NS.Modals.toast('No local records found on this device.');
      return;
    }
    if (!manual && NS.Store.isMigrationVerified(user.uid)) return;

    migrationPromptedForUid = user.uid;
    try {
      const plan = await NS.Cloud.computeMigrationPlan(localData);
      if (!plan) return;
      if (!manual && plan.totalNew === 0 && !plan.importProfile) {
        NS.Store.markMigrationVerified(user.uid);
        return;
      }

      const { escapeHtml } = NS.Utils;
      NS.Modals.openModal('Migrate local data to cloud', `
        <p style="margin:0 0 8px;color:var(--text-secondary);font-size:13.5px">
          We found existing records stored locally on this device. Your original local data will be backed up first and <strong>never deleted</strong>. Records already in the cloud will be skipped automatically.
        </p>
        <div class="migration-summary">
          <div class="migration-stat">
            <div class="migration-stat-label">Calendar events</div>
            <div class="migration-stat-value">${plan.collections.events.toAdd} new</div>
            <div class="migration-stat-sub">${plan.collections.events.local} local · ${plan.collections.events.skipped} already in cloud</div>
          </div>
          <div class="migration-stat">
            <div class="migration-stat-label">Tasks</div>
            <div class="migration-stat-value">${plan.collections.tasks.toAdd} new</div>
            <div class="migration-stat-sub">${plan.collections.tasks.local} local · ${plan.collections.tasks.skipped} already in cloud</div>
          </div>
          <div class="migration-stat">
            <div class="migration-stat-label">Transactions</div>
            <div class="migration-stat-value">${plan.collections.transactions.toAdd} new</div>
            <div class="migration-stat-sub">${plan.collections.transactions.local} local · ${plan.collections.transactions.skipped} already in cloud</div>
          </div>
          <div class="migration-stat">
            <div class="migration-stat-label">Notes</div>
            <div class="migration-stat-value">${plan.collections.notes.toAdd} new</div>
            <div class="migration-stat-sub">${plan.collections.notes.local} local · ${plan.collections.notes.skipped} already in cloud</div>
          </div>
        </div>
        <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-secondary)">
          Profile settings / goal / budget: <strong>${plan.importProfile ? 'Will be imported' : 'Already exists in cloud (kept safe)'}</strong>
        </p>
        <div class="form-error" id="mig-error" hidden></div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="mig-skip">Skip for now</button>
          <button type="button" class="btn btn-primary" id="mig-confirm" ${plan.totalNew === 0 && !plan.importProfile ? 'disabled' : ''}>
            Merge ${plan.totalNew} record(s) into cloud
          </button>
        </div>
      `, {
        wide: true,
        onMount: (root) => {
          root.querySelector('#mig-skip').addEventListener('click', () => NS.Modals.closeModal());
          root.querySelector('#mig-confirm').addEventListener('click', async () => {
            const btn = root.querySelector('#mig-confirm');
            const errEl = root.querySelector('#mig-error');
            btn.disabled = true;
            btn.textContent = 'Merging & verifying…';
            errEl.hidden = true;
            try {
              await NS.Cloud.executeMigration(localData, plan);
              NS.Modals.closeModal();
              NS.Modals.toast(`Migration verified! ${plan.totalNew} record(s) synced.`);
            } catch (err) {
              errEl.textContent = escapeHtml(err?.message || 'Migration failed.');
              errEl.hidden = false;
              btn.disabled = false;
              btn.textContent = `Retry merge`;
            }
          });
        },
      });
    } catch (err) {
      if (manual) NS.Modals.toast(`Could not check local data: ${err?.message || err}`);
    }
  }

  function setupQuickAdd() {
    const btn = document.getElementById('btn-quick-add');
    const menu = document.getElementById('quick-add-menu');
    const wrapper = document.getElementById('quick-add-wrapper');

    const closeMenu = () => {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });

    menu.querySelectorAll('[data-quick]').forEach((item) => {
      item.addEventListener('click', () => {
        const type = item.getAttribute('data-quick');
        closeMenu();
        if (type === 'event') NS.Modals.openEventModal();
        else if (type === 'task') NS.Modals.openTaskModal();
        else if (type === 'transaction') NS.Modals.openTransactionModal();
        else if (type === 'note') NS.Modals.openNoteModal();
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) closeMenu();
    });
  }

  function setupAuthUI() {
    const form = document.getElementById('auth-form');
    const emailInp = document.getElementById('auth-email');
    const passInp = document.getElementById('auth-password');
    const errEl = document.getElementById('auth-error');
    const okEl = document.getElementById('auth-success');
    const submitBtn = document.getElementById('auth-submit-btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      okEl.hidden = true;
      const email = emailInp.value.trim();
      const pass = passInp.value;
      if (!email || !pass) {
        errEl.textContent = 'Please enter both email and password.';
        errEl.hidden = false;
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in…';
      try {
        await NS.Cloud.signIn(email, pass);
        passInp.value = '';
      } catch (err) {
        errEl.textContent = err?.message || 'Sign-in failed.';
        errEl.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign in';
      }
    });

    document.getElementById('auth-reset-btn').addEventListener('click', async () => {
      errEl.hidden = true;
      okEl.hidden = true;
      try {
        await NS.Cloud.sendPasswordReset(emailInp.value);
        okEl.textContent = 'Password reset link sent to your email.';
        okEl.hidden = false;
      } catch (err) {
        errEl.textContent = err?.message || 'Could not send reset email.';
        errEl.hidden = false;
      }
    });

    document.getElementById('auth-local-preview-btn').addEventListener('click', () => {
      if (NS.Cloud.setLocalOnlyMode(true)) {
        NS.Store.setCloudMode(false);
        NS.Store.loadLocalPreview();
        showAppShell();
      }
    });
  }

  function mountShellBindingsOnce() {
    if (appMounted) return;
    appMounted = true;

    NS.Icons.hydrateIcons(document);
    document.getElementById('brand-doodle-left').innerHTML = NS.Icons.doodle('daisy');
    document.getElementById('brand-doodle-right').innerHTML = NS.Icons.doodle('book');
    document.getElementById('auth-doodle-left').innerHTML = NS.Icons.doodle('daisy');
    document.getElementById('auth-doodle-right').innerHTML = NS.Icons.doodle('book');
    document.getElementById('overview-sparkle').innerHTML = NS.Icons.icon('sparkle');
    document.getElementById('footer-doodle').innerHTML = NS.Icons.doodle('leafSmall');

    NS.Modals.init();
    setupQuickAdd();
    setupAuthUI();

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => navigate(tab.getAttribute('data-tab')));
    });

    document.getElementById('btn-open-settings')?.addEventListener('click', () => navigate('settings'));
    document.getElementById('sync-status-pill')?.addEventListener('click', () => navigate('settings'));
    document.getElementById('btn-global-search')?.addEventListener('click', () => {
      if (!document.getElementById('app-shell').hidden) NS.Modals.openSearchModal();
    });
    document.getElementById('cloud-error-dismiss')?.addEventListener('click', () => {
      document.getElementById('cloud-error-banner').hidden = true;
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!document.getElementById('app-shell').hidden) {
          e.preventDefault();
          NS.Modals.openSearchModal();
        }
      }
      if (e.key === 'Escape' && NS.Modals.isOpen()) {
        NS.Modals.closeModal();
      }
    });

    NS.Store.subscribe(() => {
      if (!document.getElementById('app-shell').hidden) {
        updateHeader();
        renderCurrentView();
      }
    });

    NS.Cloud.onSyncChange(updateSyncBadge);

    setInterval(() => {
      if (!document.getElementById('app-shell').hidden) updateHeader();
    }, 60000);
  }

  function init() {
    mountShellBindingsOnce();
    showAuthGate('loading');

    NS.Cloud.onAuthChange((user, info) => {
      if (!info?.configured) {
        showAuthGate('unconfigured');
        return;
      }
      if (user) {
        showAppShell();
        checkAndShowMigration(false);
      } else {
        showAuthGate('login');
        if (info?.initError || info?.sdkError) {
          const errEl = document.getElementById('auth-error');
          if (errEl) {
            errEl.textContent = info.initError || 'Could not load Firebase SDK. Check your connection.';
            errEl.hidden = false;
          }
        }
      }
    });

    NS.Cloud.init();
  }

  NS.App = { init, navigate, checkAndShowMigration };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.MySpace);
