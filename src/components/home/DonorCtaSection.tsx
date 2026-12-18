import Link from "next/link";
import { ArrowRightIcon, HeartHandshakeIcon } from "@/components/ui/Icons";

export function DonorCtaSection() {
  return (
    <section aria-labelledby="donor-cta-heading" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#8F1830] px-6 py-14 text-white shadow-xl shadow-[#8F1830]/15 sm:px-12 sm:py-16 lg:px-16">
          {/* Subtle tonal depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#B91C35]/55 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-[#B91C35]/35 blur-2xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#FCEAEC]">
                <HeartHandshakeIcon className="h-4 w-4" />
                <span>Every Drop. A New Hope.</span>
              </div>

              <h2
                id="donor-cta-heading"
                className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]"
              >
                Your Blood Can Give Someone Another Tomorrow.
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#FCEAEC]/90">
                Register your blood group and local area in minutes. When a
                patient nearby needs help, your readiness can bring relief to an
                entire family.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:shrink-0">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#8F1830] shadow-sm transition-all hover:bg-[#FFF8F7] sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#8F1830]"
              >
                <span>Join as a Donor</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <Link
                href="/search"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Find Donors
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
