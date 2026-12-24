import type { WordType } from '@/domain/entities/word.entity';

const MONTH_NAMES_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

export function formatDateId(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '-';

  const day = d.getDate();
  const month = MONTH_NAMES_ID[d.getMonth()];
  const year = d.getFullYear();

  return `${day} ${month} ${year}`;
}

/** Form acara Sambas memakai WIB, termasuk ketika jam dikosongkan. */
export function eventTimeToIso(date: string, time: string): string | null {
  if (!date) return null;
  const hm = time.trim() || '00:00';
  const instant = new Date(`${date}T${hm}:00+07:00`);
  return Number.isNaN(instant.getTime()) ? null : instant.toISOString();
}

/** Tanggal + jam WIB, mis. "5 Okt 2026, 09.30". Jam 00.00 disembunyikan (all-day). */
export function formatDateTimeId(
  dateInput: string | Date | null | undefined,
): string {
  if (!dateInput) return '-';
  const d = typeof dateInput === 'string'
    ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateInput) ? `${dateInput}T00:00:00+07:00` : dateInput)
    : dateInput;
  if (isNaN(d.getTime())) return '-';
  // WIB selalu UTC+7. Getter UTC menghindari perbedaan zona server dan browser.
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const day = wib.getUTCDate();
  const month = MONTH_NAMES_ID[wib.getUTCMonth()];
  const year = wib.getUTCFullYear();
  if (wib.getUTCHours() === 0 && wib.getUTCMinutes() === 0) {
    return `${day} ${month} ${year}`;
  }
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}.${mm}`;
}

export function formatWordType(type: WordType): string {
  switch (type) {
    case 'word':
      return 'Kata';
    case 'idiom':
      return 'Idiom';
    case 'peribahasa':
      return 'Peribahasa';
    case 'ungkapan':
      return 'Ungkapan';
    default:
      return type;
  }
}

export function formatWordClass(code?: string | null, name?: string | null): string {
  if (!code && !name) return '-';
  if (code && name) return `${code} (${name})`;
  return code ?? name ?? '-';
}
