import { WORKFLOW_STEPS } from "@/lib/homepage-data";
import {
  DropletIcon,
  HeartHandshakeIcon,
  SearchIcon,
} from "@/components/ui/Icons";

const STEP_ICONS = [SearchIcon, HeartHandshakeIcon, DropletIcon];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-[#FFF8F7] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B91C35]">
            Simple &amp; Human-Centered
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-[#242124] sm:text-4xl"
          >
            How REDORA Works
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#77717A]">
            From finding a matching donor in your area to coordinating a safe
            donation, every step is designed for clarity when time matters most.
          </p>
        </div>

        <div className="relative mt-14">
          {/* Subtle connecting guide line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-[#EED0D6] lg:block"
          />

          <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
            {WORKFLOW_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? DropletIcon;
              return (
                <article
                  key={step.stepNumber}
                  className="relative flex flex-col rounded-2xl border border-[#F1D8DC] bg-white p-7 shadow-sm shadow-[#8F1830]/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFB1BA] hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35] ring-4 ring-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#B91C35]/75">
                      Step {step.stepNumber}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-[#242124]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-[#242124]/85">
                    {step.description}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#77717A]">
                    {step.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
