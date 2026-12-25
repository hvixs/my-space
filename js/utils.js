/* ==========================================================================
   MY SPACE — Utilities & Europe/Kyiv Date Helpers
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const TZ = 'Europe/Kyiv';

  const CURRENCY_META = {
    UAH: { symbol: '₴', label: 'UAH (₴)' },
    USD: { symbol: '$', label: 'USD ($)' },
    EUR: { symbol: '€', label: 'EUR (€)' },
  };

  const PASTEL_COLORS = [
    { key: 'pink', label: 'Dusty Pink', hex: '#E8C7CC', soft: '#F6E9EB', deep: '#B0727D' },
    { key: 'sage', label: 'Soft Sage', hex: '#CBD8BF', soft: '#EDF2E8', deep: '#58724B' },
    { key: 'yellow', label: 'Butter Yellow', hex: '#EFE2AE', soft: '#F9F4DF', deep: '#8A742B' },
    { key: 'blue', label: 'Muted Blue', hex: '#C9D9E5', soft: '#EAF1F6', deep: '#4F6F87' },
    { key: 'lavender', label: 'Lavender', hex: '#DAD2E8', soft: '#F0ECF7', deep: '#6C5D8A' },
    { key: 'cream', label: 'Warm Cream', hex: '#F3EDE0', soft: '#FFFDF9', deep: '#756F61' },
  ];

  const EVENT_CAT_COLORS = {
    Work: '#C9D9E5',
    Study: '#DAD2E8',
    Personal: '#E8C7CC',
    Meeting: '#EFE2AE',
    Other: '#CBD8BF',
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Returns current date parts in Europe/Kyiv timezone */
  function getKyivNowParts() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = {};
    for (const p of fmt.formatToParts(now)) {
      if (p.type !== 'literal') parts[p.type] = p.value;
    }
    const hour = Number(parts.hour === '24' ? '0' : parts.hour);
    return {
      year: Number(parts.year),
      month: Number(parts.month), // 1-12
      day: Number(parts.day),
      hour,
      minute: Number(parts.minute),
      isoDate: `${parts.year}-${parts.month}-${parts.day}`,
      monthKey: `${parts.year}-${parts.month}`,
    };
  }

  function getTodayISO() {
    return getKyivNowParts().isoDate;
  }

  function getCurrentMonthKey() {
    return getKyivNowParts().monthKey;
  }

  function getGreeting(name) {
    const { hour } = getKyivNowParts();
    let greet = 'Good evening';
    if (hour >= 5 && hour < 12) greet = 'Good morning';
    else if (hour >= 12 && hour < 18) greet = 'Good afternoon';
    const trimmed = (name || '').trim();
    return trimmed ? `${greet}, ${trimmed}` : greet;
  }

  function parseISO(iso) {
    const [y, m, d] = String(iso || getTodayISO()).split('-').map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  }

  function toISO(dateUTC) {
    const y = dateUTC.getUTCFullYear();
    const m = String(dateUTC.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dateUTC.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(iso, days) {
    const dt = parseISO(iso);
    dt.setUTCDate(dt.getUTCDate() + days);
    return toISO(dt);
  }

  function getMonthKeyOffset(monthKey, deltaMonths) {
    const [y, m] = monthKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m - 1) + deltaMonths, 1, 12, 0, 0));
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
  }

  function formatLongKyivDate(iso) {
    const dt = parseISO(iso || getTodayISO());
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  }

  function formatMonthYear(year, monthIndex0) {
    const dt = new Date(Date.UTC(year, monthIndex0, 15, 12, 0, 0));
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      month: 'long',
      year: 'numeric',
    }).format(dt);
  }

  function formatMonthKeyShort(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, 15, 12, 0, 0));
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      month: 'short',
    }).format(dt);
  }

  function formatMonthKeyLong(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return formatMonthYear(y, m - 1);
  }

  function formatDate(iso, format) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    if (!y || !m || !d) return iso;
    const fmt = format || (NS.Store ? NS.Store.getState().settings.dateFormat : 'DD.MM.YYYY');
    if (fmt === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
    if (fmt === 'MMM D, YYYY') {
      const dt = parseISO(iso);
      return new Intl.DateTimeFormat('en-US', {
        timeZone: TZ,
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(dt);
    }
    return `${d}.${m}.${y}`;
  }

  /** Returns Monday of the week containing iso */
  function getMondayISO(iso) {
    const dt = parseISO(iso);
    const day = dt.getUTCDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day;
    dt.setUTCDate(dt.getUTCDate() + diff);
    return toISO(dt);
  }

  function formatCurrency(amount, currencyCode) {
    const code = currencyCode || (NS.Store ? NS.Store.getState().settings.currency : 'UAH');
    const meta = CURRENCY_META[code] || CURRENCY_META.UAH;
    const num = Number(amount) || 0;
    const absStr = Math.abs(num).toLocaleString('uk-UA', {
      minimumFractionDigits: Math.abs(num) % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: 2,
    }).replace(/\u00A0/g, ' ');
    const sign = num < 0 ? '−' : '';
    return code === 'UAH' ? `${sign}${absStr} ${meta.symbol}` : `${sign}${meta.symbol}${absStr}`;
  }

  function getColorMeta(hexOrKey) {
    return (
      PASTEL_COLORS.find((c) => c.hex.toLowerCase() === String(hexOrKey).toLowerCase() || c.key === hexOrKey) ||
      PASTEL_COLORS[0]
    );
  }

  function isValidTimeRange(start, end) {
    if (!start || !end) return true;
    return end >= start;
  }

  NS.Utils = {
    TZ,
    CURRENCY_META,
    PASTEL_COLORS,
    EVENT_CAT_COLORS,
    uid,
    escapeHtml,
    getKyivNowParts,
    getTodayISO,
    getCurrentMonthKey,
    getGreeting,
    parseISO,
    toISO,
    addDaysISO,
    getMonthKeyOffset,
    formatLongKyivDate,
    formatMonthYear,
    formatMonthKeyShort,
    formatMonthKeyLong,
    formatDate,
    getMondayISO,
    formatCurrency,
    getColorMeta,
    isValidTimeRange,
  };
})(window.MySpace);
