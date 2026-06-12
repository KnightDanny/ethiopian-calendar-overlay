'use strict';

const DEFAULTS = { lang: 'am', highlightHolidays: true };

const langEl = document.getElementById('lang');
const highlightEl = document.getElementById('highlightHolidays');

chrome.storage.sync.get(DEFAULTS, function (stored) {
  langEl.value = stored.lang;
  highlightEl.checked = stored.highlightHolidays;
});

langEl.addEventListener('change', function () {
  chrome.storage.sync.set({ lang: langEl.value });
});

highlightEl.addEventListener('change', function () {
  chrome.storage.sync.set({ highlightHolidays: highlightEl.checked });
});
