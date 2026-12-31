export declare function toEnglishDigits(value: string | number): string;
export declare function toPersianDigits(value: string | number): string;
export declare function normalizePersianText(value: string): string;
export declare function formatPersianNumber(
  value: string | number,
  options?: { separator?: string },
): string;
export declare function numberToPersianWords(value: string | number): string;
export declare function normalizeIranianMobile(value: string): string | null;
export declare function isValidIranianMobile(value: string): boolean;
export declare function isValidNationalCode(value: string): boolean;
export declare function isValidSheba(value: string): boolean;
export declare function slugifyPersian(value: string): string;

export interface JalaaliDate { jy: number; jm: number; jd: number }
export interface GregorianDate { gy: number; gm: number; gd: number }

export declare function toJalaali(gy: number, gm: number, gd: number): JalaaliDate;
export declare function toGregorian(jy: number, jm: number, jd: number): GregorianDate;
export declare function isLeapJalaaliYear(jy: number): boolean;
export declare function jalaaliMonthLength(jy: number, jm: number): number;
export declare const JALAALI_MONTH_NAMES: string[];
export declare function formatJalaaliDate(
  date: Date | GregorianDate,
  options?: { digits?: "persian" | "english" },
): string;
