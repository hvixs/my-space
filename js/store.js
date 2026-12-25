/* ==========================================================================
   MY SPACE — Unified Store (Cloud Firestore Sync + Safe Local Backup)
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const STORAGE_KEY = 'my_space_state_v1';
  const DRAFT_KEY = 'my_space_quick_note_draft';
  const BACKUP_KEY = 'my_space_local_backup_v1';

  const DEFAULT_EVENT_CATEGORIES = ['Work', 'Study', 'Personal', 'Meeting', 'Other'];
  const DEFAULT_TASK_CATEGORIES = ['Work', 'Study', 'Personal', 'Shopping', 'Other'];
  const DEFAULT_NOTE_CATEGORIES = ['Ideas', 'Personal', 'Study', 'Work', 'Wishlist', 'Other'];
  const DEFAULT_INCOME_CATEGORIES = ['Salary', 'Freelance', 'Tutoring', 'Gifts', 'Other'];
  const DEFAULT_EXPENSE_CATEGORIES = [
    'Food',
    'Transport',
    'Shopping',
    'Education',
    'Health',
    'Entertainment',
    'Beauty',
    'Subscriptions',
    'Other',
  ];

  function createEmptyState() {
    return {
      settings: {
        name: '',
        currency: 'UAH',
        dateFormat: 'DD.MM.YYYY',
      },
      monthlyGoal: {
        title: '',
        progress: 0,
        note: '',
      },
      financeConfig: {
        monthlyBudget: 10000,
        categoryBudgets: {},
        incomeCategories: [...DEFAULT_INCOME_CATEGORIES],
        expenseCategories: [...DEFAULT_EXPENSE_CATEGORIES],
      },
      quickNoteDraft: '',
      events: [],
      tasks: [],
      transactions: [],
      notes: [],
    };
  }

  function createDemoState() {
    const { getTodayISO, addDaysISO, getCurrentMonthKey, getMonthKeyOffset, uid } = NS.Utils;
    const today = getTodayISO();
    const tomorrow = addDaysISO(today, 1);
    const inTwo = addDaysISO(today, 2);
    const inFour = addDaysISO(today, 4);
    const prevDay = addDaysISO(today, -2);
    const prevMonth = getMonthKeyOffset(getCurrentMonthKey(), -1);
    const twoMonthsAgo = getMonthKeyOffset(getCurrentMonthKey(), -2);
    const curMonth = getCurrentMonthKey();

    return {
      settings: {
        name: '',
        currency: 'UAH',
        dateFormat: 'DD.MM.YYYY',
      },
      monthlyGoal: {
        title: 'Build a calm morning routine & read 2 books',
        progress: 65,
        note: 'Slow mornings with tea, 20 minutes of reading, no phone first thing.',
      },
      financeConfig: {
        monthlyBudget: 12000,
        categoryBudgets: {
          Food: 4500,
          Shopping: 2500,
          Entertainment: 1500,
        },
        incomeCategories: [...DEFAULT_INCOME_CATEGORIES],
        expenseCategories: [...DEFAULT_EXPENSE_CATEGORIES],
      },
      quickNoteDraft: '',
      events: [
        {
          id: uid('ev'),
          title: 'Morning coffee & journal',
          date: today,
          startTime: '09:00',
          endTime: '09:45',
          category: 'Personal',
          color: '#E8C7CC',
          description: 'Plan the week slowly and enjoy a warm latte.',
        },
        {
          id: uid('ev'),
          title: 'Project sync call',
          date: today,
          startTime: '14:30',
          endTime: '15:30',
          category: 'Meeting',
          color: '#EFE2AE',
          description: 'Review milestones and next week deliverables.',
        },
        {
          id: uid('ev'),
          title: 'English conversation lesson',
          date: tomorrow,
          startTime: '18:00',
          endTime: '19:00',
          category: 'Study',
          color: '#DAD2E8',
          description: 'Prepare 5 discussion notes from the podcast.',
        },
        {
          id: uid('ev'),
          title: 'Design studio deep work',
          date: inTwo,
          startTime: '10:00',
          endTime: '13:00',
          category: 'Work',
          color: '#C9D9E5',
          description: 'Focus block — notifications off.',
        },
        {
          id: uid('ev'),
          title: 'Walk in the park with friends',
          date: inFour,
          startTime: '15:00',
          endTime: '17:00',
          category: 'Personal',
          color: '#CBD8BF',
          description: 'Bring warm scarves and grab hot cocoa.',
        },
      ],
      tasks: [
        {
          id: uid('tk'),
          name: 'Tidy up desk and refresh weekly spread',
          description: 'Clear receipts and wipe keyboard.',
          dueDate: today,
          priority: 'Medium',
          category: 'Personal',
          status: 'Done',
          createdAt: today,
        },
        {
          id: uid('tk'),
          name: 'Finish reading chapter 4 for study notes',
          description: 'Highlight key concepts and add summary to Notes.',
          dueDate: today,
          priority: 'High',
          category: 'Study',
          status: 'In progress',
          createdAt: today,
        },
        {
          id: uid('tk'),
          name: 'Pick up groceries for homemade soup',
          description: 'Carrots, pumpkin, cream, sourdough bread.',
          dueDate: today,
          priority: 'Low',
          category: 'Shopping',
          status: 'To do',
          createdAt: today,
        },
        {
          id: uid('tk'),
          name: 'Prepare presentation slides',
          description: 'Keep layouts airy and clean.',
          dueDate: tomorrow,
          priority: 'High',
          category: 'Work',
          status: 'To do',
          createdAt: today,
        },
        {
          id: uid('tk'),
          name: 'Back up photos from phone',
          description: 'Organize December album.',
          dueDate: inTwo,
          priority: 'Low',
          category: 'Personal',
          status: 'To do',
          createdAt: today,
        },
      ],
      transactions: [
        {
          id: uid('tx'),
          type: 'income',
          amount: 18500,
          category: 'Salary',
          date: `${curMonth}-05`,
          description: 'Monthly salary',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'income',
          amount: 4200,
          category: 'Tutoring',
          date: `${curMonth}-12`,
          description: 'Private lessons (week 1–2)',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 1450,
          category: 'Food',
          date: prevDay,
          description: 'Silpo weekly groceries',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 320,
          category: 'Entertainment',
          date: today,
          description: 'Matcha latte & pastry',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 680,
          category: 'Transport',
          date: `${curMonth}-10`,
          description: 'Monthly metro & taxi',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 1290,
          category: 'Beauty',
          date: `${curMonth}-14`,
          description: 'Skincare refill',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 399,
          category: 'Subscriptions',
          date: `${curMonth}-08`,
          description: 'Music & cloud storage',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 950,
          category: 'Education',
          date: `${curMonth}-15`,
          description: 'New stationery & workbook',
          paymentMethod: 'Cash',
        },
        {
          id: uid('tx'),
          type: 'income',
          amount: 21000,
          category: 'Salary',
          date: `${prevMonth}-05`,
          description: 'Monthly salary & bonus',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 11200,
          category: 'Shopping',
          date: `${prevMonth}-18`,
          description: 'Winter essentials & groceries',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'income',
          amount: 19400,
          category: 'Freelance',
          date: `${twoMonthsAgo}-11`,
          description: 'Salary + freelance project',
          paymentMethod: 'Card',
        },
        {
          id: uid('tx'),
          type: 'expense',
          amount: 9800,
          category: 'Food',
          date: `${twoMonthsAgo}-20`,
          description: 'Living expenses',
          paymentMethod: 'Card',
        },
      ],
      notes: [
        {
          id: uid('nt'),
          title: 'Little things that make me happy',
          type: 'text',
          content: '• Fresh flowers on the kitchen table\n• Warm oat cappuccino on rainy mornings\n• Crisp new notebook pages\n• Evening walks with music',
          items: [],
          category: 'Personal',
          color: '#E8C7CC',
          pinned: true,
          createdAt: today,
        },
        {
          id: uid('nt'),
          title: 'Cozy wishlist',
          type: 'checklist',
          content: '',
          items: [
            { id: uid('ci'), text: 'Ceramic mug with handmade glaze', done: true },
            { id: uid('ci'), text: 'Cream linen table runner', done: false },
            { id: uid('ci'), text: 'Fountain pen in sage green', done: false },
            { id: uid('ci'), text: 'Hardcover poetry collection', done: false },
          ],
          category: 'Wishlist',
          color: '#EFE2AE',
          pinned: true,
          createdAt: today,
        },
        {
          id: uid('nt'),
          title: 'Weekend recipe ideas',
          type: 'text',
          content: '1. Roasted pumpkin soup with crispy sage\n2. Cinnamon apple crumble\n3. Homemade focaccia with rosemary',
          items: [],
          category: 'Ideas',
          color: '#CBD8BF',
          pinned: false,
          createdAt: prevDay,
        },
        {
          id: uid('nt'),
          title: 'Study reminders',
          type: 'checklist',
          content: '',
          items: [
            { id: uid('ci'), text: 'Summarize lecture 6 key terms', done: false },
            { id: uid('ci'), text: 'Print flashcards for practice', done: true },
          ],
          category: 'Study',
          color: '#DAD2E8',
          pinned: false,
          createdAt: prevDay,
        },
      ],
    };
  }

  function normalizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      settings: { ...base.settings, ...(raw.settings || {}) },
      monthlyGoal: { ...base.monthlyGoal, ...(raw.monthlyGoal || {}) },
      financeConfig: {
        monthlyBudget: Number(raw.financeConfig?.monthlyBudget ?? base.financeConfig.monthlyBudget) || 0,
        categoryBudgets: { ...(raw.financeConfig?.categoryBudgets || {}) },
        incomeCategories: Array.isArray(raw.financeConfig?.incomeCategories) && raw.financeConfig.incomeCategories.length
          ? raw.financeConfig.incomeCategories
          : [...DEFAULT_INCOME_CATEGORIES],
        expenseCategories: Array.isArray(raw.financeConfig?.expenseCategories) && raw.financeConfig.expenseCategories.length
          ? raw.financeConfig.expenseCategories
          : [...DEFAULT_EXPENSE_CATEGORIES],
      },
      quickNoteDraft: typeof raw.quickNoteDraft === 'string' ? raw.quickNoteDraft : '',
      events: Array.isArray(raw.events) ? raw.events : [],
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
      notes: Array.isArray(raw.notes) ? raw.notes : [],
    };
  }

  let state = createEmptyState();
  let cloudMode = false;
  const listeners = new Set();

  function notify() {
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setCloudMode(enabled) {
    cloudMode = Boolean(enabled);
  }

  function isCloudMode() {
    return cloudMode;
  }

  function clearInMemoryState() {
    state = createEmptyState();
    notify();
  }

  function loadLocalPreview() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        state = normalizeState(JSON.parse(saved));
        state.quickNoteDraft = localStorage.getItem(DRAFT_KEY) || state.quickNoteDraft || '';
        notify();
        return;
      }
    } catch (e) {
      console.warn('Could not read localStorage, using demo preview:', e);
    }
    state = createDemoState();
    saveLocalOnly(false);
    notify();
  }

  function saveLocalOnly(shouldNotify = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(DRAFT_KEY, state.quickNoteDraft || '');
    } catch (e) {
      console.warn('Could not save state to localStorage:', e);
    }
    if (shouldNotify) notify();
  }

  function getState() {
    return state;
  }

  /* ---- Remote Snapshot Appliers (called by NS.Cloud onSnapshot) ---- */
  function applyRemoteProfile(profile) {
    const base = createEmptyState();
    state = {
      ...state,
      settings: { ...base.settings, ...(profile.settings || {}) },
      monthlyGoal: { ...base.monthlyGoal, ...(profile.monthlyGoal || {}) },
      financeConfig: {
        monthlyBudget: Number(profile.financeConfig?.monthlyBudget ?? base.financeConfig.monthlyBudget) || 0,
        categoryBudgets: { ...(profile.financeConfig?.categoryBudgets || {}) },
        incomeCategories: Array.isArray(profile.financeConfig?.incomeCategories) && profile.financeConfig.incomeCategories.length
          ? profile.financeConfig.incomeCategories
          : [...DEFAULT_INCOME_CATEGORIES],
        expenseCategories: Array.isArray(profile.financeConfig?.expenseCategories) && profile.financeConfig.expenseCategories.length
          ? profile.financeConfig.expenseCategories
          : [...DEFAULT_EXPENSE_CATEGORIES],
      },
      quickNoteDraft: typeof profile.quickNoteDraft === 'string' ? profile.quickNoteDraft : state.quickNoteDraft,
    };
    notify();
  }

  function applyRemoteCollection(colName, items) {
    if (!['events', 'tasks', 'transactions', 'notes'].includes(colName)) return;
    const sorted = [...items].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    state = { ...state, [colName]: sorted };
    notify();
  }

  /* ---- Safe Cloud/Local Write Helper ---- */
  function reportWriteError(err) {
    if (NS.Modals && NS.Modals.toast) {
      NS.Modals.toast(`Cloud save failed: ${err?.message || 'Unknown error'}`);
    }
  }

  function persistItem(colName, item, previousList, isDelete = false) {
    if (!cloudMode) {
      saveLocalOnly();
      return Promise.resolve();
    }
    notify();
    const op = isDelete
      ? NS.Cloud.deleteItem(colName, item.id)
      : NS.Cloud.saveItem(colName, item);

    return op.catch((err) => {
      // Revert optimistic local change on failure — never silently pretend it saved!
      state = { ...state, [colName]: previousList };
      notify();
      reportWriteError(err);
      throw err;
    });
  }

  function persistProfile(profilePatch, prevSnapshot) {
    if (!cloudMode) {
      saveLocalOnly();
      return Promise.resolve();
    }
    notify();
    return NS.Cloud.saveProfile(profilePatch).catch((err) => {
      state = { ...state, ...prevSnapshot };
      notify();
      reportWriteError(err);
      throw err;
    });
  }

  /* ---- Local Backup & Migration Helpers ---- */
  function getRawLocalData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const draft = localStorage.getItem(DRAFT_KEY) || '';
      if (!saved && !draft) return null;
      const parsed = saved ? normalizeState(JSON.parse(saved)) : createEmptyState();
      if (draft) parsed.quickNoteDraft = draft;
      const total = parsed.events.length + parsed.tasks.length + parsed.transactions.length + parsed.notes.length;
      if (total === 0 && !draft && !parsed.monthlyGoal?.title) return null;
      return parsed;
    } catch (e) {
      console.warn('Could not inspect local data:', e);
      return null;
    }
  }

  function ensureLocalBackup() {
    try {
      const existing = localStorage.getItem(BACKUP_KEY);
      const rawState = localStorage.getItem(STORAGE_KEY);
      const rawDraft = localStorage.getItem(DRAFT_KEY);
      if (!existing && (rawState || rawDraft)) {
        localStorage.setItem(
          BACKUP_KEY,
          JSON.stringify({
            backedUpAt: new Date().toISOString(),
            rawState: rawState ? JSON.parse(rawState) : null,
            quickNoteDraft: rawDraft || '',
          })
        );
      }
      return true;
    } catch (e) {
      console.warn('Could not create local backup:', e);
      return false;
    }
  }

  function getBackupInfo() {
    try {
      const b = localStorage.getItem(BACKUP_KEY);
      return b ? JSON.parse(b) : null;
    } catch (_) {
      return null;
    }
  }

  function markMigrationVerified(uid) {
    try {
      localStorage.setItem(`my_space_migration_verified_${uid}`, new Date().toISOString());
    } catch (_) {}
  }

  function isMigrationVerified(uid) {
    try {
      return localStorage.getItem(`my_space_migration_verified_${uid}`);
    } catch (_) {
      return null;
    }
  }

  /* ---- Events CRUD ---- */
  function addEvent(data) {
    const prev = [...state.events];
    const nowIso = new Date().toISOString();
    const ev = {
      id: data.id || NS.Utils.uid('ev'),
      title: data.title.trim(),
      date: data.date,
      startTime: data.startTime || '',
      endTime: data.endTime || '',
      category: data.category || 'Personal',
      color: data.color || NS.Utils.EVENT_CAT_COLORS[data.category] || '#E8C7CC',
      description: (data.description || '').trim(),
      createdAt: data.createdAt || nowIso,
      updatedAt: nowIso,
    };
    state = { ...state, events: [ev, ...state.events] };
    return persistItem('events', ev, prev).then(() => ev);
  }

  function updateEvent(id, patch) {
    const prev = [...state.events];
    const existing = state.events.find((e) => e.id === id);
    if (!existing) return Promise.resolve(null);
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    state = { ...state, events: state.events.map((e) => (e.id === id ? updated : e)) };
    return persistItem('events', updated, prev).then(() => updated);
  }

  function deleteEvent(id) {
    const prev = [...state.events];
    const existing = state.events.find((e) => e.id === id);
    if (!existing) return Promise.resolve();
    state = { ...state, events: state.events.filter((e) => e.id !== id) };
    return persistItem('events', existing, prev, true);
  }

  /* ---- Tasks CRUD ---- */
  function addTask(data) {
    const prev = [...state.tasks];
    const nowIso = new Date().toISOString();
    const tk = {
      id: data.id || NS.Utils.uid('tk'),
      name: data.name.trim(),
      description: (data.description || '').trim(),
      dueDate: data.dueDate || '',
      priority: data.priority || 'Medium',
      category: data.category || 'Personal',
      status: data.status || 'To do',
      createdAt: data.createdAt || nowIso,
      updatedAt: nowIso,
    };
    state = { ...state, tasks: [tk, ...state.tasks] };
    return persistItem('tasks', tk, prev).then(() => tk);
  }

  function updateTask(id, patch) {
    const prev = [...state.tasks];
    const existing = state.tasks.find((t) => t.id === id);
    if (!existing) return Promise.resolve(null);
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    state = { ...state, tasks: state.tasks.map((t) => (t.id === id ? updated : t)) };
    return persistItem('tasks', updated, prev).then(() => updated);
  }

  function toggleTaskDone(id) {
    const existing = state.tasks.find((t) => t.id === id);
    if (!existing) return Promise.resolve();
    return updateTask(id, { status: existing.status === 'Done' ? 'To do' : 'Done' });
  }

  function deleteTask(id) {
    const prev = [...state.tasks];
    const existing = state.tasks.find((t) => t.id === id);
    if (!existing) return Promise.resolve();
    state = { ...state, tasks: state.tasks.filter((t) => t.id !== id) };
    return persistItem('tasks', existing, prev, true);
  }

  /* ---- Transactions CRUD ---- */
  function addTransaction(data) {
    const prev = [...state.transactions];
    const nowIso = new Date().toISOString();
    const tx = {
      id: data.id || NS.Utils.uid('tx'),
      type: data.type === 'income' ? 'income' : 'expense',
      amount: Math.max(0, Number(data.amount) || 0),
      category: data.category || 'Other',
      date: data.date || NS.Utils.getTodayISO(),
      description: (data.description || '').trim(),
      paymentMethod: (data.paymentMethod || '').trim(),
      createdAt: data.createdAt || nowIso,
      updatedAt: nowIso,
    };
    state = { ...state, transactions: [tx, ...state.transactions] };
    return persistItem('transactions', tx, prev).then(() => tx);
  }

  function updateTransaction(id, patch) {
    const prev = [...state.transactions];
    const existing = state.transactions.find((t) => t.id === id);
    if (!existing) return Promise.resolve(null);
    const updated = {
      ...existing,
      ...patch,
      amount: patch.amount !== undefined ? Math.max(0, Number(patch.amount) || 0) : existing.amount,
      updatedAt: new Date().toISOString(),
    };
    state = { ...state, transactions: state.transactions.map((t) => (t.id === id ? updated : t)) };
    return persistItem('transactions', updated, prev).then(() => updated);
  }

  function deleteTransaction(id) {
    const prev = [...state.transactions];
    const existing = state.transactions.find((t) => t.id === id);
    if (!existing) return Promise.resolve();
    state = { ...state, transactions: state.transactions.filter((t) => t.id !== id) };
    return persistItem('transactions', existing, prev, true);
  }

  function addFinanceCategory(type, name) {
    const clean = (name || '').trim();
    if (!clean) return Promise.resolve(false);
    const key = type === 'income' ? 'incomeCategories' : 'expenseCategories';
    if (state.financeConfig[key].some((c) => c.toLowerCase() === clean.toLowerCase())) {
      return Promise.resolve(false);
    }
    const prev = { financeConfig: { ...state.financeConfig } };
    const nextCfg = {
      ...state.financeConfig,
      [key]: [...state.financeConfig[key], clean],
    };
    state = { ...state, financeConfig: nextCfg };
    return persistProfile({ financeConfig: nextCfg }, prev).then(() => true);
  }

  function setBudgets(monthlyBudget, categoryBudgets) {
    const prev = { financeConfig: { ...state.financeConfig, categoryBudgets: { ...state.financeConfig.categoryBudgets } } };
    const cleanBudgets = {};
    Object.entries(categoryBudgets || {}).forEach(([cat, amount]) => {
      const val = Math.max(0, Number(amount) || 0);
      if (val > 0) cleanBudgets[cat] = val;
    });
    const nextCfg = {
      ...state.financeConfig,
      monthlyBudget: Math.max(0, Number(monthlyBudget) || 0),
      categoryBudgets: cleanBudgets,
    };
    state = { ...state, financeConfig: nextCfg };
    return persistProfile({ financeConfig: nextCfg }, prev);
  }

  function setMonthlyBudget(amount) {
    const prev = { financeConfig: { ...state.financeConfig } };
    const nextCfg = { ...state.financeConfig, monthlyBudget: Math.max(0, Number(amount) || 0) };
    state = { ...state, financeConfig: nextCfg };
    return persistProfile({ financeConfig: nextCfg }, prev);
  }

  function setCategoryBudget(category, amount) {
    const prev = { financeConfig: { ...state.financeConfig, categoryBudgets: { ...state.financeConfig.categoryBudgets } } };
    const nextBudgets = { ...state.financeConfig.categoryBudgets };
    const val = Math.max(0, Number(amount) || 0);
    if (val === 0) delete nextBudgets[category];
    else nextBudgets[category] = val;
    const nextCfg = { ...state.financeConfig, categoryBudgets: nextBudgets };
    state = { ...state, financeConfig: nextCfg };
    return persistProfile({ financeConfig: nextCfg }, prev);
  }

  /* ---- Notes CRUD ---- */
  function addNote(data) {
    const prev = [...state.notes];
    const nowIso = new Date().toISOString();
    const note = {
      id: data.id || NS.Utils.uid('nt'),
      title: data.title.trim(),
      type: data.type === 'checklist' ? 'checklist' : 'text',
      content: (data.content || '').trim(),
      items: Array.isArray(data.items) ? data.items : [],
      category: data.category || 'Ideas',
      color: data.color || '#EFE2AE',
      pinned: Boolean(data.pinned),
      createdAt: data.createdAt || NS.Utils.getTodayISO(),
      updatedAt: nowIso,
    };
    state = { ...state, notes: [note, ...state.notes] };
    return persistItem('notes', note, prev).then(() => note);
  }

  function updateNote(id, patch) {
    const prev = [...state.notes];
    const existing = state.notes.find((n) => n.id === id);
    if (!existing) return Promise.resolve(null);
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    state = { ...state, notes: state.notes.map((n) => (n.id === id ? updated : n)) };
    return persistItem('notes', updated, prev).then(() => updated);
  }

  function toggleNotePin(id) {
    const existing = state.notes.find((n) => n.id === id);
    if (!existing) return Promise.resolve();
    return updateNote(id, { pinned: !existing.pinned });
  }

  function toggleNoteChecklistItem(noteId, itemId) {
    const existing = state.notes.find((n) => n.id === noteId);
    if (!existing || !Array.isArray(existing.items)) return Promise.resolve();
    const nextItems = existing.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it));
    return updateNote(noteId, { items: nextItems });
  }

  function deleteNote(id) {
    const prev = [...state.notes];
    const existing = state.notes.find((n) => n.id === id);
    if (!existing) return Promise.resolve();
    state = { ...state, notes: state.notes.filter((n) => n.id !== id) };
    return persistItem('notes', existing, prev, true);
  }

  /* ---- Goal, Settings & Quick Note Draft ---- */
  function updateGoal(patch) {
    const prev = { monthlyGoal: { ...state.monthlyGoal } };
    const nextGoal = {
      ...state.monthlyGoal,
      ...patch,
      progress: Math.min(100, Math.max(0, Number(patch.progress ?? state.monthlyGoal.progress) || 0)),
    };
    state = { ...state, monthlyGoal: nextGoal };
    return persistProfile({ monthlyGoal: nextGoal }, prev);
  }

  function updateSettings(patch) {
    const prev = { settings: { ...state.settings } };
    const nextSettings = { ...state.settings, ...patch };
    state = { ...state, settings: nextSettings };
    return persistProfile({ settings: nextSettings }, prev);
  }

  let draftTimer = null;
  function setQuickNoteDraft(text) {
    state = { ...state, quickNoteDraft: String(text || '') };
    if (!cloudMode) {
      try { localStorage.setItem(DRAFT_KEY, state.quickNoteDraft); } catch (_) {}
      return;
    }
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      NS.Cloud.saveQuickNoteDraft(state.quickNoteDraft).catch(reportWriteError);
    }, 650);
  }

  /* ---- Export / Import (Merge-Safe!) / Reset ---- */
  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  async function importJSONMerge(jsonString) {
    const parsed = normalizeState(JSON.parse(jsonString));
    if (cloudMode) {
      const plan = await NS.Cloud.computeMigrationPlan(parsed);
      const verify = await NS.Cloud.executeMigration(parsed, plan);
      return { added: plan.totalNew, skipped: plan.totalSkipped, verify };
    }
    // Local preview merge without overwriting existing items
    ensureLocalBackup();
    let added = 0;
    let skipped = 0;
    ['events', 'tasks', 'transactions', 'notes'].forEach((colName) => {
      const existingIds = new Set(state[colName].map((i) => i.id));
      for (const item of parsed[colName]) {
        if (!item.id || existingIds.has(item.id)) {
          skipped += 1;
        } else {
          state[colName].push(item);
          existingIds.add(item.id);
          added += 1;
        }
      }
    });
    saveLocalOnly();
    return { added, skipped };
  }

  async function clearAllData() {
    if (cloudMode) {
      for (const colName of ['events', 'tasks', 'transactions', 'notes']) {
        const items = [...state[colName]];
        for (const item of items) {
          await NS.Cloud.deleteItem(colName, item.id);
        }
      }
      await NS.Cloud.saveProfile({
        monthlyGoal: { title: '', progress: 0, note: '' },
        quickNoteDraft: '',
      });
      return;
    }
    const keepSettings = { ...state.settings };
    state = createEmptyState();
    state.settings = keepSettings;
    saveLocalOnly();
  }

  function loadDemoData() {
    if (cloudMode) return; // Never silently seed fake demo records into real cloud account
    state = createDemoState();
    saveLocalOnly();
  }

  /* ---- Computed Finance Stats ---- */
  function getFinanceSummary(monthKey) {
    const all = getState().transactions;
    const totalBalance = all.reduce(
      (sum, tx) => sum + (tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)),
      0
    );
    const filtered = monthKey && monthKey !== 'all'
      ? all.filter((tx) => String(tx.date || '').startsWith(monthKey))
      : all;
    const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expenses = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const savings = income - expenses;
    const byCategory = {};
    for (const tx of filtered) {
      if (tx.type === 'expense') {
        byCategory[tx.category] = (byCategory[tx.category] || 0) + Number(tx.amount);
      }
    }
    return { totalBalance, income, expenses, savings, byCategory, transactions: filtered };
  }

  NS.Store = {
    STORAGE_KEY,
    DRAFT_KEY,
    BACKUP_KEY,
    DEFAULT_EVENT_CATEGORIES,
    DEFAULT_TASK_CATEGORIES,
    DEFAULT_NOTE_CATEGORIES,
    DEFAULT_INCOME_CATEGORIES,
    DEFAULT_EXPENSE_CATEGORIES,
    getState,
    subscribe,
    setCloudMode,
    isCloudMode,
    clearInMemoryState,
    loadLocalPreview,
    applyRemoteProfile,
    applyRemoteCollection,
    getRawLocalData,
    ensureLocalBackup,
    getBackupInfo,
    markMigrationVerified,
    isMigrationVerified,
    addEvent,
    updateEvent,
    deleteEvent,
    addTask,
    updateTask,
    toggleTaskDone,
    deleteTask,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addFinanceCategory,
    setBudgets,
    setMonthlyBudget,
    setCategoryBudget,
    addNote,
    updateNote,
    toggleNotePin,
    toggleNoteChecklistItem,
    deleteNote,
    updateGoal,
    updateSettings,
    setQuickNoteDraft,
    exportJSON,
    importJSONMerge,
    clearAllData,
    loadDemoData,
    getFinanceSummary,
  };
})(window.MySpace);
