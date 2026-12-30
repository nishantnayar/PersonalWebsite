"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { byWeek, DAY, label, toDay, weekOf, weekStart, yearStats, type Chapter, type Race, type Run } from "@/lib/running";

const LEFT = 20;
const TOP = 34;
const BOTTOM = 26;

type Props = { year: number; chapters: Chapter[]; races: Race[]; runs: Run[]; lastYear: Run[]; turn?: string };
type Bar = { key: string; day: number; real: number; miles: number; outdoor: boolean };

export default function RunningStory({ year, chapters, races, runs, lastYear, turn }: Props) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState({ w: 640, h: 300 });
  const [tip, setTip] = useState<{ x: number; top: number; lines: string[] } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const steps = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The open chapter is the last one whose top has passed a line low on the screen.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.63;
      const past = steps.current.filter((s) => s && s.getBoundingClientRect().top <= line).length;
      setActive(Math.max(0, past - 1));
    };
    const onScroll = () => {
      setTip(null);
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const view = chapters[active].view;
  const { w, h } = size;
  const stats = yearStats(year, runs);
  const from = toDay(view.from);
  const to = toDay(view.to);
  // A comparison shows whole weeks, but still counts only the days asked for.
  const first = view.compare ? weekStart(weekOf(from)) : from;
  const end = view.compare ? weekStart(weekOf(to - 1)) + 7 : to;
  const px = (w - LEFT - 2) / (end - first);
  // The tallest week holds about twice the miles of the longest run.
  const up = view.weekly ? 14 : 7;
  const ticks = view.weekly ? [12, 8, 4, -4, -8] : [6, 4, 2];
  const unit = (h - TOP - BOTTOM) / (view.compare ? up + 10 : up);
  const base = TOP + up * unit;
  const y = (miles: number) => base - miles * unit;
  const x = (day: number) => LEFT + (day - first) * px;
  const mid = (day: number) => x(day) + px / 2;
  const barWidth = Math.max(3, Math.min(14, px * 0.9));
  const seen = (day: number) => day >= from && day < to;

  const bars = (list: Run[], y0: number): Bar[] =>
    list.map(([md, miles, place], i) => ({
      key: `${y0}-${i}`,
      day: toDay(`${year}-${md}`),
      real: toDay(`${y0}-${md}`),
      miles,
      outdoor: place === "out",
    }));
  const now = bars(runs, year);
  const before = bars(lastYear, year - 1);
  const standsOut = (b: Bar) =>
    !view.only || (view.only === "outdoor" ? b.outdoor : view.only.some((d) => toDay(d) === b.day));

  // Grey-blue before the turning point, green after it. A darker shade picks runs out.
  const tone = (b: Bar) => {
    const after = Boolean(turn) && b.real >= toDay(turn as string);
    if (!view.only) return after ? "run-after" : "run-before";
    if (standsOut(b)) return after ? "run-after-strong" : "run-before-strong";
    return after ? "run-after-soft" : "run-before";
  };
  // Last year moves by 52 whole weeks, so each week sits under its match.
  const inView = (b: Bar) => !view.compare || seen(b.day);
  const weeksNow = byWeek(now.filter(inView));
  const weeksBefore = byWeek(before.filter(inView).map((b) => ({ day: b.real + 364, miles: b.miles })));
  const weekLeft = (week: number) => Math.max(LEFT, x(weekStart(week)) + px * 0.6);
  const weekWidth = (week: number) => Math.max(0, Math.min(w, x(weekStart(week) + 7) - px * 0.6) - weekLeft(week));
  const weekSeen = (week: number) => weekStart(week) + 6 >= from && weekStart(week) < to;
  const weekMiles = (day: number) => weeksNow.find((k) => k.week === weekOf(day))?.miles ?? 0;
  // The empty space on the chart: between whole weeks when the bars are weeks.
  const gapEnd = stats.gapFrom + stats.gapDays;
  const gapLeft = x(view.weekly ? weekStart(weekOf(stats.gapFrom - 1)) + 7 : stats.gapFrom);
  const gapWidth = x(view.weekly ? weekStart(weekOf(gapEnd)) : gapEnd) - gapLeft;
  const gapText = Math.min(30, gapWidth / 8);
  const medalRun = view.medal ? now.find(standsOut) : undefined;
  const medalRace = medalRun && races.find((r) => toDay(r.date) === medalRun.day);
  const medal = medalRace?.medals?.[0];
  const medalHeight = Math.min(160, y(4.5) - 4);

  const months = Array.from({ length: 12 }, (_, m) => {
    const a = Math.max(x(Date.UTC(year, m, 1) / DAY), LEFT);
    const b = Math.min(x(Date.UTC(year, m + 1, 1) / DAY), w);
    const name = new Date(Date.UTC(year, m, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
    return { name: b - a < 30 ? name[0] : name, center: (a + b) / 2, width: b - a, m };
  }).filter((m) => m.width >= (view.races ? 14 : 30));

  const fall = (list: Bar[]) => list.filter((b) => seen(b.day)).reduce((t, b) => t + b.miles, 0).toFixed(0);

  function point(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const below = Boolean(view.compare) && e.clientY - r.top > base;
    if (view.weekly) {
      const center = (k: { week: number }) => weekLeft(k.week) + weekWidth(k.week) / 2;
      const k = (below ? weeksBefore : weeksNow)
        .filter((v) => weekSeen(v.week))
        .sort((a, b) => Math.abs(center(a) - mx) - Math.abs(center(b) - mx))[0];
      if (!k) return setTip(null);
      const start = weekStart(k.week) - (below ? 364 : 0);
      return setTip({
        x: center(k),
        top: below ? base + 8 : Math.max(0, y(k.miles) - 56),
        lines: [`Week of ${label(start)}`, `${k.miles.toFixed(1)} miles, ${k.runs} ${k.runs === 1 ? "run" : "runs"}`],
      });
    }
    const near = now
      .filter((b) => seen(b.day))
      .sort((a, b) => Math.abs(mid(a.day) - mx) - Math.abs(mid(b.day) - mx))[0];
    if (!near) return setTip(null);
    setTip({
      x: mid(near.day),
      top: Math.max(0, y(near.miles) - 56),
      lines: [`${label(near.real)}, ${year}`, `${near.miles.toFixed(2)} miles, ${near.outdoor ? "outdoors" : "indoors"}`],
    });
  }

  return (
    <div className="run-body">
      <div className="run-stage">
        <div className="run-small">Miles per {view.weekly ? "week" : "run"}</div>
        <div className="run-chart" ref={box}>
          <svg
            role="img"
            aria-label={view.says}
            viewBox={`0 0 ${w} ${h}`}
            width="100%"
            height="100%"
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={() => setTip(null)}
          >
            {ticks.map((v) => (
              <g key={v} opacity={v > 0 || view.compare ? 1 : 0} className="run-fade">
                <line x1={LEFT} x2={w} y1={y(v)} y2={y(v)} className="run-grid" />
                <text x={0} y={y(v) + 4} className="run-label">{Math.abs(v)}</text>
              </g>
            ))}
            {weeksBefore.map((k) => (
              <rect
                key={`b${k.week}`}
                className="run-bar run-before"
                x={weekLeft(k.week)}
                width={weekWidth(k.week)}
                y={base}
                height={view.compare ? k.miles * unit : 0}
                opacity={view.compare && weekSeen(k.week) ? 1 : 0}
              />
            ))}
            {weeksNow.map((k) => (
              <rect
                key={`w${k.week}`}
                className={`run-bar ${turn && weekStart(k.week) + 6 >= toDay(turn) ? "run-after" : "run-before"}`}
                x={weekLeft(k.week)}
                width={weekWidth(k.week)}
                y={view.weekly ? y(k.miles) : base}
                height={view.weekly ? k.miles * unit : 0}
                opacity={view.weekly && weekSeen(k.week) ? 1 : 0}
              />
            ))}
            {now.map((b) => (
              <rect
                key={b.key}
                className={`run-bar ${tone(b)}`}
                x={mid(b.day) - barWidth / 2}
                width={barWidth}
                y={view.weekly ? base : y(b.miles)}
                height={view.weekly ? 0 : b.miles * unit}
                opacity={!view.weekly && seen(b.day) ? 1 : 0}
              />
            ))}
            <line x1={LEFT} x2={w} y1={base} y2={base} className="run-axis" />
            {months.map((m) => (
              <text key={m.m} x={m.center} y={h - 6} textAnchor="middle" className="run-label">{m.name}</text>
            ))}

            <g key={active} className="run-notes">
              {view.races &&
                races.map((r, i) => {
                  const day = toDay(r.date);
                  const cx = weekLeft(weekOf(day)) + weekWidth(weekOf(day)) / 2;
                  const cy = y(weekMiles(day)) - 13;
                  return (
                    <g key={r.date}>
                      <circle cx={cx} cy={cy} r={9} />
                      <text x={cx} y={cy + 4} textAnchor="middle" className="run-num">{i + 1}</text>
                    </g>
                  );
                })}
              {Array.isArray(view.only) &&
                !medal &&
                now.filter(standsOut).map((b) => (
                  <text key={b.key} x={mid(b.day)} y={y(b.miles) - 9} textAnchor="middle" className="run-note">
                    {label(b.day)}
                  </text>
                ))}
              {view.gap && (
                <g className="run-gap" textAnchor="middle" transform={`translate(${gapLeft + gapWidth / 2} 0)`}>
                  <text y={base - 24 - gapText} fontSize={Math.min(gapWidth * 0.95, (base - TOP) * 0.95)}>{stats.gapDays}</text>
                  <text y={base - 16} fontSize={gapText}>days without a run</text>
                </g>
              )}
              {medal && medalRun && medalRace && (
                <>
                  <line x1={mid(medalRun.day)} x2={mid(medalRun.day)} y1={y(4.5)} y2={y(medalRun.miles) - 3} className="run-hang" />
                  <image
                    href={medal.src}
                    x={mid(medalRun.day) - (medalHeight * medal.width) / medal.height / 2}
                    y={y(4.5) - medalHeight}
                    height={medalHeight}
                    width={(medalHeight * medal.width) / medal.height}
                  />
                  <text x={mid(medalRun.day) + (medalHeight * medal.width) / medal.height / 2 + 12} y={y(4.5) - medalHeight / 2} className="run-note">
                    {medalRace.name}
                    <tspan x={mid(medalRun.day) + (medalHeight * medal.width) / medal.height / 2 + 12} dy={18} className="run-label">{label(medalRun.day)}</tspan>
                  </text>
                </>
              )}
              {view.streak && (
                <text x={0} y={14} className="run-note">{stats.streak} weeks in a row</text>
              )}
              {view.only === "outdoor" && (
                <>
                  <rect x={0} y={5} width={10} height={10} className="run-after-strong" />
                  <text x={15} y={14} className="run-note">Outdoors</text>
                  <rect x={92} y={5} width={10} height={10} className="run-after-soft" />
                  <text x={107} y={14} className="run-note">Indoors</text>
                </>
              )}
              {view.compare && (
                <>
                  <text x={LEFT + 6} y={y(12) - 7} className="run-note">{year}: {fall(now)} miles</text>
                  <text x={LEFT + 6} y={y(-8) + 17} className="run-note">{year - 1}: {fall(before)} miles</text>
                </>
              )}
            </g>
          </svg>
          {tip && (
            <div
              className="run-tip"
              style={{
                left: Math.max(66, Math.min(w - 66, tip.x)),
                top: tip.top,
              }}
            >
              {tip.lines.map((t) => (
                <div key={t}>{t}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        {chapters.map((c, i) => (
          <section
            key={c.title}
            ref={(el) => {
              steps.current[i] = el;
            }}
            className={`run-step${i === active ? " is-on" : ""}`}
          >
            <h2 className="ind-heading">{c.title}</h2>
            <p>{c.body}</p>
            {c.note && <p className="run-small">{c.note}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
