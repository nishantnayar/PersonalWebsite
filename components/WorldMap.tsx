"use client";

import { useState, useRef, useCallback, useLayoutEffect } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useMapContext,
} from "react-simple-maps";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
// Matches the homepage design tokens in app/page.tsx
const ACCENT = "#416180";
const INK = "#1d2d3d";
const LAND = "#c5d0db";
const SEA = "#e6ebf0";
const BORDER = "1px solid color-mix(in srgb, #1d1f20 16%, transparent)";

// Below this container width the map switches to its phone layout.
const COMPACT_BELOW = 640;
// Map units visible across the 16:9 frame (800x600 viewBox fitted by height).
const VISIBLE_UNITS = 1067;

type LabelPosition = { anchor: "start" | "middle" | "end"; dx: number; dy: number };

type CityInfo = {
  name: string;
  coordinates: [number, number];
  anchor: "start" | "end";
  dx: number;
  dy: number;
  compact: LabelPosition; // phone label position, in screen pixels
  period: string;
  role: string;
};

// Edit role/period text to match your experience in each city
const CITIES: CityInfo[] = [
  {
    name: "Bangalore",
    coordinates: [77.59, 12.97],
    anchor: "start",
    dx: 8,
    dy: 2,
    compact: { anchor: "start", dx: 7, dy: 3 },
    period: "Career start",
    role: "Investment banking — built the data analytics foundation that shaped everything after.",
  },
  {
    name: "Tokyo",
    coordinates: [139.69, 35.69],
    anchor: "start",
    dx: 8,
    dy: 2,
    compact: { anchor: "middle", dx: 0, dy: 16 },
    period: "Asia-Pacific",
    role: "Financial services · Asia-Pacific operations — navigating cross-border data and compliance.",
  },
  {
    name: "London",
    coordinates: [-0.13, 51.51],
    anchor: "end",
    dx: -8,
    dy: 2,
    compact: { anchor: "middle", dx: 0, dy: -10 },
    period: "Europe",
    role: "Global banking · European markets — translating complex data problems across jurisdictions.",
  },
  {
    name: "New York",
    coordinates: [-74.01, 40.71],
    anchor: "end",
    dx: -8,
    dy: 14,
    compact: { anchor: "start", dx: 5, dy: 12 },
    period: "North America",
    role: "Asset management · financial technology — driving program delivery at scale.",
  },
  {
    name: "Boston",
    coordinates: [-71.06, 42.36],
    anchor: "start",
    dx: 8,
    dy: -6,
    compact: { anchor: "start", dx: 6, dy: -5 },
    period: "North America",
    role: "Commercial banking — technical program management and data governance.",
  },
  {
    name: "Chicago",
    coordinates: [-87.63, 41.88],
    anchor: "end",
    dx: -8,
    dy: 14,
    compact: { anchor: "end", dx: -7, dy: 3 },
    period: "Current base",
    role: "Lead Solutions Analyst & TPM — XAI, GenAI, and building things at the intersection of finance and tech.",
  },
];

// Career trajectory: each pair is [fromIndex, toIndex]
const ARCS: [number, number][] = [
  [0, 1], // Bangalore → Tokyo
  [1, 2], // Tokyo → London
  [2, 3], // London → New York
  [3, 4], // New York → Boston
  [4, 3], // Boston → New York
  [3, 5], // New York → Chicago
];

function CurvedArcs({ px }: { px: number }) {
  const { projection } = useMapContext();

  return (
    <g>
      {ARCS.map(([fi, ti], idx) => {
        const from = projection(CITIES[fi].coordinates);
        const to = projection(CITIES[ti].coordinates);
        if (!from || !to) return null;

        const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const mx = (from[0] + to[0]) / 2;
        const my = (from[1] + to[1]) / 2 - dist * 0.3;

        return (
          <path
            key={idx}
            d={`M ${from[0]} ${from[1]} Q ${mx} ${my} ${to[0]} ${to[1]}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth={px}
            strokeOpacity={0.4}
            strokeDasharray={`${5 * px} ${3 * px}`}
          />
        );
      })}
    </g>
  );
}

export default function WorldMap() {
  const [hovered, setHovered] = useState<CityInfo | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<CityInfo>(CITIES[CITIES.length - 1]);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const compact = width > 0 && width < COMPACT_BELOW;
  // Map units per screen pixel on phones, so labels and dots keep a readable size.
  const px = compact ? VISIBLE_UNITS / width : 1;
  const active = compact ? selected : hovered;

  const enter = useCallback((city: CityInfo) => {
    setHovered(city);
    setSelected(city);
  }, []);
  const leave = useCallback(() => setHovered(null), []);

  const details = active && (
    <>
      <div className="flex items-center gap-2 mb-1">
        <span
          className="inline-block w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: ACCENT }}
        />
        <p className="text-sm font-bold leading-tight" style={{ color: INK }}>
          {active.name}
        </p>
      </div>
      <p
        className="text-[10px] font-medium uppercase tracking-widest mb-1.5"
        style={{ color: ACCENT }}
      >
        {active.period}
      </p>
      <p className="text-xs text-gray-600 leading-snug">{active.role}</p>
    </>
  );

  return (
    <>
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "16 / 9", background: SEA, border: BORDER }}
      >
        <ComposableMap
          projection="geoNaturalEarth1"
          projectionConfig={{ scale: 240, center: [20, 25] }}
          style={{ width: "100%", height: "100%" }}
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  tabIndex={-1}
                  fill={LAND}
                  stroke={SEA}
                  strokeWidth={0.5}
                  style={{ outline: "none" }}
                />
              ))
            }
          </Geographies>

          <CurvedArcs px={px} />

          {CITIES.map((city) => {
            const isActive = active?.name === city.name;
            const label = compact ? city.compact : city;
            return (
              <Marker
                key={city.name}
                coordinates={city.coordinates}
                onMouseEnter={() => enter(city)}
                onMouseLeave={leave}
              >
                {/* Outer glow ring */}
                <circle
                  r={(compact ? (isActive ? 9 : 5) : isActive ? 12 : 8) * px}
                  fill={ACCENT}
                  fillOpacity={isActive ? 0.18 : 0.1}
                  style={{ transition: "r 0.15s, fill-opacity 0.15s" }}
                />
                {/* Dot */}
                <circle
                  r={(compact ? (isActive ? 4 : 2.5) : isActive ? 5 : 3.5) * px}
                  fill={ACCENT}
                  stroke="#fff"
                  strokeWidth={(compact ? 1 : 1.5) * px}
                  style={{ cursor: "pointer", transition: "r 0.15s" }}
                />
                {/* City label */}
                <text
                  textAnchor={label.anchor}
                  dx={label.dx * px}
                  dy={label.dy * px}
                  stroke={compact ? SEA : undefined}
                  strokeWidth={compact ? 2 * px : undefined}
                  paintOrder="stroke"
                  style={{
                    fontSize: `${(compact ? 10 : 9) * px}px`,
                    fontWeight: 600,
                    fill: isActive ? ACCENT : INK,
                    fontFamily: "inherit",
                    letterSpacing: "0.02em",
                    pointerEvents: "none",
                    transition: "fill 0.15s",
                  }}
                >
                  {city.name}
                </text>
              </Marker>
            );
          })}
        </ComposableMap>

        {!compact && (
          <>
            {/* Hover info card, bottom-left corner */}
            <div
              className="absolute bottom-4 left-4 pointer-events-none"
              style={{
                opacity: hovered ? 1 : 0,
                transform: hovered ? "translateY(0)" : "translateY(4px)",
                transition: "opacity 0.15s, transform 0.15s",
              }}
            >
              {details && (
                <div className="bg-white/95 backdrop-blur-sm border border-gray-200 shadow-md px-4 py-3 min-w-[220px] max-w-[260px]">
                  {details}
                </div>
              )}
            </div>

            {/* Static hint when nothing is hovered */}
            <div
              className="absolute bottom-4 right-4 pointer-events-none"
              style={{ opacity: hovered ? 0 : 0.6, transition: "opacity 0.15s" }}
            >
              <p className="text-[10px] italic" style={{ color: INK }}>Hover a city</p>
            </div>
          </>
        )}
      </div>

      {/* Phones: city buttons and details sit below the map */}
      {compact && (
        <>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {CITIES.map((city) => {
              const isActive = selected.name === city.name;
              return (
                <button
                  key={city.name}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelected(city)}
                  className="min-h-[44px] px-2 text-[13px] font-semibold"
                  style={{
                    background: isActive ? ACCENT : "transparent",
                    color: isActive ? "#f2f2f3" : INK,
                    border: isActive ? `1px solid ${ACCENT}` : BORDER,
                  }}
                >
                  {city.name}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-3 px-4 py-3 min-h-[104px]" style={{ border: BORDER }}>
            {details}
          </div>
        </>
      )}
    </>
  );
}
