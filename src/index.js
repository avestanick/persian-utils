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
