/* ==========================================================================
   MY SPACE — Minimalist SVG Icons & Cozy Doodles
   ========================================================================== */

window.MySpace = window.MySpace || {};

(function (NS) {
  const ICONS = {
    home: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/></svg>`,
    calendar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17"/></svg>`,
    calendarPlus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17M12 12.5v5M9.5 15h5"/></svg>`,
    wallet: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5v3H6a2.5 2.5 0 0 0 0 5"/><path d="M3.5 7.5V17A2.5 2.5 0 0 0 6 19.5h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 19 8.5H6"/><circle cx="16.5" cy="14" r="1"/></svg>`,
    checkSquare: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8.5 12 2.5 2.5 4.8-5"/></svg>`,
    checkCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.7-5"/></svg>`,
    check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
    notebook: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5h11A2.5 2.5 0 0 1 19 7v10a2.5 2.5 0 0 1-2.5 2.5h-11Z"/><path d="M8.5 4.5v15M3.5 8h2M3.5 12h2M3.5 16h2"/></svg>`,
    feather: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 3.8a5.5 5.5 0 0 0-7.8 0L4.5 11.7V19.5h7.8l7.9-7.9a5.5 5.5 0 0 0 0-7.8Z"/><path d="M15.5 8.5 3.5 20.5"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    settings: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 0-2H8a1 1 0 0 0 0 2 1 1 0 0 1 1 1Z"/></svg>`,
    pinFilled: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 0-2H8a1 1 0 0 0 0 2 1 1 0 0 1 1 1Z"/></svg>`,
    chevronLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    target: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>`,
    sparkle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.6 4.7 4.8 8.9 9.5 9.5-4.7.6-8.9 4.8-9.5 9.5-.6-4.7-4.8-8.9-9.5-9.5 4.7-.6 8.9-4.8 9.5-9.5Z"/></svg>`,
    download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/></svg>`,
    upload: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5m0 0-4 4m4-4 4 4M4 19h16"/></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
    list: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>`,
    columns: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="5" height="15" rx="1.2"/><rect x="9.5" y="4.5" width="5" height="11" rx="1.2"/><rect x="15.5" y="4.5" width="5" height="13" rx="1.2"/></svg>`,
  };

  /* Soft illustrated doodles inspired by digital stationery */
  const DOODLES = {
    daisy: `<svg width="40" height="40" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="13" r="6.5" fill="#F6E9EB" stroke="#B0727D" stroke-width="1.2"/>
      <circle cx="34.5" cy="20.5" r="6.5" fill="#F6E9EB" stroke="#B0727D" stroke-width="1.2"/>
      <circle cx="30.5" cy="32.5" r="6.5" fill="#F6E9EB" stroke="#B0727D" stroke-width="1.2"/>
      <circle cx="17.5" cy="32.5" r="6.5" fill="#F6E9EB" stroke="#B0727D" stroke-width="1.2"/>
      <circle cx="13.5" cy="20.5" r="6.5" fill="#F6E9EB" stroke="#B0727D" stroke-width="1.2"/>
      <circle cx="24" cy="24" r="5.5" fill="#EFE2AE" stroke="#8A742B" stroke-width="1.2"/>
    </svg>`,
    book: `<svg width="42" height="42" viewBox="0 0 48 48" fill="none">
      <path d="M9 14.5C9 12.6 10.6 11 12.5 11H24v25H12.5A3.5 3.5 0 0 0 9 39.5V14.5Z" fill="#EDF2E8" stroke="#58724B" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M39 14.5c0-1.9-1.6-3.5-3.5-3.5H24v25h11.5A3.5 3.5 0 0 1 39 39.5V14.5Z" fill="#EAF1F6" stroke="#4F6F87" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M13 18h7M13 23h7M13 28h5M28 18h7M28 23h7M28 28h4" stroke="#85847E" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M32 6l1 2.6L35.6 9.6 33 10.6 32 13.2l-1-2.6-2.6-1 2.6-1Z" fill="#EFE2AE" stroke="#8A742B" stroke-width="0.9"/>
    </svg>`,
    stars: `<svg width="36" height="36" viewBox="0 0 40 40" fill="none">
      <path d="M16 6c.9 5.3 4.7 9.1 10 10-5.3.9-9.1 4.7-10 10-.9-5.3-4.7-9.1-10-10 5.3-.9 9.1-4.7 10-10Z" fill="#DAD2E8" stroke="#6C5D8A" stroke-width="1.15"/>
      <path d="M30 22c.4 2.4 2.1 4.1 4.5 4.5-2.4.4-4.1 2.1-4.5 4.5-.4-2.4-2.1-4.1-4.5-4.5 2.4-.4 4.1-2.1 4.5-4.5Z" fill="#EFE2AE" stroke="#8A742B" stroke-width="1"/>
    </svg>`,
    leafSmall: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14Z" fill="#CBD8BF" stroke="#58724B" stroke-width="1.2"/>
      <path d="M5 19 15 9" stroke="#58724B" stroke-width="1.1" stroke-linecap="round"/>
    </svg>`,
  };

  function icon(name) {
    return ICONS[name] || '';
  }

  function doodle(name) {
    return DOODLES[name] || '';
  }

  function hydrateIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      if (name && ICONS[name]) el.innerHTML = ICONS[name];
    });
  }

  NS.Icons = { icon, doodle, hydrateIcons };
})(window.MySpace);
