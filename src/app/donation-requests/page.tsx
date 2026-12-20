"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { districts } from "@/lib/bangladesh-data";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  ArrowRightIcon,
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  InfoIcon,
  MapPinIcon,
} from "@/components/ui/Icons";

const PAGE_SIZE = 6;
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface DonationRequest {
  id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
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

interface RawDonationRequest {
  _id?: string;
  id?: string;
  recipientName?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  hospitalName?: string;
  donationDate?: string;
  donationTime?: string;
  requestMessage?: string;
  status?: DonationRequest["status"];
}

function getRequestsFromResponse(payload: unknown): RawDonationRequest[] {
  const root = payload as
    | {
        data?: {
          requests?: unknown;
          data?: { requests?: unknown; data?: unknown };
        };
        requests?: unknown;
      }
    | null
    | undefined;

  const possibleData =
    root?.data?.requests ??
    root?.data?.data?.requests ??
    root?.requests ??
    root?.data?.data ??
    root?.data;

  return Array.isArray(possibleData)
    ? (possibleData as RawDonationRequest[])
    : [];
}

function mapApiRequest(item: RawDonationRequest): DonationRequest {
  return {
    id: String(item._id ?? item.id),
    recipientName: item.recipientName ?? "",
    bloodGroup: item.bloodGroup ?? "",
    district: item.district ?? "",
    upazila: item.upazila ?? "",
    hospitalName: item.hospitalName ?? "",
    donationDate: item.donationDate ?? "",
    donationTime: item.donationTime ?? "",
    requestMessage: item.requestMessage ?? "",
    status: item.status ?? "pending",
  };
}

function RequestCardSkeleton() {
  return (
    <div className="card p-6" aria-hidden="true">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-12 w-16 rounded-xl" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-5 h-5 w-3/4" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="h-3.5 w-2/3" />
        <Skeleton className="h-3.5 w-1/2" />
      </div>
      <div className="mt-5 border-t border-mist-soft pt-4">
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch real pending requests from backend
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/donation-requests?page=1&limit=100`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(
            payload.message || "Failed to load donation requests."
          );
        }

        const apiRequests = getRequestsFromResponse(payload);

        const mappedRequests = apiRequests
          .map(mapApiRequest)
          .filter((item) => item.status === "pending");

        setRequests(mappedRequests);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading requests."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests.filter((item) => {
      if (
        selectedBloodGroup &&
        item.bloodGroup !== selectedBloodGroup
      ) {
        return false;
      }

      if (
        selectedDistrict &&
        item.district !== selectedDistrict
      ) {
        return false;
      }

      if (query) {
        const haystack =
          `${item.recipientName} ${item.hospitalName} ${item.district} ${item.upazila} ${item.requestMessage}`.toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [requests, searchQuery, selectedBloodGroup, selectedDistrict]);

  const safePage = Math.min(
    currentPage,
    Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE))
  );

  const paginatedRequests = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRequests.slice(start, start + PAGE_SIZE);
  }, [filteredRequests, safePage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedBloodGroup("");
    setSelectedDistrict("");
    setStatusFilter("pending");
    setCurrentPage(1);
  };

  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow="Public Blood Requests"
            title="Pending blood donation requests"
            description="Browse active pending blood requests across hospitals and districts. Select any request to review full details and respond as a donor."
            badge={
              <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
                {requests.length} Pending
              </span>
            }
            actions={
              <Link href="/dashboard/create-donation-request" className="btn btn-primary group">
                <span>Create Request</span>
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            }
          />

          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-4 text-xs text-muted"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <p className="leading-relaxed">
              <strong className="text-ink">Public Donation Directory:</strong>{" "}
              Only pending requests are shown here. Completed, in-progress, and
              canceled requests remain visible inside authenticated dashboards.
              Donor emails are hidden in public listings.
            </p>
          </div>

          {/* Filters */}
          <section
            aria-label="Filter donation requests"
            className="card mt-6 p-5"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <SearchInput
                id="public-requests-search"
                label="Search"
                placeholder="Search recipient, hospital, district..."
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  setCurrentPage(1);
                }}
                className="sm:col-span-2 lg:col-span-5"
              />

              <FilterDropdown
                id="public-requests-blood-group"
                label="Blood Group"
                value={selectedBloodGroup}
                placeholderOption="All Blood Groups"
                onChange={(val) => {
                  setSelectedBloodGroup(val);
                  setCurrentPage(1);
                }}
                options={BLOOD_GROUPS.map((g) => ({
                  value: g,
                  label: g,
                }))}
                className="lg:col-span-2"
              />

              <FilterDropdown
                id="public-requests-district"
                label="District"
                value={selectedDistrict}
                placeholderOption="All Districts"
                onChange={(val) => {
                  setSelectedDistrict(val);
                  setCurrentPage(1);
                }}
                options={districts.map((d) => ({
                  value: d.name,
                  label: d.name,
                }))}
                className="lg:col-span-3"
              />

              <FilterDropdown
                id="public-requests-status"
                label="Listing Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: "pending", label: "Pending Only (Public)" },
                ]}
                className="lg:col-span-2"
              />
            </div>

            {(searchQuery || selectedBloodGroup || selectedDistrict) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-mist-soft pt-3">
                <p className="text-xs text-muted">
                  Found{" "}
                  <span className="font-semibold text-ink">
                    {filteredRequests.length}
                  </span>{" "}
                  matching pending request
                  {filteredRequests.length === 1 ? "" : "s"}.
                </p>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-crimson underline-offset-4 hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>

          {/* Results */}
          <div className="mt-8">
            {isLoading ? (
              <div>
                <span className="sr-only" role="status">
                  Loading donation requests...
                </span>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }, (_, i) => (
                    <RequestCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-3xl border border-[#F0C4CB] bg-white p-8 text-center shadow-[var(--shadow-card)]"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDECEE] text-crimson">
                  <InfoIcon className="h-6 w-6" />
                </span>
                <p className="display-heading mt-4 text-lg">
                  Unable to load donation requests
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn btn-primary mt-5"
                >
                  Try Again
                </button>
              </div>
            ) : paginatedRequests.length === 0 ? (
              <EmptyState
                title="No matching pending requests"
                description="Try clearing one or more filters, or browse all pending requests across Bangladesh."
                action={
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-primary"
                  >
                    Show All Pending Requests
                  </button>
                }
              />
            ) : (
              <div className="space-y-8">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {paginatedRequests.map((item, index) => (
                    <Reveal key={item.id} delay={index * 70}>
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
                            <StatusBadge status={item.status} />
                          </div>

                          <h2 className="font-display mt-5 text-lg font-semibold tracking-tight text-ink">
                            {item.recipientName}
                          </h2>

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
                              <dt className="sr-only">Donation Date</dt>
                              <dd>{formatDate(item.donationDate)}</dd>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <ClockIcon className="h-4 w-4 shrink-0 text-crimson" />
                              <dt className="sr-only">Donation Time</dt>
                              <dd>{item.donationTime}</dd>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-mist-soft pt-4">
                          <span className="font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
                            Real Request
                          </span>

                          <Link
                            href={`/donation-requests/${item.id}`}
                            className="btn btn-sm bg-blush text-burgundy hover:bg-crimson hover:text-white"
                          >
                            <span>View Details</span>
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>

                <Pagination
                  currentPage={safePage}
                  totalItems={filteredRequests.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
