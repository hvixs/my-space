/* ==========================================================================
   MY SPACE — Home Dashboard View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const { escapeHtml, getTodayISO, getCurrentMonthKey, formatCurrency } = NS.Utils;
  const { icon, doodle } = NS.Icons;

  function render(container) {
    const state = NS.Store.getState();
    const today = getTodayISO();
    const curMonth = getCurrentMonthKey();

    const todayEvents = state.events
      .filter((e) => e.date === today)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

    const todayTasks = state.tasks.filter((t) => t.dueDate === today);
    const fin = NS.Store.getFinanceSummary(curMonth);
    const goal = state.monthlyGoal;

    const scheduleHtml = todayEvents.length
      ? `<div class="schedule-list">
          ${todayEvents.map((ev) => `
            <div class="schedule-item" data-ev-id="${ev.id}">
              <span class="schedule-bar" style="background:${escapeHtml(ev.color || '#E8C7CC')}"></span>
              <span class="schedule-time">${ev.startTime ? `${escapeHtml(ev.startTime)}${ev.endTime ? ` – ${escapeHtml(ev.endTime)}` : ''}` : 'All day'}</span>
              <div class="schedule-info">
                <div class="schedule-title">${escapeHtml(ev.title)}</div>
              </div>
              <span class="badge badge-neutral">${escapeHtml(ev.category)}</span>
            </div>
          `).join('')}
        </div>`
      : `<div class="empty-state">
          <span class="empty-state-doodle">${doodle('stars')}</span>
          <p>No plans yet. Make some room for something lovely.</p>
          <button type="button" class="btn btn-pastel btn-sm" id="home-add-event">+ Add event</button>
        </div>`;

    const tasksHtml = todayTasks.length
      ? `<div class="home-task-list">
          ${todayTasks.map((tk) => `
            <div class="home-task-item ${tk.status === 'Done' ? 'done' : ''}">
              <button type="button" class="check-circle ${tk.status === 'Done' ? 'checked' : ''}" data-toggle-task="${tk.id}" aria-label="Toggle task">
                ${icon('check')}
              </button>
              <span class="task-text" style="cursor:pointer" data-edit-task="${tk.id}">${escapeHtml(tk.name)}</span>
              <span class="badge ${tk.priority === 'High' ? 'badge-pink' : tk.priority === 'Medium' ? 'badge-yellow' : 'badge-sage'}">${escapeHtml(tk.priority)}</span>
            </div>
          `).join('')}
        </div>`
      : `<div class="empty-state">
          <span class="empty-state-doodle">${doodle('leafSmall')}</span>
          <p>A peaceful day with no due tasks yet.</p>
          <button type="button" class="btn btn-sage btn-sm" id="home-add-task">+ Add task</button>
        </div>`;

    const quickDraft = localStorage.getItem('my_space_quick_note_draft') || '';

    container.innerHTML = `
      <div class="home-grid">
        <!-- Today's Schedule -->
        <section class="card col-7">
          <div class="card-header">
            <h3 class="card-title">
              <span class="card-title-icon">${icon('calendar')}</span>
              Today's schedule
            </h3>
            <div style="display:flex;gap:6px;align-items:center">
              <button type="button" class="btn btn-pastel btn-sm" id="home-btn-add-ev">+ Event</button>
              <button type="button" class="card-link-btn" data-nav="calendar">Calendar →</button>
            </div>
          </div>
          ${scheduleHtml}
        </section>

        <!-- Tasks for Today -->
        <section class="card col-5">
          <div class="card-header">
            <h3 class="card-title">
              <span class="card-title-icon">${icon('checkSquare')}</span>
              Tasks for today
            </h3>
            <button type="button" class="card-link-btn" data-nav="tasks">All tasks →</button>
          </div>
          ${tasksHtml}
        </section>

        <!-- Finance Snapshot -->
        <section class="card col-7">
          <div class="card-header">
            <h3 class="card-title">
              <span class="card-title-icon">${icon('wallet')}</span>
              Finance snapshot
            </h3>
            <div style="display:flex;gap:6px;align-items:center">
              <button type="button" class="btn btn-secondary btn-sm" id="home-btn-add-tx">+ Transaction</button>
              <button type="button" class="card-link-btn" data-nav="finance">Details →</button>
            </div>
          </div>
          <div class="snapshot-stats">
            <div class="snapshot-box income">
              <div class="snapshot-label">Income this month</div>
              <div class="snapshot-value">${escapeHtml(formatCurrency(fin.income))}</div>
            </div>
            <div class="snapshot-box expense">
              <div class="snapshot-label">Expenses this month</div>
              <div class="snapshot-value">${escapeHtml(formatCurrency(fin.expenses))}</div>
            </div>
            <div class="snapshot-box balance">
              <div class="snapshot-label">Current balance</div>
              <div class="snapshot-value">${escapeHtml(formatCurrency(fin.totalBalance))}</div>
            </div>
          </div>
        </section>

        <!-- Monthly Goal -->
        <section class="card card-tint-lavender col-5">
          <div class="card-header">
            <h3 class="card-title">
              <span class="card-title-icon">${icon('target')}</span>
              Monthly goal
            </h3>
            <button type="button" class="card-link-btn" id="home-edit-goal">${icon('edit')} Edit</button>
          </div>
          <div class="goal-card-body">
            <div class="goal-headline">${goal.title ? escapeHtml(goal.title) : 'Set a gentle intention for this month'}</div>
            ${goal.note ? `<div class="goal-note">${escapeHtml(goal.note)}</div>` : ''}
            <div>
              <div class="goal-meta" style="margin-bottom:6px">
                <span>Progress</span>
                <strong id="home-goal-pct">${goal.progress}%</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill pink" id="home-goal-bar" style="width:${goal.progress}%"></div>
              </div>
              <input type="range" class="goal-slider" id="home-goal-slider" min="0" max="100" value="${goal.progress}" style="margin-top:8px" aria-label="Monthly goal progress" />
            </div>
          </div>
        </section>

        <!-- Quick Notes -->
        <section class="card col-12">
          <div class="card-header">
            <h3 class="card-title">
              <span class="card-title-icon">${icon('feather')}</span>
              Quick notes
            </h3>
            <button type="button" class="card-link-btn" data-nav="notes">Open notebook →</button>
          </div>
          <textarea class="quick-note-area" id="home-quick-note" placeholder="Jot down a thought, a little reminder, or something lovely from today…">${escapeHtml(quickDraft)}</textarea>
          <div class="quick-note-footer">
            <span style="font-size:12px;color:var(--text-muted)">Auto-saved as a draft while you type.</span>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-ghost btn-sm" id="home-clear-qn">Clear</button>
              <button type="button" class="btn btn-pastel btn-sm" id="home-save-qn">Save to Notes</button>
            </div>
          </div>
        </section>
      </div>
    `;

    /* Bind interactions */
    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => NS.App.navigate(btn.getAttribute('data-nav')));
    });

    container.querySelectorAll('[data-ev-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const ev = NS.Store.getState().events.find((e) => e.id === el.getAttribute('data-ev-id'));
        if (ev) NS.Modals.openEventModal({ event: ev });
      });
    });

    container.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Store.toggleTaskDone(btn.getAttribute('data-toggle-task'));
      });
    });

    container.querySelectorAll('[data-edit-task]').forEach((el) => {
      el.addEventListener('click', () => {
        const tk = NS.Store.getState().tasks.find((t) => t.id === el.getAttribute('data-edit-task'));
        if (tk) NS.Modals.openTaskModal({ task: tk });
      });
    });

    container.querySelector('#home-btn-add-ev')?.addEventListener('click', () => NS.Modals.openEventModal());
    container.querySelector('#home-add-event')?.addEventListener('click', () => NS.Modals.openEventModal());
    container.querySelector('#home-add-task')?.addEventListener('click', () => NS.Modals.openTaskModal());
    container.querySelector('#home-btn-add-tx')?.addEventListener('click', () => NS.Modals.openTransactionModal());
    container.querySelector('#home-edit-goal')?.addEventListener('click', () => NS.Modals.openGoalModal());

    const slider = container.querySelector('#home-goal-slider');
    const bar = container.querySelector('#home-goal-bar');
    const pct = container.querySelector('#home-goal-pct');
    if (slider) {
      slider.addEventListener('input', () => {
        bar.style.width = `${slider.value}%`;
        pct.textContent = `${slider.value}%`;
      });
      slider.addEventListener('change', () => {
        NS.Store.updateGoal({ progress: Number(slider.value) });
      });
    }

    const qn = container.querySelector('#home-quick-note');
    qn?.addEventListener('input', () => {
      localStorage.setItem('my_space_quick_note_draft', qn.value);
    });
    container.querySelector('#home-clear-qn')?.addEventListener('click', () => {
      qn.value = '';
      localStorage.removeItem('my_space_quick_note_draft');
    });
    container.querySelector('#home-save-qn')?.addEventListener('click', () => {
      const text = qn.value.trim();
      if (!text) {
        NS.Modals.toast('Write something first to save it as a note.');
        return;
      }
      const firstLine = text.split('\n')[0].slice(0, 46);
      NS.Store.addNote({
        title: firstLine || 'Quick note',
        type: 'text',
        content: text,
        category: 'Ideas',
        color: '#EFE2AE',
        pinned: false,
      });
      qn.value = '';
      localStorage.removeItem('my_space_quick_note_draft');
      NS.Modals.toast('Saved to your Notes corner');
    });
  }

  NS.Views.home = { render };
})(window.MySpace);
