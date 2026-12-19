// Pure TypeScript Gregorian <-> Pahlavi (Shahanshahi / Imperial Iranian) calendar utilities
// Imperial year = Solar Iranian year + 1180 (Epoch: 559 BCE, Cyrus the Great)

export const PAHLAVI_MONTHS = [
  'Farvardin',
  'Ordibehesht',
  'Khordad',
  'Tir',
  'Amordad',
  'Shahrivar',
  'Mehr',
  'Aban',
  'Azar',
  'Dey',
  'Bahman',
  'Esfand',
];

export const PAHLAVI_MONTHS_FA = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'امرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

const IMPERIAL_OFFSET = 1180;

export function gregorianToPahlavi(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let sy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  sy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    sy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const pm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const pd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  const py = sy + IMPERIAL_OFFSET;
  return [py, pm, pd];
}

export function pahlaviToGregorian(py: number, pm: number, pd: number): [number, number, number] {
  const sy = py - IMPERIAL_OFFSET;
  const sy1 = sy + 1595;
  let days =
    -355668 +
    365 * sy1 +
    Math.floor(sy1 / 33) * 8 +
    Math.floor(((sy1 % 33) + 3) / 4) +
    pd +
    (pm < 7 ? (pm - 1) * 31 : (pm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const salA = [
    0,
    31,
    (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  let gm = 0;
  for (gm = 1; gm <= 12 && gd > salA[gm]; gm++) {
    gd -= salA[gm];
  }
  return [gy, gm, gd];
}

export function isPahlaviLeap(py: number): boolean {
  const sy = py - IMPERIAL_OFFSET;
  const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
  return breaks.includes(((sy + 1595) % 33) + 1) || ((sy - 474) % 128) % 33 === 0;
}

export function pahlaviDaysInMonth(py: number, pm: number): number {
  if (pm <= 6) return 31;
  if (pm <= 11) return 30;
  return isPahlaviLeap(py) ? 30 : 29;
}

import type { LangCode } from './types';

export function getPahlaviMonthName(pm: number, lang: LangCode = 'en'): string {
  const idx = Math.max(0, Math.min(11, pm - 1));
  return lang === 'fa' ? PAHLAVI_MONTHS_FA[idx] : PAHLAVI_MONTHS[idx];
}

export function isoToPahlaviString(isoDate: string, lang: LangCode = 'en'): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const [py, pm, pd] = gregorianToPahlavi(y, m, d);
  const mName = getPahlaviMonthName(pm, lang);
  return `${pd} ${mName} ${py}`;
}
