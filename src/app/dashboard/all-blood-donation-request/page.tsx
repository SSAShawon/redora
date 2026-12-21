
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { authFetch } from "@/lib/api-fetch";
import type {
  DemoDonationRequest,
  DonationRequestStatus,
} from "@/lib/mock-data/donations";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import {
  EyeIcon,
  InfoIcon,
  PencilIcon,
  TrashIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const PAGE_SIZE = 6;

const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

// Mirrors the backend transition rules for admins and volunteers.
const NEXT_STATUS_OPTIONS: Record<
  DonationRequestStatus,
  DonationRequestStatus[]
> = {
  pending: ["canceled"],
  inprogress: ["done", "canceled", "pending"],
  done: ["pending"],
  canceled: ["pending"],
};

type ApiDonationRequest = {
  id?: string;
  _id?: string;
  recipientName: string;
  requesterName?: string;
  requesterEmail?: string;
  bloodGroup: DemoDonationRequest["bloodGroup"];
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationRequestStatus;
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
};

function mapApiRequest(item: ApiDonationRequest): DemoDonationRequest {
  return {
    id: item.id || item._id || "",
    recipientName: item.recipientName,
    requesterName: item.requesterName || "Requester",
    requesterEmail: item.requesterEmail || "",
    ownerScope: "community",
    bloodGroup: item.bloodGroup,
    district: item.district,
    upazila: item.upazila,
    hospitalName: item.hospitalName,
    fullAddress: item.fullAddress,
    donationDate: item.donationDate
      ? String(item.donationDate).slice(0, 10)
      : "",
    donationTime: item.donationTime,
    requestMessage: item.requestMessage,
    status: item.status,
    featured: false,
    donorName: item.donorName,
    donorEmail: item.donorEmail,
    createdAt: item.createdAt
      ? String(item.createdAt).slice(0, 10)
      : "",
  };
}

function AllBloodDonationRequestsContent() {
  const { effectiveRole } = useDashboardSession();
  const router = useRouter();
  const toast = useToast();

  const isAdmin = effectiveRole === "admin";

  const [requests, setRequests] = useState<DemoDonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingRequest, setDeletingRequest] =
    useState<DemoDonationRequest | null>(null);

  // Fetch every page of requests from the backend.
  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const collected: DemoDonationRequest[] = [];
      let page = 1;
      let totalPages = 1;

      do {
        const response = await authFetch(
          `${API_URL}/api/donation-requests/all?page=${page}&limit=50`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load donation requests."
          );
        }

        const items: ApiDonationRequest[] = Array.isArray(result.data)
          ? result.data
          : [];

        collected.push(...items.map((item) => mapApiRequest(item)));

        totalPages = Math.max(
          1,
          Math.floor(Number(result.pagination?.totalPages) || 1)
        );
        page += 1;
      } while (page <= totalPages);

      setRequests(collected);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading requests."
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

  // Search and filters.
  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return requests.filter((item) => {
      if (statusFilter && item.status !== statusFilter) {
        return false;
      }

      if (bloodGroupFilter && item.bloodGroup !== bloodGroupFilter) {
        return false;
      }

      if (q) {
        const hay =
          `${item.recipientName} ${item.requesterName} ${item.requesterEmail} ${item.hospitalName} ${item.district} ${item.upazila} ${item.donorName || ""}`.toLowerCase();

        if (!hay.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [requests, searchQuery, statusFilter, bloodGroupFilter]);

  const safePage = Math.min(
    currentPage,
    Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE))
  );

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;

    return filteredRequests.slice(start, start + PAGE_SIZE);
  }, [filteredRequests, safePage]);

  // Update request status through the backend.
  const handleStatusUpdate = async (
    row: DemoDonationRequest,
    nextStatus: DonationRequestStatus
  ) => {
    if (row.status === nextStatus) return;

    try {
      setIsSaving(true);

      const endpoint = isAdmin
        ? `/api/donation-requests/admin/${row.id}`
        : `/api/donation-requests/volunteer/${row.id}/status`;

      const response = await authFetch(`${API_URL}${endpoint}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update status.");
      }

      setRequests((previous) =>
        previous.map((item) =>
          item.id === row.id
            ? {
                ...item,
                status: nextStatus,
                // The backend clears the assigned donor when a request is
                // moved back to pending, and donor details are only shown
                // while a request is in progress.
                donorName:
                  nextStatus === "pending" ? undefined : item.donorName,
                donorEmail:
                  nextStatus === "pending" ? undefined : item.donorEmail,
              }
            : item
        )
      );

      toast.success(
        "Status updated",
        `Status for "${row.recipientName}" updated to "${nextStatus}".`
      );
    } catch (error) {
      toast.error(
        "Status update failed",
        error instanceof Error
          ? error.message
          : "Failed to update request status."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Admin: delete request.
  const handleDeleteRequest = async () => {
    if (!deletingRequest) return;

    const requestToDelete = deletingRequest;

    try {
      const response = await authFetch(
        `${API_URL}/api/donation-requests/admin/${requestToDelete.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete request.");
      }

      setRequests((previous) =>
        previous.filter((item) => item.id !== requestToDelete.id)
      );

      setDeletingRequest(null);
      toast.success(
        "Request deleted",
        `"${requestToDelete.recipientName}" deleted successfully.`
      );
    } catch (error) {
      toast.error(
        "Delete failed",
        error instanceof Error
          ? error.message
          : "Failed to delete request."
      );
    }
  };

  const columns: DataTableColumn<DemoDonationRequest>[] = [
    {
      key: "recipient",
      header: "Recipient & Hospital",
      className: "!px-2.5",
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
      key: "requester",
      header: "Requester",
      className: "!px-2.5",
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-ink">{row.requesterName}</p>
          {row.requesterEmail ? (
            <p className="text-muted">{row.requesterEmail}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: "location",
      header: "Location",
      className: "!px-2.5",
      render: (row) => (
        <span className="text-xs text-muted whitespace-nowrap">
          {row.upazila}, {row.district}
        </span>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood",
      className: "!px-2.5",
      render: (row) => (
        <span className="inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-blush px-2 font-mono text-xs font-bold text-burgundy">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: "date",
      header: "Date & Time",
      className: "!px-2.5",
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <p className="font-medium text-ink">
            {row.donationDate}
          </p>
          <p className="text-muted">{row.donationTime}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "!px-2.5",
      render: (row) => (
        <div className="flex flex-col items-start gap-1.5">
          <StatusBadge status={row.status} />
          <select
            aria-label={`Change status for ${row.recipientName}`}
            value={row.status}
            disabled={isSaving}
            onChange={(e) =>
              handleStatusUpdate(
                row,
                e.target.value as DonationRequestStatus
              )
            }
            className="input-field !w-auto !rounded-lg !px-2.5 !py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value={row.status}>{STATUS_LABELS[row.status]}</option>
            {NEXT_STATUS_OPTIONS[row.status]?.map((nextStatus) => (
              <option key={nextStatus} value={nextStatus}>
                {nextStatus === "pending"
                  ? "Reopen (Pending)"
                  : STATUS_LABELS[nextStatus]}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: "donor",
      header: "Donor Information",
      className: "!px-2.5",
      render: (row) => (
        <div className="text-xs">
          {row.status === "inprogress" && row.donorName ? (
            <>
              <p className="font-semibold text-ink">{row.donorName}</p>
              <p className="text-muted">
                {row.donorEmail || "Email unavailable"}
              </p>
            </>
          ) : (
            <span className="text-[#99939B]">Not assigned</span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "!px-2.5",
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

          {isAdmin ? (
            <>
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
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          isAdmin
            ? "Admin Request Oversight"
            : "Volunteer Request Queue"
        }
        title="All Blood Donation Requests"
        description={
          isAdmin
            ? "Inspect, filter, edit, update status, or remove any blood donation request."
            : "Inspect, filter, and update status for community blood donation requests. Editing and deletion are restricted to Admins."
        }
        badge={
          <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
            {requests.length} Total Requests
          </span>
        }
      />

      {!isAdmin ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
        >
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
          <p>
            Volunteer permission mode: You can view request details
            and update donation statuses. Edit and Delete actions are
            restricted to Admins.
          </p>
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-[#F0C4CB] bg-[#FDECEE] p-4 text-sm text-crimson sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="font-medium">{loadError}</span>
          <button
            type="button"
            onClick={() => void fetchRequests()}
            className="btn btn-secondary btn-sm shrink-0"
          >
            Try again
          </button>
        </div>
      ) : null}

      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-12">
        <SearchInput
          id="all-requests-search"
          label="Search Requests"
          placeholder="Recipient, requester, hospital, district..."
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          className="lg:col-span-6"
        />

        <FilterDropdown
          id="all-requests-status"
          label="Status"
          value={statusFilter}
          placeholderOption="All Statuses"
          onChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          options={[
            { value: "pending", label: "Pending" },
            { value: "inprogress", label: "In Progress" },
            { value: "done", label: "Done" },
            { value: "canceled", label: "Canceled" },
          ]}
          className="lg:col-span-3"
        />

        <FilterDropdown
          id="all-requests-blood"
          label="Blood Group"
          value={bloodGroupFilter}
          placeholderOption="All Blood Groups"
          onChange={(val) => {
            setBloodGroupFilter(val);
            setCurrentPage(1);
          }}
          options={BLOOD_GROUPS.map((g) => ({
            value: g,
            label: g,
          }))}
          className="lg:col-span-3"
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : (
        <DataTable
          columns={columns}
          data={paginatedRows}
          rowKey={(row) => row.id}
          emptyState={
            <EmptyState
              title="No donation requests found"
              description="Try adjusting your search query, status filter, or blood group filter."
            />
          }
        />
      )}

      {!isLoading && filteredRequests.length > 0 ? (
        <Pagination
          currentPage={safePage}
          totalItems={filteredRequests.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      ) : null}

      {isAdmin ? (
        <ConfirmationModal
          open={Boolean(deletingRequest)}
          onClose={() => setDeletingRequest(null)}
          title="Delete Blood Donation Request"
          message={
            deletingRequest
              ? `Are you sure you want to permanently remove "${deletingRequest.recipientName}"?`
              : ""
          }
          confirmLabel="Delete Request"
          onConfirm={handleDeleteRequest}
        />
      ) : null}
    </div>
  );
}

export default function AllBloodDonationRequestsPage() {
  return (
    <DashboardLayout
      allowedRoles={["admin", "volunteer"]}
      sectionName="All Blood Donation Requests"
    >
      <AllBloodDonationRequestsContent />
    </DashboardLayout>
  );
}
