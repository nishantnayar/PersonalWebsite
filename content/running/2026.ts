import { label, yearStats, type RunningYear } from "@/lib/running";
import { runs } from "./runs";

// Numbers in the text are worked out from runs.ts, so adding a run updates them.
// Hours, records and race times are typed in from Strava.
const s = yearStats(2026, runs[2026]);
const last = yearStats(2025, runs[2025]);
const early = s.between("01-01", "10-31");
const late = s.between("11-01", "12-31");
const fall = s.between("08-01", "12-31");
const lastFall = last.between("08-01", "12-31");

export const year2026: RunningYear = {
  year: 2026,
  headline: "The year running stuck",
  summary:
    "My fastest run came in May. What lasted started in late July, at a slower pace, and I have not missed a week since.",
  through: "December 26",
  chapters: [
    {
      title: `${s.miles.toFixed(0)} miles, one run at a time`,
      body: `Every bar is a run. There are ${s.runs} of them, and 74 hours on the move. The numbered ones are races.`,
      view: {
        from: "2026-01-01",
        to: "2027-01-01",
        races: true,
        says: "Every run of 2026, one bar each, with a gap from early June to late July.",
      },
    },
    {
      title: "Spring peaked on one evening",
      body: "On May 14 I ran my fastest mile, 8:50, and my fastest 5K, 32:50. My best in 2025 had been 11:09 and 35:48.",
      note: "The GPS jumped during the third mile, so the true times may be a little slower.",
      view: {
        from: "2026-01-01",
        to: "2026-06-10",
        only: ["2026-05-14"],
        says: "Runs from January to early June, with the May 14 run highlighted.",
      },
    },
    {
      title: "Three weeks later, I stopped",
      body: `From early June to late July I went ${s.gapDays} days without a run.`,
      view: {
        from: "2026-05-01",
        to: "2026-09-01",
        gap: true,
        says: "Runs from May to August, with a long empty stretch in June and July.",
      },
    },
    {
      title: "Every week since has had a run",
      body: `That makes ${s.streak} weeks in a row. I am still slower than I was in spring.`,
      view: {
        from: "2026-07-20",
        to: "2027-01-01",
        streak: true,
        says: "Runs since late July, with a dot for every week that had one.",
      },
    },
    {
      title: "In November, I moved outside",
      body: `${late.outdoor} of ${late.runs} runs since November 1 were outdoors. Before that it was ${early.outdoor} of ${early.runs}.`,
      view: {
        from: "2026-09-15",
        to: "2027-01-01",
        only: "outdoor",
        says: "Runs since mid September. Outdoor runs take over from November.",
      },
    },
    {
      title: "It added up to twice last fall",
      body: `From August through December I ran ${fall.miles.toFixed(0)} miles, against ${lastFall.miles.toFixed(0)} in the same months of 2025.`,
      view: {
        from: "2026-08-01",
        to: "2027-01-01",
        compare: true,
        says: "Runs from August to December, with 2026 above the line and 2025 below it.",
      },
    },
  ],
  races: [
    { date: "2026-03-22", name: "Shamrock Run", miles: "5.23", time: "1:17:54" },
    { date: "2026-10-18", name: "Naperville 5K", miles: "3.15", time: "37:26" },
    { date: "2026-11-26", name: "Turkey Trot", miles: "3.05", time: "37:14" },
  ],
  racesNote:
    "Times are start to stop on my watch. The Shamrock Run recording includes about 12 minutes of standing still.",
  facts: [
    { label: "Longest run", value: `${s.longest.miles.toFixed(2)} miles on ${label(s.longest.day)}` },
    {
      label: "Biggest week",
      value: `${s.topWeek.miles.toFixed(1)} miles, ${label(s.topWeek.from)} to ${label(s.topWeek.from + 6)}`,
    },
    { label: "Favorite day", value: `Saturday, with ${s.saturdays} runs` },
  ],
};
