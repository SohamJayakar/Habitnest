import { TODAY, START, day, key, weekday } from './dates.js';

export const COLORS = { coral: '#fa6e45', amber: '#fcc843', lime: '#b9ee45', mint: '#3ddfa5', sky: '#4cb7fb', violet: '#9d87ff', pink: '#fb6a9b', sand: '#e6d8b8' };
const ALL = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [0, 1, 2, 3, 4];

export function seed() {
  const make = (id, name, icon, color, days, time, type, goal, unit, chance) =>
    ({ id, name, icon, color, days, time, type, goal, unit, chance, since: key(START), log: {} });
  const habits = [
    make('wake', 'Up by 6:30', 'sunrise', 'amber', WEEKDAYS, 'Morning', 'yes', 1, '', 0.86),
    make('med', 'Meditate', 'brain', 'violet', ALL, 'Morning', 'min', 10, 'min', 0.86),
    make('move', 'Move 30 minutes', 'activity', 'coral', [0, 1, 2, 3, 4, 5], 'Morning', 'min', 30, 'min', 0.8),
    make('lang', 'Spanish lesson', 'languages', 'pink', WEEKDAYS, 'Afternoon', 'yes', 1, '', 0.8),
    make('read', 'Read 20 pages', 'book-open', 'lime', ALL, 'Evening', 'yes', 1, '', 0.74),
    make('journal', 'Journal', 'pen-line', 'mint', ALL, 'Evening', 'yes', 1, '', 0.6),
    make('water', 'Drink water', 'droplets', 'sky', ALL, 'Any time', 'count', 8, 'glasses', 0.72),
    make('run', 'Long run', 'mountain', 'sand', [5], 'Morning', 'yes', 1, '', 0.75),
  ];
  let s = 7;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const runs = { wake: 13, med: 24, move: 10, lang: 17, read: 41, journal: 8, water: 8, run: 6 };
  for (const h of habits) {
    let past = 0;
    for (let d = day(TODAY, -1); d >= START; d = day(d, -1)) {
      if (!h.days.includes(weekday(d))) continue;
      past++;
      const age = (TODAY - d) / 864e5 / 400;
      const done = past <= runs[h.id] ? true : past === runs[h.id] + 1 ? false : random() < h.chance + 0.14 - age * 0.3;
      if (done) h.log[key(d)] = h.goal;
    }
  }
  const t = key(TODAY);
  for (const h of habits) {
    if (['wake', 'med', 'move', 'lang'].includes(h.id) && h.days.includes(weekday(TODAY))) h.log[t] = h.goal;
  }
  habits[6].log[t] = 6;
  return { habits, accent: 'lime' };
}

export const valueOn = (h, d) => h.log[key(d)] || 0;
export const isDone = (h, d) => valueOn(h, d) >= h.goal;
export const isDue = (h, d) => h.days.includes(weekday(d)) && key(d) >= h.since && d <= TODAY;
export const dueOn = (habits, d) => habits.filter((h) => isDue(h, d));
export const isPerfect = (habits, d) => {
  const list = dueOn(habits, d);
  return list.length > 0 && list.every((h) => isDone(h, d));
};

export function streakOf(h) {
  let n = 0;
  for (let d = TODAY; key(d) >= h.since; d = day(d, -1)) {
    if (!h.days.includes(weekday(d))) continue;
    if (isDone(h, d)) n++;
    else if (key(d) !== key(TODAY)) break;
  }
  return n;
}

export function longestStreak(h) {
  let n = 0;
  let best = 0;
  for (let d = START; d <= TODAY; d = day(d, 1)) {
    if (!isDue(h, d)) continue;
    n = isDone(h, d) ? n + 1 : 0;
    best = Math.max(best, n);
  }
  return best;
}

export function perfectRun(habits) {
  let n = 0;
  for (let d = TODAY; d >= START; d = day(d, -1)) {
    if (isPerfect(habits, d)) n++;
    else if (key(d) !== key(TODAY)) break;
  }
  return n;
}

export function perfectCount(habits) {
  let n = 0;
  for (let d = START; d <= TODAY; d = day(d, 1)) if (isPerfect(habits, d)) n++;
  return n;
}

export function range(habits, from, to) {
  let done = 0;
  let total = 0;
  for (let d = from; d <= to; d = day(d, 1)) {
    for (const h of habits) {
      if (!isDue(h, d)) continue;
      total++;
      if (isDone(h, d)) done++;
    }
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

export const checkins = (habits) =>
  habits.reduce((sum, h) => sum + Object.values(h.log).filter((v) => v >= h.goal).length, 0);

export function daysLabel(days) {
  const k = days.join('');
  if (days.length === 7) return 'Every day';
  if (k === '01234') return 'Weekdays';
  if (k === '56') return 'Weekends';
  if (k === '012345') return 'Mon to Sat';
  return days.map((i) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]).join(' ');
}
