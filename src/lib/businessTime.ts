// The business's wall clock, so "now" and "today" never depend on the
// visitor's browser time zone. Returns a naive local Date whose components
// are the business's current date and time; it compares correctly with the
// slot Dates built from a booking date + start time.
export const DEFAULT_TIME_ZONE = 'America/New_York';

export function businessNow(timeZone?: string | null): Date {
  const now = new Date();
  for (const zone of [timeZone || DEFAULT_TIME_ZONE, DEFAULT_TIME_ZONE]) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).formatToParts(now);
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
      return new Date(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    } catch {
      // Invalid time zone: fall back to the default.
    }
  }
  return now;
}
