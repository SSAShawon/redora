import Link from "next/link";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { ArrowRightIcon, DropletIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

export function BloodGroupsSection() {
  return (
    <section
      aria-labelledby="blood-groups-heading"
      className="border-y border-mist bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-px w-6 bg-crimson/60"
              />
              All Eight Blood Types
            </p>
            <h2
              id="blood-groups-heading"
              className="display-heading mt-3 text-3xl sm:text-4xl"
            >
              Search donors by blood group
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-muted">
              Select a blood group below to browse registered donors in your
              district and upazila.
            </p>
          </div>

          <Link href="/search" className="btn btn-primary self-start group md:self-auto">
            <span>Search Donors</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div className="mt-11 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-5">
          {BLOOD_GROUPS.map((group, index) => (
            <Reveal key={group} delay={index * 55}>
              <Link
                href={`/search?bloodGroup=${encodeURIComponent(group)}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-mist bg-ivory/70 p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-crimson/60 hover:bg-crimson hover:shadow-[0_24px_48px_-24px_rgba(185,28,53,0.55)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blush text-crimson transition-all duration-300 group-hover:bg-white/20 group-hover:text-white">
                    <DropletIcon className="h-5 w-5" />
                  </span>
                  <ArrowRightIcon className="h-4 w-4 text-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
                </div>

                <div className="mt-6">
                  <span className="font-display block text-2xl font-semibold tracking-tight text-ink transition-colors duration-300 group-hover:text-white sm:text-3xl">
                    {group}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-muted transition-colors duration-300 group-hover:text-white/85">
                    Find {group} donors
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="mt-7 max-w-3xl text-xs leading-relaxed text-muted">
          Clinical blood compatibility, cross-matching, and donor eligibility
          must always be confirmed by qualified healthcare professionals.
        </p>
      </div>
    </section>
  );
}
