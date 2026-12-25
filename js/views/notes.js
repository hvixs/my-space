/* ==========================================================================
   MY SPACE — Notes ("My Little Corner") View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const { escapeHtml, formatDate } = NS.Utils;
  const { icon, doodle } = NS.Icons;

  let searchQuery = '';
  let categoryFilter = 'all';

  function renderNoteCard(n) {
    const bodyHtml = n.type === 'checklist'
      ? `<div class="note-checklist">
          ${(n.items || []).length
            ? n.items.map((it) => `
              <label class="note-check-row ${it.done ? 'checked' : ''}">
                <input type="checkbox" data-note-id="${n.id}" data-item-id="${it.id}" ${it.done ? 'checked' : ''} />
                <span>${escapeHtml(it.text)}</span>
              </label>
            `).join('')
            : `<span style="font-size:12px;color:var(--text-secondary)">Empty checklist</span>`}
        </div>`
      : `<div class="note-card-content">${escapeHtml(n.content || '')}</div>`;

    return `
      <article class="note-card" style="background:${escapeHtml(n.color || '#EFE2AE')}">
        <div class="note-card-head">
          <h4 class="note-card-title">${escapeHtml(n.title)}</h4>
          <button type="button" class="btn-icon pin-btn ${n.pinned ? 'pinned' : ''}" data-pin-note="${n.id}" title="${n.pinned ? 'Unpin' : 'Pin note'}">
            ${n.pinned ? icon('pinFilled') : icon('pin')}
          </button>
        </div>
        ${bodyHtml}
        <div class="note-card-footer">
          <span>${escapeHtml(n.category)} · ${escapeHtml(formatDate(n.createdAt))}</span>
          <div style="display:flex;gap:2px">
            <button type="button" class="btn-icon" style="width:26px;height:26px" data-edit-note="${n.id}" title="Edit">${icon('edit')}</button>
            <button type="button" class="btn-icon danger" style="width:26px;height:26px" data-del-note="${n.id}" title="Delete">${icon('trash')}</button>
          </div>
        </div>
      </article>
    `;
  }

  function render(container) {
    const state = NS.Store.getState();
    const cats = ['all', ...NS.Store.DEFAULT_NOTE_CATEGORIES];

    const filtered = state.notes.filter((n) => {
      if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = (n.title + ' ' + (n.content || '') + ' ' + (n.items || []).map((i) => i.text).join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pinned = filtered.filter((n) => n.pinned);
    const others = filtered.filter((n) => !n.pinned);

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Notes</h2>
          <p>Your little corner for ideas, wishlists, reminders, and quiet thoughts.</p>
        </div>
        <div class="section-actions">
          <button type="button" class="btn btn-primary" id="nt-add-btn">${icon('plus')} New note</button>
        </div>
      </div>

      <div class="filters-bar" style="justify-content:space-between;margin-bottom:18px">
        <div class="search-box" style="min-width:220px">
          <span class="search-ico">${icon('search')}</span>
          <input class="input" id="nt-search" placeholder="Search notes by title or text…" value="${escapeHtml(searchQuery)}" />
        </div>
        <div class="filter-pills">
          ${cats.map((c) => `
            <button type="button" class="filter-pill ${categoryFilter === c ? 'active' : ''}" data-nt-cat="${c}">
              ${c === 'all' ? 'All' : c}
            </button>
          `).join('')}
        </div>
      </div>

      ${!filtered.length ? `
        <div class="empty-state">
          <span class="empty-state-doodle">${doodle('book')}</span>
          <p>${state.notes.length === 0 ? 'Your notebook is waiting for its first thought.' : 'No notes match your search.'}</p>
          ${state.notes.length === 0 ? `<button type="button" class="btn btn-pastel btn-sm" id="nt-empty-add">+ New note</button>` : ''}
        </div>
      ` : `
        ${pinned.length ? `
          <div class="notes-section-label">${icon('pinFilled')} Pinned</div>
          <div class="notes-grid">${pinned.map(renderNoteCard).join('')}</div>
        ` : ''}
        ${others.length ? `
          ${pinned.length ? `<div class="notes-section-label">All notes</div>` : ''}
          <div class="notes-grid">${others.map(renderNoteCard).join('')}</div>
        ` : ''}
      `}
    `;

    container.querySelector('#nt-add-btn').addEventListener('click', () => NS.Modals.openNoteModal());
    container.querySelector('#nt-empty-add')?.addEventListener('click', () => NS.Modals.openNoteModal());

    const searchInp = container.querySelector('#nt-search');
    searchInp.addEventListener('input', () => {
      searchQuery = searchInp.value;
      const pos = searchInp.selectionStart;
      render(container);
      const next = container.querySelector('#nt-search');
      next.focus();
      next.setSelectionRange(pos, pos);
    });

    container.querySelectorAll('[data-nt-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        categoryFilter = btn.getAttribute('data-nt-cat');
        render(container);
      });
    });

    container.querySelectorAll('[data-pin-note]').forEach((btn) => {
      btn.addEventListener('click', () => NS.Store.toggleNotePin(btn.getAttribute('data-pin-note')));
    });

    container.querySelectorAll('[data-edit-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const note = NS.Store.getState().notes.find((n) => n.id === btn.getAttribute('data-edit-note'));
        if (note) NS.Modals.openNoteModal({ note });
      });
    });

    container.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const note = NS.Store.getState().notes.find((n) => n.id === btn.getAttribute('data-del-note'));
        if (note) {
          NS.Modals.confirmDelete(`Note: "${note.title}"`, () => {
            NS.Store.deleteNote(note.id)
              .then(() => NS.Modals.toast('Note deleted'))
              .catch(() => {});
          });
        }
      });
    });

    container.querySelectorAll('[data-note-id][data-item-id]').forEach((cb) => {
      cb.addEventListener('change', () => {
        NS.Store.toggleNoteChecklistItem(cb.getAttribute('data-note-id'), cb.getAttribute('data-item-id'));
      });
    });
  }

  NS.Views.notes = { render };
})(window.MySpace);
