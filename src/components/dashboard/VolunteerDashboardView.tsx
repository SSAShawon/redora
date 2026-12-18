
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
import { LoadingState } from "@/components/ui/LoadingState";
import { RequestDetailModal } from "@/components/dashboard/RequestDetailModal";
import {
  ArrowRightIcon,
  CheckIcon,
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

function getRequestsFromResponse(payload: any): ApiRequest[] {
  const data = payload?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.requests)) return data.requests;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(payload?.requests)) return payload.requests;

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

  const [requests, setRequests] = useState<DashboardRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [feedback, setFeedback] = useState("");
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
    void fetchRequests();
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
      setFeedback("");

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

      setFeedback(
        `"${request.recipientName}" status updated to ${nextStatus}.`
      );

      await fetchRequests();
    } catch (error) {
      setFeedback(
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
          <p className="font-semibold text-[#242124]">
            {row.recipientName}
          </p>
          <p className="text-xs text-[#77717A]">
            {row.hospitalName}
          </p>
        </div>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood",
      render: (row) => (
        <span className="inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-[#FCEAEC] px-2 text-xs font-bold text-[#8F1830]">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-[#77717A]">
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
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
            className="rounded-lg border border-[#E8D5D8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#242124] outline-none focus:border-[#B91C35] disabled:cursor-wait disabled:opacity-50"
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
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
            Volunteer View
          </span>
        }
        actions={
          <Link
            href="/dashboard/all-blood-donation-request"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
          >
            <span>Open All Requests</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
        <p>
          You can view all donation requests and update their statuses.
          Editing request details, deleting requests, managing users,
          and content management are restricted to Admins.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckIcon className="h-4 w-4 text-emerald-700" />
            {feedback}
          </span>

          <button
            type="button"
            onClick={() => setFeedback("")}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {pageError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          <p>{pageError}</p>

          <button
            type="button"
            onClick={() => void fetchRequests()}
            className="mt-3 font-semibold underline"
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
            <h2 className="text-xl font-bold text-[#242124]">
              Recent Donation Requests
            </h2>
            <p className="text-xs text-[#77717A]">
              Showing up to 5 most recent platform requests.
            </p>
          </div>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="text-xs font-semibold text-[#B91C35] hover:underline"
          >
            View All Requests
          </Link>
        </div>

        {isLoading ? (
          <LoadingState />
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
