export const HOUR = 3600000;
export const DAY = HOUR * 24;
// Group the profile calendar and XP-day milestones in Cambodia time.
const zone = 7 * HOUR;
export function bounds(asOf: number) {
  const local = new Date(asOf + zone);
  const today =
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) -
    zone;
  const week = today - ((local.getUTCDay() + 6) % 7) * DAY;
  return { asOf, start: asOf - DAY, today, week, monday: week - 84 * DAY };
}
export type Bucket = {
  at: number;
  xp: number;
  lessons: number;
  missions: number;
  actions: number;
};
export type ActivitySeries = {
  asOf: number;
  days: Bucket[];
  hours: Bucket[];
  xpDays: number;
  dailyPeak: number;
};
export type Aggregate = {
  kind: string;
  slot: number;
  xp: number;
  lessons: number;
  missions: number;
  actions: number;
};
export function activitySeries(
  asOf: number,
  rows: Aggregate[] = [],
): ActivitySeries {
  const { start, monday, today } = bounds(asOf);
  const empty = (at: number) => ({
    at,
    xp: 0,
    lessons: 0,
    missions: 0,
    actions: 0,
  });
  const days = Array.from({ length: 1 + (today - monday) / DAY }, (_, i) =>
    empty(monday + i * DAY),
  );
  const hours = Array.from({ length: 24 }, (_, i) => empty(start + i * HOUR));
  let xpDays = 0,
    dailyPeak = 0;
  for (const row of rows) {
    if (row.kind === "lifetime") {
      xpDays = Number(row.slot);
      dailyPeak = Number(row.xp);
      continue;
    }
    const bucket = (row.kind === "hour" ? hours : days)[Number(row.slot)];
    if (!bucket) continue;
    bucket.xp += Number(row.xp);
    bucket.lessons += Number(row.lessons);
    bucket.missions += Number(row.missions);
    bucket.actions += Number(row.actions);
  }
  return { asOf, days, hours, xpDays, dailyPeak };
}
export function clock(at: number) {
  return new Date(at + zone).toISOString().slice(11, 16);
}
export function describeTime(at: number, hourly: boolean) {
  const label = new Date(at + zone).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return hourly ? label + " · " + clock(at) + "–" + clock(at + HOUR) : label;
}
export function totals(buckets: Bucket[]) {
  return buckets.reduce(
    (s, b) => ({
      xp: s.xp + b.xp,
      lessons: s.lessons + b.lessons,
      missions: s.missions + b.missions,
      actions: s.actions + b.actions,
    }),
    { xp: 0, lessons: 0, missions: 0, actions: 0 },
  );
}
