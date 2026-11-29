export const DEFAULT_STALE_THRESHOLD_MS = 30 * 60 * 1000;

/** Calendar date in the device's local timezone: YYYY-MM-DD. */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** A donor excluded today must not reappear today, but may reappear tomorrow. */
export function hasExclusionExpired(
  excludedOn: string,
  now: Date = new Date(),
): boolean {
  return excludedOn < getLocalDateKey(now);
}

function parseTimestamp(iso: string | null): number | null {
  if (!iso) {
    return null;
  }
  const value = Date.parse(iso);
  return Number.isFinite(value) ? value : null;
}

function describeElapsed(elapsedMs: number): string {
  const seconds = Math.max(0, Math.floor(elapsedMs / 1000));
  if (seconds < 60) {
    return 'just now';
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days} d ago`;
}

/** Honest freshness label — never claims the donor is currently at a place. */
export function formatLocationFreshness(
  iso: string | null,
  nowMs: number = Date.now(),
): string {
  const timestamp = parseTimestamp(iso);
  if (timestamp === null) {
    return 'Location time unknown';
  }
  const elapsedMs = Math.max(0, nowMs - timestamp);
  const elapsed = describeElapsed(elapsedMs);
  return elapsedMs < 5 * 60 * 1000
    ? `Recently shared (${elapsed})`
    : `Last shared ${elapsed}`;
}

export function isStaleLocation(
  iso: string | null,
  thresholdMs: number = DEFAULT_STALE_THRESHOLD_MS,
  nowMs: number = Date.now(),
): boolean {
  const timestamp = parseTimestamp(iso);
  if (timestamp === null) {
    return true;
  }
  return nowMs - timestamp > thresholdMs;
}

export function formatTimestamp(iso: string | null): string {
  const timestamp = parseTimestamp(iso);
  if (timestamp === null) {
    return 'Unknown time';
  }
  try {
    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString();
  }
}
