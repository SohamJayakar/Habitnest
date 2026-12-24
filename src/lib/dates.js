export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const day = (d, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
export const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = (k) => new Date(`${k}T12:00:00`);
export const weekday = (d) => (d.getDay() + 6) % 7; // Monday = 0
export const short = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

export const TODAY = day(new Date());
export const YEAR = TODAY.getFullYear();
export const START = new Date(YEAR - 1, 10, 1, 12);

export function weekOffset(d) {
  return Math.round((day(d, -weekday(d)) - day(TODAY, -weekday(TODAY))) / 6048e5);
}

export function isoWeek(d) {
  const thu = day(d, 3 - weekday(d));
  return Math.ceil(((thu - new Date(thu.getFullYear(), 0, 1, 12)) / 864e5 + 1) / 7);
}
