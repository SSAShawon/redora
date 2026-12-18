"use client";

import Link from "next/link";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import {
  ArrowRightIcon,
  BuildingIcon,
  CalendarIcon,
  InfoIcon,
  MapPinIcon,
} from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function FeaturedRequestsSection() {
  const { requests } = useRedoraDemo();

  const pendingFeatured = requests
    .filter((item) => item.status === "pending" && item.featured)
    .slice(0, 3);

  const displayItems =
    pendingFeatured.length > 0
      ? pendingFeatured
      : requests.filter((item) => item.status === "pending").slice(0, 3);

  return (
    <section
      aria-labelledby="featured-requests-heading"
      className="bg-[#FFF8F7] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B91C35]">
              Urgent Community Needs
            </p>
            <h2
              id="featured-requests-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-[#242124] sm:text-4xl"
            >
              Featured Blood Donation Requests
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#77717A]">
              Explore active donation requests across hospitals and districts to
              see where your blood group can make an immediate impact.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E6C2C8] bg-white px-5 py-3 text-sm font-semibold text-[#8F1830] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 md:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
          >
            <span>View All Requests</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {/* Honest Preview Notice until backend API is connected */}
        <div
          role="status"
          className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#F1D8DC] bg-white p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCEAEC] text-[#B91C35]">
              <InfoIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#242124]">
                Demo Preview Requests — Backend API Integration Pending
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#77717A]">
                These sample pending requests demonstrate the live request
                workflow and detail views without representing real hospital
                cases.
              </p>
            </div>
          </div>
          <Link
            href="/donation-requests"
            className="shrink-0 text-xs font-semibold text-[#B91C35] underline-offset-4 hover:underline"
          >
            Browse All Pending Requests
          </Link>
        </div>

        {/* Request Card Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {displayItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-sm shadow-[#8F1830]/5 transition-all duration-200 hover:border-[#DFB1BA] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 min-w-[3.25rem] items-center justify-center rounded-xl bg-[#B91C35] px-3 text-lg font-bold text-white">
                    {item.bloodGroup}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#F1D8DC] bg-[#FFF8F7] px-2.5 py-0.5 text-[11px] font-medium text-[#77717A]">
                      Demo
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#242124]">
                  {item.recipientName}
                </h3>

                <dl className="mt-4 space-y-2.5 text-sm text-[#77717A]">
                  <div className="flex items-center gap-2.5">
                    <BuildingIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                    <dt className="sr-only">Hospital</dt>
                    <dd className="truncate">{item.hospitalName}</dd>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MapPinIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                    <dt className="sr-only">Location</dt>
                    <dd className="truncate">
                      {item.upazila}, {item.district}
                    </dd>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <CalendarIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                    <dt className="sr-only">Needed By</dt>
                    <dd>
                      {item.donationDate} at {item.donationTime}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#F5E4E7] pt-4">
                <span className="text-xs font-medium text-[#77717A]">
                  Public Pending Request
                </span>

                <Link
                  href={`/donation-requests/${item.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C35] transition-colors hover:text-[#8F1830]"
                >
                  <span>View Details</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
