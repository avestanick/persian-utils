import {
  formatPersianNumber,
  normalizeIranianMobile,
  numberToPersianWords,
} from "../src/index.js";

console.log(formatPersianNumber(1234567));
console.log(numberToPersianWords(1234567));
console.log(normalizeIranianMobile("0912 345 6789"));
