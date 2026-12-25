/* ==========================================================================
   MY SPACE — Firebase Auth, Cloud Firestore Sync & Safe Migration
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  let app = null;
  let auth = null;
  let db = null;
  let currentUser = null;
  let unsubscribers = [];
  let initialized = false;
  let authReady = false;
  let localOnlyMode = false;
  let persistenceEnabled = false;
  let pendingWritesCount = 0;

  let syncState = {
    status: 'unconfigured', // 'unconfigured' | 'connecting' | 'synced' | 'syncing' | 'offline' | 'error'
    message: 'Cloud sync not configured yet',
    lastSyncedAt: null,
  };

  const syncListeners = new Set();
  const authListeners = new Set();

  function isConfigured() {
    const cfg = window.MY_SPACE_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    return Boolean(
      cfg.apiKey &&
      cfg.authDomain &&
      cfg.projectId &&
      cfg.appId &&
      !String(cfg.apiKey).startsWith('YOUR_') &&
      !String(cfg.projectId).startsWith('YOUR_')
    );
  }

  function isFirebaseLoaded() {
    return typeof window.firebase !== 'undefined' && typeof window.firebase.initializeApp === 'function';
  }

  function getSyncState() {
    return { ...syncState };
  }

  function setSyncState(status, message, extra = {}) {
    syncState = {
      ...syncState,
      status,
      message,
      ...extra,
    };
    syncListeners.forEach((fn) => fn(getSyncState()));
  }

  function onSyncChange(fn) {
    syncListeners.add(fn);
    return () => syncListeners.delete(fn);
  }

  function onAuthChange(fn) {
    authListeners.add(fn);
    return () => authListeners.delete(fn);
  }

  function getUser() {
    return currentUser;
  }

  function isLocalOnly() {
    return localOnlyMode;
  }

  function setLocalOnlyMode(enabled) {
    if (isConfigured()) return false; // Never bypass auth once Firebase is configured
    localOnlyMode = Boolean(enabled);
    if (localOnlyMode) {
      setSyncState('unconfigured', 'Local-only preview');
    }
    return localOnlyMode;
  }

  function getDeviceLabel() {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS device';
    if (/Android/i.test(ua)) return 'Android device';
    if (/Windows/i.test(ua)) return 'Windows PC';
    if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
    if (/Linux/i.test(ua)) return 'Linux device';
    return 'Browser';
  }

  function mapAuthError(err) {
    const code = err?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password.';
    }
    if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
    if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait a few minutes and try again.';
    if (code === 'auth/network-request-failed') return 'Network error. Check your internet connection.';
    if (code === 'auth/user-disabled') return 'This account has been disabled.';
    if (code === 'auth/operation-not-allowed') return 'Email/password sign-in is disabled in Firebase Console.';
    return err?.message || 'Authentication failed. Please try again.';
  }

  function mapFirestoreError(err) {
    const code = err?.code || '';
    if (code === 'permission-denied') return 'Permission denied by Firestore security rules.';
    if (code === 'unavailable') return 'Cloud temporarily unavailable. Check your connection.';
    if (code === 'resource-exhausted') return 'Firebase daily free quota reached. Resets at midnight Pacific Time.';
    if (code === 'unauthenticated') return 'Your session expired. Please sign in again.';
    return err?.message || 'Cloud synchronization failed.';
  }

  function userDocRef() {
    return db.collection('users').doc(currentUser.uid);
  }

  function profileDocRef() {
    return userDocRef().collection('meta').doc('profile');
  }

  function colRef(name) {
    return userDocRef().collection(name);
  }

  function detachListeners() {
    unsubscribers.forEach((unsub) => {
      try { unsub(); } catch (_) {}
    });
    unsubscribers = [];
  }

  function trackWrite(promise, label = 'change') {
    if (!db || !currentUser) {
      return Promise.reject(new Error('Not signed in to cloud database.'));
    }
    pendingWritesCount += 1;
    setSyncState('syncing', `Saving ${label}…`);

    return promise
      .then((res) => {
        pendingWritesCount = Math.max(0, pendingWritesCount - 1);
        if (!navigator.onLine) {
          setSyncState('offline', 'Offline — saved locally, waiting to sync');
        } else if (pendingWritesCount === 0) {
          setSyncState('synced', 'All changes synced', { lastSyncedAt: new Date().toISOString() });
        }
        return res;
      })
      .catch((err) => {
        pendingWritesCount = Math.max(0, pendingWritesCount - 1);
        const msg = mapFirestoreError(err);
        setSyncState('error', msg);
        console.error(`[MY SPACE Cloud] Write failed (${label}):`, err);
        throw new Error(msg);
      });
  }

  function attachRealtimeListeners(onInitialReady) {
    detachListeners();
    setSyncState('connecting', 'Syncing with cloud…');

    const loaded = {
      profile: false,
      events: false,
      tasks: false,
      transactions: false,
      notes: false,
    };

    const markLoaded = (key, snapshot) => {
      loaded[key] = true;
      const fromCache = snapshot?.metadata?.fromCache;
      const hasPending = snapshot?.metadata?.hasPendingWrites;

      if (!navigator.onLine) {
        setSyncState('offline', 'Offline — viewing cached data');
      } else if (hasPending || pendingWritesCount > 0) {
        setSyncState('syncing', 'Syncing changes…');
      } else if (Object.values(loaded).every(Boolean)) {
        setSyncState(
          fromCache ? 'offline' : 'synced',
          fromCache ? 'Using offline cache' : 'All changes synced',
          fromCache ? {} : { lastSyncedAt: new Date().toISOString() }
        );
      }

      if (Object.values(loaded).every(Boolean) && onInitialReady) {
        const cb = onInitialReady;
        onInitialReady = null;
        cb();
      }
    };

    const handleSnapError = (key, err) => {
      console.error(`[MY SPACE Cloud] Listener error (${key}):`, err);
      setSyncState('error', mapFirestoreError(err));
      loaded[key] = true;
      if (Object.values(loaded).every(Boolean) && onInitialReady) {
        const cb = onInitialReady;
        onInitialReady = null;
        cb(err);
      }
    };

    // Profile (settings, monthlyGoal, financeConfig, quickNoteDraft)
    unsubscribers.push(
      profileDocRef().onSnapshot(
        (doc) => {
          if (doc.exists) {
            NS.Store.applyRemoteProfile(doc.data() || {});
          }
          markLoaded('profile', doc);
        },
        (err) => handleSnapError('profile', err)
      )
    );

    // Collections
    ['events', 'tasks', 'transactions', 'notes'].forEach((colName) => {
      unsubscribers.push(
        colRef(colName).onSnapshot(
          (snap) => {
            const items = [];
            snap.forEach((doc) => {
              items.push({ ...doc.data(), id: doc.id });
            });
            NS.Store.applyRemoteCollection(colName, items);
            markLoaded(colName, snap);
          },
          (err) => handleSnapError(colName, err)
        )
      );
    });
  }

  /* ---- Public Auth Actions ---- */
  async function signIn(email, password) {
    if (!auth) throw new Error('Firebase is not configured yet.');
    try {
      await auth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL);
      const cred = await auth.signInWithEmailAndPassword(email.trim(), password);
      return cred.user;
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }

  async function sendPasswordReset(email) {
    if (!auth) throw new Error('Firebase is not configured yet.');
    const clean = (email || '').trim();
    if (!clean) throw new Error('Please enter your email address first.');
    try {
      await auth.sendPasswordResetEmail(clean);
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }

  async function signOut() {
    detachListeners();
    if (auth) {
      await auth.signOut();
    }
    currentUser = null;
    NS.Store.clearInMemoryState();
    setSyncState('connecting', 'Signed out');
  }

  /* ---- Public Firestore CRUD Helpers ---- */
  function saveItem(colName, item) {
    const nowIso = new Date().toISOString();
    const payload = {
      ...item,
      id: item.id,
      createdAt: item.createdAt || nowIso,
      updatedAt: nowIso,
      updatedByDevice: getDeviceLabel(),
    };
    return trackWrite(colRef(colName).doc(item.id).set(payload), colName.slice(0, -1));
  }

  function deleteItem(colName, id) {
    return trackWrite(colRef(colName).doc(id).delete(), colName.slice(0, -1));
  }

  function saveProfile(profilePatch) {
    const nowIso = new Date().toISOString();
    const payload = {
      ...profilePatch,
      updatedAt: nowIso,
      updatedByDevice: getDeviceLabel(),
    };
    return trackWrite(profileDocRef().set(payload, { merge: true }), 'settings');
  }

  function saveQuickNoteDraft(text) {
    return saveProfile({ quickNoteDraft: String(text || '') });
  }

  /* ---- Record Deduplication & Safe Migration ---- */
  function normalizeSig(colName, item) {
    if (colName === 'events') {
      return `${(item.title || '').trim().toLowerCase()}|${item.date || ''}|${item.startTime || ''}`;
    }
    if (colName === 'tasks') {
      return `${(item.name || '').trim().toLowerCase()}|${item.dueDate || ''}`;
    }
    if (colName === 'transactions') {
      return `${item.type || ''}|${Number(item.amount) || 0}|${item.date || ''}|${(item.category || '').trim().toLowerCase()}|${(item.description || '').trim().toLowerCase()}`;
    }
    if (colName === 'notes') {
      return `${(item.title || '').trim().toLowerCase()}|${item.type || 'text'}|${(item.content || '').trim().toLowerCase()}`;
    }
    return item.id || '';
  }

  async function computeMigrationPlan(localData) {
    if (!db || !currentUser || !localData) return null;

    // Fetch current cloud snapshot (prefer server when online)
    const source = navigator.onLine ? 'server' : 'default';
    const [profSnap, evSnap, tkSnap, txSnap, ntSnap] = await Promise.all([
      profileDocRef().get({ source }).catch(() => profileDocRef().get()),
      colRef('events').get({ source }).catch(() => colRef('events').get()),
      colRef('tasks').get({ source }).catch(() => colRef('tasks').get()),
      colRef('transactions').get({ source }).catch(() => colRef('transactions').get()),
      colRef('notes').get({ source }).catch(() => colRef('notes').get()),
    ]);

    const snaps = { events: evSnap, tasks: tkSnap, transactions: txSnap, notes: ntSnap };
    const plan = {
      cloudHasProfile: profSnap.exists,
      collections: {},
      toImport: { events: [], tasks: [], transactions: [], notes: [] },
      totalLocal: 0,
      totalNew: 0,
      totalSkipped: 0,
      importProfile: false,
      quickNoteDraft: localData.quickNoteDraft || '',
    };

    ['events', 'tasks', 'transactions', 'notes'].forEach((colName) => {
      const existingIds = new Set();
      const existingSigs = new Set();
      snaps[colName].forEach((doc) => {
        existingIds.add(doc.id);
        existingSigs.add(normalizeSig(colName, doc.data() || {}));
      });

      const localItems = Array.isArray(localData[colName]) ? localData[colName] : [];
      const fresh = [];
      let skipped = 0;

      for (const item of localItems) {
        if (!item || !item.id) continue;
        const sig = normalizeSig(colName, item);
        if (existingIds.has(item.id) || existingSigs.has(sig)) {
          skipped += 1;
        } else {
          fresh.push(item);
          existingIds.add(item.id);
          existingSigs.add(sig);
        }
      }

      plan.collections[colName] = { local: localItems.length, toAdd: fresh.length, skipped };
      plan.toImport[colName] = fresh;
      plan.totalLocal += localItems.length;
      plan.totalNew += fresh.length;
      plan.totalSkipped += skipped;
    });

    plan.importProfile = !profSnap.exists && Boolean(
      localData.settings || localData.monthlyGoal || localData.financeConfig || localData.quickNoteDraft
    );

    return plan;
  }

  async function executeMigration(localData, plan) {
    if (!db || !currentUser || !plan) throw new Error('Migration cannot run right now.');
    setSyncState('syncing', 'Migrating local data to cloud…');

    // Step 1: Always preserve a dedicated local backup before writing
    NS.Store.ensureLocalBackup();

    const nowIso = new Date().toISOString();
    const device = getDeviceLabel();
    const ops = [];

    ['events', 'tasks', 'transactions', 'notes'].forEach((colName) => {
      (plan.toImport[colName] || []).forEach((item) => {
        const cleanId = String(item.id || NS.Utils.uid(colName.slice(0, 2)));
        const normalizedItem = colName === 'notes'
          ? {
              ...item,
              type: item.type === 'checklist' ? 'checklist' : 'text',
              content: typeof item.content === 'string' ? item.content : '',
              items: Array.isArray(item.items) ? item.items : [],
              pinned: Boolean(item.pinned),
            }
          : colName === 'transactions'
            ? {
                ...item,
                type: item.type === 'income' ? 'income' : 'expense',
                amount: Math.max(0, Number(item.amount) || 0),
                category: String(item.category || 'Other'),
                description: typeof item.description === 'string' ? item.description : '',
              }
            : colName === 'tasks'
              ? {
                  ...item,
                  status: ['To do', 'In progress', 'Done'].includes(item.status) ? item.status : 'To do',
                  priority: ['Low', 'Medium', 'High'].includes(item.priority) ? item.priority : 'Medium',
                }
              : { ...item };

        ops.push({
          ref: colRef(colName).doc(cleanId),
          data: {
            ...normalizedItem,
            id: cleanId,
            createdAt: item.createdAt || nowIso,
            updatedAt: nowIso,
            updatedByDevice: device,
            migratedFromLocal: true,
          },
        });
      });
    });

    if (plan.importProfile) {
      ops.push({
        ref: profileDocRef(),
        data: {
          settings: localData.settings || { name: '', currency: 'UAH', dateFormat: 'DD.MM.YYYY' },
          monthlyGoal: localData.monthlyGoal || { title: '', progress: 0, note: '' },
          financeConfig: localData.financeConfig || {
            monthlyBudget: 10000,
            categoryBudgets: {},
            incomeCategories: [...NS.Store.DEFAULT_INCOME_CATEGORIES],
            expenseCategories: [...NS.Store.DEFAULT_EXPENSE_CATEGORIES],
          },
          quickNoteDraft: localData.quickNoteDraft || '',
          updatedAt: nowIso,
          updatedByDevice: device,
        },
        merge: true,
      });
    }

    // Write in Firestore batches (max 450 ops per batch)
    const CHUNK = 450;
    for (let i = 0; i < ops.length; i += CHUNK) {
      const batch = db.batch();
      for (const op of ops.slice(i, i + CHUNK)) {
        if (op.merge) batch.set(op.ref, op.data, { merge: true });
        else batch.set(op.ref, op.data);
      }
      await batch.commit();
    }

    // Verify uploaded records directly from server
    const verify = {};
    for (const colName of ['events', 'tasks', 'transactions', 'notes']) {
      const snap = await colRef(colName).get({ source: 'server' });
      const ids = new Set();
      snap.forEach((d) => ids.add(d.id));
      const missing = (plan.toImport[colName] || []).filter((item) => !ids.has(item.id));
      verify[colName] = { cloudCount: snap.size, missing: missing.length };
      if (missing.length > 0) {
        throw new Error(`Verification failed: ${missing.length} ${colName} record(s) not confirmed in cloud.`);
      }
    }

    // Mark migration verified for this UID, while keeping local backup untouched!
    NS.Store.markMigrationVerified(currentUser.uid);
    setSyncState('synced', 'Migration verified & synced', { lastSyncedAt: new Date().toISOString() });
    return verify;
  }

  /* ---- Connectivity listeners ---- */
  function setupNetworkListeners() {
    window.addEventListener('online', () => {
      if (currentUser) setSyncState('syncing', 'Back online — syncing…');
    });
    window.addEventListener('offline', () => {
      if (currentUser) setSyncState('offline', 'Offline — changes queued locally');
    });
  }

  /* ---- Initialization ---- */
  function init() {
    if (initialized) return;
    initialized = true;
    setupNetworkListeners();

    if (!isConfigured()) {
      setSyncState('unconfigured', 'Firebase setup required');
      authReady = true;
      authListeners.forEach((fn) => fn(null, { configured: false }));
      return;
    }

    if (!isFirebaseLoaded()) {
      setSyncState('error', 'Could not load Firebase SDK from CDN');
      authReady = true;
      authListeners.forEach((fn) => fn(null, { configured: true, sdkError: true }));
      return;
    }

    try {
      app = window.firebase.apps && window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(window.MY_SPACE_FIREBASE_CONFIG);
      auth = window.firebase.auth();
      db = window.firebase.firestore();

      // Enable offline IndexedDB persistence for temporary disconnects
      db.enablePersistence({ synchronizeTabs: true })
        .then(() => { persistenceEnabled = true; })
        .catch((err) => {
          // multi-tab or private mode fallback; app still works online
          console.warn('[MY SPACE Cloud] Offline persistence unavailable:', err?.code || err);
        });

      setSyncState('connecting', 'Checking session…');

      auth.onAuthStateChanged((user) => {
        currentUser = user || null;
        authReady = true;
        if (currentUser) {
          localOnlyMode = false;
          NS.Store.setCloudMode(true);
          attachRealtimeListeners(() => {
            authListeners.forEach((fn) => fn(currentUser, { configured: true, syncedInitial: true }));
          });
        } else {
          detachListeners();
          NS.Store.setCloudMode(false);
          NS.Store.clearInMemoryState();
          setSyncState('connecting', 'Signed out');
          authListeners.forEach((fn) => fn(null, { configured: true }));
        }
      });
    } catch (err) {
      console.error('[MY SPACE Cloud] Init failed:', err);
      setSyncState('error', err?.message || 'Failed to initialize Firebase');
      authReady = true;
      authListeners.forEach((fn) => fn(null, { configured: true, initError: err?.message }));
    }
  }

  NS.Cloud = {
    init,
    isConfigured,
    isFirebaseLoaded,
    isAuthReady: () => authReady,
    isLocalOnly,
    setLocalOnlyMode,
    isPersistenceEnabled: () => persistenceEnabled,
    getUser,
    getSyncState,
    onSyncChange,
    onAuthChange,
    signIn,
    sendPasswordReset,
    signOut,
    saveItem,
    deleteItem,
    saveProfile,
    saveQuickNoteDraft,
    computeMigrationPlan,
    executeMigration,
    getDeviceLabel,
  };
})(window.MySpace);
