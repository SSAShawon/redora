import Image from "next/image";
import Link from "next/link";
import heroDonationImage from "../../../public/images/hero-donation.jpg";
import {
  ArrowRightIcon,
  DropletIcon,
  HeartHandshakeIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "@/components/ui/Icons";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#FFF8F7] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-20"
    >
      {/* Subtle, restrained soft-blush ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full bg-[#FCEAEC]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F1D8DC] bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#8F1830] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#B91C35]" aria-hidden="true" />
              <span>Every Drop. A New Hope.</span>
            </div>

            <h1
              id="hero-heading"
              className="mt-6 text-4xl font-bold tracking-tight text-[#242124] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]"
            >
              Be Someone&apos;s{" "}
              <span className="text-[#B91C35]">Reason to Live.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#77717A] sm:text-lg">
              One donation can make a difference between waiting and living.
              Connect with blood donors, help patients in need, and become part
              of a life-saving community.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B91C35] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#B91C35]/20 transition-all hover:bg-[#8F1830] sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] focus-visible:ring-offset-2"
              >
                <span>Become a Donor</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <Link
                href="/search"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6C2C8] bg-white px-6 py-3.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 hover:text-[#8F1830] sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] focus-visible:ring-offset-2"
              >
                <SearchIcon className="h-4 w-4 text-[#B91C35]" />
                <span>Find Blood Donors</span>
              </Link>
            </div>

            {/* Platform Capabilities Strip (Factual, non-numerical) */}
            <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-[#F1D8DC] pt-7 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FCEAEC] text-[#B91C35]">
                  <DropletIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-[#242124]">
                    All 8 Blood Groups
                  </dt>
                  <dd className="text-xs text-[#77717A]">
                    Targeted donor discovery
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FCEAEC] text-[#B91C35]">
                  <ShieldCheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-[#242124]">
                    District &amp; Upazila
                  </dt>
                  <dd className="text-xs text-[#77717A]">
                    Local community matching
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FCEAEC] text-[#B91C35]">
                  <HeartHandshakeIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-[#242124]">
                    Direct Coordination
                  </dt>
                  <dd className="text-xs text-[#77717A]">
                    Built for urgent clarity
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right Column: Bespoke Visual + Donor-Recipient Connection Card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <div className="overflow-hidden rounded-3xl border border-[#F1D8DC] bg-white p-3 shadow-xl shadow-[#8F1830]/8 sm:p-4">
                <div className="overflow-hidden rounded-2xl bg-[#FFF8F7]">
                  <Image
                    src={heroDonationImage}
                    alt="Editorial illustration showing a blood donor and a recipient connected by a crimson heart lifeline"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="h-auto w-full object-cover"
                  />
                </div>

                {/* Subtle Donor-to-Recipient Connection Representation */}
                <div className="mt-3 rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7] px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCEAEC] text-xs font-bold text-[#8F1830]">
                        D
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#242124]">
                          Willing Donor
                        </p>
                        <p className="text-[11px] text-[#77717A]">
                          Blood group &amp; area ready
                        </p>
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      className="flex flex-1 items-center justify-center gap-1.5 px-2"
                    >
                      <span className="h-px flex-1 bg-[#E5B8C0]" />
                      <span className="rounded-full bg-[#B91C35] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        Lifeline
                      </span>
                      <span className="h-px flex-1 bg-[#E5B8C0]" />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <p className="text-xs font-semibold text-[#242124]">
                          Patient in Need
                        </p>
                        <p className="text-[11px] text-[#77717A]">
                          Timely care &amp; hope
                        </p>
                      </div>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8F1830] text-xs font-bold text-white">
                        R
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
