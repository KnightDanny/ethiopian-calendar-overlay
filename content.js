/*
 * Injects Ethiopian dates into Google Calendar day cells.
 *
 * Google Calendar tags day cells with a data-datekey attribute that encodes
 * the Gregorian date as: ((year - 1970) << 9) | (month << 5) | day, with
 * month 1..12. We decode it, convert to the Ethiopian date, and append a
 * small label to the cell. Holiday cells get a red tint and a tooltip.
 *
 * Google Calendar is a single page app, so a MutationObserver re-runs the
 * pass whenever the grid re-renders (navigation, view switch, resize).
 */

'use strict';

(function () {
  const DEFAULT_SETTINGS = {
    lang: 'am', // 'am' for Amharic labels, 'en' for Latin transliteration
    highlightHolidays: true,
  };

  const MONTHS_AM = [
    'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
    'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ',
  ];
  const MONTHS_EN = [
    'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit',
    'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume',
  ];

  let settings = { ...DEFAULT_SETTINGS };
  // Changes whenever settings change, so every cell gets re-rendered.
  let renderStamp = JSON.stringify(settings);

  function monthName(month) {
    const names = settings.lang === 'am' ? MONTHS_AM : MONTHS_EN;
    return names[month - 1] || '';
  }

  function labelText(eth) {
    let text = monthName(eth.month) + ' ' + eth.day;
    if (eth.day === 1) text += ', ' + eth.year;
    return text;
  }

  function decodeDatekey(raw) {
    const n = parseInt(raw, 10);
    if (!Number.isFinite(n) || n <= 0) return null;
    const day = n & 31;
    const month = (n >> 5) & 15;
    const year = (n >> 9) + 1970;
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
  }

  function holidayTooltip(holidays) {
    return holidays
      .map(function (h) {
        let name = settings.lang === 'am' ? h.am : h.en;
        if (h.approx) {
          name += settings.lang === 'am'
            ? ' (በጨረቃ እይታ ሊቀየር ይችላል)'
            : ' (may shift with moon sighting)';
        }
        return name;
      })
      .join(' | ');
  }

  function processCell(cell) {
    // Google Calendar re-renders day cells in place: it reuses the same cell
    // element (keeping its attributes, including our stamp) but clears the
    // children, which removes our label. So the stamp alone is not enough to
    // decide we are done -- only skip when our label is actually still present
    // and the settings have not changed since it was added.
    const existingLabel = cell.querySelector(':scope > .eth-overlay-label');
    if (existingLabel && cell.dataset.ethStamp === renderStamp) return;

    // Only label the outermost element carrying a datekey, never event chips.
    if (cell.parentElement && cell.parentElement.closest('[data-datekey]')) return;
    if (cell.closest('[data-eventid]')) return;

    const greg = decodeDatekey(cell.getAttribute('data-datekey'));
    if (!greg) return;

    // Skip tiny cells (the mini month in the sidebar, all-day strips).
    const rect = cell.getBoundingClientRect();
    if (rect.width < 50 || rect.height < 40) return;

    cell.querySelectorAll(':scope > .eth-overlay-label').forEach(function (n) {
      n.remove();
    });
    cell.classList.remove('eth-holiday-cell');

    const jdn = gregorianToJdn(greg.year, greg.month, greg.day);
    const eth = jdnToEthiopian(jdn);
    const holidays = settings.highlightHolidays
      ? getEthiopianHolidays(eth, greg, jdn)
      : [];

    const span = document.createElement('span');
    span.className = 'eth-overlay-label';
    span.textContent = labelText(eth);

    if (holidays.length > 0) {
      span.classList.add('eth-holiday-label');
      span.title = holidayTooltip(holidays);
      cell.classList.add('eth-holiday-cell');
    }

    if (getComputedStyle(cell).position === 'static') {
      cell.style.position = 'relative';
    }
    cell.appendChild(span);
    cell.dataset.ethStamp = renderStamp;
  }

  function processAll() {
    const main = document.querySelector('[role="main"]');
    if (!main) return;
    main.querySelectorAll('[data-datekey]').forEach(processCell);
  }

  let scheduled = false;
  function scheduleProcess() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      processAll();
    }, 150);
  }

  function applySettings(next) {
    settings = { ...DEFAULT_SETTINGS, ...next };
    renderStamp = JSON.stringify(settings);
    if (!settings.highlightHolidays) {
      document.querySelectorAll('.eth-holiday-cell').forEach(function (c) {
        c.classList.remove('eth-holiday-cell');
      });
    }
    processAll();
  }

  function start() {
    processAll();
    const observer = new MutationObserver(scheduleProcess);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', scheduleProcess);
    window.addEventListener('resize', scheduleProcess);
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(DEFAULT_SETTINGS, function (stored) {
      applySettings(stored);
      start();
    });
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area !== 'sync') return;
      const next = { ...settings };
      if (changes.lang) next.lang = changes.lang.newValue;
      if (changes.highlightHolidays) {
        next.highlightHolidays = changes.highlightHolidays.newValue;
      }
      applySettings(next);
    });
  } else {
    start();
  }
})();
