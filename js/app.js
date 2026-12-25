/* ==========================================================================
   MY SPACE — App Coordinator, Header, Overview Bar & Quick Add
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  let currentTab = 'home';

  function updateHeader() {
    const state = NS.Store.getState();
    const today = NS.Utils.getTodayISO();
    const greetEl = document.getElementById('header-greeting');
    const dateEl = document.getElementById('header-date');
    if (greetEl) greetEl.textContent = NS.Utils.getGreeting(state.settings.name);
    if (dateEl) dateEl.textContent = NS.Utils.formatLongKyivDate(today);

    /* Daily overview bar */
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
  }

  function renderCurrentView() {
    const container = document.getElementById('main-content');
    if (!container) return;
    const view = NS.Views[currentTab] || NS.Views.home;
    view.render(container);

    /* Update active nav styling */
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

  function init() {
    NS.Icons.hydrateIcons(document);

    /* Decorative doodles */
    const leftDoodle = document.getElementById('brand-doodle-left');
    const rightDoodle = document.getElementById('brand-doodle-right');
    const sparkleEl = document.getElementById('overview-sparkle');
    const footerDoodle = document.getElementById('footer-doodle');
    if (leftDoodle) leftDoodle.innerHTML = NS.Icons.doodle('daisy');
    if (rightDoodle) rightDoodle.innerHTML = NS.Icons.doodle('book');
    if (sparkleEl) sparkleEl.innerHTML = NS.Icons.icon('sparkle');
    if (footerDoodle) footerDoodle.innerHTML = NS.Icons.doodle('leafSmall');

    NS.Modals.init();
    setupQuickAdd();

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => navigate(tab.getAttribute('data-tab')));
    });

    document.getElementById('btn-open-settings')?.addEventListener('click', () => navigate('settings'));
    document.getElementById('btn-global-search')?.addEventListener('click', () => NS.Modals.openSearchModal());

    /* Keyboard shortcuts */
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        NS.Modals.openSearchModal();
      }
      if (e.key === 'Escape' && NS.Modals.isOpen()) {
        NS.Modals.closeModal();
      }
    });

    /* Re-render when store changes */
    NS.Store.subscribe(() => {
      updateHeader();
      renderCurrentView();
    });

    updateHeader();
    renderCurrentView();

    /* Refresh greeting & date every minute for Europe/Kyiv accuracy */
    setInterval(updateHeader, 60000);
  }

  NS.App = { init, navigate };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.MySpace);
