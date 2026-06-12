'use strict';

/*
 * Run with: node test/convert.test.js
 * Verifies the Gregorian <-> Ethiopian conversion and the Easter computus
 * against known dates.
 */

const assert = require('assert');
const {
  gregorianToJdn,
  jdnToEthiopian,
  ethiopianToJdn,
  julianEasterJdn,
} = require('../convert.js');

function eth(gy, gm, gd) {
  return jdnToEthiopian(gregorianToJdn(gy, gm, gd));
}

function assertEth(greg, expected, label) {
  const got = eth(greg[0], greg[1], greg[2]);
  assert.deepStrictEqual(
    got,
    { year: expected[0], month: expected[1], day: expected[2] },
    label + ': got ' + JSON.stringify(got)
  );
  console.log('ok  ' + label);
}

// Ethiopian New Year boundaries.
assertEth([2023, 9, 12], [2016, 1, 1], 'New Year 2016 EC (after leap year)');
assertEth([2023, 9, 11], [2015, 13, 6], 'Pagume 6 in leap year 2015 EC');
assertEth([2024, 9, 11], [2017, 1, 1], 'New Year 2017 EC');
assertEth([2025, 9, 11], [2018, 1, 1], 'New Year 2018 EC');
assertEth([2026, 9, 11], [2019, 1, 1], 'New Year 2019 EC');

// Pagume length: 5 days normally, 6 when the Ethiopian year % 4 == 3.
assertEth([2025, 9, 10], [2017, 13, 5], 'Pagume 5 ends common year 2017 EC');
assertEth([2027, 9, 10], [2019, 13, 5], 'Pagume 5 in leap year 2019 EC');
assertEth([2027, 9, 11], [2019, 13, 6], 'Pagume 6 in leap year 2019 EC');
assertEth([2027, 9, 12], [2020, 1, 1], 'New Year 2020 EC (day after Pagume 6)');
assertEth([2031, 9, 11], [2023, 13, 6], 'Pagume 6 in leap year 2023 EC');

// Gregorian century interaction: 2100 is not a Gregorian leap year, so the
// alignment shifts and New Year 2093 EC lands on Sept 12, 2100.
assertEth([2099, 9, 11], [2091, 13, 6], 'Pagume 6 in leap year 2091 EC');
assertEth([2100, 9, 11], [2092, 13, 5], 'Pagume 5 ends 2092 EC (Sept 11, 2100)');
assertEth([2100, 9, 12], [2093, 1, 1], 'New Year 2093 EC after Gregorian skipped leap day');

// Fixed holidays.
assertEth([2024, 9, 27], [2017, 1, 17], 'Meskel 2017 EC');
assertEth([2026, 1, 7], [2018, 4, 29], 'Genna (Jan 7, 2026)');
assertEth([2026, 1, 19], [2018, 5, 11], 'Timket (Jan 19, 2026)');
assertEth([2026, 3, 2], [2018, 6, 23], 'Adwa Victory Day (Mar 2, 2026)');

// Round trip across a wide range of days.
for (let jdn = gregorianToJdn(1990, 1, 1); jdn <= gregorianToJdn(2060, 12, 31); jdn += 17) {
  const e = jdnToEthiopian(jdn);
  assert.strictEqual(ethiopianToJdn(e.year, e.month, e.day), jdn, 'round trip at jdn ' + jdn);
  assert.ok(e.month >= 1 && e.month <= 13, 'month range at jdn ' + jdn);
  const maxDay = e.month === 13 ? 6 : 30;
  assert.ok(e.day >= 1 && e.day <= maxDay, 'day range at jdn ' + jdn);
}
console.log('ok  round trip 1990-2060');

// Orthodox Easter (Fasika), known Gregorian dates.
const easterCases = [
  [2024, 5, 5],
  [2025, 4, 20],
  [2026, 4, 12],
  [2027, 5, 2],
];
for (const [year, m, d] of easterCases) {
  assert.strictEqual(
    julianEasterJdn(year),
    gregorianToJdn(year, m, d),
    'Easter ' + year
  );
  console.log('ok  Fasika ' + year + ' = ' + year + '-' + m + '-' + d);
}

// The datekey decoding used in content.js (kept in sync by hand).
function decodeDatekey(n) {
  return { day: n & 31, month: (n >> 5) & 15, year: (n >> 9) + 1970 };
}
assert.deepStrictEqual(
  decodeDatekey(((2026 - 1970) << 9) | (6 << 5) | 12),
  { day: 12, month: 6, year: 2026 },
  'datekey decode'
);
console.log('ok  datekey decode');

console.log('\nAll tests passed.');
