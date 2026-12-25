/* ==========================================================================
   MY SPACE — Dynamic Pastel SVG Charts (Pie/Donut & Bar)
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const CHART_PALETTE = [
    '#E8C7CC', // dusty pink
    '#C9D9E5', // muted blue
    '#CBD8BF', // soft sage
    '#EFE2AE', // butter yellow
    '#DAD2E8', // lavender
    '#E6D3C1', // warm oat
    '#BFD8D2', // misty mint
    '#F0CFC4', // peach blush
    '#D5D4CB', // stone
  ];

  function renderDonutChart(categoryTotals, totalExpenses) {
    const entries = Object.entries(categoryTotals || {})
      .filter(([, val]) => val > 0)
      .sort((a, b) => b[1] - a[1]);

    if (!entries.length || totalExpenses <= 0) {
      return `
        <div class="empty-state" style="width:100%">
          <p>Add an expense to see your spending breakdown.</p>
        </div>
      `;
    }

    const size = 186;
    const cx = size / 2;
    const cy = size / 2;
    const r = 68;
    const strokeWidth = 28;
    const circumference = 2 * Math.PI * r;
    let offset = 0;

    const slices = entries.map(([cat, val], i) => {
      const pct = val / totalExpenses;
      const dash = Math.max(0, pct * circumference);
      const color = CHART_PALETTE[i % CHART_PALETTE.length];
      const title = `${NS.Utils.escapeHtml(cat)}: ${NS.Utils.escapeHtml(NS.Utils.formatCurrency(val))} (${Math.round(pct * 100)}%)`;
      const circle = `<circle
        cx="${cx}" cy="${cy}" r="${r}"
        fill="none"
        stroke="${color}"
        stroke-width="${strokeWidth}"
        stroke-dasharray="${dash} ${circumference}"
        stroke-dashoffset="${-offset}"
        transform="rotate(-90 ${cx} ${cy})"
        style="transition: opacity 150ms ease;"
      ><title>${title}</title></circle>`;
      offset += dash;
      return { circle, cat, val, pct, color };
    });

    const legendRows = slices.slice(0, 7).map((s) => `
      <div class="pie-legend-row">
        <span class="pie-legend-left">
          <span class="legend-dot" style="background:${s.color}"></span>
          <span class="pie-legend-name">${NS.Utils.escapeHtml(s.cat)}</span>
        </span>
        <span class="pie-legend-val">${Math.round(s.pct * 100)}% · ${NS.Utils.escapeHtml(NS.Utils.formatCurrency(s.val))}</span>
      </div>
    `).join('');

    return `
      <div class="pie-layout">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Expenses by category chart">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EFECE3" stroke-width="${strokeWidth}" />
          ${slices.map((s) => s.circle).join('')}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" fill="#85847E">Expenses</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="18" font-weight="600" fill="#292824">
            ${NS.Utils.escapeHtml(NS.Utils.formatCurrency(totalExpenses))}
          </text>
        </svg>
        <div class="pie-legend">${legendRows}</div>
      </div>
    `;
  }

  function renderMonthlyBarChart(transactions, anchorMonthKey) {
    const months = [];
    for (let i = -5; i <= 0; i++) {
      const mk = NS.Utils.getMonthKeyOffset(anchorMonthKey, i);
      const monthTx = transactions.filter((t) => String(t.date || '').startsWith(mk));
      const inc = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
      const exp = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
      months.push({ mk, label: NS.Utils.formatMonthKeyShort(mk), inc, exp });
    }

    const maxVal = Math.max(1, ...months.map((m) => Math.max(m.inc, m.exp)));
    const hasAny = months.some((m) => m.inc > 0 || m.exp > 0);

    if (!hasAny) {
      return `
        <div class="empty-state" style="width:100%">
          <p>Monthly income vs. expenses will bloom here.</p>
        </div>
      `;
    }

    const width = 460;
    const height = 210;
    const padLeft = 14;
    const padRight = 14;
    const padTop = 18;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const groupW = plotW / months.length;
    const barW = Math.min(22, groupW * 0.28);

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const y = padTop + plotH - frac * plotH;
      return `<line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#EAE8DF" stroke-width="1" stroke-dasharray="${frac === 0 ? '' : '3 3'}" />`;
    }).join('');

    const bars = months.map((m, idx) => {
      const cx = padLeft + idx * groupW + groupW / 2;
      const incH = (m.inc / maxVal) * plotH;
      const expH = (m.exp / maxVal) * plotH;
      const incY = padTop + plotH - incH;
      const expY = padTop + plotH - expH;
      const incTip = `${m.label} income: ${NS.Utils.formatCurrency(m.inc)}`;
      const expTip = `${m.label} expenses: ${NS.Utils.formatCurrency(m.exp)}`;
      return `
        <g>
          <rect x="${cx - barW - 2}" y="${incY}" width="${barW}" height="${Math.max(incH, m.inc > 0 ? 3 : 0)}" rx="4" fill="#CBD8BF" stroke="#58724B" stroke-opacity="0.35">
            <title>${NS.Utils.escapeHtml(incTip)}</title>
          </rect>
          <rect x="${cx + 2}" y="${expY}" width="${barW}" height="${Math.max(expH, m.exp > 0 ? 3 : 0)}" rx="4" fill="#E8C7CC" stroke="#B0727D" stroke-opacity="0.35">
            <title>${NS.Utils.escapeHtml(expTip)}</title>
          </rect>
          <text x="${cx}" y="${height - 12}" text-anchor="middle" font-size="11" fill="#85847E">${NS.Utils.escapeHtml(m.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <div style="width:100%">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block" role="img" aria-label="Monthly income and expenses bar chart">
          ${gridLines}
          ${bars}
        </svg>
        <div class="cal-legend" style="justify-content:center;margin-top:6px">
          <span class="legend-item"><span class="legend-dot" style="background:#CBD8BF"></span>Income</span>
          <span class="legend-item"><span class="legend-dot" style="background:#E8C7CC"></span>Expenses</span>
        </div>
      </div>
    `;
  }

  NS.Charts = { renderDonutChart, renderMonthlyBarChart, CHART_PALETTE };
})(window.MySpace);
