<div align="center">

# 🗓️ Ethiopian Calendar Overlay for Google Calendar

**A Chrome extension that shows Ethiopian calendar dates inside Google Calendar, right next to the Gregorian dates, and highlights Ethiopian public holidays in red.**

<p>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?logo=googlechrome&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-success">
  <img alt="Tests" src="https://img.shields.io/badge/tests-passing-success">
</p>

[Features](#-features) · [How It Works](#-how-it-works) · [Install](#-install) · [Holidays](#-holidays-covered) · [Testing](#-testing)

</div>

---

## 📖 Overview

Google Calendar has no built-in Ethiopian calendar support. This extension overlays it: every day cell gets a small label with its Ethiopian date (for example **ሰኔ 5**, with the year shown on the 1st of each Ethiopian month), while the Gregorian calendar stays exactly as it is. Ethiopian public holidays get a red wash, a red outline, and a bold red label with a tooltip naming the holiday.

It is written in plain JavaScript with **zero dependencies and no build step**. It only reads the page DOM: no access to your Google account or calendar data, no network requests, and the only permission it asks for is `storage` (for its two settings).

---

## 🧱 Tech Stack

| Layer        | Technology                                                       |
| ------------ | ---------------------------------------------------------------- |
| Platform     | Chrome Extension, Manifest V3 (works on Edge and Brave too)      |
| Language     | Vanilla JavaScript (ES2017+), no frameworks, no build step       |
| Date math    | Beyene-Kudlek algorithm via Julian Day Numbers                   |
| Movable feasts | Julian computus (the reckoning used by the Ethiopian Orthodox Church) |
| UI injection | Content script + `MutationObserver`                              |
| Settings     | `chrome.storage.sync` with a popup UI                            |
| Tests        | Plain Node.js asserts, `node test/convert.test.js`               |

---

## ✨ Features

- Ethiopian date label in every day cell of month view, plus week and day view headers
- Labels in **Amharic** (መስከረም, ጥቅምት, ...) or **Latin transliteration** (Meskerem, Tikimt, ...), switchable from the popup
- Ethiopian year shown on the 1st of each Ethiopian month
- All Ethiopian public holidays highlighted in red with a tooltip naming the holiday (toggleable)
- Fasika and Siklet computed **exactly for any year** via the Julian computus, not from a lookup table
- Correct leap year handling: Pagume has 6 days when the Ethiopian year mod 4 is 3, including the Gregorian century edge case in 2100
- Settings sync across devices and apply instantly to open tabs
- Survives Google Calendar's SPA navigation: switching months, views, and window resizes

---

## ⚙️ How It Works

- Google Calendar tags each day cell with a `data-datekey` attribute that encodes the Gregorian date as `((year - 1970) << 9) | (month << 5) | day`. The content script decodes that integer directly, so it never parses on-screen text and is immune to display language and locale settings.
- The Gregorian date is converted to a Julian Day Number, then to the Ethiopian date with the Beyene-Kudlek algorithm ([convert.js](convert.js)). All leap year behavior falls out of the JDN arithmetic, nothing is hardcoded.
- Google Calendar is a single page app, so a debounced `MutationObserver` re-runs the labeling pass whenever the grid re-renders. Already-labeled cells are stamped and skipped, so the pass is cheap.
- Holiday lookup ([holidays.js](holidays.js)) checks three sources: fixed Ethiopian-calendar dates, fixed Gregorian dates, and computed/tabled movable feasts.

---

## 🚀 Install

1. Clone or download this repo.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the repo folder.
5. Open or reload [calendar.google.com](https://calendar.google.com).

Click the extension icon to open settings: Amharic vs Latin labels, and a toggle for the red holiday highlighting.

---

## 🎉 Holidays Covered

Fixed on the Ethiopian calendar:

| Holiday                          | Ethiopian date |
| -------------------------------- | -------------- |
| እንቁጣጣሽ Enkutatash (New Year)     | Meskerem 1     |
| መስቀል Meskel                      | Meskerem 17    |
| ገና Genna (Christmas)             | Tahsas 29      |
| ጥምቀት Timket (Epiphany)           | Tir 11         |
| የዓድዋ ድል Adwa Victory Day         | Yekatit 23     |
| የአርበኞች ቀን Patriots' Victory Day  | Miazia 27      |
| ግንቦት 20 Downfall of the Derg     | Ginbot 20      |

Movable, computed exactly for any year:

- **ፋሲካ Fasika** (Ethiopian Easter) and **ስቅለት Siklet** (Good Friday), via the Julian computus.

Fixed on the Gregorian calendar:

- **International Labour Day** (May 1).

From a lookup table (2024 to 2027), because they follow moon sighting:

- **Eid al-Fitr**, **Eid al-Adha (Arefa)**, and **Mawlid**. Their tooltips note that the date may shift by a day. To correct or extend them as official dates are announced, edit `ISLAMIC_HOLIDAYS` in [holidays.js](holidays.js).

---

## 📂 Project Structure

```
├── manifest.json          # Manifest V3 extension definition
├── convert.js             # Pure calendar math (Gregorian/Julian/Ethiopian, Easter)
├── holidays.js            # Holiday tables and per-day lookup
├── content.js             # DOM injection into Google Calendar
├── styles.css             # Label and holiday highlight styles
├── popup.html             # Settings popup
├── popup.js               # Settings persistence (chrome.storage.sync)
└── test/
    └── convert.test.js    # Conversion and computus tests (Node)
```

---

## 🧪 Testing

```bash
node test/convert.test.js
```

23 checks cover:

- Ethiopian New Year boundaries from 2016 to 2020 EC
- Pagume 5 vs Pagume 6 around leap years (2015, 2019, 2023, 2091 EC)
- The Gregorian century edge case: 2100 skips its leap day, the Ethiopian calendar does not, so New Year 2093 EC correctly lands on Sept 12, 2100
- Known holiday dates (Meskel, Genna, Timket, Adwa)
- Orthodox Easter for 2024 through 2027 against known dates
- A full round-trip conversion over sampled days from 1990 to 2060
- The `data-datekey` decoding used by the content script

---

## ⚠️ Known Limitations

- If Google changes the `data-datekey` encoding or removes it, the overlay stops appearing. It fails silently and your calendar is unaffected.
- The Schedule view is not annotated; month, week, and day views are.
- Muslim holiday dates beyond the lookup table are simply not shown.

---

## 📄 License

MIT
