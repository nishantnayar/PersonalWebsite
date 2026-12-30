import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { runningYears, runs } from "@/content/running";
import { byWeek, toDay, weekStart, yearStats } from "@/lib/running";

const description = `Running, one year at a time, by ${profile.name}.`;

export const metadata: Metadata = {
  title: "Running",
  description,
  alternates: { canonical: "/running" },
  openGraph: { title: `Running | ${profile.name}`, description, url: "/running", type: "website" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const weeksOf = (year: number) => byWeek(runs[year].map(([md, miles]) => ({ day: toDay(`${year}-${md}`), miles })));
// One scale for every year, so the charts can be compared.
const scale = 100 / Math.max(...runningYears.flatMap((y) => weeksOf(y.year).map((k) => k.miles)));

export default function RunningPage() {
  return (
    <div className="ind-page">
      <div className="run-wrap">
        <header className="run-head">
          <h1 className="ind-heading">Running, one year at a time</h1>
          <p>I started running to make a meaningful change in my lifestyle. I add a chapter here at the end of each year.</p>
        </header>
        {runningYears.map((y) => {
          const stats = yearStats(y.year, runs[y.year]);
          const start = toDay(`${y.year}-01-01`);
          return (
            <Link key={y.year} href={`/running/${y.year}`} className="run-year">
              <span className="ind-heading run-year-number">{y.year}</span>
              <span className="ind-heading run-year-headline">{y.headline}</span>
              <span className="run-year-total">{stats.miles.toFixed(0)} miles over {stats.runs} runs</span>
              <svg viewBox="0 0 365 100" preserveAspectRatio="none" aria-hidden="true">
                {weeksOf(y.year).map(({ week, miles }) => {
                  const left = Math.max(0, weekStart(week) - start + 0.6);
                  return (
                    <rect
                      key={week}
                      className={y.turn && weekStart(week) + 6 >= toDay(y.turn) ? "run-after" : "run-before"}
                      x={left}
                      width={Math.min(365, weekStart(week) - start + 6.4) - left}
                      y={100 - miles * scale}
                      height={miles * scale}
                    />
                  );
                })}
              </svg>
              <span className="run-year-months" aria-hidden="true">
                {MONTHS.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
