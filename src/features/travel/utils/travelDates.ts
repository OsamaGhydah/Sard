// dd/mm/yyyy helpers for the travel journey.

export const parseDate = (s?: string): Date | null => {
  const m = s?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return isNaN(d.getTime()) ? null : d;
};

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
export const formatDate = (d: Date) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

export const addDays = (d: Date, days: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
};

export const addMonths = (d: Date, months: number) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + months);
  return r;
};

// Days covered, both ends included (20/12 -> 03/01 = 15 days).
// null when a date is missing or the return is before the departure.
export const tripDays = (depart?: string, ret?: string): number | null => {
  const a = parseDate(depart);
  const b = parseDate(ret);
  if (!a || !b || b < a) return null;
  return Math.round((b.getTime() - a.getTime()) / 86400000) + 1;
};

export const ageOn = (birth?: string, on: Date = new Date()): number | null => {
  const b = parseDate(birth);
  if (!b) return null;
  let age = on.getFullYear() - b.getFullYear();
  const m = on.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < b.getDate())) age--;
  return age;
};

// Past the end of that day.
export const isPast = (s?: string) => {
  const d = parseDate(s);
  return !!d && addDays(d, 1) <= new Date();
};
