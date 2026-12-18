
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { RequestDetailModal } from "@/components/dashboard/RequestDetailModal";
import { EditRequestModal } from "@/components/dashboard/EditRequestModal";
import type { UpdateRequestInput } from "@/components/providers/RedoraDemoProvider";
import {
  ArrowRightIcon,
  CheckIcon,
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

function getRequestsFromResponse(payload: any): ApiRequest[] {
  const data = payload?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.requests)) return data.requests;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(payload?.requests)) return payload.requests;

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

  const [requests, setRequests] = useState<DashboardDonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [viewingRequest, setViewingRequest] =
    useState<DashboardDonationRequest | null>(null);

  const [editingRequest, setEditingRequest] =
    useState<DashboardDonationRequest | null>(null);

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
    void fetchRequests();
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
    }),
    [requests]
  );

  const updateStatus = async (
    request: DashboardDonationRequest,
    status: "done" | "canceled"
  ) => {
    try {
      setFeedback("");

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

      setFeedback(
        `"${request.recipientName}" marked as ${
          status === "done" ? "Done" : "Canceled"
        }.`
      );

      await fetchRequests();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to update status."
      );
    }
  };

  const saveRequest = async (
    id: string,
    input: UpdateRequestInput
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/api/donation-requests/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setEditingRequest(null);
      setFeedback("Donation request updated successfully.");

      await fetchRequests();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to update request."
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

      setFeedback(
        `"${deletingRequest.recipientName}" was deleted successfully.`
      );

      setDeletingRequest(null);
      await fetchRequests();
    } catch (err) {
      setFeedback(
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
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-[#77717A]">
          {row.upazila}, {row.district}
        </span>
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
      key: "date",
      header: "Donation Date",
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <p className="font-medium text-[#242124]">
            {row.donationDate}
          </p>
          <p className="text-[#77717A]">
            {row.donationTime}
          </p>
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
              <p className="font-semibold text-[#242124]">
                {row.donorName}
              </p>
              <p className="text-[#77717A]">
                {row.donorEmail || "Email unavailable"}
              </p>
            </>
          ) : (
            <span className="text-[#99939B]">
              Not assigned
            </span>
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
            onClick={() => setViewingRequest(row)}
            title="View request details"
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

          <button
            type="button"
            onClick={() => setEditingRequest(row)}
            title="Edit request"
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            <PencilIcon className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setDeletingRequest(row)}
            title="Delete request"
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-medium text-[#B91C35] hover:bg-[#B91C35] hover:text-white"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          {row.status === "inprogress" && (
            <>
              <button
                type="button"
                onClick={() => void updateStatus(row, "done")}
                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Done
              </button>

              <button
                type="button"
                onClick={() => void updateStatus(row, "canceled")}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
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
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#8F1830]"
          >
            <PlusCircleIcon className="h-4 w-4" />
            <span>Create Donation Request</span>
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
        <p>
          Your donation request information and dashboard statistics are now
          synced with your account.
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}

          <button
            type="button"
            onClick={() => void fetchRequests()}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Requests Created"
          value={loading ? "..." : counts.total}
          badgeText="Live Data"
          helperText="All requests in your personal workspace"
          icon={<ListChecksIcon className="h-5 w-5" />}
          accent="burgundy"
        />

        <StatCard
          label="Pending Requests"
          value={loading ? "..." : counts.pending}
          badgeText="Live Data"
          helperText="Awaiting donor confirmation"
          icon={<ClockIcon className="h-5 w-5" />}
        />

        <StatCard
          label="In-Progress Requests"
          value={loading ? "..." : counts.inprogress}
          badgeText="Live Data"
          helperText="Ready to mark Done or Cancel"
          icon={<HeartPulseIcon className="h-5 w-5" />}
        />

        <StatCard
          label="Completed Donations"
          value={loading ? "..." : counts.done}
          badgeText="Live Data"
          helperText="Successfully completed requests"
          icon={<DropletIcon className="h-5 w-5" />}
        />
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
                className="text-xl font-bold text-[#242124]"
              >
                Recent Donation Requests
              </h2>

              <p className="text-xs text-[#77717A]">
                Showing up to 3 most recent requests from your account.
              </p>
            </div>

            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C35] hover:text-[#8F1830]"
            >
              <span>View All My Requests</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#F1D8DC] bg-white p-8 text-center text-sm text-[#77717A]">
              Loading your donation requests...
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={recentRequests}
              rowKey={(row) => row.id}
            />
          )}
        </section>
      )}

      <RequestDetailModal
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
      />

      <EditRequestModal
        request={editingRequest}
        onClose={() => setEditingRequest(null)}
        onSave={saveRequest}
      />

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
