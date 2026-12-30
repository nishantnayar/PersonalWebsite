// Types and arithmetic for the /running pages. Dates are handled in UTC so a
// reader's time zone never moves a run to another day.

export type Run = [monthDay: string, miles: number, place: "in" | "out"];

export type Race = { date: string; name: string; miles: string; time: string; note?: string; medals?: Photo[] };

// What one chapter shows of the shared chart.
export type ChapterView = {
  from: string; // first day shown, "YYYY-MM-DD"
  to: string; // first day not shown
  says: string; // the chart in words, for screen readers
  only?: "outdoor" | string[]; // runs that stand out: outdoor ones, or these dates
  races?: boolean; // number the races
  gap?: boolean; // shade the longest break
  weekly?: boolean; // one bar for each week instead of each run
  streak?: boolean; // count the weeks in the current streak
  compare?: boolean; // last year below the line; use with weekly
  medal?: boolean; // hang the race medal over the run that stands out
};

export type Chapter = { title: string; body: string; note?: string; view: ChapterView };

// The file goes in public/images.
export type Photo = { src: string; width: number; height: number; alt: string; caption?: string };

export type RunningYear = {
  year: number;
  headline: string;
  summary: string;
  photo?: Photo;
  turn?: string; // the day the story changes: runs from here on are green
  through?: string; // set while the year is unfinished
  chapters: Chapter[];
  races: Race[];
  racesNote?: string;
  facts: { label: string; value: string }[];
};

export const DAY = 864e5;
export const toDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;
export const toIso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
export const label = (day: number) =>
  new Date(day * DAY).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
// Weeks start on Monday. Day 0 (January 1, 1970) was a Thursday.
export const weekOf = (day: number) => Math.floor((day + 3) / 7);
export const weekStart = (week: number) => week * 7 - 3;

// Miles and number of runs for each week that has one, oldest first.
export function byWeek(rows: { day: number; miles: number }[]) {
  const weeks = new Map<number, { week: number; miles: number; runs: number }>();
  rows.forEach((r) => {
    const w = weeks.get(weekOf(r.day)) ?? { week: weekOf(r.day), miles: 0, runs: 0 };
    w.miles += r.miles;
    w.runs += 1;
    weeks.set(w.week, w);
  });
  return [...weeks.values()].sort((a, b) => a.week - b.week);
}

export function yearStats(year: number, runs: Run[]) {
  const list = runs.map(([md, miles, place]) => ({ day: toDay(`${year}-${md}`), miles, place }));
  const sum = (rows: typeof list) => rows.reduce((t, r) => t + r.miles, 0);

  const weeks = new Map<number, number>();
  list.forEach((r) => weeks.set(weekOf(r.day), (weeks.get(weekOf(r.day)) ?? 0) + r.miles));
  const lastWeek = Math.max(...weeks.keys());
  let streak = 0;
  while (weeks.has(lastWeek - streak)) streak++;
  const [topWeek, topMiles] = [...weeks].sort((a, b) => b[1] - a[1])[0];

  const days = [...new Set(list.map((r) => r.day))].sort((a, b) => a - b);
  let gapDays = 0;
  let gapFrom = days[0];
  days.forEach((d, i) => {
    if (i && d - days[i - 1] - 1 > gapDays) {
      gapDays = d - days[i - 1] - 1;
      gapFrom = days[i - 1] + 1;
    }
  });
  const longest = [...list].sort((a, b) => b.miles - a.miles)[0];

  return {
    runs: list.length,
    miles: sum(list),
    streak,
    lastWeek,
    gapDays,
    gapFrom,
    longest,
    topWeek: { from: weekStart(topWeek), miles: topMiles },
    saturdays: list.filter((r) => new Date(r.day * DAY).getUTCDay() === 6).length,
    // Runs, miles and outdoor runs from one month-day up to another, both "MM-DD".
    between(from: string, to: string) {
      const rows = list.filter((r) => r.day >= toDay(`${year}-${from}`) && r.day <= toDay(`${year}-${to}`));
      return { runs: rows.length, miles: sum(rows), outdoor: rows.filter((r) => r.place === "out").length };
    },
  };
}
