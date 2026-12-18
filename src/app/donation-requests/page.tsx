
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
import { LoadingState } from "@/components/ui/LoadingState";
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

function getRequestsFromResponse(payload: any): any[] {
  const possibleData =
    payload?.data?.requests ??
    payload?.data?.data?.requests ??
    payload?.requests ??
    payload?.data?.data ??
    payload?.data;

  return Array.isArray(possibleData) ? possibleData : [];
}

function mapApiRequest(item: any): DonationRequest {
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
    <div className="flex min-h-screen flex-col bg-[#FFF8F7] text-[#242124]">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow="Public Blood Requests"
            title="Pending Blood Donation Requests"
            description="Browse active pending blood requests across hospitals and districts. Select any request to review full details and respond as a donor."
            badge={
              <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
                {requests.length} Pending Requests
              </span>
            }
            actions={
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#8F1830]"
              >
                <span>Create Request</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            }
          />

          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
            <p className="leading-relaxed">
              <strong className="text-[#242124]">
                Public Donation Directory:
              </strong>{" "}
              Only pending requests are shown here. Completed,
              in-progress, and canceled requests remain visible inside
              authenticated dashboards. Donor emails are hidden in
              public listings.
            </p>
          </div>

          <section
            aria-label="Filter donation requests"
            className="mt-6 rounded-2xl border border-[#F1D8DC] bg-white p-5 shadow-xs shadow-[#8F1830]/5"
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
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5E4E7] pt-3">
                <p className="text-xs text-[#77717A]">
                  Found{" "}
                  <span className="font-semibold text-[#242124]">
                    {filteredRequests.length}
                  </span>{" "}
                  matching pending request
                  {filteredRequests.length === 1 ? "" : "s"}.
                </p>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-[#B91C35] hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>

          <div className="mt-8">
            {isLoading ? (
              <LoadingState label="Loading donation requests..." />
            ) : error ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-white p-6 text-center"
              >
                <p className="font-semibold text-[#8F1830]">
                  Unable to load donation requests
                </p>
                <p className="mt-2 text-sm text-[#77717A]">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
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
                    className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
                  >
                    Show All Pending Requests
                  </button>
                }
              />
            ) : (
              <div className="space-y-8">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {paginatedRequests.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-sm shadow-[#8F1830]/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFB1BA] hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex h-11 min-w-[3.25rem] items-center justify-center rounded-xl bg-[#B91C35] px-3 text-lg font-bold text-white">
                            {item.bloodGroup}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>

                        <h2 className="mt-5 text-lg font-bold text-[#242124]">
                          {item.recipientName}
                        </h2>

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
                            <dt className="sr-only">Donation Date</dt>
                            <dd>{formatDate(item.donationDate)}</dd>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <ClockIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                            <dt className="sr-only">Donation Time</dt>
                            <dd>{item.donationTime}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#F5E4E7] pt-4">
                        <span className="text-xs text-[#77717A]">
                          Real Request
                        </span>

                        <Link
                          href={`/donation-requests/${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCEAEC] px-3.5 py-2 text-xs font-semibold text-[#8F1830] transition-colors hover:bg-[#B91C35] hover:text-white"
                        >
                          <span>View Details</span>
                          <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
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
