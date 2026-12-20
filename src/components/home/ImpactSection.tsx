"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_IMPACT_METRICS,
  type ImpactMetric,
} from "@/lib/homepage-data";
import {
  DropletIcon,
  HeartPulseIcon,
  InfoIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const METRIC_ICONS: Record<ImpactMetric["id"], typeof HeartPulseIcon> = {
  "lives-saved": HeartPulseIcon,
  "registered-donors": UsersIcon,
  "requests-fulfilled": DropletIcon,
};

export function ImpactSection() {
  const [metrics, setMetrics] = useState<ImpactMetric[]>(
    DEFAULT_IMPACT_METRICS
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/donation-requests/public-stats`,
          { method: "GET", signal: controller.signal }
        );
        const payload = await response.json();

        if (!response.ok || !payload?.data) {
          throw new Error(
            payload.message || "Failed to load donation statistics."
          );
        }

        const stats = payload.data as {
          livesSaved: number;
          registeredDonors: number;
          requestsFulfilled: number;
        };

        setMetrics((current) =>
          current.map((metric) => ({
            ...metric,
            value:
              metric.id === "lives-saved"
                ? Number(stats.livesSaved ?? 0).toLocaleString()
                : metric.id === "registered-donors"
                  ? Number(stats.registeredDonors ?? 0).toLocaleString()
                  : Number(stats.requestsFulfilled ?? 0).toLocaleString(),
          }))
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError("Live statistics are temporarily unavailable.");
      }
    };

    fetchStats();
    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="impact-heading"
      className="border-y border-mist bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-px w-6 bg-crimson/60"
              />
              Community Impact
            </p>
            <h2
              id="impact-heading"
              className="display-heading mt-3 text-3xl sm:text-4xl"
            >
              Every verified connection matters.
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-muted">
              REDORA measures real community outcomes transparently — never
              inflated estimates.
            </p>
          </div>

          {error ? (
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-mist bg-ivory px-3.5 py-1.5 text-xs font-medium text-burgundy md:self-auto">
              <InfoIcon className="h-3.5 w-3.5 shrink-0 text-crimson" />
              <span>{error}</span>
            </div>
          ) : null}
        </Reveal>

        <div className="mt-11 grid gap-6 md:grid-cols-3">
          {metrics.map((metric, index) => {
            const Icon = METRIC_ICONS[metric.id];
            return (
              <Reveal key={metric.id} delay={index * 110}>
                <article className="card card-hover group relative h-full overflow-hidden p-6 sm:p-7">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-blush/70 transition-all duration-500 group-hover:scale-150 group-hover:bg-blush"
                  />

                  <div className="relative flex items-center justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-crimson transition-all duration-300 group-hover:-rotate-6 group-hover:bg-crimson group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase ring-1 ring-mist">
                      {metric.value !== null ? "Live Data" : "Loading"}
                    </span>
                  </div>

                  <div className="relative mt-6">
                    {metric.value !== null ? (
                      <p className="font-display text-4xl font-semibold tracking-tight text-burgundy tabular-nums sm:text-[2.75rem]">
                        {metric.value}
                      </p>
                    ) : (
                      <p className="font-mono text-lg font-semibold tracking-tight text-burgundy/85">
                        {metric.placeholderLabel}
                      </p>
                    )}

                    <h3 className="mt-2.5 text-lg font-semibold text-ink">
                      {metric.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {metric.commitment}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
