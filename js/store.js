/* ==========================================================================
   MY SPACE — Persistent LocalStorage Store & Full CRUD
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const STORAGE_KEY = 'my_space_state_v1';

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
        /* Previous months for a lively bar chart */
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
      events: [],
      tasks: [],
      transactions: [],
      notes: [],
    };
  }

  function normalizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return createDemoState();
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
      events: Array.isArray(raw.events) ? raw.events : [],
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
      notes: Array.isArray(raw.notes) ? raw.notes : [],
    };
  }

  let state = null;
  const listeners = new Set();

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        state = normalizeState(JSON.parse(saved));
        return;
      }
    } catch (e) {
      console.warn('Could not read saved state, using demo data:', e);
    }
    state = createDemoState();
    save(false);
  }

  function save(notify = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save state to localStorage:', e);
    }
    if (notify) listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    if (!state) load();
    return state;
  }

  /* ---- Events CRUD ---- */
  function addEvent(data) {
    const ev = {
      id: NS.Utils.uid('ev'),
      title: data.title.trim(),
      date: data.date,
      startTime: data.startTime || '',
      endTime: data.endTime || '',
      category: data.category || 'Personal',
      color: data.color || NS.Utils.EVENT_CAT_COLORS[data.category] || '#E8C7CC',
      description: (data.description || '').trim(),
    };
    state.events.push(ev);
    save();
    return ev;
  }

  function updateEvent(id, patch) {
    const idx = state.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    state.events[idx] = { ...state.events[idx], ...patch };
    save();
    return state.events[idx];
  }

  function deleteEvent(id) {
    state.events = state.events.filter((e) => e.id !== id);
    save();
  }

  /* ---- Tasks CRUD ---- */
  function addTask(data) {
    const tk = {
      id: NS.Utils.uid('tk'),
      name: data.name.trim(),
      description: (data.description || '').trim(),
      dueDate: data.dueDate || '',
      priority: data.priority || 'Medium',
      category: data.category || 'Personal',
      status: data.status || 'To do',
      createdAt: NS.Utils.getTodayISO(),
    };
    state.tasks.unshift(tk);
    save();
    return tk;
  }

  function updateTask(id, patch) {
    const idx = state.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    state.tasks[idx] = { ...state.tasks[idx], ...patch };
    save();
    return state.tasks[idx];
  }

  function toggleTaskDone(id) {
    const tk = state.tasks.find((t) => t.id === id);
    if (!tk) return;
    tk.status = tk.status === 'Done' ? 'To do' : 'Done';
    save();
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    save();
  }

  /* ---- Transactions CRUD ---- */
  function addTransaction(data) {
    const tx = {
      id: NS.Utils.uid('tx'),
      type: data.type === 'income' ? 'income' : 'expense',
      amount: Math.max(0, Number(data.amount) || 0),
      category: data.category || 'Other',
      date: data.date || NS.Utils.getTodayISO(),
      description: (data.description || '').trim(),
      paymentMethod: (data.paymentMethod || '').trim(),
    };
    state.transactions.unshift(tx);
    save();
    return tx;
  }

  function updateTransaction(id, patch) {
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    state.transactions[idx] = {
      ...state.transactions[idx],
      ...patch,
      amount: patch.amount !== undefined ? Math.max(0, Number(patch.amount) || 0) : state.transactions[idx].amount,
    };
    save();
    return state.transactions[idx];
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    save();
  }

  function addFinanceCategory(type, name) {
    const clean = (name || '').trim();
    if (!clean) return false;
    const key = type === 'income' ? 'incomeCategories' : 'expenseCategories';
    if (!state.financeConfig[key].some((c) => c.toLowerCase() === clean.toLowerCase())) {
      state.financeConfig[key].push(clean);
      save();
      return true;
    }
    return false;
  }

  function setMonthlyBudget(amount) {
    state.financeConfig.monthlyBudget = Math.max(0, Number(amount) || 0);
    save();
  }

  function setCategoryBudget(category, amount) {
    const val = Math.max(0, Number(amount) || 0);
    if (val === 0) {
      delete state.financeConfig.categoryBudgets[category];
    } else {
      state.financeConfig.categoryBudgets[category] = val;
    }
    save();
  }

  /* ---- Notes CRUD ---- */
  function addNote(data) {
    const note = {
      id: NS.Utils.uid('nt'),
      title: data.title.trim(),
      type: data.type === 'checklist' ? 'checklist' : 'text',
      content: (data.content || '').trim(),
      items: Array.isArray(data.items) ? data.items : [],
      category: data.category || 'Ideas',
      color: data.color || '#EFE2AE',
      pinned: Boolean(data.pinned),
      createdAt: data.createdAt || NS.Utils.getTodayISO(),
    };
    state.notes.unshift(note);
    save();
    return note;
  }

  function updateNote(id, patch) {
    const idx = state.notes.findIndex((n) => n.id === id);
    if (idx === -1) return null;
    state.notes[idx] = { ...state.notes[idx], ...patch };
    save();
    return state.notes[idx];
  }

  function toggleNotePin(id) {
    const note = state.notes.find((n) => n.id === id);
    if (!note) return;
    note.pinned = !note.pinned;
    save();
  }

  function toggleNoteChecklistItem(noteId, itemId) {
    const note = state.notes.find((n) => n.id === noteId);
    if (!note || !Array.isArray(note.items)) return;
    const item = note.items.find((i) => i.id === itemId);
    if (!item) return;
    item.done = !item.done;
    save();
  }

  function deleteNote(id) {
    state.notes = state.notes.filter((n) => n.id !== id);
    save();
  }

  /* ---- Goal & Settings ---- */
  function updateGoal(patch) {
    state.monthlyGoal = {
      ...state.monthlyGoal,
      ...patch,
      progress: Math.min(100, Math.max(0, Number(patch.progress ?? state.monthlyGoal.progress) || 0)),
    };
    save();
  }

  function updateSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
  }

  /* ---- Export / Import / Reset ---- */
  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function importJSON(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON structure.');
    state = normalizeState(parsed);
    save();
  }

  function clearAllData() {
    const keepSettings = { ...state.settings };
    state = createEmptyState();
    state.settings = keepSettings;
    save();
  }

  function loadDemoData() {
    state = createDemoState();
    save();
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

  load();

  NS.Store = {
    DEFAULT_EVENT_CATEGORIES,
    DEFAULT_TASK_CATEGORIES,
    DEFAULT_NOTE_CATEGORIES,
    DEFAULT_INCOME_CATEGORIES,
    DEFAULT_EXPENSE_CATEGORIES,
    getState,
    subscribe,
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
    setMonthlyBudget,
    setCategoryBudget,
    addNote,
    updateNote,
    toggleNotePin,
    toggleNoteChecklistItem,
    deleteNote,
    updateGoal,
    updateSettings,
    exportJSON,
    importJSON,
    clearAllData,
    loadDemoData,
    getFinanceSummary,
  };
})(window.MySpace);
