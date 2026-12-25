/* ==========================================================================
   MY SPACE — Calendar Personal Planner (Month / Week / Day)
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const {
    escapeHtml, getTodayISO, parseISO, toISO, addDaysISO,
    formatMonthYear, formatLongKyivDate, getMondayISO,
  } = NS.Utils;
  const { icon } = NS.Icons;

  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let mode = 'month'; // 'month' | 'week' | 'day'
  let cursorISO = getTodayISO();

  function shiftPeriod(delta) {
    if (mode === 'month') {
      const dt = parseISO(cursorISO);
      dt.setUTCDate(1);
      dt.setUTCMonth(dt.getUTCMonth() + delta);
      cursorISO = toISO(dt);
    } else if (mode === 'week') {
      cursorISO = addDaysISO(cursorISO, delta * 7);
    } else {
      cursorISO = addDaysISO(cursorISO, delta);
    }
  }

  function getPeriodLabel() {
    const dt = parseISO(cursorISO);
    if (mode === 'month') {
      return formatMonthYear(dt.getUTCFullYear(), dt.getUTCMonth());
    }
    if (mode === 'week') {
      const mon = getMondayISO(cursorISO);
      const sun = addDaysISO(mon, 6);
      const mDt = parseISO(mon);
      const sDt = parseISO(sun);
      const fmt = (d, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: NS.Utils.TZ, ...opts }).format(d);
      return `${fmt(mDt, { day: 'numeric', month: 'short' })} – ${fmt(sDt, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
    return formatLongKyivDate(cursorISO);
  }

  function buildMonthHtml(events, tasks, today) {
    const cur = parseISO(cursorISO);
    const year = cur.getUTCFullYear();
    const month0 = cur.getUTCMonth();
    const firstOfMonth = new Date(Date.UTC(year, month0, 1, 12, 0, 0));
    const startISO = getMondayISO(toISO(firstOfMonth));

    const cells = [];
    for (let i = 0; i < 42; i++) {
      const cellISO = addDaysISO(startISO, i);
      const cellDt = parseISO(cellISO);
      const isOther = cellDt.getUTCMonth() !== month0;
      const isToday = cellISO === today;

      const dayEvents = events
        .filter((e) => e.date === cellISO)
        .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
      const dayTasks = tasks.filter((t) => t.dueDate === cellISO);

      const combined = [
        ...dayEvents.map((e) => ({ kind: 'event', item: e })),
        ...dayTasks.map((t) => ({ kind: 'task', item: t })),
      ];
      const MAX_VISIBLE = 3;
      const visible = combined.slice(0, MAX_VISIBLE);
      const overflow = combined.length - visible.length;

      const pillsHtml = visible.map(({ kind, item }) => {
        if (kind === 'event') {
          return `<button type="button" class="cal-pill" data-ev-id="${item.id}" style="background:${escapeHtml(item.color || '#E8C7CC')}">
            ${item.startTime ? `<span class="cal-pill-time">${escapeHtml(item.startTime)}</span>` : ''}
            <span style="overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.title)}</span>
          </button>`;
        }
        return `<button type="button" class="cal-pill cal-pill-task ${item.status === 'Done' ? 'done' : ''}" data-tk-id="${item.id}">
          <span style="overflow:hidden;text-overflow:ellipsis">○ ${escapeHtml(item.name)}</span>
        </button>`;
      }).join('');

      const moreHtml = overflow > 0
        ? `<button type="button" class="cal-more-btn" data-day-detail="${cellISO}">+${overflow} more</button>`
        : '';

      cells.push(`
        <div class="cal-cell ${isOther ? 'other-month' : ''} ${isToday ? 'is-today' : ''}" data-cell-date="${cellISO}">
          <div class="cal-cell-top">
            <span class="cal-day-num">${cellDt.getUTCDate()}</span>
          </div>
          <div class="cal-events-stack">
            ${pillsHtml}
            ${moreHtml}
          </div>
        </div>
      `);
    }

    return `
      <div class="cal-weekdays">
        ${WEEKDAYS.map((d) => `<div class="cal-weekday">${d}</div>`).join('')}
      </div>
      <div class="cal-month-grid">${cells.join('')}</div>
    `;
  }

  function buildWeekHtml(events, tasks, today) {
    const mon = getMondayISO(cursorISO);
    const cols = [];
    for (let i = 0; i < 7; i++) {
      const colISO = addDaysISO(mon, i);
      const dt = parseISO(colISO);
      const isToday = colISO === today;
      const dayEvents = events
        .filter((e) => e.date === colISO)
        .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
      const dayTasks = tasks.filter((t) => t.dueDate === colISO);

      const evHtml = dayEvents.map((ev) => `
        <div class="cal-event-card" data-ev-id="${ev.id}" style="background:${escapeHtml(ev.color || '#E8C7CC')}">
          <div class="cal-event-card-time">${ev.startTime || 'All day'}${ev.endTime ? ` – ${ev.endTime}` : ''}</div>
          <div class="cal-event-card-title">${escapeHtml(ev.title)}</div>
        </div>
      `).join('');

      const tkHtml = dayTasks.map((tk) => `
        <div class="cal-event-card cal-pill-task ${tk.status === 'Done' ? 'done' : ''}" data-tk-id="${tk.id}">
          <div class="cal-event-card-time">Task · ${escapeHtml(tk.priority)}</div>
          <div class="cal-event-card-title">${escapeHtml(tk.name)}</div>
        </div>
      `).join('');

      cols.push(`
        <div class="cal-week-col ${isToday ? 'is-today' : ''}">
          <div class="cal-week-head" data-day-detail="${colISO}">
            <div class="cal-week-dow">${WEEKDAYS[i]}</div>
            <div class="cal-week-date">${dt.getUTCDate()}</div>
          </div>
          ${evHtml}${tkHtml}
          <button type="button" class="btn btn-ghost btn-sm" style="margin-top:auto;font-size:11.5px;color:var(--text-muted)" data-add-on-date="${colISO}">+ Add</button>
        </div>
      `);
    }
    return `<div class="cal-week-grid">${cols.join('')}</div>`;
  }

  function buildDayHtml(events, tasks) {
    const dayEvents = events
      .filter((e) => e.date === cursorISO)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
    const dayTasks = tasks.filter((t) => t.dueDate === cursorISO);

    const eventsHtml = dayEvents.length
      ? dayEvents.map((ev) => `
        <div class="cal-day-row" data-ev-id="${ev.id}" style="background:${escapeHtml(ev.color || '#E8C7CC')}66">
          <div class="cal-day-row-time">${ev.startTime || 'All day'}${ev.endTime ? `<br/>${ev.endTime}` : ''}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:600;font-size:14.5px">${escapeHtml(ev.title)}</div>
            ${ev.description ? `<div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">${escapeHtml(ev.description)}</div>` : ''}
          </div>
          <span class="badge badge-neutral">${escapeHtml(ev.category)}</span>
        </div>
      `).join('')
      : `<div class="empty-state">
          <p>No plans yet. Make some room for something lovely.</p>
          <button type="button" class="btn btn-pastel btn-sm" data-add-on-date="${cursorISO}">+ Add event</button>
        </div>`;

    const tasksHtml = dayTasks.length
      ? dayTasks.map((tk) => `
        <div class="home-task-item ${tk.status === 'Done' ? 'done' : ''}">
          <button type="button" class="check-circle ${tk.status === 'Done' ? 'checked' : ''}" data-toggle-task="${tk.id}">
            ${icon('check')}
          </button>
          <span class="task-text" data-tk-id="${tk.id}" style="cursor:pointer">${escapeHtml(tk.name)}</span>
          <span class="badge badge-neutral">${escapeHtml(tk.category)}</span>
        </div>
      `).join('')
      : `<p style="font-size:13px;color:var(--text-muted);margin:4px 0 0">No tasks due today.</p>`;

    return `
      <div class="cal-day-view">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0;font-family:var(--font-serif);font-size:1.45rem">Events (${dayEvents.length})</h3>
          <button type="button" class="btn btn-pastel btn-sm" data-add-on-date="${cursorISO}">+ Add event</button>
        </div>
        <div class="cal-day-list">${eventsHtml}</div>
        <h3 style="margin:22px 0 10px;font-family:var(--font-serif);font-size:1.45rem">Tasks due (${dayTasks.length})</h3>
        <div class="home-task-list">${tasksHtml}</div>
      </div>
    `;
  }

  function render(container) {
    const state = NS.Store.getState();
    const today = getTodayISO();

    let bodyHtml = '';
    if (mode === 'month') bodyHtml = buildMonthHtml(state.events, state.tasks, today);
    else if (mode === 'week') bodyHtml = buildWeekHtml(state.events, state.tasks, today);
    else bodyHtml = buildDayHtml(state.events, state.tasks);

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Calendar</h2>
          <p>A calm overview of your days, events, and deadlines.</p>
        </div>
        <div class="section-actions">
          <button type="button" class="btn btn-primary" id="cal-add-event">${icon('plus')} Add event</button>
        </div>
      </div>

      <div class="calendar-toolbar">
        <div class="calendar-nav-group">
          <button type="button" class="btn btn-secondary btn-sm" id="cal-prev" aria-label="Previous">${icon('chevronLeft')}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cal-today">Today</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cal-next" aria-label="Next">${icon('chevronRight')}</button>
          <h3 class="calendar-period-title">${escapeHtml(getPeriodLabel())}</h3>
        </div>
        <div class="segmented">
          <button type="button" data-cal-mode="month" class="${mode === 'month' ? 'active' : ''}">Month</button>
          <button type="button" data-cal-mode="week" class="${mode === 'week' ? 'active' : ''}">Week</button>
          <button type="button" data-cal-mode="day" class="${mode === 'day' ? 'active' : ''}">Day</button>
        </div>
      </div>

      <div class="calendar-card">${bodyHtml}</div>

      <div class="cal-legend">
        <span class="legend-item"><span class="legend-dot" style="background:#C9D9E5"></span>Work</span>
        <span class="legend-item"><span class="legend-dot" style="background:#DAD2E8"></span>Study</span>
        <span class="legend-item"><span class="legend-dot" style="background:#E8C7CC"></span>Personal</span>
        <span class="legend-item"><span class="legend-dot" style="background:#EFE2AE"></span>Meeting</span>
        <span class="legend-item"><span class="legend-dot" style="background:#CBD8BF"></span>Other</span>
        <span class="legend-item"><span class="legend-dot" style="background:#F4F3EE;border-style:dashed"></span>Task deadline</span>
      </div>
    `;

    /* Bindings */
    container.querySelector('#cal-add-event').addEventListener('click', () => {
      NS.Modals.openEventModal({ defaultDate: cursorISO });
    });
    container.querySelector('#cal-prev').addEventListener('click', () => {
      shiftPeriod(-1);
      render(container);
    });
    container.querySelector('#cal-next').addEventListener('click', () => {
      shiftPeriod(1);
      render(container);
    });
    container.querySelector('#cal-today').addEventListener('click', () => {
      cursorISO = getTodayISO();
      render(container);
    });
    container.querySelectorAll('[data-cal-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-cal-mode');
        render(container);
      });
    });

    container.querySelectorAll('[data-ev-id]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const ev = NS.Store.getState().events.find((x) => x.id === el.getAttribute('data-ev-id'));
        if (ev) NS.Modals.openEventModal({ event: ev });
      });
    });

    container.querySelectorAll('[data-tk-id]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const tk = NS.Store.getState().tasks.find((x) => x.id === el.getAttribute('data-tk-id'));
        if (tk) NS.Modals.openTaskModal({ task: tk });
      });
    });

    container.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NS.Store.toggleTaskDone(btn.getAttribute('data-toggle-task'));
      });
    });

    container.querySelectorAll('[data-day-detail]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        NS.Modals.openDayDetailModal(el.getAttribute('data-day-detail'));
      });
    });

    container.querySelectorAll('[data-add-on-date]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NS.Modals.openEventModal({ defaultDate: btn.getAttribute('data-add-on-date') });
      });
    });

    container.querySelectorAll('[data-cell-date]').forEach((cell) => {
      cell.addEventListener('click', () => {
        NS.Modals.openDayDetailModal(cell.getAttribute('data-cell-date'));
      });
    });
  }

  NS.Views.calendar = { render };
})(window.MySpace);
