/*
 * Pure calendar math. No DOM access, so this file is also runnable in Node
 * for testing (see test/convert.test.js).
 *
 * Conversion goes through the Julian Day Number (JDN). The Ethiopian
 * conversion uses the Beyene-Kudlek algorithm with the Amete Mihret epoch.
 */

'use strict';

// JDN of the Ethiopian epoch (Amete Mihret), i.e. Meskerem 1, year 1.
const JD_EPOCH_AMETE_MIHRET = 1723856;

function floorDiv(a, b) {
  return Math.floor(a / b);
}

function mod(a, b) {
  return a - b * Math.floor(a / b);
}

// Gregorian calendar date to JDN.
function gregorianToJdn(year, month, day) {
  const a = floorDiv(14 - month, 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    floorDiv(153 * m + 2, 5) +
    365 * y +
    floorDiv(y, 4) -
    floorDiv(y, 100) +
    floorDiv(y, 400) -
    32045
  );
}

// Julian calendar date to JDN (needed for the Orthodox Easter computus).
function julianToJdn(year, month, day) {
  const a = floorDiv(14 - month, 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + floorDiv(153 * m + 2, 5) + 365 * y + floorDiv(y, 4) - 32083;
}

// JDN to Ethiopian { year, month, day }. Months are 1..13 (13 = Pagume).
function jdnToEthiopian(jdn) {
  const r = mod(jdn - JD_EPOCH_AMETE_MIHRET, 1461);
  const n = mod(r, 365) + 365 * floorDiv(r, 1460);
  const year =
    4 * floorDiv(jdn - JD_EPOCH_AMETE_MIHRET, 1461) +
    floorDiv(r, 365) -
    floorDiv(r, 1460);
  const month = floorDiv(n, 30) + 1;
  const day = mod(n, 30) + 1;
  return { year, month, day };
}

// Ethiopian date to JDN (inverse, used by tests).
function ethiopianToJdn(year, month, day) {
  return (
    JD_EPOCH_AMETE_MIHRET +
    365 * year +
    floorDiv(year, 4) +
    30 * (month - 1) +
    day -
    1
  );
}

/*
 * Orthodox (Julian computus) Easter for a given Gregorian year, returned as
 * a JDN. The Ethiopian Orthodox Church follows the Julian computus, so this
 * gives Fasika; Good Friday (Siklet) is this minus 2 days.
 */
function julianEasterJdn(gregorianYear) {
  const a = mod(gregorianYear, 4);
  const b = mod(gregorianYear, 7);
  const c = mod(gregorianYear, 19);
  const d = mod(19 * c + 15, 30);
  const e = mod(2 * a + 4 * b - d + 34, 7);
  const month = floorDiv(d + e + 114, 31);
  const day = mod(d + e + 114, 31) + 1;
  // month/day are in the Julian calendar; JDN is calendar-independent.
  return julianToJdn(gregorianYear, month, day);
}

// Export for Node tests; in the content-script world these are globals.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    gregorianToJdn,
    julianToJdn,
    jdnToEthiopian,
    ethiopianToJdn,
    julianEasterJdn,
  };
}
