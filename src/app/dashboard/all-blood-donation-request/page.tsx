
"use client";

import { useEffect, useMemo, useState } from "react";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import type {
  DemoDonationRequest,
  DonationRequestStatus,
} from "@/lib/mock-data/donations";
import type { UpdateRequestInput } from "@/components/providers/RedoraDemoProvider";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { RequestDetailModal } from "@/components/dashboard/RequestDetailModal";
import { EditRequestModal } from "@/components/dashboard/EditRequestModal";
import {
  CheckIcon,
  EyeIcon,
  InfoIcon,
  PencilIcon,
  TrashIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const PAGE_SIZE = 6;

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
    createdAt: item.createdAt
      ? String(item.createdAt).slice(0, 10)
      : "",
  };
}

function AllBloodDonationRequestsContent() {
  const { effectiveRole } = useDashboardSession();

  const isAdmin = effectiveRole === "admin";

  const [requests, setRequests] = useState<DemoDonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [viewingRequest, setViewingRequest] =
    useState<DemoDonationRequest | null>(null);

  const [editingRequest, setEditingRequest] =
    useState<DemoDonationRequest | null>(null);

  const [deletingRequest, setDeletingRequest] =
    useState<DemoDonationRequest | null>(null);

  // Fetch all requests from the backend.
  useEffect(() => {
    let isMounted = true;

    const fetchRequests = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetch(
          `${API_URL}/api/donation-requests/all?page=1&limit=50`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load donation requests."
          );
        }

        const mappedRequests: DemoDonationRequest[] = (
          result.data || []
        ).map((item: ApiDonationRequest) => mapApiRequest(item));

        if (isMounted) {
          setRequests(mappedRequests);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading requests."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRequests();

    return () => {
      isMounted = false;
    };
  }, []);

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
          `${item.recipientName} ${item.requesterName} ${item.hospitalName} ${item.district} ${item.upazila}`.toLowerCase();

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
      setFeedback("");

      const endpoint = isAdmin
        ? `/api/donation-requests/admin/${row.id}`
        : `/api/donation-requests/volunteer/${row.id}/status`;

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "PATCH",
        credentials: "include",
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
            ? { ...item, status: nextStatus }
            : item
        )
      );

      setFeedback(
        `Status for "${row.recipientName}" updated to "${nextStatus}".`
      );

      if (viewingRequest?.id === row.id) {
        setViewingRequest((previous) =>
          previous ? { ...previous, status: nextStatus } : null
        );
      }
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Failed to update request status."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Admin: edit request.
  const handleEditRequest = async (
    id: string,
    input: UpdateRequestInput
  ) => {
    const response = await fetch(
      `${API_URL}/api/donation-requests/admin/${id}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update request.");
    }

    setRequests((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              ...input,
              donationDate: input.donationDate,
            }
          : item
      )
    );

    setEditingRequest(null);
    setFeedback("Donation request updated successfully.");
  };

  // Admin: delete request.
  const handleDeleteRequest = async () => {
    if (!deletingRequest) return;

    const requestToDelete = deletingRequest;

    const response = await fetch(
      `${API_URL}/api/donation-requests/admin/${requestToDelete.id}`,
      {
        method: "DELETE",
        credentials: "include",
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
    setFeedback(
      `"${requestToDelete.recipientName}" deleted successfully.`
    );
  };

  const columns: DataTableColumn<DemoDonationRequest>[] = [
    {
      key: "recipient",
      header: "Recipient & Hospital",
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
        <span className="text-xs text-[#77717A] whitespace-nowrap">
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
      header: "Date & Time",
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <p className="font-medium text-[#242124]">
            {row.donationDate}
          </p>
          <p className="text-[#77717A]">{row.donationTime}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "updateStatus",
      header: "Update Status",
      render: (row) => (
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
          className="rounded-lg border border-[#E8D5D8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#242124] outline-none focus:border-[#B91C35] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="pending">Pending</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
          <option value="canceled">Canceled</option>
        </select>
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => setEditingRequest(row)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
              >
                <PencilIcon className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setDeletingRequest(row)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-medium text-[#B91C35] hover:bg-[#B91C35] hover:text-white"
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
          <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
            {requests.length} Total Requests
          </span>
        }
      />

      {!isAdmin ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
        >
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
          <p>
            Volunteer permission mode: You can view request details
            and update donation statuses. Edit and Delete actions are
            restricted to Admins.
          </p>
        </div>
      ) : null}

      {feedback ? (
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
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {loadError}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 rounded-2xl border border-[#F1D8DC] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12">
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
        <div className="rounded-2xl border border-[#F1D8DC] bg-white p-10 text-center text-sm text-[#77717A]">
          Loading donation requests...
        </div>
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

      <RequestDetailModal
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
        showRequesterEmail={isAdmin}
      />

      {isAdmin ? (
        <>
          <EditRequestModal
            request={editingRequest}
            onClose={() => setEditingRequest(null)}
            onSave={handleEditRequest}
          />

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
        </>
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
