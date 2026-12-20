"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  BuildingIcon,
  CalendarIcon,
  MapPinIcon,
} from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Reveal } from "@/components/ui/Reveal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface PendingRequest {
  id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  status: "pending" | "inprogress" | "done" | "canceled";
}

interface ApiRequest {
  _id?: string;
  id?: string;
  recipientName?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  hospitalName?: string;
  donationDate?: string;
  donationTime?: string;
  status?: PendingRequest["status"];
}

function formatDate(value: string) {
  if (!value) return "Not specified";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function FeaturedRequestsSection() {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchRequests = async () => {
      try {
        setError("");
        const response = await fetch(
          `${API_URL}/api/donation-requests?page=1&limit=3`,
          { method: "GET", signal: controller.signal }
        );
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(
            payload.message || "Failed to load donation requests."
          );
        }

        const records: ApiRequest[] = Array.isArray(payload.data)
          ? payload.data
          : [];

        setRequests(
          records.map((item) => ({
            id: String(item._id ?? item.id ?? ""),
            recipientName: item.recipientName ?? "",
            bloodGroup: item.bloodGroup ?? "",
            district: item.district ?? "",
            upazila: item.upazila ?? "",
            hospitalName: item.hospitalName ?? "",
            donationDate: item.donationDate ?? "",
            donationTime: item.donationTime ?? "",
            status: item.status ?? "pending",
          }))
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load pending donation requests."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchRequests();
    return () => controller.abort();
  }, []);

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

        {isLoading ? (
          <p className="mt-9 text-sm text-muted">Loading pending requests...</p>
        ) : error ? (
          <div
            role="alert"
            className="mt-9 rounded-2xl border border-[#F0C4CB] bg-white p-5 text-sm text-crimson"
          >
            {error}
          </div>
        ) : requests.length === 0 ? (
          <div
            role="status"
            className="mt-9 rounded-2xl border border-mist bg-white p-5 text-sm text-muted"
          >
            No pending donation requests right now.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {requests.map((item, index) => (
              <Reveal key={item.id} delay={index * 110}>
                <article className="card card-hover group relative flex h-full flex-col justify-between overflow-hidden p-6">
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
                          {formatDate(item.donationDate)} at {item.donationTime}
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
        )}
      </div>
    </section>
  );
}
