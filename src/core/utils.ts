import { LangCode, Note } from './types';
import { isoToPahlaviString } from './pahlaviCalendar';
import { t } from '../assets/lang';

export function today(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateISO(d);
}

export function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isValidIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateStr: string, n: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return formatDateISO(d);
}

export function lastYearDate(): string {
  const d = new Date();
  const targetYear = d.getFullYear() - 1;
  const month = d.getMonth();
  let day = d.getDate();
  if (month === 1 && day === 29) {
    day = 28;
  }
  return formatDateISO(new Date(targetYear, month, day));
}

const LANG_LOCALES: Record<LangCode, string> = {
  en: 'en-US',
  fa: 'en-US',
  de: 'de-DE',
  ko: 'ko-KR',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ar: 'ar-EG-u-ca-gregory',
};

export function friendlyDate(dateStr: string, usePahlavi = false, lang: LangCode = 'en'): string {
  if (!dateStr) return '';
  if (dateStr === today()) return t(lang, 'today');
  if (dateStr === yesterday()) return t(lang, 'yesterday');
  if (usePahlavi) return isoToPahlaviString(dateStr, lang);
  const d = parseDate(dateStr);
  return d.toLocaleDateString(LANG_LOCALES[lang] || 'en-US', {
    calendar: 'gregory',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function monthName(m: number, lang: LangCode = 'en'): string {
  return new Date(2000, m - 1, 1).toLocaleDateString(LANG_LOCALES[lang] || 'en-US', {
    calendar: 'gregory',
    month: 'long',
  });
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function dayOfWeekIso(year: number, month: number, day: number): number {
  const jsDay = new Date(year, month - 1, day).getDay();
  return (jsDay + 6) % 7;
}

/**
 * Computes active consecutive writing streak (in days).
 * If today has an entry, counts backwards from today; otherwise checks from yesterday
 * so an ongoing streak is preserved until the end of today.
 */
export function calculateStreak(notes: Note[], referenceDate = new Date()): number {
  const normalDates = new Set(notes.filter((n) => n.note_type === 'normal').map((n) => n.date));
  if (normalDates.size === 0) return 0;

  const check = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  if (!normalDates.has(formatDateISO(check))) {
    check.setDate(check.getDate() - 1);
    if (!normalDates.has(formatDateISO(check))) {
      return 0;
    }
  }

  let streak = 0;
  while (streak <= 3650) {
    const iso = formatDateISO(check);
    if (normalDates.has(iso)) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getGapDates(notes: Note[], maxGaps = 90): string[] {
  const normalDates = new Set(notes.filter((n) => n.note_type === 'normal').map((n) => n.date));
  if (normalDates.size === 0) return [];
  const sorted = Array.from(normalDates).sort();
  const earliest = parseDate(sorted[0]);
  const yest = parseDate(yesterday());
  const gaps: string[] = [];
  const cur = new Date(earliest.getTime());
  while (cur <= yest) {
    const iso = formatDateISO(cur);
    if (!normalDates.has(iso)) {
      gaps.push(iso);
      if (gaps.length >= maxGaps) break;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return gaps;
}

export function generateNoteId(): string {
  const d = new Date();
  const stamp =
    String(d.getFullYear()) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0') +
    '-' +
    String(d.getHours()).padStart(2, '0') +
    String(d.getMinutes()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0');
  return `${stamp}-${rand}`;
}

export function countWords(text: string): number {
  const matches = text.trim().match(/\S+/g);
  return matches ? matches.length : 0;
}

export function dailyQuote(quotes: string[]): string {
  if (!quotes.length) return '';
  const d = new Date();
  const daysSinceEpoch = Math.floor(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
  );
  const idx = ((daysSinceEpoch % quotes.length) + quotes.length) % quotes.length;
  return quotes[idx];
}

// djb2 32-bit unsigned hash matching desktop core/utils.py
export function hashPassword(password: string): number {
  let h = 5381;
  for (let i = 0; i < password.length; i++) {
    h = (((h << 5) + h + password.charCodeAt(i)) >>> 0);
  }
  return h;
}

/**
 * Lossless UTF-8 byte-level XOR cipher so non-Latin scripts (Farsi, Arabic,
 * Korean, Chinese, Japanese, German umlauts, emoji) never suffer UTF-16
 * lone-surrogate corruption during encoding/decoding.
 */
export function xorCipher(text: string, password: string): string {
  const data = new TextEncoder().encode(text);
  if (!password) {
    return Array.from(data)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const key = new TextEncoder().encode(password);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % key.length];
  }
  return Array.from(out)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function xorDecipher(hexStr: string, password: string): string {
  try {
    const clean = hexStr.trim().replace(/\s+/g, '');
    if (clean.length % 2 !== 0) return '';
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    if (!password) return new TextDecoder().decode(bytes);
    const key = new TextEncoder().encode(password);
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      out[i] = bytes[i] ^ key[i % key.length];
    }
    return new TextDecoder().decode(out);
  } catch {
    return '';
  }
}

export function detectMediaType(filename: string): 'image' | 'audio' | 'video' | 'file' {
  const dot = filename.lastIndexOf('.');
  if (dot === -1) return 'file';
  const ext = filename.slice(dot).toLowerCase();
  if (['.png', '.jpg', '.jpeg', '.bmp', '.gif', '.webp', '.ico', '.svg'].includes(ext)) return 'image';
  if (['.mp3', '.wav', '.ogg', '.flac', '.aac', '.wma', '.m4a'].includes(ext)) return 'audio';
  if (['.mp4', '.avi', '.mkv', '.mov', '.wmv', '.webm'].includes(ext)) return 'video';
  return 'file';
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
