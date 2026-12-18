import Link from "next/link";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { ArrowRightIcon, DropletIcon } from "@/components/ui/Icons";

export function BloodGroupsSection() {
  return (
    <section
      aria-labelledby="blood-groups-heading"
      className="border-y border-[#F1D8DC] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B91C35]">
              All Eight Blood Types
            </p>
            <h2
              id="blood-groups-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-[#242124] sm:text-4xl"
            >
              Search Donors by Blood Group
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#77717A]">
              Select a blood group below to browse registered donors in your
              district and upazila.
            </p>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#B91C35] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-colors hover:bg-[#8F1830] md:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] focus-visible:ring-offset-2"
          >
            <span>Search Donors</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-5">
          {BLOOD_GROUPS.map((group) => (
            <Link
              key={group}
              href={`/search?bloodGroup=${encodeURIComponent(group)}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#F1D8DC] bg-[#FFF8F7]/70 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B91C35]/50 hover:bg-[#FCEAEC]/45 hover:shadow-md hover:shadow-[#8F1830]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35] transition-colors group-hover:bg-[#B91C35] group-hover:text-white">
                  <DropletIcon className="h-5 w-5" />
                </span>
                <ArrowRightIcon className="h-4 w-4 text-[#77717A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#B91C35]" />
              </div>

              <div className="mt-5">
                <span className="block text-2xl font-bold tracking-tight text-[#242124] sm:text-3xl">
                  {group}
                </span>
                <span className="mt-1 block text-xs font-medium text-[#77717A] group-hover:text-[#8F1830]">
                  Find {group} donors
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-[#77717A]">
          Clinical blood compatibility, cross-matching, and donor eligibility
          must always be confirmed by qualified healthcare professionals.
        </p>
      </div>
    </section>
  );
}
