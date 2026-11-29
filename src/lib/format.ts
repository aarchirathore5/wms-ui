/**
 * Formatting with the platform's Intl APIs: locale-aware and no date library needed.
 */
// Compact and 24-hour ("Nov 28, 2026, 08:37"), so timestamps stay on one line in tables.
const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const numberFormat = new Intl.NumberFormat();
const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto', style: 'short' });
const dayLabelFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

const UNITS: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number]> = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
  ['second', 1],
];

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeFormat.format(new Date(iso)) : '—';
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** "5 sec. ago", "3 hr. ago", "yesterday". */
export function formatRelative(value: string | Date, now: number = Date.now()): string {
  const seconds = Math.round((new Date(value).getTime() - now) / 1000);
  if (Math.abs(seconds) < 5) return 'just now';
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === 'second') {
      return relativeFormat.format(Math.round(seconds / size), unit);
    }
  }
  return 'just now';
}

/** Compact elapsed time such as "3 d 4 h" or "25 min" (e.g. how long a pallet has been stored). */
export function formatDuration(fromIso: string, now: number = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(fromIso).getTime()) / 60_000));
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  if (days > 0) return hours > 0 ? `${days} d ${hours} h` : `${days} d`;
  if (hours > 0) return `${hours} h ${minutes % 60} min`;
  return `${minutes} min`;
}

/**
 * Label for an API calendar date ("2026-11-23" -> "Mon, 23 Nov").
 *
 * `new Date("2026-11-23")` would be parsed as *UTC* midnight and shown as the
 * previous day in timezones west of UTC, so the parts are parsed explicitly.
 */
export function formatDayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return dayLabelFormat.format(new Date(year, month - 1, day));
}

/**
 * The UTC offset an API timestamp was written in ("…T23:59:59+05:30" -> "UTC+05:30").
 *
 * The API writes timestamps in the warehouse time zone, so this tells the viewer which
 * zone defines "end of day" for the occupancy history, wherever they are.
 */
export function utcOffsetLabel(iso: string): string | null {
  if (iso.endsWith('Z')) return 'UTC';
  const offset = /([+-]\d{2}:\d{2})$/.exec(iso)?.[1];
  if (!offset) return null;
  return offset === '+00:00' ? 'UTC' : `UTC${offset}`;
}
