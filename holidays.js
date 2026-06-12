/*
 * Ethiopian public holidays.
 *
 * Three kinds:
 *  1. Fixed on the Ethiopian calendar (keyed "ethMonth-ethDay").
 *  2. Fixed on the Gregorian calendar (keyed "gregMonth-gregDay").
 *  3. Movable:
 *     - Fasika and Siklet, computed exactly via the Julian computus
 *       (julianEasterJdn in convert.js), valid for any year.
 *     - Muslim holidays, which depend on local moon sighting, so they come
 *       from the lookup table below (keyed "gregYear-gregMonth-gregDay").
 *       Extend or correct the table as official dates are announced.
 */

'use strict';

const ETH_FIXED_HOLIDAYS = {
  '1-1': { am: 'እንቁጣጣሽ (አዲስ ዓመት)', en: 'Enkutatash (Ethiopian New Year)' },
  '1-17': { am: 'መስቀል', en: 'Meskel (Finding of the True Cross)' },
  '4-29': { am: 'ገና (የልደት በዓል)', en: 'Genna (Ethiopian Christmas)' },
  '5-11': { am: 'ጥምቀት', en: 'Timket (Epiphany)' },
  '6-23': { am: 'የዓድዋ ድል በዓል', en: 'Adwa Victory Day' },
  '8-27': { am: 'የአርበኞች ቀን', en: "Patriots' Victory Day" },
  '9-20': { am: 'ግንቦት 20 (የደርግ ውድቀት)', en: 'Downfall of the Derg' },
};

const GREG_FIXED_HOLIDAYS = {
  '5-1': { am: 'የሰራተኞች ቀን', en: 'International Labour Day' },
};

const EID_AL_FITR = { am: 'ኢድ አልፈጥር', en: 'Eid al-Fitr' };
const EID_AL_ADHA = { am: 'ኢድ አልአድሃ (አረፋ)', en: 'Eid al-Adha (Arefa)' };
const MAWLID = { am: 'መውሊድ', en: 'Mawlid (Birth of the Prophet)' };

// Observed dates in Ethiopia. Dates beyond the next announcement are
// astronomical estimates and can shift by a day with the moon sighting.
const ISLAMIC_HOLIDAYS = {
  '2024-4-10': EID_AL_FITR,
  '2024-6-16': EID_AL_ADHA,
  '2024-9-16': MAWLID,
  '2025-3-31': EID_AL_FITR,
  '2025-6-7': EID_AL_ADHA,
  '2025-9-5': MAWLID,
  '2026-3-20': EID_AL_FITR,
  '2026-5-27': EID_AL_ADHA,
  '2026-8-26': MAWLID,
  '2027-3-10': EID_AL_FITR,
  '2027-5-17': EID_AL_ADHA,
  '2027-8-15': MAWLID,
};

const FASIKA = { am: 'ፋሲካ (ትንሣኤ)', en: 'Fasika (Ethiopian Easter)' };
const SIKLET = { am: 'ስቅለት', en: 'Siklet (Good Friday)' };

/*
 * Returns an array of { am, en, approx? } holiday entries for one day.
 * eth:  { year, month, day } Ethiopian date
 * greg: { year, month, day } Gregorian date
 * jdn:  Julian Day Number of the same day
 */
function getEthiopianHolidays(eth, greg, jdn) {
  const found = [];

  const fixedEth = ETH_FIXED_HOLIDAYS[eth.month + '-' + eth.day];
  if (fixedEth) found.push(fixedEth);

  const fixedGreg = GREG_FIXED_HOLIDAYS[greg.month + '-' + greg.day];
  if (fixedGreg) found.push(fixedGreg);

  const easter = julianEasterJdn(greg.year);
  if (jdn === easter) found.push(FASIKA);
  if (jdn === easter - 2) found.push(SIKLET);

  const islamic = ISLAMIC_HOLIDAYS[greg.year + '-' + greg.month + '-' + greg.day];
  if (islamic) found.push({ ...islamic, approx: true });

  return found;
}
