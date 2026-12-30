"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { DAY, label, toDay, weekStart, yearStats, type Chapter, type Race, type Run } from "@/lib/running";

const LEFT = 20;
const TOP = 34;
const BOTTOM = 26;

type Props = { year: number; chapters: Chapter[]; races: Race[]; runs: Run[]; lastYear: Run[]; turn?: string };
type Bar = { key: string; day: number; real: number; miles: number; outdoor: boolean };

export default function RunningStory({ year, chapters, races, runs, lastYear, turn }: Props) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState({ w: 640, h: 300 });
  const [tip, setTip] = useState<{ bar: Bar; below: boolean } | null>(null);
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
  const px = (w - LEFT - 2) / (to - from);
  const unit = (h - TOP - BOTTOM) / (view.compare ? 12 : 7);
  const base = TOP + 7 * unit;
  const y = (miles: number) => base - miles * unit;
  const x = (day: number) => LEFT + (day - from) * px;
  const mid = (day: number) => x(day) + px / 2;
  const barWidth = Math.max(1.5, Math.min(14, px * 0.72));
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
  const gapText = Math.min(30, (stats.gapDays * px) / 8);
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
    const near = (below ? before : now)
      .filter((b) => seen(b.day))
      .sort((a, b) => Math.abs(mid(a.day) - mx) - Math.abs(mid(b.day) - mx))[0];
    setTip(near ? { bar: near, below } : null);
  }

  return (
    <div className="run-body">
      <div className="run-stage">
        <div className="run-small">Miles per run</div>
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
            {[6, 4, 2, -2, -4].map((v) => (
              <g key={v} opacity={v > 0 || view.compare ? 1 : 0} className="run-fade">
                <line x1={LEFT} x2={w} y1={y(v)} y2={y(v)} className="run-grid" />
                <text x={0} y={y(v) + 4} className="run-label">{Math.abs(v)}</text>
              </g>
            ))}
            {before.map((b) => (
              <rect
                key={b.key}
                className="run-bar run-before"
                x={mid(b.day) - barWidth / 2}
                width={barWidth}
                y={base}
                height={view.compare ? b.miles * unit : 0}
                opacity={view.compare && seen(b.day) ? 1 : 0}
              />
            ))}
            {now.map((b) => (
              <rect
                key={b.key}
                className={`run-bar ${tone(b)}`}
                x={mid(b.day) - barWidth / 2}
                width={barWidth}
                y={y(b.miles)}
                height={b.miles * unit}
                opacity={seen(b.day) ? 1 : 0}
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
                  const cy = y(Math.max(...now.filter((b) => b.day === day).map((b) => b.miles))) - 13;
                  return (
                    <g key={r.date}>
                      <circle cx={mid(day)} cy={cy} r={9} />
                      <text x={mid(day)} y={cy + 4} textAnchor="middle" className="run-num">{i + 1}</text>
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
                <g className="run-gap" textAnchor="middle" transform={`translate(${x(stats.gapFrom) + (stats.gapDays * px) / 2} 0)`}>
                  <text y={base - 24 - gapText} fontSize={Math.min(stats.gapDays * px * 0.95, (base - TOP) * 0.95)}>{stats.gapDays}</text>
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
                <>
                  <text x={0} y={14} className="run-note">{stats.streak} weeks, one dot each</text>
                  {Array.from({ length: stats.streak }, (_, k) => (
                    <circle key={k} cx={x(weekStart(stats.lastWeek - k)) + 3.5 * px} cy={TOP + 6} r={Math.min(5, px * 2.4)} />
                  ))}
                </>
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
                  <text x={LEFT + 6} y={y(6) - 7} className="run-note">{year}: {fall(now)} miles</text>
                  <text x={LEFT + 6} y={y(-4) + 17} className="run-note">{year - 1}: {fall(before)} miles</text>
                </>
              )}
            </g>
          </svg>
          {tip && (
            <div
              className="run-tip"
              style={{
                left: Math.max(66, Math.min(w - 66, mid(tip.bar.day))),
                top: tip.below ? base + 8 : Math.max(0, y(tip.bar.miles) - 56),
              }}
            >
              <div>{label(tip.bar.real)}, {tip.below ? year - 1 : year}</div>
              <div>{tip.bar.miles.toFixed(2)} miles, {tip.bar.outdoor ? "outdoors" : "indoors"}</div>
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
