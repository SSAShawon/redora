import { WORKFLOW_STEPS } from "@/lib/homepage-data";
import {
  DropletIcon,
  HeartHandshakeIcon,
  SearchIcon,
} from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

const STEP_ICONS = [SearchIcon, HeartHandshakeIcon, DropletIcon];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-ivory py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Simple &amp; Human-Centered</p>
          <h2
            id="how-it-works-heading"
            className="display-heading mt-3 text-3xl sm:text-4xl"
          >
            How REDORA works
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-muted">
            From finding a matching donor in your area to coordinating a safe
            donation, every step is designed for clarity when time matters most.
          </p>
        </Reveal>

        <div className="relative mt-14">
          {/* Connecting guide line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-[#EED0D6] to-transparent lg:block"
          />

          <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
            {WORKFLOW_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? DropletIcon;
              return (
                <Reveal key={step.stepNumber} delay={index * 130}>
                  <article className="card card-hover relative flex h-full flex-col overflow-hidden p-7">
                    {/* Oversized serif step number */}
                    <span
                      aria-hidden="true"
                      className="font-display pointer-events-none absolute -top-4 right-3 text-7xl font-semibold text-crimson/[0.07] select-none"
                    >
                      {step.stepNumber}
                    </span>

                    <div className="relative flex items-center justify-between">
                      <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-blush text-crimson ring-4 ring-white transition-all duration-300 group-hover:bg-crimson group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[0.6875rem] font-semibold tracking-[0.16em] text-crimson/75 uppercase">
                        Step {step.stepNumber}
                      </span>
                    </div>

                    <h3 className="font-display relative mt-6 text-xl font-semibold tracking-tight text-ink">
                      {step.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed font-medium text-ink-soft">
                      {step.description}
                    </p>
                    <p className="relative mt-2.5 text-sm leading-relaxed text-muted">
                      {step.detail}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
