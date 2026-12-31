import { label, yearStats, type RunningYear } from "@/lib/running";
import { runs } from "./runs";

// Numbers in the text are worked out from runs.ts, so adding a run updates them.
// Hours, records and race times are typed in from Strava.
const s = yearStats(2026, runs[2026]);
const last = yearStats(2025, runs[2025]);
const april = s.between("04-01", "04-30");
const early = s.between("01-01", "10-31");
const late = s.between("11-01", "12-31");
const fall = s.between("08-01", "12-31");
const lastFall = last.between("08-01", "12-31");

export const year2026: RunningYear = {
  year: 2026,
  headline: "The year I slowed down and enjoyed it",
  summary:
    "I started running to make a meaningful change in my lifestyle. I spent the spring of 2026 chasing a faster time. Then I found a better target.",
  photo: {
    src: "/images/shamrock-shuffle-2026.jpg",
    width: 800,
    height: 882,
    alt: "Nishant in a green Shamrock Shuffle shirt and hat, holding up his finisher medal.",
    caption: "After the Shamrock Shuffle in March",
  },
  turn: "2026-07-26",
  through: "December 30",
  chapters: [
    {
      title: `${s.miles.toFixed(0)} miles, one week at a time`,
      body: `Every bar is a week, and together they hold ${s.runs} runs. The numbers mark races. The gap in the middle is where the story changes.`,
      view: {
        from: "2026-01-01",
        to: "2027-01-01",
        weekly: true,
        races: true,
        says: "Miles for each week of 2026, with a gap from early June to late July.",
      },
    },
    {
      title: "In spring, I chased a time",
      body: `The day after the Shamrock Shuffle in March, I was already asking how to get faster. I ran ${april.runs} times in April. On May 14 I got what I was after: my fastest mile, 8:50, and my fastest 5K, 32:50.`,
      note: "The GPS jumped during the third mile, so the true times may be a little slower.",
      view: {
        from: "2026-03-16",
        to: "2026-06-08",
        only: ["2026-05-14"],
        says: "Runs from mid March to early June, with the May 14 run highlighted.",
      },
    },
    {
      title: "Three weeks later, I stopped",
      body: `I went ${s.gapDays} days without a run. I spent that time looking at what was going wrong, and what I could do better.`,
      view: {
        from: "2026-05-11",
        to: "2026-08-17",
        weekly: true,
        gap: true,
        says: "Miles for each week from mid May to mid August, with 52 days without a run in June and July.",
      },
    },
    {
      title: "I came back with a different target",
      body: `Consistency was the key. Not speed, and not a personal record. I have run every week since, ${s.streak} in a row. I am slower than I was in spring. Somewhere along the way, I started enjoying it.`,
      view: {
        from: "2026-07-20",
        to: "2027-01-01",
        weekly: true,
        streak: true,
        says: "Miles for each week since late July, without a week missed.",
      },
    },
    {
      title: "Showing up added up",
      body: `From August through December I ran ${fall.miles.toFixed(0)} miles, about twice the ${lastFall.miles.toFixed(0)} I ran in the same months of 2025. In November I also moved outside: ${late.outdoor} of ${late.runs} runs since then, against ${early.outdoor} of ${early.runs} before.`,
      view: {
        from: "2026-08-01",
        to: "2027-01-01",
        weekly: true,
        compare: true,
        says: "Miles for each week from August to December, with 2026 above the line and 2025 below it.",
      },
    },
    {
      title: "The run I remember",
      body: "It is not the fast one in May. It is the Turkey Trot on Thanksgiving morning. I was more than four minutes slower than my best 5K. I felt better after it than before, and not completely drained.",
      view: {
        from: "2026-11-01",
        to: "2027-01-01",
        only: ["2026-11-26"],
        medal: true,
        says: "Runs in November and December, with the Turkey Trot on November 26 highlighted.",
      },
    },
  ],
  races: [
    {
      date: "2026-03-22",
      name: "Shamrock Shuffle",
      miles: "5.23",
      time: "1:17:54",
      medals: [
        { src: "/images/medal-2026-shamrock-shuffle.webp", width: 358, height: 438, alt: "Silver Shamrock Shuffle medal on a green ribbon." },
      ],
    },
    {
      date: "2026-10-18",
      name: "Naperville 5K",
      miles: "3.15",
      time: "37:26",
      note: "The gold one is a legacy medal, for running it in both 2025 and 2026.",
      medals: [
        { src: "/images/medal-2026-naperville-5k.webp", width: 306, height: 381, alt: "Red and silver Naperville 5K medal on a maroon ribbon." },
        { src: "/images/medal-2026-naperville-legacy.webp", width: 296, height: 381, alt: "Gold Naperville legacy medal on a light green ribbon." },
      ],
    },
    {
      date: "2026-11-26",
      name: "Turkey Trot",
      miles: "3.05",
      time: "37:14",
      medals: [
        { src: "/images/medal-2026-turkey-day-5k.webp", width: 493, height: 570, alt: "Turkey Day 5K medal with a running cartoon turkey, on a red ribbon." },
      ],
    },
  ],
  racesNote:
    "Times are start to stop on my watch. The Shamrock Shuffle recording includes about 12 minutes of standing still.",
  facts: [
    { label: "Longest run", value: `${s.longest.miles.toFixed(2)} miles on ${label(s.longest.day)}` },
    {
      label: "Biggest week",
      value: `${s.topWeek.miles.toFixed(1)} miles, ${label(s.topWeek.from)} to ${label(s.topWeek.from + 6)}`,
    },
    { label: "Favorite day", value: `Saturday, with ${s.saturdays} runs` },
  ],
};
