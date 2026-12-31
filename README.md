# persian-utils

ابزارهای سبک و بدون وابستگی برای کار با متن، عدد و اعتبارسنجی‌های رایج فارسی و ایرانی در JavaScript.

A lightweight, zero-dependency JavaScript utility library for Persian text, numbers, and common Iranian validation tasks.

## نصب / Installation

```bash
npm install persian-utils
```

## استفاده / Usage

```js
import {
  formatPersianNumber,
  isValidNationalCode,
  isValidSheba,
  normalizeIranianMobile,
  normalizePersianText,
  numberToPersianWords,
  slugifyPersian,
  toJalaali,
  formatJalaaliDate,
  toEnglishDigits,
  toPersianDigits,
} from "persian-utils";

toEnglishDigits("۱۲۳۴۵"); // "12345"
toPersianDigits("12345"); // "۱۲۳۴۵"
normalizePersianText("يك كتاب"); // "یک کتاب"
formatPersianNumber(1234567); // "۱٬۲۳۴٬۵۶۷"
numberToPersianWords(1234); // "یک هزار و دویست و سی و چهار"
normalizeIranianMobile("0912 345 6789"); // "+989123456789"
isValidNationalCode("0499370899"); // true
isValidSheba("IR062960000000100324200001"); // true
slugifyPersian("سلام دنیا"); // "slam-dnya"
toJalaali(2026, 12, 31); // { jy: 1405, jm: 10, jd: 10 }
formatJalaaliDate(new Date(2026, 11, 31)); // "۱۰ دی ۱۴۰۵"
```

## توابع / API

| Function | Description |
| --- | --- |
| `toEnglishDigits(value)` | Convert Persian/Arabic-Indic digits to English digits |
| `toPersianDigits(value)` | Convert English/Arabic-Indic digits to Persian digits |
| `normalizePersianText(value)` | Normalize Arabic Yeh/Kaf and related variants |
| `formatPersianNumber(value)` | Format with Persian digits and thousands separators |
| `numberToPersianWords(value)` | Convert an integer to Persian words |
| `normalizeIranianMobile(value)` | Normalize an Iranian mobile number to `+98` format |
| `isValidIranianMobile(value)` | Validate an Iranian mobile number |
| `isValidNationalCode(value)` | Validate an Iranian national code checksum |
| `isValidSheba(value)` | Validate an Iranian IBAN/Sheba with mod-97 |
| `slugifyPersian(value)` | Create a simple Latin slug from Persian text |
| `toJalaali(gy, gm, gd)` | Convert a Gregorian date to Jalali |
| `toGregorian(jy, jm, jd)` | Convert a Jalali date to Gregorian |
| `isLeapJalaaliYear(jy)` | Check whether a Jalali year is a leap year |
| `jalaaliMonthLength(jy, jm)` | Days in a Jalali month |
| `formatJalaaliDate(date)` | Format a date as a Persian Jalali string |

## توسعه / Development

```bash
npm test
```

Node.js 18 or newer is required for the test runner. The library itself uses standard ECMAScript modules and has no runtime dependencies.

## مشارکت / Contributing

Issues and pull requests are welcome. Please add or update tests for every behavior change. See [CONTRIBUTING.md](CONTRIBUTING.md).

## مجوز / License

[MIT](LICENSE)
