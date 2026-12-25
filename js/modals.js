/* ==========================================================================
   MY SPACE — Modals, Forms, Validation, Global Search & Toasts
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const { escapeHtml, PASTEL_COLORS, EVENT_CAT_COLORS, getTodayISO, formatDate, formatCurrency, isValidTimeRange, uid } = NS.Utils;
  const { icon } = NS.Icons;

  let backdrop, dialog, titleEl, bodyEl, closeBtn;
  let toastContainer;

  function init() {
    backdrop = document.getElementById('modal-backdrop');
    dialog = document.getElementById('modal-dialog');
    titleEl = document.getElementById('modal-title');
    bodyEl = document.getElementById('modal-body');
    closeBtn = document.getElementById('modal-close');
    toastContainer = document.getElementById('toast-container');

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  }

  function openModal(title, html, { wide = false, onMount } = {}) {
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    dialog.classList.toggle('wide', wide);
    backdrop.hidden = false;
    NS.Icons.hydrateIcons(bodyEl);
    if (onMount) onMount(bodyEl);
    const firstInput = bodyEl.querySelector('input, textarea, select');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.hidden = true;
    bodyEl.innerHTML = '';
  }

  function isOpen() {
    return backdrop && !backdrop.hidden;
  }

  function toast(message) {
    if (!toastContainer) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  function confirmDelete(label, onConfirm) {
    openModal('Confirm deletion', `
      <p style="margin:0 0 8px;color:var(--text-secondary)">Are you sure you want to delete this record?</p>
      <p style="margin:0 0 18px;font-weight:500">${escapeHtml(label)}</p>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="cfm-cancel">Cancel</button>
        <button type="button" class="btn btn-danger" id="cfm-yes">${icon('trash')} Delete</button>
      </div>
    `, {
      onMount: (root) => {
        root.querySelector('#cfm-cancel').addEventListener('click', closeModal);
        root.querySelector('#cfm-yes').addEventListener('click', () => {
          onConfirm();
          closeModal();
        });
      },
    });
  }

  function renderColorSwatches(selectedHex) {
    return `<div class="color-swatches">
      ${PASTEL_COLORS.map((c) => `
        <button type="button" class="color-swatch ${c.hex.toLowerCase() === String(selectedHex).toLowerCase() ? 'selected' : ''}"
          data-color="${c.hex}" title="${c.label}" style="background:${c.hex}" aria-label="${c.label}"></button>
      `).join('')}
    </div>`;
  }

  function bindColorSwatches(root, hiddenInput) {
    root.querySelectorAll('.color-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('.color-swatch').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        hiddenInput.value = btn.getAttribute('data-color');
      });
    });
  }

  /* ---- Event Modal ---- */
  function openEventModal({ event = null, defaultDate = null } = {}) {
    const isEdit = Boolean(event);
    const val = event || {
      title: '',
      date: defaultDate || getTodayISO(),
      startTime: '10:00',
      endTime: '11:00',
      category: 'Personal',
      color: '#E8C7CC',
      description: '',
    };

    const cats = NS.Store.DEFAULT_EVENT_CATEGORIES;
    openModal(isEdit ? 'Edit event' : 'New event', `
      <form id="ev-form" novalidate>
        <div class="form-error" id="ev-err" hidden></div>
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="ev-title">Event title *</label>
            <input class="input" id="ev-title" required value="${escapeHtml(val.title)}" placeholder="e.g. Morning coffee & journal" />
          </div>
          <div class="form-field">
            <label class="form-label" for="ev-date">Date *</label>
            <input class="input" id="ev-date" type="date" required value="${escapeHtml(val.date)}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="ev-cat">Category</label>
            <select class="select" id="ev-cat">
              ${cats.map((c) => `<option value="${c}" ${val.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="ev-start">Start time</label>
            <input class="input" id="ev-start" type="time" value="${escapeHtml(val.startTime)}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="ev-end">End time</label>
            <input class="input" id="ev-end" type="time" value="${escapeHtml(val.endTime)}" />
          </div>
          <div class="form-field full">
            <label class="form-label">Card color</label>
            <input type="hidden" id="ev-color" value="${escapeHtml(val.color)}" />
            ${renderColorSwatches(val.color)}
          </div>
          <div class="form-field full">
            <label class="form-label" for="ev-desc">Description</label>
            <textarea class="textarea" id="ev-desc" placeholder="Any little details or reminders…">${escapeHtml(val.description)}</textarea>
          </div>
        </div>
        <div class="form-actions ${isEdit ? 'split' : ''}">
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="ev-delete">${icon('trash')} Delete</button>` : ''}
          <div style="display:flex;gap:8px;margin-left:auto">
            <button type="button" class="btn btn-secondary" id="ev-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add event'}</button>
          </div>
        </div>
      </form>
    `, {
      onMount: (root) => {
        const colorInput = root.querySelector('#ev-color');
        bindColorSwatches(root, colorInput);

        root.querySelector('#ev-cat').addEventListener('change', (e) => {
          const suggested = EVENT_CAT_COLORS[e.target.value];
          if (suggested && !isEdit) {
            colorInput.value = suggested;
            root.querySelectorAll('.color-swatch').forEach((b) => {
              b.classList.toggle('selected', b.getAttribute('data-color').toLowerCase() === suggested.toLowerCase());
            });
          }
        });

        root.querySelector('#ev-cancel').addEventListener('click', closeModal);
        if (isEdit) {
          root.querySelector('#ev-delete').addEventListener('click', () => {
            confirmDelete(`Event: "${event.title}"`, () => {
              NS.Store.deleteEvent(event.id)
                .then(() => toast('Event deleted'))
                .catch(() => {});
            });
          });
        }

        root.querySelector('#ev-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const errEl = root.querySelector('#ev-err');
          const title = root.querySelector('#ev-title').value.trim();
          const date = root.querySelector('#ev-date').value;
          const startTime = root.querySelector('#ev-start').value;
          const endTime = root.querySelector('#ev-end').value;
          const category = root.querySelector('#ev-cat').value;
          const color = colorInput.value;
          const description = root.querySelector('#ev-desc').value.trim();

          if (!title) {
            errEl.textContent = 'Please enter an event title.';
            errEl.hidden = false;
            return;
          }
          if (!date) {
            errEl.textContent = 'Please choose a date.';
            errEl.hidden = false;
            return;
          }
          if (!isValidTimeRange(startTime, endTime)) {
            errEl.textContent = 'End time should not be earlier than start time.';
            errEl.hidden = false;
            return;
          }

          const op = isEdit
            ? NS.Store.updateEvent(event.id, { title, date, startTime, endTime, category, color, description })
            : NS.Store.addEvent({ title, date, startTime, endTime, category, color, description });
          op.then(() => toast(isEdit ? 'Event updated' : 'Event added to your calendar')).catch(() => {});
          closeModal();
        });
      },
    });
  }

  /* ---- Task Modal ---- */
  function openTaskModal({ task = null, defaultDate = null, defaultStatus = 'To do' } = {}) {
    const isEdit = Boolean(task);
    const val = task || {
      name: '',
      description: '',
      dueDate: defaultDate !== null ? defaultDate : getTodayISO(),
      priority: 'Medium',
      category: 'Personal',
      status: defaultStatus,
    };
    const cats = NS.Store.DEFAULT_TASK_CATEGORIES;

    openModal(isEdit ? 'Edit task' : 'New task', `
      <form id="tk-form" novalidate>
        <div class="form-error" id="tk-err" hidden></div>
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="tk-name">Task name *</label>
            <input class="input" id="tk-name" required value="${escapeHtml(val.name)}" placeholder="e.g. Finish reading chapter 4" />
          </div>
          <div class="form-field full">
            <label class="form-label" for="tk-desc">Description</label>
            <textarea class="textarea" id="tk-desc" placeholder="Optional details…">${escapeHtml(val.description)}</textarea>
          </div>
          <div class="form-field">
            <label class="form-label" for="tk-date">Due date</label>
            <input class="input" id="tk-date" type="date" value="${escapeHtml(val.dueDate)}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="tk-priority">Priority</label>
            <select class="select" id="tk-priority">
              ${['Low', 'Medium', 'High'].map((p) => `<option value="${p}" ${val.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="tk-cat">Category</label>
            <select class="select" id="tk-cat">
              ${cats.map((c) => `<option value="${c}" ${val.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="tk-status">Status</label>
            <select class="select" id="tk-status">
              ${['To do', 'In progress', 'Done'].map((s) => `<option value="${s}" ${val.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-actions ${isEdit ? 'split' : ''}">
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="tk-delete">${icon('trash')} Delete</button>` : ''}
          <div style="display:flex;gap:8px;margin-left:auto">
            <button type="button" class="btn btn-secondary" id="tk-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add task'}</button>
          </div>
        </div>
      </form>
    `, {
      onMount: (root) => {
        root.querySelector('#tk-cancel').addEventListener('click', closeModal);
        if (isEdit) {
          root.querySelector('#tk-delete').addEventListener('click', () => {
            confirmDelete(`Task: "${task.name}"`, () => {
              NS.Store.deleteTask(task.id)
                .then(() => toast('Task deleted'))
                .catch(() => {});
            });
          });
        }
        root.querySelector('#tk-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const errEl = root.querySelector('#tk-err');
          const name = root.querySelector('#tk-name').value.trim();
          if (!name) {
            errEl.textContent = 'Please enter a task name.';
            errEl.hidden = false;
            return;
          }
          const payload = {
            name,
            description: root.querySelector('#tk-desc').value.trim(),
            dueDate: root.querySelector('#tk-date').value,
            priority: root.querySelector('#tk-priority').value,
            category: root.querySelector('#tk-cat').value,
            status: root.querySelector('#tk-status').value,
          };
          const op = isEdit
            ? NS.Store.updateTask(task.id, payload)
            : NS.Store.addTask(payload);
          op.then(() => toast(isEdit ? 'Task updated' : 'Task added')).catch(() => {});
          closeModal();
        });
      },
    });
  }

  /* ---- Transaction Modal ---- */
  function openTransactionModal({ tx = null, defaultType = 'expense' } = {}) {
    const isEdit = Boolean(tx);
    const val = tx || {
      type: defaultType,
      amount: '',
      category: defaultType === 'income' ? 'Salary' : 'Food',
      date: getTodayISO(),
      description: '',
      paymentMethod: '',
    };

    const getCats = (type) => {
      const cfg = NS.Store.getState().financeConfig;
      return type === 'income' ? cfg.incomeCategories : cfg.expenseCategories;
    };

    openModal(isEdit ? 'Edit transaction' : 'Add transaction', `
      <form id="tx-form" novalidate>
        <div class="form-error" id="tx-err" hidden></div>
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label">Type</label>
            <div class="segmented" style="width:100%">
              <button type="button" style="flex:1" data-tx-type="expense" class="${val.type === 'expense' ? 'active' : ''}">Expense</button>
              <button type="button" style="flex:1" data-tx-type="income" class="${val.type === 'income' ? 'active' : ''}">Income</button>
            </div>
            <input type="hidden" id="tx-type" value="${val.type}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="tx-amount">Amount (${escapeHtml(NS.Utils.CURRENCY_META[NS.Store.getState().settings.currency]?.symbol || '₴')}) *</label>
            <input class="input" id="tx-amount" type="number" step="0.01" min="0.01" required value="${escapeHtml(val.amount)}" placeholder="0.00" />
          </div>
          <div class="form-field">
            <label class="form-label" for="tx-date">Date *</label>
            <input class="input" id="tx-date" type="date" required value="${escapeHtml(val.date)}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="tx-cat">Category</label>
            <select class="select" id="tx-cat">
              ${getCats(val.type).map((c) => `<option value="${escapeHtml(c)}" ${val.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="tx-new-cat">Or add custom category</label>
            <div style="display:flex;gap:6px">
              <input class="input" id="tx-new-cat" placeholder="e.g. Coffee" />
              <button type="button" class="btn btn-secondary btn-sm" id="tx-add-cat">+</button>
            </div>
          </div>
          <div class="form-field full">
            <label class="form-label" for="tx-desc">Description</label>
            <input class="input" id="tx-desc" value="${escapeHtml(val.description)}" placeholder="e.g. Weekly groceries" />
          </div>
          <div class="form-field full">
            <label class="form-label" for="tx-method">Payment method (optional)</label>
            <input class="input" id="tx-method" value="${escapeHtml(val.paymentMethod)}" placeholder="e.g. Card, Cash, Monobank" />
          </div>
        </div>
        <div class="form-actions ${isEdit ? 'split' : ''}">
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="tx-delete">${icon('trash')} Delete</button>` : ''}
          <div style="display:flex;gap:8px;margin-left:auto">
            <button type="button" class="btn btn-secondary" id="tx-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add transaction'}</button>
          </div>
        </div>
      </form>
    `, {
      onMount: (root) => {
        const typeInput = root.querySelector('#tx-type');
        const catSelect = root.querySelector('#tx-cat');

        const populateCats = (type, selected = null) => {
          const list = getCats(type);
          catSelect.innerHTML = list.map((c) => `<option value="${escapeHtml(c)}" ${c === selected ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
        };

        root.querySelectorAll('[data-tx-type]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const t = btn.getAttribute('data-tx-type');
            typeInput.value = t;
            root.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b === btn));
            populateCats(t);
          });
        });

        root.querySelector('#tx-add-cat').addEventListener('click', () => {
          const newCatInput = root.querySelector('#tx-new-cat');
          const name = newCatInput.value.trim();
          if (!name) return;
          NS.Store.addFinanceCategory(typeInput.value, name)
            .then((ok) => {
              if (ok) toast(`Category "${name}" added`);
            })
            .catch(() => {});
          populateCats(typeInput.value, name);
          newCatInput.value = '';
        });

        root.querySelector('#tx-cancel').addEventListener('click', closeModal);
        if (isEdit) {
          root.querySelector('#tx-delete').addEventListener('click', () => {
            confirmDelete(`Transaction: "${tx.description || tx.category}" (${formatCurrency(tx.amount)})`, () => {
              NS.Store.deleteTransaction(tx.id)
                .then(() => toast('Transaction deleted'))
                .catch(() => {});
            });
          });
        }

        root.querySelector('#tx-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const errEl = root.querySelector('#tx-err');
          const amount = Number(root.querySelector('#tx-amount').value);
          const date = root.querySelector('#tx-date').value;
          if (!amount || amount <= 0) {
            errEl.textContent = 'Please enter a valid amount greater than 0.';
            errEl.hidden = false;
            return;
          }
          if (!date) {
            errEl.textContent = 'Please select a date.';
            errEl.hidden = false;
            return;
          }
          const payload = {
            type: typeInput.value,
            amount,
            category: catSelect.value || 'Other',
            date,
            description: root.querySelector('#tx-desc').value.trim(),
            paymentMethod: root.querySelector('#tx-method').value.trim(),
          };
          const op = isEdit
            ? NS.Store.updateTransaction(tx.id, payload)
            : NS.Store.addTransaction(payload);
          op.then(() => toast(isEdit ? 'Transaction updated' : (payload.type === 'income' ? 'Income recorded' : 'Expense recorded'))).catch(() => {});
          closeModal();
        });
      },
    });
  }

  /* ---- Note Modal ---- */
  function openNoteModal({ note = null } = {}) {
    const isEdit = Boolean(note);
    const val = note || {
      title: '',
      type: 'text',
      content: '',
      items: [],
      category: 'Ideas',
      color: '#EFE2AE',
      pinned: false,
    };
    const cats = NS.Store.DEFAULT_NOTE_CATEGORIES;
    let draftItems = (val.items || []).map((i) => ({ ...i }));

    openModal(isEdit ? 'Edit note' : 'New note', `
      <form id="nt-form" novalidate>
        <div class="form-error" id="nt-err" hidden></div>
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="nt-title">Title *</label>
            <input class="input" id="nt-title" required value="${escapeHtml(val.title)}" placeholder="e.g. Weekend ideas or shopping list" />
          </div>
          <div class="form-field">
            <label class="form-label" for="nt-cat">Category</label>
            <select class="select" id="nt-cat">
              ${cats.map((c) => `<option value="${c}" ${val.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">Note style</label>
            <div class="segmented" style="width:100%">
              <button type="button" style="flex:1" data-nt-type="text" class="${val.type === 'text' ? 'active' : ''}">Text note</button>
              <button type="button" style="flex:1" data-nt-type="checklist" class="${val.type === 'checklist' ? 'active' : ''}">Checklist</button>
            </div>
            <input type="hidden" id="nt-type" value="${val.type}" />
          </div>
          <div class="form-field full" id="nt-text-wrap" ${val.type === 'checklist' ? 'hidden' : ''}>
            <label class="form-label" for="nt-content">Content</label>
            <textarea class="textarea" id="nt-content" style="min-height:110px" placeholder="Write your thoughts here…">${escapeHtml(val.content)}</textarea>
          </div>
          <div class="form-field full" id="nt-check-wrap" ${val.type !== 'checklist' ? 'hidden' : ''}>
            <label class="form-label">Checklist items</label>
            <div class="checklist-editor" id="nt-checklist-editor"></div>
            <div style="display:flex;gap:7px;margin-top:6px">
              <input class="input" id="nt-new-item" placeholder="Add list item…" />
              <button type="button" class="btn btn-secondary btn-sm" id="nt-add-item">Add</button>
            </div>
          </div>
          <div class="form-field full">
            <label class="form-label">Pastel card color</label>
            <input type="hidden" id="nt-color" value="${escapeHtml(val.color)}" />
            ${renderColorSwatches(val.color)}
          </div>
          <div class="form-field full">
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
              <input type="checkbox" id="nt-pin" ${val.pinned ? 'checked' : ''} />
              Pin this note to the top
            </label>
          </div>
        </div>
        <div class="form-actions ${isEdit ? 'split' : ''}">
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="nt-delete">${icon('trash')} Delete</button>` : ''}
          <div style="display:flex;gap:8px;margin-left:auto">
            <button type="button" class="btn btn-secondary" id="nt-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save note' : 'Create note'}</button>
          </div>
        </div>
      </form>
    `, {
      onMount: (root) => {
        const colorInput = root.querySelector('#nt-color');
        bindColorSwatches(root, colorInput);

        const typeInput = root.querySelector('#nt-type');
        const textWrap = root.querySelector('#nt-text-wrap');
        const checkWrap = root.querySelector('#nt-check-wrap');
        const editor = root.querySelector('#nt-checklist-editor');
        const newItemInput = root.querySelector('#nt-new-item');

        const renderDraftItems = () => {
          if (!draftItems.length) {
            editor.innerHTML = `<div style="font-size:12px;color:var(--text-muted)">No items yet. Add one below.</div>`;
            return;
          }
          editor.innerHTML = draftItems.map((it, idx) => `
            <div class="checklist-editor-row">
              <input type="checkbox" data-ci-toggle="${idx}" ${it.done ? 'checked' : ''} />
              <input class="input" style="padding:6px 9px" data-ci-text="${idx}" value="${escapeHtml(it.text)}" />
              <button type="button" class="btn-icon danger" data-ci-del="${idx}" title="Remove">×</button>
            </div>
          `).join('');

          editor.querySelectorAll('[data-ci-toggle]').forEach((cb) => {
            cb.addEventListener('change', () => {
              draftItems[Number(cb.getAttribute('data-ci-toggle'))].done = cb.checked;
            });
          });
          editor.querySelectorAll('[data-ci-text]').forEach((inp) => {
            inp.addEventListener('input', () => {
              draftItems[Number(inp.getAttribute('data-ci-text'))].text = inp.value;
            });
          });
          editor.querySelectorAll('[data-ci-del]').forEach((btn) => {
            btn.addEventListener('click', () => {
              draftItems.splice(Number(btn.getAttribute('data-ci-del')), 1);
              renderDraftItems();
            });
          });
        };
        renderDraftItems();

        const addDraftItem = () => {
          const text = newItemInput.value.trim();
          if (!text) return;
          draftItems.push({ id: uid('ci'), text, done: false });
          newItemInput.value = '';
          renderDraftItems();
          newItemInput.focus();
        };

        root.querySelector('#nt-add-item').addEventListener('click', addDraftItem);
        newItemInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addDraftItem();
          }
        });

        root.querySelectorAll('[data-nt-type]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const t = btn.getAttribute('data-nt-type');
            typeInput.value = t;
            root.querySelectorAll('[data-nt-type]').forEach((b) => b.classList.toggle('active', b === btn));
            textWrap.hidden = t === 'checklist';
            checkWrap.hidden = t !== 'checklist';
          });
        });

        root.querySelector('#nt-cancel').addEventListener('click', closeModal);
        if (isEdit) {
          root.querySelector('#nt-delete').addEventListener('click', () => {
            confirmDelete(`Note: "${note.title}"`, () => {
              NS.Store.deleteNote(note.id)
                .then(() => toast('Note deleted'))
                .catch(() => {});
            });
          });
        }

        root.querySelector('#nt-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const errEl = root.querySelector('#nt-err');
          const title = root.querySelector('#nt-title').value.trim();
          if (!title) {
            errEl.textContent = 'Please add a note title.';
            errEl.hidden = false;
            return;
          }
          const payload = {
            title,
            category: root.querySelector('#nt-cat').value,
            type: typeInput.value,
            content: root.querySelector('#nt-content').value.trim(),
            items: draftItems.filter((i) => i.text.trim().length > 0),
            color: colorInput.value,
            pinned: root.querySelector('#nt-pin').checked,
          };
          const op = isEdit
            ? NS.Store.updateNote(note.id, payload)
            : NS.Store.addNote(payload);
          op.then(() => toast(isEdit ? 'Note saved' : 'Note created')).catch(() => {});
          closeModal();
        });
      },
    });
  }

  /* ---- Monthly Goal Modal ---- */
  function openGoalModal() {
    const g = NS.Store.getState().monthlyGoal;
    openModal('Monthly goal', `
      <form id="goal-form">
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="goal-title">Main goal for this month</label>
            <input class="input" id="goal-title" value="${escapeHtml(g.title)}" placeholder="e.g. Read 2 books & save 5 000 ₴" />
          </div>
          <div class="form-field full">
            <label class="form-label" for="goal-note">Small note or motivation</label>
            <textarea class="textarea" id="goal-note" placeholder="A gentle reminder of why this matters…">${escapeHtml(g.note)}</textarea>
          </div>
          <div class="form-field full">
            <label class="form-label" for="goal-progress">Progress: <strong id="goal-pct-lbl">${g.progress}%</strong></label>
            <input type="range" class="goal-slider" id="goal-progress" min="0" max="100" value="${g.progress}" />
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="goal-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save goal</button>
        </div>
      </form>
    `, {
      onMount: (root) => {
        const slider = root.querySelector('#goal-progress');
        const lbl = root.querySelector('#goal-pct-lbl');
        slider.addEventListener('input', () => { lbl.textContent = `${slider.value}%`; });
        root.querySelector('#goal-cancel').addEventListener('click', closeModal);
        root.querySelector('#goal-form').addEventListener('submit', (e) => {
          e.preventDefault();
          NS.Store.updateGoal({
            title: root.querySelector('#goal-title').value.trim(),
            note: root.querySelector('#goal-note').value.trim(),
            progress: Number(slider.value),
          }).then(() => toast('Monthly goal updated')).catch(() => {});
          closeModal();
        });
      },
    });
  }

  /* ---- Day Detail Modal (for Calendar overflow / quick peek) ---- */
  function openDayDetailModal(isoDate) {
    const state = NS.Store.getState();
    const events = state.events
      .filter((e) => e.date === isoDate)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
    const tasks = state.tasks.filter((t) => t.dueDate === isoDate);

    const eventsHtml = events.length
      ? events.map((ev) => `
        <div class="search-result-row" data-open-ev="${ev.id}" style="background:${escapeHtml(ev.color)}55;border-color:${escapeHtml(ev.color)};cursor:pointer">
          <div>
            <div style="font-weight:500">${escapeHtml(ev.title)}</div>
            <div style="font-size:12px;color:var(--text-secondary)">${ev.startTime || 'All day'}${ev.endTime ? ` – ${ev.endTime}` : ''} · ${escapeHtml(ev.category)}</div>
          </div>
          <span style="font-size:12px;color:var(--text-secondary)">Edit</span>
        </div>
      `).join('')
      : `<p style="font-size:13px;color:var(--text-muted);margin:6px 0 12px">No events scheduled for this day.</p>`;

    const tasksHtml = tasks.length
      ? tasks.map((tk) => `
        <div class="search-result-row" data-open-tk="${tk.id}" style="cursor:pointer">
          <div>
            <div style="font-weight:500;${tk.status === 'Done' ? 'text-decoration:line-through;color:var(--text-muted)' : ''}">${escapeHtml(tk.name)}</div>
            <div style="font-size:12px;color:var(--text-secondary)">${escapeHtml(tk.priority)} priority · ${escapeHtml(tk.status)}</div>
          </div>
          <span class="badge badge-neutral">${escapeHtml(tk.category)}</span>
        </div>
      `).join('')
      : `<p style="font-size:13px;color:var(--text-muted);margin:6px 0 0">No tasks due on this day.</p>`;

    openModal(NS.Utils.formatLongKyivDate(isoDate), `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <h4 style="margin:0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-secondary)">Events (${events.length})</h4>
          <button type="button" class="btn btn-pastel btn-sm" id="day-add-ev">+ Add event</button>
        </div>
        ${eventsHtml}
        <div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 8px">
          <h4 style="margin:0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-secondary)">Tasks due (${tasks.length})</h4>
          <button type="button" class="btn btn-sage btn-sm" id="day-add-tk">+ Add task</button>
        </div>
        ${tasksHtml}
      </div>
    `, {
      onMount: (root) => {
        root.querySelector('#day-add-ev').addEventListener('click', () => openEventModal({ defaultDate: isoDate }));
        root.querySelector('#day-add-tk').addEventListener('click', () => openTaskModal({ defaultDate: isoDate }));
        root.querySelectorAll('[data-open-ev]').forEach((el) => {
          el.addEventListener('click', () => {
            const ev = NS.Store.getState().events.find((e) => e.id === el.getAttribute('data-open-ev'));
            if (ev) openEventModal({ event: ev });
          });
        });
        root.querySelectorAll('[data-open-tk]').forEach((el) => {
          el.addEventListener('click', () => {
            const tk = NS.Store.getState().tasks.find((t) => t.id === el.getAttribute('data-open-tk'));
            if (tk) openTaskModal({ task: tk });
          });
        });
      },
    });
  }

  /* ---- Global Search Modal ---- */
  function openSearchModal() {
    openModal('Search my space', `
      <div class="search-box" style="width:100%">
        <span class="search-ico">${icon('search')}</span>
        <input class="input" id="global-search-input" placeholder="Search events, tasks, notes, or transactions…" />
      </div>
      <div id="global-search-results" style="margin-top:12px"></div>
    `, {
      wide: true,
      onMount: (root) => {
        const input = root.querySelector('#global-search-input');
        const resultsEl = root.querySelector('#global-search-results');

        const renderResults = (query) => {
          const q = query.trim().toLowerCase();
          const s = NS.Store.getState();
          if (!q) {
            resultsEl.innerHTML = `<p style="text-align:center;color:var(--text-muted);font-family:var(--font-serif);font-style:italic;font-size:1.1rem;padding:18px 0">Type a word to look through your events, tasks, notes, and finances.</p>`;
            return;
          }

          const evs = s.events.filter((e) => (e.title + ' ' + e.description + ' ' + e.category).toLowerCase().includes(q));
          const tks = s.tasks.filter((t) => (t.name + ' ' + t.description + ' ' + t.category).toLowerCase().includes(q));
          const nts = s.notes.filter((n) => (n.title + ' ' + n.content + ' ' + n.category + ' ' + (n.items || []).map((i) => i.text).join(' ')).toLowerCase().includes(q));
          const txs = s.transactions.filter((x) => (x.description + ' ' + x.category + ' ' + x.paymentMethod).toLowerCase().includes(q));

          if (!evs.length && !tks.length && !nts.length && !txs.length) {
            resultsEl.innerHTML = `<div class="empty-state"><p>No matching entries found for "${escapeHtml(query)}".</p></div>`;
            return;
          }

          let html = '';
          if (evs.length) {
            html += `<div class="search-results-group"><h4>Events (${evs.length})</h4>` +
              evs.slice(0, 6).map((e) => `<button type="button" class="search-result-row" data-sr-ev="${e.id}"><span><strong>${escapeHtml(e.title)}</strong> <span style="color:var(--text-secondary)">· ${formatDate(e.date)}</span></span><span class="badge badge-blue">${escapeHtml(e.category)}</span></button>`).join('') +
              `</div>`;
          }
          if (tks.length) {
            html += `<div class="search-results-group"><h4>Tasks (${tks.length})</h4>` +
              tks.slice(0, 6).map((t) => `<button type="button" class="search-result-row" data-sr-tk="${t.id}"><span><strong>${escapeHtml(t.name)}</strong> <span style="color:var(--text-secondary)">· ${escapeHtml(t.status)}</span></span><span class="badge badge-sage">${escapeHtml(t.category)}</span></button>`).join('') +
              `</div>`;
          }
          if (nts.length) {
            html += `<div class="search-results-group"><h4>Notes (${nts.length})</h4>` +
              nts.slice(0, 6).map((n) => `<button type="button" class="search-result-row" data-sr-nt="${n.id}"><span><strong>${escapeHtml(n.title)}</strong></span><span class="badge badge-lavender">${escapeHtml(n.category)}</span></button>`).join('') +
              `</div>`;
          }
          if (txs.length) {
            html += `<div class="search-results-group"><h4>Transactions (${txs.length})</h4>` +
              txs.slice(0, 6).map((x) => `<button type="button" class="search-result-row" data-sr-tx="${x.id}"><span><strong>${escapeHtml(x.description || x.category)}</strong> <span style="color:var(--text-secondary)">· ${formatDate(x.date)}</span></span><span class="tx-amount ${x.type}">${x.type === 'income' ? '+' : '−'}${formatCurrency(x.amount)}</span></button>`).join('') +
              `</div>`;
          }
          resultsEl.innerHTML = html;

          resultsEl.querySelectorAll('[data-sr-ev]').forEach((b) => b.addEventListener('click', () => {
            const ev = s.events.find((e) => e.id === b.getAttribute('data-sr-ev'));
            if (ev) openEventModal({ event: ev });
          }));
          resultsEl.querySelectorAll('[data-sr-tk]').forEach((b) => b.addEventListener('click', () => {
            const tk = s.tasks.find((t) => t.id === b.getAttribute('data-sr-tk'));
            if (tk) openTaskModal({ task: tk });
          }));
          resultsEl.querySelectorAll('[data-sr-nt]').forEach((b) => b.addEventListener('click', () => {
            const nt = s.notes.find((n) => n.id === b.getAttribute('data-sr-nt'));
            if (nt) openNoteModal({ note: nt });
          }));
          resultsEl.querySelectorAll('[data-sr-tx]').forEach((b) => b.addEventListener('click', () => {
            const tx = s.transactions.find((x) => x.id === b.getAttribute('data-sr-tx'));
            if (tx) openTransactionModal({ tx });
          }));
        };

        renderResults('');
        input.addEventListener('input', () => renderResults(input.value));
      },
    });
  }

  NS.Modals = {
    init,
    openModal,
    closeModal,
    isOpen,
    toast,
    confirmDelete,
    openEventModal,
    openTaskModal,
    openTransactionModal,
    openNoteModal,
    openGoalModal,
    openDayDetailModal,
    openSearchModal,
  };
})(window.MySpace);
