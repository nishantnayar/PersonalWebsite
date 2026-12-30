import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { runningYears, runs } from "@/content/running";
import { toDay, yearStats } from "@/lib/running";

const description = `Running, one year at a time, by ${profile.name}.`;

export const metadata: Metadata = {
  title: "Running",
  description,
  alternates: { canonical: "/running" },
  openGraph: { title: `Running | ${profile.name}`, description, url: "/running", type: "website" },
};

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
              <span className="run-year-text">
                <span className="ind-heading">{y.headline}</span>
                <span>{stats.miles.toFixed(0)} miles over {stats.runs} runs</span>
              </span>
              <svg viewBox="0 0 366 56" preserveAspectRatio="none" aria-hidden="true">
                {runs[y.year].map(([md, miles], i) => (
                  <rect key={i} className={y.turn && `${y.year}-${md}` >= y.turn ? "run-after" : "run-before"} x={toDay(`${y.year}-${md}`) - start} width={1.4} y={56 - miles * 8} height={miles * 8} />
                ))}
              </svg>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
