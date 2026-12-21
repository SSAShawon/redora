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
import { JoinDonorLink } from "@/components/layout/JoinDonorLink";

const CAPABILITIES = [
  {
    icon: DropletIcon,
    title: "All 8 Blood Groups",
    detail: "Targeted donor discovery",
  },
  {
    icon: ShieldCheckIcon,
    title: "District & Upazila",
    detail: "Local community matching",
  },
  {
    icon: HeartHandshakeIcon,
    title: "Direct Coordination",
    detail: "Built for urgent clarity",
  },
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
    >
      {/* Layered ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 h-[460px] w-[460px] rounded-full bg-blush/75 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-[#E8A0AE]/15 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute right-[46%] top-16 hidden h-64 w-64 text-crimson opacity-[0.045] lg:block"
        fill="currentColor"
      >
        <path d="M100 12C100 12 40 76 40 118a60 60 0 0 0 120 0C160 76 100 12 100 12Z" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* ── Editorial headline column ── */}
          <div className="lg:col-span-7">
            <div
              className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-mist bg-white/90 px-4 py-2 text-xs font-semibold tracking-wide text-burgundy shadow-xs backdrop-blur-sm"
              style={{ animationDelay: "60ms" }}
            >
              <span
                aria-hidden="true"
                className="relative flex h-2 w-2"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-crimson" />
              </span>
              Every Drop. A New Hope.
            </div>

            <h1
              id="hero-heading"
              className="display-heading animate-fade-up mt-7 text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-[4.4rem]"
              style={{ animationDelay: "140ms" }}
            >
              Be someone&apos;s{" "}
              <em className="font-normal text-crimson italic">
                reason to live.
              </em>
            </h1>

            <p
              className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
              style={{ animationDelay: "240ms" }}
            >
              One donation can make the difference between waiting and living.
              Connect with blood donors, help patients in need, and become part
              of a life-saving community.
            </p>

            {/* CTAs */}
            <div
              className="animate-fade-up mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
              style={{ animationDelay: "340ms" }}
            >
              <JoinDonorLink
                className="btn btn-primary btn-lg group"
                trailing={
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                }
              />

              <Link href="/search" className="btn btn-secondary btn-lg group">
                <SearchIcon className="h-4 w-4 text-crimson transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span>Search Donors</span>
              </Link>
            </div>

            {/* Capability strip */}
            <dl
              className="animate-fade-up mt-11 grid grid-cols-1 gap-5 border-t border-mist pt-8 sm:grid-cols-3"
              style={{ animationDelay: "440ms" }}
            >
              {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blush text-crimson">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <dt className="text-sm font-semibold text-ink">{title}</dt>
                    <dd className="mt-0.5 text-xs text-muted">{detail}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* ── Visual composition ── */}
          <div className="lg:col-span-5">
            <div
              className="animate-fade-up relative mx-auto max-w-xl lg:max-w-none"
              style={{ animationDelay: "260ms" }}
            >
              {/* Floating blood-group chips */}
              <span
                aria-hidden="true"
                className="animate-fade-up absolute -left-3 top-8 z-20 hidden rounded-xl border border-mist bg-white px-3 py-2 font-mono text-xs font-bold text-crimson shadow-[var(--shadow-card)] sm:block"
                style={{ animationDelay: "620ms" }}
              >
                O+
              </span>
              <span
                aria-hidden="true"
                className="animate-fade-up absolute -right-2 top-1/3 z-20 hidden rounded-xl border border-mist bg-white px-3 py-2 font-mono text-xs font-bold text-burgundy shadow-[var(--shadow-card)] sm:block"
                style={{ animationDelay: "720ms" }}
              >
                AB−
              </span>

              <div className="card relative overflow-hidden p-3 shadow-[var(--shadow-card-hover)] sm:p-4">
                <div className="relative overflow-hidden rounded-2xl bg-ivory-deep">
                  <Image
                    src={heroDonationImage}
                    alt="Warm illustration of a smiling blood donor giving a thumbs-up in a cozy clinic while a nurse stands beside a hanging blood bag, a happy blood-drop mascot waves and a friend watches with a mug"
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="h-auto w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#4A0C1A]/25 via-transparent to-transparent"
                  />
                </div>

                {/* Donor → Recipient lifeline */}
                <div className="mt-3 rounded-2xl border border-mist-soft bg-ivory px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush font-mono text-xs font-bold text-burgundy">
                        D
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-ink">
                          Willing Donor
                        </p>
                        <p className="text-[0.6875rem] text-muted">
                          Blood group &amp; area ready
                        </p>
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      className="flex min-w-32 flex-1 items-center justify-center gap-1.5 px-2"
                    >
                      <span className="h-px flex-1 bg-[#E5B8C0]" />
                      <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-[0.5625rem] font-semibold tracking-widest text-white uppercase">
                        Lifeline
                      </span>
                      <span className="h-px flex-1 bg-[#E5B8C0]" />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <p className="text-xs font-semibold text-ink">
                          Patient in Need
                        </p>
                        <p className="text-[0.6875rem] text-muted">
                          Timely care &amp; hope
                        </p>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-mono text-xs font-bold text-white">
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
