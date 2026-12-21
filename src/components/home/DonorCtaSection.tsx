import Link from "next/link";
import { ArrowRightIcon, HeartHandshakeIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { JoinDonorLink } from "@/components/layout/JoinDonorLink";

export function DonorCtaSection() {
  return (
    <section aria-labelledby="donor-cta-heading" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(140deg,#8F1830_0%,#6B1126_55%,#4A0C1A_100%)] px-6 py-14 text-white shadow-[0_40px_80px_-48px_rgba(74,12,26,0.8)] sm:px-12 sm:py-16 lg:px-16">
            {/* Tonal depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full bg-[#D62844]/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-14 h-72 w-72 rounded-full bg-[#E8A0AE]/25 blur-3xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="pointer-events-none absolute right-10 bottom-6 hidden h-56 w-56 text-white opacity-[0.06] sm:block"
              fill="currentColor"
            >
              <path d="M100 12C100 12 40 76 40 118a60 60 0 0 0 120 0C160 76 100 12 100 12Z" />
            </svg>

            <div className="relative flex flex-col items-start justify-between gap-9 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#FCEAEC] ring-1 ring-white/15">
                  <HeartHandshakeIcon className="h-4 w-4" />
                  <span>Every Drop. A New Hope.</span>
                </div>

                <h2
                  id="donor-cta-heading"
                  className="font-display mt-6 text-3xl leading-[1.12] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
                >
                  Your blood can give someone{" "}
                  <em className="font-normal text-[#F7C9D2] italic">
                    another tomorrow.
                  </em>
                </h2>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#FCEAEC]/90">
                  Register your blood group and local area in minutes. When a
                  patient nearby needs help, your readiness can bring relief to
                  an entire family.
                </p>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                <JoinDonorLink
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-burgundy shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ivory sm:text-base"
                  trailing={
                    <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  }
                />

                <Link
                  href="/search"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20 sm:text-base"
                >
                  Find Donors
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
