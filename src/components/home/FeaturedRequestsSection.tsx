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
import { Reveal } from "@/components/ui/Reveal";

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
      className="bg-ivory py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-px w-6 bg-crimson/60"
              />
              Urgent Community Needs
            </p>
            <h2
              id="featured-requests-heading"
              className="display-heading mt-3 text-3xl sm:text-4xl"
            >
              Featured blood donation requests
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-muted">
              Explore active donation requests across hospitals and districts to
              see where your blood group can make an immediate impact.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="btn btn-secondary self-start group md:self-auto"
          >
            <span>View All Requests</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        {/* Honest preview notice until backend API is connected */}
        <Reveal delay={80}>
          <div
            role="status"
            className="mt-9 flex flex-col items-start justify-between gap-4 rounded-2xl border border-mist bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blush text-crimson">
                <InfoIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Demo Preview Requests — Backend API Integration Pending
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  These sample pending requests demonstrate the live request
                  workflow and detail views without representing real hospital
                  cases.
                </p>
              </div>
            </div>
            <Link
              href="/donation-requests"
              className="link-underline shrink-0 text-xs font-semibold text-crimson"
            >
              Browse All Pending Requests
            </Link>
          </div>
        </Reveal>

        {/* Request cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {displayItems.map((item, index) => (
            <Reveal key={item.id} delay={index * 110}>
              <article className="card card-hover group relative flex h-full flex-col justify-between overflow-hidden p-6">
                {/* Blood-group header band */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson via-burgundy to-rose opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display inline-flex h-12 min-w-[3.5rem] items-center justify-center rounded-xl bg-crimson px-3 text-xl font-semibold text-white shadow-[0_14px_28px_-16px_rgba(185,28,53,0.7)] transition-transform duration-300 group-hover:-translate-y-0.5">
                      {item.bloodGroup}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-mist bg-ivory px-2.5 py-0.5 font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
                        Demo
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                  </div>

                  <h3 className="font-display mt-5 text-lg font-semibold tracking-tight text-ink">
                    {item.recipientName}
                  </h3>

                  <dl className="mt-4 space-y-2.5 text-sm text-muted">
                    <div className="flex items-center gap-2.5">
                      <BuildingIcon className="h-4 w-4 shrink-0 text-crimson" />
                      <dt className="sr-only">Hospital</dt>
                      <dd className="truncate">{item.hospitalName}</dd>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <MapPinIcon className="h-4 w-4 shrink-0 text-crimson" />
                      <dt className="sr-only">Location</dt>
                      <dd className="truncate">
                        {item.upazila}, {item.district}
                      </dd>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <CalendarIcon className="h-4 w-4 shrink-0 text-crimson" />
                      <dt className="sr-only">Needed By</dt>
                      <dd>
                        {item.donationDate} at {item.donationTime}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-mist-soft pt-4">
                  <span className="font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
                    Public Pending Request
                  </span>

                  <Link
                    href={`/donation-requests/${item.id}`}
                    className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-crimson transition-colors hover:text-burgundy"
                  >
                    <span>View Details</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
