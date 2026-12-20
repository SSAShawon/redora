"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import {
  ArrowRightIcon,
  ClockIcon,
  DropletIcon,
  EyeIcon,
  HeartPulseIcon,
  InfoIcon,
  ListChecksIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

type ApiRequest = {
  _id?: string;
  id?: string;
  requesterId?: string;
  donorId?: string | null;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  createdAt?: string;
  updatedAt?: string;
  requesterName?: string;
  requesterEmail?: string;
  donorName?: string;
  donorEmail?: string;
};

type DashboardDonationRequest = DemoDonationRequest & {
  donorName?: string;
  donorEmail?: string;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mapRequest(item: ApiRequest): DashboardDonationRequest {
  return {
    ...item,
    id: item.id || item._id || "",
    donationDate: formatDate(item.donationDate),
    ownerScope: "session",
  } as DashboardDonationRequest;
}

function getRequestsFromResponse(payload: unknown): ApiRequest[] {
  const root = payload as Record<string, unknown> | null | undefined;
  const data = root?.data;
  const dataRecord = data as Record<string, unknown> | null | undefined;

  const candidates: unknown[] = [
    data,
    dataRecord?.requests,
    dataRecord?.data,
    root?.requests,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate as ApiRequest[];
  }

  return [];
}

async function getErrorMessage(response: Response) {
  try {
    const payload = await response.json();
    return payload.message || "Something went wrong.";
  } catch {
    return "Something went wrong.";
  }
}

export function DonorDashboardView() {
  const {
    displayName,
    displayBloodGroup,
    displayDistrict,
    displayUpazila,
  } = useDashboardSession();
  const router = useRouter();
  const toast = useToast();

  const [requests, setRequests] = useState<DashboardDonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingRequest, setDeletingRequest] =
    useState<DashboardDonationRequest | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/donation-requests/my-requests?page=1&limit=100`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const payload = await response.json();
      const records = getRequestsFromResponse(payload);

      const mappedRequests = records.map(mapRequest);

      // Backend already sorts requests by createdAt (newest first).
      // Keep the original API order to preserve the correct recent requests.
      setRequests(mappedRequests);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchRequests());
  }, [fetchRequests]);

  const recentRequests = useMemo(
    () => requests.slice(0, 3),
    [requests]
  );

  const counts = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "pending").length,
      inprogress: requests.filter((r) => r.status === "inprogress").length,
      done: requests.filter((r) => r.status === "done").length,
      canceled: requests.filter((r) => r.status === "canceled").length,
    }),
    [requests]
  );

  const bloodGroupStats = useMemo(
    () =>
      BLOOD_GROUPS.map((group) => ({
        group,
        count: requests.filter((r) => r.bloodGroup === group).length,
      })),
    [requests]
  );

  const maxBloodCount = Math.max(
    1,
    ...bloodGroupStats.map((item) => item.count)
  );

  const completionRate =
    counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;

  const statusBreakdown = [
    { label: "Pending", count: counts.pending, barClass: "bg-amber-500" },
    {
      label: "In Progress",
      count: counts.inprogress,
      barClass: "bg-sky-600",
    },
    { label: "Done", count: counts.done, barClass: "bg-emerald-600" },
    { label: "Canceled", count: counts.canceled, barClass: "bg-zinc-400" },
  ];

  const updateStatus = async (
    request: DashboardDonationRequest,
    status: "done" | "canceled"
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/api/donation-requests/${request.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      toast.success(
        "Status updated",
        `"${request.recipientName}" marked as ${
          status === "done" ? "Done" : "Canceled"
        }.`
      );

      await fetchRequests();
    } catch (err) {
      toast.error(
        "Status update failed",
        err instanceof Error ? err.message : "Failed to update status."
      );
    }
  };

  const deleteRequest = async () => {
    if (!deletingRequest) return;

    try {
      const response = await fetch(
        `${API_URL}/api/donation-requests/${deletingRequest.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      toast.success(
        "Request deleted",
        `"${deletingRequest.recipientName}" was deleted successfully.`
      );

      setDeletingRequest(null);
      await fetchRequests();
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof Error ? err.message : "Failed to delete request."
      );
    }
  };

  const columns: DataTableColumn<DashboardDonationRequest>[] = [
    {
      key: "recipient",
      header: "Recipient",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.recipientName}</p>
          <p className="text-xs text-muted">{row.hospitalName}</p>
        </div>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="text-xs whitespace-nowrap text-muted">
          {row.upazila}, {row.district}
        </span>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood",
      render: (row) => (
        <span className="font-display inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-blush px-2 text-sm font-semibold text-burgundy">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: "date",
      header: "Donation Date",
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <p className="font-medium text-ink">{row.donationDate}</p>
          <p className="text-muted">{row.donationTime}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "donor",
      header: "Donor Information",
      render: (row) => (
        <div className="min-w-36 text-xs">
          {row.status === "inprogress" && row.donorName ? (
            <>
              <p className="font-semibold text-ink">{row.donorName}</p>
              <p className="text-muted">
                {row.donorEmail || "Email unavailable"}
              </p>
            </>
          ) : (
            <span className="text-muted-light">Not assigned</span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              router.push(`/donation-requests/${row.id}?from=dashboard`)
            }
            title="View request details"
            className="btn btn-secondary btn-sm"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

          <button
            type="button"
            onClick={() =>
              router.push(`/dashboard/edit-donation-request/${row.id}`)
            }
            title="Edit request"
            className="btn btn-secondary btn-sm"
          >
            <PencilIcon className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setDeletingRequest(row)}
            title="Delete request"
            className="btn btn-danger btn-sm"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          {row.status === "inprogress" && (
            <>
              <button
                type="button"
                onClick={() => void updateStatus(row, "done")}
                className="btn btn-success btn-sm"
              >
                Done
              </button>

              <button
                type="button"
                onClick={() => void updateStatus(row, "canceled")}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Donor Dashboard"
        title={`Welcome back, ${displayName}`}
        description={`Blood Group: ${displayBloodGroup} • Area: ${displayUpazila}, ${displayDistrict}`}
        actions={
          <Link href="/dashboard/create-donation-request" className="btn btn-primary group">
            <PlusCircleIcon className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
            <span>Create Donation Request</span>
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          Your donation request information and dashboard statistics are now
          synced with your account.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-[#F0C4CB] bg-[#FDECEE] p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="font-medium text-crimson">{error}</span>
          <button
            type="button"
            onClick={() => void fetchRequests()}
            className="btn btn-secondary btn-sm shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Requests Created"
          value={loading ? "…" : counts.total}
          badgeText="Live Data"
          helperText="All requests in your personal workspace"
          icon={<ListChecksIcon className="h-5 w-5" />}
          accent="burgundy"
        />

        <StatCard
          label="Pending Requests"
          value={loading ? "…" : counts.pending}
          badgeText="Live Data"
          helperText="Awaiting donor confirmation"
          icon={<ClockIcon className="h-5 w-5" />}
        />

        <StatCard
          label="In-Progress Requests"
          value={loading ? "…" : counts.inprogress}
          badgeText="Live Data"
          helperText="Ready to mark Done or Cancel"
          icon={<HeartPulseIcon className="h-5 w-5" />}
        />

        <StatCard
          label="Completed Donations"
          value={loading ? "…" : counts.done}
          badgeText="Live Data"
          helperText="Successfully completed requests"
          icon={<DropletIcon className="h-5 w-5" />}
          accent="neutral"
        />
      </div>

      {/* Request Insights: status breakdown, blood group chart & completion ring */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="donor-chart-heading"
          className="card min-w-0 p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="donor-chart-heading" className="display-heading text-lg">
                Your Request Overview
              </h2>

              <p className="mt-1 text-xs text-muted">
                Live status breakdown and distribution across blood groups for
                the requests you created.
              </p>
            </div>

            <span className="rounded-full border border-mist bg-ivory px-2.5 py-1 font-mono text-[0.625rem] font-semibold tracking-wider text-burgundy uppercase">
              {loading ? "…" : counts.total} Total
            </span>
          </div>

          {/* Status summary */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statusBreakdown.map((item) => {
              const percentage =
                counts.total > 0
                  ? Math.round((item.count / counts.total) * 100)
                  : 0;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-mist-soft bg-ivory/60 p-3 transition-colors duration-200 hover:bg-ivory"
                >
                  <p className="text-xs text-muted">{item.label}</p>

                  <p className="font-display mt-1 text-xl font-semibold text-ink tabular-nums">
                    {loading ? "…" : item.count}
                  </p>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-mist">
                    <div
                      className={`h-full rounded-full ${item.barClass} transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Blood group bar chart */}
          <div className="mt-6 border-t border-mist-soft pt-5">
            <p className="font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
              Your Requests by Blood Group
            </p>

            <div className="mt-4 grid h-36 grid-cols-8 items-end gap-2 sm:gap-3">
              {bloodGroupStats.map((item) => {
                const heightPct = Math.max(
                  12,
                  Math.round((item.count / maxBloodCount) * 100)
                );

                return (
                  <div
                    key={item.group}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[11px] font-bold text-burgundy tabular-nums">
                      {loading ? "…" : item.count}
                    </span>

                    <div className="flex w-full max-w-8 flex-1 items-end rounded-lg bg-ivory p-0.5">
                      <div
                        className="w-full rounded-md bg-crimson transition-all"
                        style={{
                          height: `${loading ? 12 : heightPct}%`,
                        }}
                      />
                    </div>

                    <span className="text-[11px] font-semibold text-ink">
                      {item.group}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="donor-completion-heading"
          className="card flex min-w-0 flex-col p-6 lg:col-span-5"
        >
          <h2 id="donor-completion-heading" className="display-heading text-lg">
            Completion Snapshot
          </h2>

          <p className="mt-1 text-xs text-muted">
            How your blood donation requests are progressing overall.
          </p>

          <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-7 sm:flex-row lg:flex-col xl:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg
                viewBox="0 0 100 100"
                role="img"
                aria-label={`${completionRate}% of requests completed`}
                className="h-full w-full"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="var(--redora-mist)"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="var(--redora-crimson)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={DONUT_CIRCUMFERENCE}
                  strokeDashoffset={
                    DONUT_CIRCUMFERENCE * (1 - completionRate / 100)
                  }
                  transform="rotate(-90 50 50)"
                  className="transition-all duration-500"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                  {loading ? "…" : `${completionRate}%`}
                </span>
                <span className="font-mono text-[0.5625rem] font-semibold tracking-wider text-muted uppercase">
                  Completed
                </span>
              </div>
            </div>

            <ul className="w-full space-y-3">
              {statusBreakdown.map((item) => {
                const percentage =
                  counts.total > 0
                    ? Math.round((item.count / counts.total) * 100)
                    : 0;

                return (
                  <li key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 rounded-full ${item.barClass}`}
                        />
                        {item.label}
                      </span>

                      <span className="font-mono font-semibold text-burgundy tabular-nums">
                        {loading ? "…" : `${item.count} · ${percentage}%`}
                      </span>
                    </div>

                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
                      <div
                        className={`h-full rounded-full ${item.barClass} transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      {(loading || requests.length > 0) && (
        <section
          aria-labelledby="recent-donor-requests-heading"
          className="space-y-4"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2
                id="recent-donor-requests-heading"
                className="display-heading text-xl"
              >
                Recent donation requests
              </h2>

              <p className="mt-1 text-xs text-muted">
                Showing up to 3 most recent requests from your account.
              </p>
            </div>

            <Link
              href="/dashboard/my-donation-requests"
              className="link-underline inline-flex items-center gap-1.5 self-start text-sm font-semibold text-crimson"
            >
              <span>View All My Requests</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <DataTable
              columns={columns}
              data={recentRequests}
              rowKey={(row) => row.id}
            />
          )}
        </section>
      )}

      <ConfirmationModal
        open={Boolean(deletingRequest)}
        onClose={() => setDeletingRequest(null)}
        title="Delete Donation Request"
        message={
          deletingRequest
            ? `Are you sure you want to remove the request for "${deletingRequest.recipientName}"?`
            : ""
        }
        confirmLabel="Delete Request"
        onConfirm={() => void deleteRequest()}
      />
    </div>
  );
}
