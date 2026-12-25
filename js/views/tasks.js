/* ==========================================================================
   MY SPACE — Tasks To-Do List & Kanban Board View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const { escapeHtml, getTodayISO, formatDate } = NS.Utils;
  const { icon, doodle } = NS.Icons;

  let activeFilter = 'all'; // 'all' | 'today' | 'upcoming' | 'completed'
  let categoryFilter = 'all';
  let layoutMode = 'list'; // 'list' | 'kanban'

  function priorityBadge(p) {
    if (p === 'High') return 'badge-pink';
    if (p === 'Medium') return 'badge-yellow';
    return 'badge-sage';
  }

  function statusBadge(s) {
    if (s === 'Done') return 'badge-sage';
    if (s === 'In progress') return 'badge-blue';
    return 'badge-neutral';
  }

  function filterTasks(tasks) {
    const today = getTodayISO();
    return tasks.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (activeFilter === 'today') return t.dueDate === today && t.status !== 'Done';
      if (activeFilter === 'upcoming') return t.dueDate && t.dueDate > today && t.status !== 'Done';
      if (activeFilter === 'completed') return t.status === 'Done';
      return true;
    });
  }

  function renderList(tasks) {
    if (!tasks.length) {
      return `
        <div class="empty-state">
          <span class="empty-state-doodle">${doodle('leafSmall')}</span>
          <p>Nothing on this list right now. Breathe easy or add a small step.</p>
          <button type="button" class="btn btn-sage btn-sm" id="tk-empty-add">+ Add task</button>
        </div>
      `;
    }

    return `<div class="task-list">
      ${tasks.map((tk) => `
        <div class="task-card ${tk.status === 'Done' ? 'done' : ''}">
          <button type="button" class="check-circle ${tk.status === 'Done' ? 'checked' : ''}" data-toggle-task="${tk.id}" aria-label="Toggle done" style="margin-top:2px">
            ${icon('check')}
          </button>
          <div class="task-card-main">
            <div class="task-card-title">${escapeHtml(tk.name)}</div>
            ${tk.description ? `<div class="task-card-desc">${escapeHtml(tk.description)}</div>` : ''}
            <div class="task-card-meta">
              <span class="badge ${priorityBadge(tk.priority)}">${escapeHtml(tk.priority)}</span>
              <span class="badge badge-neutral">${escapeHtml(tk.category)}</span>
              <span class="badge ${statusBadge(tk.status)}">${escapeHtml(tk.status)}</span>
              ${tk.dueDate ? `<span style="font-size:12px;color:var(--text-secondary);display:inline-flex;align-items:center;gap:4px">${icon('clock')} ${escapeHtml(formatDate(tk.dueDate))}</span>` : ''}
            </div>
          </div>
          <div class="task-card-actions">
            <button type="button" class="btn-icon" data-edit-task="${tk.id}" title="Edit">${icon('edit')}</button>
            <button type="button" class="btn-icon danger" data-del-task="${tk.id}" title="Delete">${icon('trash')}</button>
          </div>
        </div>
      `).join('')}
    </div>`;
  }

  function renderKanban(tasks) {
    const columns = [
      { key: 'To do', dot: 'dot-yellow' },
      { key: 'In progress', dot: 'dot-blue' },
      { key: 'Done', dot: 'dot-sage' },
    ];

    return `<div class="kanban-board">
      ${columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return `
          <div class="kanban-col" data-kanban-col="${col.key}">
            <div class="kanban-col-head">
              <span class="kanban-col-title"><span class="qa-dot ${col.dot}"></span>${col.key}</span>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="kanban-count">${colTasks.length}</span>
                <button type="button" class="btn-icon" style="width:24px;height:24px" data-add-status="${col.key}" title="Add task to ${col.key}">+</button>
              </div>
            </div>
            <div class="kanban-items">
              ${colTasks.length ? colTasks.map((tk) => `
                <div class="kanban-card" draggable="true" data-drag-task="${tk.id}">
                  <div class="kanban-card-title" style="${tk.status === 'Done' ? 'text-decoration:line-through;color:var(--text-muted)' : ''}">${escapeHtml(tk.name)}</div>
                  ${tk.description ? `<div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px">${escapeHtml(tk.description)}</div>` : ''}
                  <div class="task-card-meta">
                    <span class="badge ${priorityBadge(tk.priority)}">${escapeHtml(tk.priority)}</span>
                    <span class="badge badge-neutral">${escapeHtml(tk.category)}</span>
                    ${tk.dueDate ? `<span style="font-size:11px;color:var(--text-secondary)">${escapeHtml(formatDate(tk.dueDate))}</span>` : ''}
                  </div>
                  <div class="kanban-card-moves">
                    <div style="display:flex;gap:4px">
                      ${col.key !== 'To do' ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:11px" data-move-task="${tk.id}" data-move-to="${col.key === 'Done' ? 'In progress' : 'To do'}">←</button>` : ''}
                      ${col.key !== 'Done' ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:11px" data-move-task="${tk.id}" data-move-to="${col.key === 'To do' ? 'In progress' : 'Done'}">→</button>` : ''}
                    </div>
                    <div style="display:flex;gap:2px">
                      <button type="button" class="btn-icon" style="width:24px;height:24px" data-edit-task="${tk.id}" title="Edit">${icon('edit')}</button>
                      <button type="button" class="btn-icon danger" style="width:24px;height:24px" data-del-task="${tk.id}" title="Delete">${icon('trash')}</button>
                    </div>
                  </div>
                </div>
              `).join('') : `<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:18px 8px;border:1px dashed var(--border-strong);border-radius:var(--radius-xs)">Drop a task here</div>`}
            </div>
          </div>
        `;
      }).join('')}
    </div>`;
  }

  function render(container) {
    const state = NS.Store.getState();
    const allTasks = state.tasks;
    const filtered = layoutMode === 'kanban'
      ? allTasks.filter((t) => categoryFilter === 'all' || t.category === categoryFilter)
      : filterTasks(allTasks);

    const cats = ['all', ...NS.Store.DEFAULT_TASK_CATEGORIES];

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Tasks</h2>
          <p>Break big days into gentle, doable steps.</p>
        </div>
        <div class="section-actions">
          <div class="segmented">
            <button type="button" data-tk-layout="list" class="${layoutMode === 'list' ? 'active' : ''}">${icon('list')} List</button>
            <button type="button" data-tk-layout="kanban" class="${layoutMode === 'kanban' ? 'active' : ''}">${icon('columns')} Kanban</button>
          </div>
          <button type="button" class="btn btn-primary" id="tk-add-btn">${icon('plus')} Add task</button>
        </div>
      </div>

      <div class="filters-bar" style="justify-content:space-between;margin-bottom:16px">
        ${layoutMode === 'list' ? `
          <div class="segmented">
            <button type="button" data-tk-filter="all" class="${activeFilter === 'all' ? 'active' : ''}">All tasks</button>
            <button type="button" data-tk-filter="today" class="${activeFilter === 'today' ? 'active' : ''}">Today</button>
            <button type="button" data-tk-filter="upcoming" class="${activeFilter === 'upcoming' ? 'active' : ''}">Upcoming</button>
            <button type="button" data-tk-filter="completed" class="${activeFilter === 'completed' ? 'active' : ''}">Completed</button>
          </div>
        ` : `<span style="font-size:12.5px;color:var(--text-secondary)">Drag cards between columns or use arrows to update status.</span>`}

        <div class="filter-pills">
          ${cats.map((c) => `
            <button type="button" class="filter-pill ${categoryFilter === c ? 'active' : ''}" data-tk-cat="${c}">
              ${c === 'all' ? 'All categories' : c}
            </button>
          `).join('')}
        </div>
      </div>

      ${layoutMode === 'kanban' ? renderKanban(filtered) : renderList(filtered)}
    `;

    /* Bindings */
    container.querySelector('#tk-add-btn').addEventListener('click', () => NS.Modals.openTaskModal());
    container.querySelector('#tk-empty-add')?.addEventListener('click', () => NS.Modals.openTaskModal());

    container.querySelectorAll('[data-tk-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        layoutMode = btn.getAttribute('data-tk-layout');
        render(container);
      });
    });

    container.querySelectorAll('[data-tk-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-tk-filter');
        render(container);
      });
    });

    container.querySelectorAll('[data-tk-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        categoryFilter = btn.getAttribute('data-tk-cat');
        render(container);
      });
    });

    container.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', () => NS.Store.toggleTaskDone(btn.getAttribute('data-toggle-task')));
    });

    container.querySelectorAll('[data-edit-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = NS.Store.getState().tasks.find((t) => t.id === btn.getAttribute('data-edit-task'));
        if (tk) NS.Modals.openTaskModal({ task: tk });
      });
    });

    container.querySelectorAll('[data-del-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = NS.Store.getState().tasks.find((t) => t.id === btn.getAttribute('data-del-task'));
        if (tk) {
          NS.Modals.confirmDelete(`Task: "${tk.name}"`, () => {
            NS.Store.deleteTask(tk.id)
              .then(() => NS.Modals.toast('Task deleted'))
              .catch(() => {});
          });
        }
      });
    });

    container.querySelectorAll('[data-add-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Modals.openTaskModal({ defaultStatus: btn.getAttribute('data-add-status') });
      });
    });

    container.querySelectorAll('[data-move-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Store.updateTask(btn.getAttribute('data-move-task'), { status: btn.getAttribute('data-move-to') });
      });
    });

    /* Drag & drop for Kanban */
    let draggedId = null;
    container.querySelectorAll('[data-drag-task]').forEach((card) => {
      card.addEventListener('dragstart', () => {
        draggedId = card.getAttribute('data-drag-task');
        card.style.opacity = '0.5';
      });
      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
      });
    });

    container.querySelectorAll('[data-kanban-col]').forEach((col) => {
      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', () => {
        col.classList.remove('drag-over');
      });
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');
        if (draggedId) {
          NS.Store.updateTask(draggedId, { status: col.getAttribute('data-kanban-col') });
          draggedId = null;
        }
      });
    });
  }

  NS.Views.tasks = { render };
})(window.MySpace);
