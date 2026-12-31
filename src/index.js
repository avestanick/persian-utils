const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Convert Persian and Arabic-Indic digits in a value to English digits. */
export function toEnglishDigits(value) {
  return String(value).replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    if (persianIndex !== -1) return String(persianIndex);
    return String(ARABIC_DIGITS.indexOf(digit));
  });
}

/** Convert English and Arabic-Indic digits in a value to Persian digits. */
export function toPersianDigits(value) {
  return String(value).replace(/[0-9٠-٩]/g, (digit) => {
    const arabicIndex = ARABIC_DIGITS.indexOf(digit);
    const index = arabicIndex === -1 ? Number(digit) : arabicIndex;
    return PERSIAN_DIGITS[index];
  });
}

/**
 * Normalize common Arabic-script variants found in Persian text.
 * Converts Arabic Yeh/Kaf and Teh Marbuta, removes tatweel, and
 * collapses repeated spaces while preserving zero-width non-joiners.
 */
export function normalizePersianText(value) {
  return String(value)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/إ|أ/g, "ا")
    .replace(/ـ/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

/** Format a number with Persian digits and thousands separators. */
export function formatPersianNumber(value, { separator = "٬" } = {}) {
  const number = Number(toEnglishDigits(value));
  if (!Number.isFinite(number)) return "";
  const [integer, fraction] = String(Math.abs(number)).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  const formatted = fraction ? `${grouped}٫${fraction}` : grouped;
  return toPersianDigits(`${number < 0 ? "-" : ""}${formatted}`);
}

const ONES = [
  "صفر", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه",
  "ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده",
  "هفده", "هجده", "نوزده",
];
const TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const HUNDREDS = [
  "", "یکصد", "دویست", "سیصد", "چهارصد", "پانصد",
  "ششصد", "هفتصد", "هشتصد", "نهصد",
];
const SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];

function threeDigitsToWords(number) {
  const parts = [];
  const hundreds = Math.floor(number / 100);
  const rest = number % 100;
  if (hundreds) parts.push(HUNDREDS[hundreds]);
  if (rest) {
    if (rest < 20) {
      parts.push(ONES[rest]);
    } else {
      const tens = Math.floor(rest / 10);
      const ones = rest % 10;
      parts.push(TENS[tens]);
      if (ones) parts.push(ONES[ones]);
    }
  }
  return parts.join(" و ");
}

/** Convert an integer to Persian words. Supports absolute values below 10^15. */
export function numberToPersianWords(value) {
  const number = Number(toEnglishDigits(value));
  if (!Number.isSafeInteger(number)) {
    throw new RangeError("numberToPersianWords expects a safe integer");
  }
  if (number === 0) return ONES[0];
  if (Math.abs(number) >= 1e15) {
    throw new RangeError("numberToPersianWords supports absolute values below 10^15");
  }

  const groups = [];
  let remaining = Math.abs(number);
  let scale = 0;
  while (remaining > 0) {
    const group = remaining % 1000;
    if (group) {
      const words = threeDigitsToWords(group);
      groups.unshift(SCALES[scale] ? `${words} ${SCALES[scale]}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scale += 1;
  }
  return `${number < 0 ? "منفی " : ""}${groups.join(" و ")}`;
}

/** Normalize an Iranian mobile number to +98 format, or return null. */
export function normalizeIranianMobile(value) {
  let digits = toEnglishDigits(value).replace(/[\s()-]/g, "");
  if (digits.startsWith("+98")) digits = digits.slice(3);
  else if (digits.startsWith("0098")) digits = digits.slice(4);
  else if (digits.startsWith("98") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return /^9\d{9}$/.test(digits) ? `+98${digits}` : null;
}

export function isValidIranianMobile(value) {
  return normalizeIranianMobile(value) !== null;
}

/** Validate an Iranian national code (کد ملی), including its checksum. */
export function isValidNationalCode(value) {
  const digits = toEnglishDigits(value).replace(/\s/g, "");
  if (!/^\d{10}$/.test(digits)) return false;
  if (/^(\d)\1{9}$/.test(digits)) return false;
  const check = Number(digits[9]);
  const sum = digits
    .slice(0, 9)
    .split("")
    .reduce((total, digit, index) => total + Number(digit) * (10 - index), 0);
  const remainder = sum % 11;
  return remainder < 2 ? check === remainder : check === 11 - remainder;
}

/** Validate an Iranian IBAN / Sheba number (شماره شبا) using ISO 13616 mod-97. */
export function isValidSheba(value) {
  const iban = toEnglishDigits(value).replace(/\s/g, "").toUpperCase();
  if (!/^IR\d{24}$/.test(iban)) return false;
  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  let remainder = 0;
  for (const char of rearranged) {
    const numeric = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char;
    for (const digit of numeric) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }
  return remainder === 1;
}

const TRANSLITERATION = {
  ا: "a", آ: "a", ب: "b", پ: "p", ت: "t", ث: "s", ج: "j", چ: "ch",
  ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z", ژ: "zh", س: "s",
  ش: "sh", ص: "s", ض: "z", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f",
  ق: "gh", ک: "k", گ: "g", ل: "l", م: "m", ن: "n", و: "v", ه: "h",
  ی: "y", ئ: "y", ؤ: "v", ء: "",
};

/** Create a simple Latin slug from Persian or mixed text. */
export function slugifyPersian(value) {
  const normalized = normalizePersianText(toEnglishDigits(value)).toLowerCase();
  let slug = "";
  for (const char of normalized) {
    if (TRANSLITERATION[char] !== undefined) slug += TRANSLITERATION[char];
    else if (/[a-z0-9]/.test(char)) slug += char;
    else slug += "-";
  }
  return slug.replace(/-+/g, "-").replace(/^-|-$/g, "");
}

// --- Jalali (Persian) calendar conversion ---
// Algorithm based on the arithmetic Persian calendar (33-year cycles),
// as used by the well-known jalaali conversion method.
const JALAALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

function div(a, b) { return Math.trunc(a / b); }
function mod(a, b) { return a - div(a, b) * b; }

function jalCal(jy) {
  const breaks = JALAALI_BREAKS;
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  if (jy < jp || jy >= breaks[bl - 1]) {
    throw new RangeError(`Jalaali year ${jy} is out of supported range`);
  }
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
    + div(153 * mod(gm + 9, 12) + 2, 5)
    + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
  const { gy, march } = jalCal(jy);
  return g2d(gy, 3, march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
  const { gy } = d2g(jdn);
  let jy = gy - 621;
  const { leap, march } = jalCal(jy);
  const jdn1f = g2d(gy, 3, march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

/** Convert a Gregorian date to Jalali. Returns { jy, jm, jd }. */
export function toJalaali(gy, gm, gd) {
  return d2j(g2d(Number(gy), Number(gm), Number(gd)));
}

/** Convert a Jalali date to Gregorian. Returns { gy, gm, gd }. */
export function toGregorian(jy, jm, jd) {
  return d2g(j2d(Number(jy), Number(jm), Number(jd)));
}

/** Whether a Jalali year is a leap year (366 days). */
export function isLeapJalaaliYear(jy) {
  return jalCal(Number(jy)).leap === 0;
}

/** Number of days in a Jalali month. */
export function jalaaliMonthLength(jy, jm) {
  const month = Number(jm);
  if (month < 1 || month > 12) throw new RangeError("Jalaali month must be 1-12");
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isLeapJalaaliYear(jy) ? 30 : 29;
}

export const JALAALI_MONTH_NAMES = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

/**
 * Format a Gregorian Date (or {gy,gm,gd}) as a Persian Jalali date string.
 * Example: formatJalaaliDate(new Date(2026, 11, 31)) -> "۱۰ دی ۱۴۰۵"
 */
export function formatJalaaliDate(date, { digits = "persian" } = {}) {
  let gy; let gm; let gd;
  if (date instanceof Date) {
    gy = date.getFullYear(); gm = date.getMonth() + 1; gd = date.getDate();
  } else {
    ({ gy, gm, gd } = date);
  }
  const { jy, jm, jd } = toJalaali(gy, gm, gd);
  const text = `${jd} ${JALAALI_MONTH_NAMES[jm - 1]} ${jy}`;
  return digits === "persian" ? toPersianDigits(text) : text;
}
