import assert from "node:assert/strict";
import test from "node:test";
import {
  formatPersianNumber,
  isValidIranianMobile,
  isValidNationalCode,
  isValidSheba,
  normalizeIranianMobile,
  normalizePersianText,
  numberToPersianWords,
  slugifyPersian,
  toEnglishDigits,
  toPersianDigits,
} from "../src/index.js";

test("digit conversion", () => {
  assert.equal(toEnglishDigits("۱۲٣45"), "12345");
  assert.equal(toPersianDigits("123٤٥"), "۱۲۳۴۵");
});

test("text normalization", () => {
  assert.equal(normalizePersianText("  يك  كتاب  "), "یک کتاب");
});

test("number formatting and words", () => {
  assert.equal(formatPersianNumber(1234567), "۱٬۲۳۴٬۵۶۷");
  assert.equal(numberToPersianWords(0), "صفر");
  assert.equal(numberToPersianWords(21), "بیست و یک");
  assert.equal(numberToPersianWords(1234), "یک هزار و دویست و سی و چهار");
  assert.equal(numberToPersianWords(-1000000), "منفی یک میلیون");
});

test("Iranian mobile numbers", () => {
  assert.equal(normalizeIranianMobile("0912 345 6789"), "+989123456789");
  assert.equal(normalizeIranianMobile("+۹۸۹۱۲۳۴۵۶۷۸۹"), "+989123456789");
  assert.equal(isValidIranianMobile("08123456789"), false);
});

test("national code checksum", () => {
  assert.equal(isValidNationalCode("0499370899"), true);
  assert.equal(isValidNationalCode("1111111111"), false);
  assert.equal(isValidNationalCode("0499370898"), false);
});

test("Sheba validation", () => {
  assert.equal(isValidSheba("IR062960000000100324200001"), true);
  assert.equal(isValidSheba("IR062960000000100324200002"), false);
});

test("slugify", () => {
  assert.equal(slugifyPersian("سلام دنیا ۱۲۳"), "slam-dnya-123");
});

import {
  formatJalaaliDate,
  isLeapJalaaliYear,
  jalaaliMonthLength,
  toGregorian,
  toJalaali,
} from "../src/index.js";

test("Jalali conversion", () => {
  assert.deepEqual(toJalaali(2026, 12, 31), { jy: 1405, jm: 10, jd: 10 });
  assert.deepEqual(toJalaali(2024, 3, 20), { jy: 1403, jm: 1, jd: 1 });
  assert.deepEqual(toGregorian(1405, 10, 10), { gy: 2026, gm: 12, gd: 31 });
  assert.equal(isLeapJalaaliYear(1403), true);
  assert.equal(jalaaliMonthLength(1403, 12), 30);
  assert.equal(jalaaliMonthLength(1404, 12), 29);
  assert.equal(formatJalaaliDate(new Date(2026, 11, 31)), "۱۰ دی ۱۴۰۵");
});
