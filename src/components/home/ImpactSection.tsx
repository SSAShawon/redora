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

interface ImpactSectionProps {
  metrics?: ImpactMetric[];
}

const METRIC_ICONS: Record<ImpactMetric["id"], typeof HeartPulseIcon> = {
  "lives-saved": HeartPulseIcon,
  "registered-donors": UsersIcon,
  "requests-fulfilled": DropletIcon,
};

export function ImpactSection({
  metrics = DEFAULT_IMPACT_METRICS,
}: ImpactSectionProps) {
  const hasLiveValues = metrics.some((metric) => metric.value !== null);

  return (
    <section
      aria-labelledby="impact-heading"
      className="border-y border-[#F1D8DC] bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B91C35]">
              Community Impact
            </p>
            <h2
              id="impact-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-[#242124] sm:text-4xl"
            >
              Every Verified Connection Matters
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#77717A]">
              REDORA is engineered to measure real community outcomes transparently—never
              inflated estimates.
            </p>
          </div>

          {!hasLiveValues && (
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F1D8DC] bg-[#FFF8F7] px-3.5 py-1.5 text-xs font-medium text-[#8F1830] md:self-auto">
              <InfoIcon className="h-3.5 w-3.5 shrink-0 text-[#B91C35]" />
              <span>Illustrative placeholders — live metrics connect via API</span>
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = METRIC_ICONS[metric.id];
            return (
              <article
                key={metric.id}
                className="group relative rounded-2xl border border-[#F1D8DC] bg-[#FFF8F7]/65 p-6 transition-all duration-200 hover:border-[#E4B8C0] hover:bg-white hover:shadow-md hover:shadow-[#8F1830]/5 sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35] transition-colors group-hover:bg-[#B91C35] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#77717A] ring-1 ring-[#F1D8DC]">
                    {metric.value !== null ? "Live Telemetry" : "Placeholder"}
                  </span>
                </div>

                <div className="mt-6">
                  {metric.value !== null ? (
                    <p className="text-3xl font-bold tracking-tight text-[#8F1830] sm:text-4xl">
                      {metric.value}
                    </p>
                  ) : (
                    <p className="text-xl font-semibold tracking-tight text-[#8F1830]">
                      {metric.placeholderLabel}
                    </p>
                  )}

                  <h3 className="mt-2 text-lg font-semibold text-[#242124]">
                    {metric.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77717A]">
                    {metric.commitment}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
