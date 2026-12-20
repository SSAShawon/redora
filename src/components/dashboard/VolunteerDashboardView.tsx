
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import type { DonationRequestStatus } from "@/lib/mock-data/donations";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { RequestDetailModal } from "@/components/dashboard/RequestDetailModal";
import {
  ArrowRightIcon,
  ClockIcon,
  DropletIcon,
  EyeIcon,
  HeartPulseIcon,
  InfoIcon,
  ListChecksIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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
  status: DonationRequestStatus;
  createdAt?: string;
  updatedAt?: string;
  requesterName?: string;
  requesterEmail?: string;
  donorName?: string;
};

type DashboardRequest = DemoDonationRequest & {
  requesterName?: string;
  donorName?: string;
};

function mapRequest(item: ApiRequest): DashboardRequest {
  return {
    ...item,
    id: item.id || item._id || "",
    donationDate: item.donationDate,
    ownerScope: "session",
  } as DashboardRequest;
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

async function getApiError(response: Response) {
  try {
    const result = await response.json();
    return result.message || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export function VolunteerDashboardView() {
  const { displayName } = useDashboardSession();
  const toast = useToast();

  const [requests, setRequests] = useState<DashboardRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [viewingRequest, setViewingRequest] =
    useState<DashboardRequest | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      setIsLoading(true);
      setPageError("");

      const response = await fetch(
        `${API_URL}/api/donation-requests/all?page=1&limit=100`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const payload = await response.json();

      if (payload.success === false) {
        throw new Error(payload.message || "Failed to load requests.");
      }

      const records = getRequestsFromResponse(payload);
      setRequests(records.map(mapRequest));
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Could not load donation requests."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchRequests());
  }, [fetchRequests]);

  const counts = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "pending").length,
      inprogress: requests.filter((r) => r.status === "inprogress").length,
      done: requests.filter((r) => r.status === "done").length,
    }),
    [requests]
  );

  const updateStatus = async (
    request: DashboardRequest,
    nextStatus: DonationRequestStatus
  ) => {
    try {
      setUpdatingId(request.id);

      const response = await fetch(
        `${API_URL}/api/donation-requests/volunteer/${request.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      toast.success(
        "Status updated",
        `"${request.recipientName}" status updated to ${nextStatus}.`
      );

      await fetchRequests();
    } catch (error) {
      toast.error(
        "Status update failed",
        error instanceof Error
          ? error.message
          : "Failed to update request status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: DataTableColumn<DashboardRequest>[] = [
    {
      key: "recipient",
      header: "Recipient",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">
            {row.recipientName}
          </p>
          <p className="text-xs text-muted">
            {row.hospitalName}
          </p>
        </div>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood",
      render: (row) => (
        <span className="inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-blush px-2 text-xs font-bold text-burgundy">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-muted">
          {row.upazila}, {row.district}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Permitted Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewingRequest(row)}
            title="View request details"
            className="btn btn-secondary btn-sm"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

          <select
            aria-label={`Update status for ${row.recipientName}`}
            value={row.status}
            disabled={updatingId === row.id}
            onChange={(event) => {
              const nextStatus = event.target.value as DonationRequestStatus;

              if (nextStatus !== row.status) {
                void updateStatus(row, nextStatus);
              }
            }}
            className="input-field !w-auto !rounded-lg !px-2.5 !py-1.5 text-xs font-semibold disabled:cursor-wait disabled:opacity-50"
          >
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Done</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Volunteer Workspace"
        title={`Welcome, ${displayName}`}
        description="Monitor community blood donation requests and update request coordination statuses."
        badge={
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wider text-indigo-800 uppercase">
            Volunteer View
          </span>
        }
        actions={
          <Link
            href="/dashboard/all-blood-donation-request"
            className="btn btn-primary group"
          >
            <span>Open All Requests</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          You can view all donation requests and update their statuses.
          Editing request details, deleting requests, managing users,
          and content management are restricted to Admins.
        </p>
      </div>

      {pageError && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-[#F0C4CB] bg-[#FDECEE] p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="font-medium text-crimson">{pageError}</span>

          <button
            type="button"
            onClick={() => void fetchRequests()}
            className="btn btn-secondary btn-sm shrink-0"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Donation Requests"
          value={isLoading ? "..." : counts.total}
          badgeText="Live Data"
          helperText="All platform donation requests"
          icon={<ListChecksIcon className="h-5 w-5" />}
          accent="burgundy"
        />

        <StatCard
          label="Pending Requests"
          value={isLoading ? "..." : counts.pending}
          badgeText="Live Data"
          helperText="Awaiting donor confirmation"
          icon={<ClockIcon className="h-5 w-5" />}
        />

        <StatCard
          label="In-Progress Requests"
          value={isLoading ? "..." : counts.inprogress}
          badgeText="Live Data"
          helperText="Currently being coordinated"
          icon={<HeartPulseIcon className="h-5 w-5" />}
        />

        <StatCard
          label="Completed Requests"
          value={isLoading ? "..." : counts.done}
          badgeText="Live Data"
          helperText="Successfully completed donations"
          icon={<DropletIcon className="h-5 w-5" />}
        />
      </div>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="display-heading text-xl">
              Recent Donation Requests
            </h2>
            <p className="mt-1 text-xs text-muted">
              Showing up to 5 most recent platform requests.
            </p>
          </div>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="link-underline self-start text-xs font-semibold text-crimson"
          >
            View All Requests
          </Link>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : (
          <DataTable
            columns={columns}
            data={requests.slice(0, 5)}
            rowKey={(row) => row.id}
          />
        )}
      </section>

      <RequestDetailModal
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
      />
    </div>
  );
}
