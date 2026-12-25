/* ==========================================================================
   MY SPACE — Finance Money Tracker View
   ========================================================================== */

window.MySpace = window.MySpace || {};
window.MySpace.Views = window.MySpace.Views || {};

(function (NS) {
  const {
    escapeHtml, getCurrentMonthKey, getMonthKeyOffset,
    formatMonthKeyLong, formatDate, formatCurrency,
  } = NS.Utils;
  const { icon, doodle } = NS.Icons;

  let selectedMonth = getCurrentMonthKey(); // 'YYYY-MM' or 'all'
  let searchQuery = '';
  let filterType = 'all'; // 'all' | 'income' | 'expense'
  let filterCategory = 'all';
  let sortBy = 'date-desc'; // 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'

  function getProgressClass(pct) {
    if (pct > 100) return 'over';
    if (pct >= 75) return 'warn';
    return '';
  }

  function openBudgetModal() {
    const cfg = NS.Store.getState().financeConfig;
    NS.Modals.openModal('Monthly budget', `
      <form id="budget-form">
        <div class="form-field">
          <label class="form-label" for="bd-monthly">Overall monthly budget (${escapeHtml(NS.Utils.CURRENCY_META[NS.Store.getState().settings.currency]?.symbol || '₴')})</label>
          <input class="input" id="bd-monthly" type="number" min="0" step="100" value="${escapeHtml(cfg.monthlyBudget)}" />
        </div>
        <div style="margin-top:16px">
          <label class="form-label" style="display:block;margin-bottom:8px">Optional category limits</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:220px;overflow-y:auto;padding-right:4px">
            ${cfg.expenseCategories.map((cat) => `
              <div class="form-field">
                <label class="form-label" style="font-size:11.5px">${escapeHtml(cat)}</label>
                <input class="input" style="padding:6px 8px" type="number" min="0" step="50" data-cat-budget="${escapeHtml(cat)}" value="${escapeHtml(cfg.categoryBudgets[cat] || '')}" placeholder="No limit" />
              </div>
            `).join('')}
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="bd-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save budgets</button>
        </div>
      </form>
    `, {
      onMount: (root) => {
        root.querySelector('#bd-cancel').addEventListener('click', NS.Modals.closeModal);
        root.querySelector('#budget-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const monthly = Number(root.querySelector('#bd-monthly').value) || 0;
          const catMap = {};
          root.querySelectorAll('[data-cat-budget]').forEach((inp) => {
            const val = Number(inp.value) || 0;
            if (val > 0) catMap[inp.getAttribute('data-cat-budget')] = val;
          });
          NS.Store.setBudgets(monthly, catMap)
            .then(() => NS.Modals.toast('Budgets saved'))
            .catch(() => {});
          NS.Modals.closeModal();
        });
      },
    });
  }

  function render(container) {
    const state = NS.Store.getState();
    const cfg = state.financeConfig;
    const summary = NS.Store.getFinanceSummary(selectedMonth);
    const budgetMonthKey = selectedMonth === 'all' ? getCurrentMonthKey() : selectedMonth;
    const budgetSummary = NS.Store.getFinanceSummary(budgetMonthKey);

    const budgetLimit = Number(cfg.monthlyBudget) || 0;
    const budgetPct = budgetLimit > 0 ? Math.round((budgetSummary.expenses / budgetLimit) * 100) : 0;
    const budgetRemain = budgetLimit - budgetSummary.expenses;

    const allCategories = [...new Set([...cfg.incomeCategories, ...cfg.expenseCategories])];

    /* Apply filters & sorting */
    let rows = [...summary.transactions];
    if (filterType !== 'all') rows = rows.filter((t) => t.type === filterType);
    if (filterCategory !== 'all') rows = rows.filter((t) => t.category === filterCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter((t) =>
        (t.description + ' ' + t.category + ' ' + (t.paymentMethod || '')).toLowerCase().includes(q)
      );
    }

    rows.sort((a, b) => {
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return (b.date || '').localeCompare(a.date || '');
    });

    const catBudgetCards = Object.entries(cfg.categoryBudgets || {})
      .filter(([, limit]) => Number(limit) > 0)
      .map(([cat, limit]) => {
        const spent = budgetSummary.byCategory[cat] || 0;
        const pct = Math.round((spent / limit) * 100);
        return `
          <div class="cat-budget-item">
            <div class="cat-budget-top">
              <strong>${escapeHtml(cat)}</strong>
              <span>${escapeHtml(formatCurrency(spent))} / ${escapeHtml(formatCurrency(limit))}</span>
            </div>
            <div class="progress-track" style="height:7px">
              <div class="progress-fill ${getProgressClass(pct)}" style="width:${Math.min(100, pct)}%"></div>
            </div>
          </div>
        `;
      }).join('');

    const periodLabel = selectedMonth === 'all' ? 'All time' : formatMonthKeyLong(selectedMonth);

    const txRowsHtml = rows.length
      ? rows.map((tx) => `
        <tr>
          <td style="white-space:nowrap;color:var(--text-secondary)">${escapeHtml(formatDate(tx.date))}</td>
          <td>
            <div style="font-weight:500">${escapeHtml(tx.description || tx.category)}</div>
            ${tx.paymentMethod ? `<div style="font-size:11.5px;color:var(--text-muted)">${escapeHtml(tx.paymentMethod)}</div>` : ''}
          </td>
          <td><span class="badge badge-neutral">${escapeHtml(tx.category)}</span></td>
          <td><span class="badge ${tx.type === 'income' ? 'badge-sage' : 'badge-pink'}">${tx.type === 'income' ? 'Income' : 'Expense'}</span></td>
          <td class="tx-amount ${tx.type}" style="text-align:right">${tx.type === 'income' ? '+' : '−'}${escapeHtml(formatCurrency(tx.amount))}</td>
          <td style="text-align:right;white-space:nowrap">
            <button type="button" class="btn-icon" data-edit-tx="${tx.id}" title="Edit">${icon('edit')}</button>
            <button type="button" class="btn-icon danger" data-del-tx="${tx.id}" title="Delete">${icon('trash')}</button>
          </td>
        </tr>
      `).join('')
      : '';

    const txMobileHtml = rows.length
      ? rows.map((tx) => `
        <div class="tx-mobile-card">
          <div style="min-width:0">
            <div style="font-weight:500;font-size:13.5px">${escapeHtml(tx.description || tx.category)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary)">${escapeHtml(formatDate(tx.date))} · ${escapeHtml(tx.category)}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div class="tx-amount ${tx.type}">${tx.type === 'income' ? '+' : '−'}${escapeHtml(formatCurrency(tx.amount))}</div>
            <div style="display:flex;justify-content:flex-end;gap:2px;margin-top:2px">
              <button type="button" class="btn-icon" data-edit-tx="${tx.id}" title="Edit">${icon('edit')}</button>
              <button type="button" class="btn-icon danger" data-del-tx="${tx.id}" title="Delete">${icon('trash')}</button>
            </div>
          </div>
        </div>
      `).join('')
      : '';

    const emptyTxHtml = `
      <div class="empty-state">
        <span class="empty-state-doodle">${doodle('stars')}</span>
        <p>${state.transactions.length === 0 ? 'No transactions yet. Your financial story starts here.' : 'No transactions match these filters.'}</p>
        ${state.transactions.length === 0 ? `<button type="button" class="btn btn-pastel btn-sm" id="fin-empty-add">+ Add transaction</button>` : ''}
      </div>
    `;

    container.innerHTML = `
      <div class="section-header">
        <div class="section-title-group">
          <h2>Finance</h2>
          <p>Mindful tracking for your income, spending, and gentle savings.</p>
        </div>
        <div class="section-actions">
          <div class="calendar-nav-group">
            <button type="button" class="btn btn-secondary btn-sm" id="fin-prev-m" aria-label="Previous month">${icon('chevronLeft')}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="fin-period-btn">${escapeHtml(periodLabel)}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="fin-next-m" aria-label="Next month">${icon('chevronRight')}</button>
          </div>
          <button type="button" class="btn btn-primary" id="fin-add-tx">${icon('plus')} Add transaction</button>
        </div>
      </div>

      <!-- KPIs -->
      <div class="finance-kpis">
        <div class="kpi-card balance">
          <div class="kpi-label">Total balance</div>
          <div class="kpi-value">${escapeHtml(formatCurrency(summary.totalBalance))}</div>
          <div class="kpi-sub">All recorded transactions</div>
        </div>
        <div class="kpi-card income">
          <div class="kpi-label">Income</div>
          <div class="kpi-value">${escapeHtml(formatCurrency(summary.income))}</div>
          <div class="kpi-sub">${escapeHtml(periodLabel)}</div>
        </div>
        <div class="kpi-card expense">
          <div class="kpi-label">Expenses</div>
          <div class="kpi-value">${escapeHtml(formatCurrency(summary.expenses))}</div>
          <div class="kpi-sub">${escapeHtml(periodLabel)}</div>
        </div>
        <div class="kpi-card savings">
          <div class="kpi-label">Savings</div>
          <div class="kpi-value">${escapeHtml(formatCurrency(summary.savings))}</div>
          <div class="kpi-sub">Income minus expenses</div>
        </div>
      </div>

      <!-- Monthly Budget -->
      <section class="card budget-card">
        <div class="card-header" style="margin-bottom:10px">
          <h3 class="card-title">
            <span class="card-title-icon">${icon('target')}</span>
            Monthly budget · ${escapeHtml(formatMonthKeyLong(budgetMonthKey))}
          </h3>
          <button type="button" class="btn btn-secondary btn-sm" id="fin-edit-budget">${icon('edit')} Edit budget</button>
        </div>
        <div class="budget-header-row">
          <div class="budget-numbers">
            Spent <strong>${escapeHtml(formatCurrency(budgetSummary.expenses))}</strong> of <strong>${escapeHtml(formatCurrency(budgetLimit))}</strong>
          </div>
          <div class="budget-numbers">
            ${budgetLimit > 0
              ? (budgetRemain >= 0
                  ? `<span>${escapeHtml(formatCurrency(budgetRemain))} left</span> · <strong>${budgetPct}%</strong>`
                  : `<span style="color:var(--rose-alert-deep);font-weight:600">${escapeHtml(formatCurrency(Math.abs(budgetRemain)))} over limit</span> · <strong>${budgetPct}%</strong>`)
              : 'Set a limit to track monthly spending'}
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${getProgressClass(budgetPct)}" style="width:${budgetLimit > 0 ? Math.min(100, budgetPct) : 0}%"></div>
        </div>
        ${catBudgetCards ? `<div class="cat-budgets-grid">${catBudgetCards}</div>` : ''}
      </section>

      <!-- Analytics Charts -->
      <div class="finance-analytics-grid">
        <section class="card">
          <div class="card-header">
            <h3 class="card-title">Expenses by category</h3>
          </div>
          <div class="chart-wrap">
            ${NS.Charts.renderDonutChart(summary.byCategory, summary.expenses)}
          </div>
        </section>
        <section class="card">
          <div class="card-header">
            <h3 class="card-title">Income vs. expenses</h3>
          </div>
          <div class="chart-wrap">
            ${NS.Charts.renderMonthlyBarChart(state.transactions, budgetMonthKey)}
          </div>
        </section>
      </div>

      <!-- Transactions History -->
      <section class="card">
        <div class="card-header">
          <h3 class="card-title">Transactions history</h3>
          <span style="font-size:12px;color:var(--text-secondary)">${rows.length} record${rows.length === 1 ? '' : 's'}</span>
        </div>

        <div class="filters-bar">
          <div class="search-box" style="flex:1">
            <span class="search-ico">${icon('search')}</span>
            <input class="input" id="fin-search" placeholder="Search description or category…" value="${escapeHtml(searchQuery)}" />
          </div>
          <select class="select" id="fin-filter-type" style="width:auto;min-width:125px">
            <option value="all" ${filterType === 'all' ? 'selected' : ''}>All types</option>
            <option value="income" ${filterType === 'income' ? 'selected' : ''}>Income</option>
            <option value="expense" ${filterType === 'expense' ? 'selected' : ''}>Expense</option>
          </select>
          <select class="select" id="fin-filter-cat" style="width:auto;min-width:140px">
            <option value="all" ${filterCategory === 'all' ? 'selected' : ''}>All categories</option>
            ${allCategories.map((c) => `<option value="${escapeHtml(c)}" ${filterCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
          <select class="select" id="fin-sort" style="width:auto;min-width:145px">
            <option value="date-desc" ${sortBy === 'date-desc' ? 'selected' : ''}>Newest first</option>
            <option value="date-asc" ${sortBy === 'date-asc' ? 'selected' : ''}>Oldest first</option>
            <option value="amount-desc" ${sortBy === 'amount-desc' ? 'selected' : ''}>Highest amount</option>
            <option value="amount-asc" ${sortBy === 'amount-asc' ? 'selected' : ''}>Lowest amount</option>
          </select>
        </div>

        ${rows.length ? `
          <div class="table-wrap">
            <table class="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th style="text-align:right">Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${txRowsHtml}</tbody>
            </table>
          </div>
          <div class="tx-mobile-list">${txMobileHtml}</div>
        ` : emptyTxHtml}
      </section>
    `;

    /* Bindings */
    container.querySelector('#fin-add-tx').addEventListener('click', () => NS.Modals.openTransactionModal());
    container.querySelector('#fin-empty-add')?.addEventListener('click', () => NS.Modals.openTransactionModal());
    container.querySelector('#fin-edit-budget').addEventListener('click', openBudgetModal);

    container.querySelector('#fin-prev-m').addEventListener('click', () => {
      selectedMonth = selectedMonth === 'all' ? getCurrentMonthKey() : getMonthKeyOffset(selectedMonth, -1);
      render(container);
    });
    container.querySelector('#fin-next-m').addEventListener('click', () => {
      selectedMonth = selectedMonth === 'all' ? getCurrentMonthKey() : getMonthKeyOffset(selectedMonth, 1);
      render(container);
    });
    container.querySelector('#fin-period-btn').addEventListener('click', () => {
      selectedMonth = selectedMonth === 'all' ? getCurrentMonthKey() : 'all';
      render(container);
    });

    const searchInp = container.querySelector('#fin-search');
    searchInp.addEventListener('input', () => {
      searchQuery = searchInp.value;
      const pos = searchInp.selectionStart;
      render(container);
      const next = container.querySelector('#fin-search');
      next.focus();
      next.setSelectionRange(pos, pos);
    });

    container.querySelector('#fin-filter-type').addEventListener('change', (e) => {
      filterType = e.target.value;
      render(container);
    });
    container.querySelector('#fin-filter-cat').addEventListener('change', (e) => {
      filterCategory = e.target.value;
      render(container);
    });
    container.querySelector('#fin-sort').addEventListener('change', (e) => {
      sortBy = e.target.value;
      render(container);
    });

    container.querySelectorAll('[data-edit-tx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tx = NS.Store.getState().transactions.find((t) => t.id === btn.getAttribute('data-edit-tx'));
        if (tx) NS.Modals.openTransactionModal({ tx });
      });
    });

    container.querySelectorAll('[data-del-tx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tx = NS.Store.getState().transactions.find((t) => t.id === btn.getAttribute('data-del-tx'));
        if (tx) {
          NS.Modals.confirmDelete(`Transaction: "${tx.description || tx.category}" (${formatCurrency(tx.amount)})`, () => {
            NS.Store.deleteTransaction(tx.id)
              .then(() => NS.Modals.toast('Transaction deleted'))
              .catch(() => {});
          });
        }
      });
    });
  }

  NS.Views.finance = { render };
})(window.MySpace);
