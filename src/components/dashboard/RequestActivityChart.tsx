"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface RequestActivityPoint {
  key: string;
  label: string;
  fullLabel: string;
  count: number;
}

export interface RequestActivity {
  daily: RequestActivityPoint[];
  weekly: RequestActivityPoint[];
  monthly: RequestActivityPoint[];
}

type RangeId = keyof RequestActivity;

const RANGES: {
  id: RangeId;
  label: string;
  periodLabel: string;
  description: string;
}[] = [
  {
    id: "daily",
    label: "Daily",
    periodLabel: "Last 7 days",
    description: "New donation requests created each day, today included.",
  },
  {
    id: "weekly",
    label: "Weekly",
    periodLabel: "Last 8 weeks",
    description: "New donation requests per week, current week included.",
  },
  {
    id: "monthly",
    label: "Monthly",
    periodLabel: "Last 6 months",
    description: "New donation requests per month, current month included.",
  },
];

export function RequestActivityChart({ activity }: { activity: RequestActivity }) {
  const [range, setRange] = useState<RangeId>("daily");
  const reduceMotion = useReducedMotion();

  const activeRange = RANGES.find((item) => item.id === range) ?? RANGES[0];
  const points = activity[range] ?? [];
  const maxCount = Math.max(1, ...points.map((point) => point.count));
  const totalCount = points.reduce((sum, point) => sum + point.count, 0);
  const peakCount = points.reduce(
    (peak, point) => Math.max(peak, point.count),
    0
  );
  const peakPoint =
    peakCount > 0 ? points.find((point) => point.count === peakCount) : null;

  return (
    <section aria-labelledby="request-activity-heading" className="card p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 id="request-activity-heading" className="display-heading text-lg">
            Donation Request Activity
          </h2>
          <p className="mt-1 text-xs text-muted">
            {activeRange.description}{" "}
            <span className="font-medium text-ink/80">
              {activeRange.periodLabel}.
            </span>
          </p>
        </div>

        <div
          role="group"
          aria-label="Donation request activity range"
          className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-mist bg-ivory p-1"
        >
          {RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#E11D48] text-white shadow-[0_8px_18px_-10px_rgba(127,29,29,0.8)]"
                    : "text-muted hover:bg-white hover:text-burgundy"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Period summary */}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-mist-soft py-3 text-xs">
        <span className="text-muted">
          Total in period:{" "}
          <span className="font-display text-sm font-semibold text-ink tabular-nums">
            {totalCount}
          </span>
        </span>
        <span className="text-muted">
          Peak:{" "}
          <span className="font-display text-sm font-semibold text-ink tabular-nums">
            {peakPoint ? peakPoint.count : 0}
          </span>
          {peakPoint ? (
            <span className="ml-1 text-muted">
              ({peakPoint.fullLabel})
            </span>
          ) : null}
        </span>
        <span className="ml-auto font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
          Live Data
        </span>
      </div>

      {/* Chart canvas */}
      <div className="relative mt-5">
        {/* Horizontal grid lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
        >
          {[0, 1, 2, 3].map((line) => (
            <span key={line} className="h-px w-full bg-mist-soft/80" />
          ))}
        </div>

        <div
          role="img"
          aria-label={`${activeRange.label} donation request activity chart, ${activeRange.periodLabel.toLowerCase()}. ${totalCount} requests in total, peak ${peakCount}.`}
          className="relative grid h-52 items-stretch gap-2 sm:h-60 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${Math.max(points.length, 1)}, minmax(0, 1fr))` }}
        >
          {points.map((point, index) => {
            const heightPct =
              point.count > 0
                ? Math.max(6, Math.round((point.count / maxCount) * 100))
                : 0;

            return (
              <div
                key={`${range}-${point.key}`}
                tabIndex={0}
                aria-label={`${point.fullLabel}: ${point.count} request${point.count === 1 ? "" : "s"}`}
                className="group relative flex h-full min-w-0 flex-col items-center justify-end rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-crimson/50 focus-visible:ring-offset-4"
              >
                {/* Hover / focus tooltip */}
                <div className="pointer-events-none absolute top-0 left-1/2 z-20 w-max max-w-44 -translate-x-1/2 -translate-y-1 rounded-xl border border-mist bg-white px-3 py-2 text-center opacity-0 shadow-[0_16px_32px_-18px_rgba(74,12,26,0.5)] transition-all duration-200 group-hover:-translate-y-2 group-hover:opacity-100 group-focus-visible:-translate-y-2 group-focus-visible:opacity-100">
                  <p className="text-[0.6875rem] font-semibold text-ink">
                    {point.fullLabel}
                  </p>
                  <p className="mt-0.5 font-mono text-[0.6875rem] font-bold text-crimson">
                    {point.count} request{point.count === 1 ? "" : "s"}
                  </p>
                </div>

                <span className="font-mono text-[11px] font-bold text-burgundy tabular-nums">
                  {point.count}
                </span>

                <div className="flex min-h-0 w-full max-w-10 flex-1 items-end justify-center rounded-lg bg-ivory p-0.5">
                  <motion.div
                    key={`${range}-${point.key}-bar`}
                    initial={reduceMotion ? false : { height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.55,
                      ease: [0.22, 1, 0.36, 1],
                      delay: reduceMotion ? 0 : index * 0.045,
                    }}
                    className="w-full rounded-md bg-gradient-to-t from-[#7F1D1D] via-[#C81E3A] to-[#F43F5E] transition-[filter] duration-200 group-hover:brightness-110"
                  />
                </div>

                <span className="mt-2.5 block w-full truncate text-center text-[11px] font-semibold text-muted">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
