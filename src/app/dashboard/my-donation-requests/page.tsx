
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import type { UpdateRequestInput } from "@/components/providers/RedoraDemoProvider";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { RequestDetailModal } from "@/components/dashboard/RequestDetailModal";
import { EditRequestModal } from "@/components/dashboard/EditRequestModal";
import {
  CheckIcon,
  EyeIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@/components/ui/Icons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const PAGE_SIZE = 5;
const API_PAGE_SIZE = 50;

interface ApiDonationRequest {
  _id?: string;
  id?: string;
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
  status: DemoDonationRequest["status"];
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
}

type DashboardRequest = DemoDonationRequest & {
  donorName?: string;
  donorEmail?: string;
};

interface ApiResponse {
  data?: ApiDonationRequest[] | {
    requests?: ApiDonationRequest[];
    data?: ApiDonationRequest[];
  };
  pagination?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  message?: string;
}

function formatDate(value: string) {
  return value ? value.slice(0, 10) : "";
}

function mapApiRequest(item: ApiDonationRequest): DashboardRequest {
  return {
    id: item.id || item._id || "",
    recipientName: item.recipientName,
    requesterName: item.requesterName || "",
    requesterEmail: item.requesterEmail || "",
    ownerScope: "session",
    bloodGroup: item.bloodGroup,
    district: item.district,
    upazila: item.upazila,
    hospitalName: item.hospitalName,
    fullAddress: item.fullAddress,
    donationDate: formatDate(item.donationDate),
    donationTime: item.donationTime,
    requestMessage: item.requestMessage,
    status: item.status,
    featured: false,
    donorName: item.donorName,
    donorEmail: item.donorEmail,
    createdAt: item.createdAt || "",
  } as DashboardRequest;
}

async function getApiError(response: Response) {
  try {
    const result = await response.json();
    return result.message || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

function getRecords(payload: ApiResponse): ApiDonationRequest[] {
  const data = payload?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.requests)) return data.requests;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

async function fetchRequestPage(page: number) {
  const response = await fetch(
    `${API_URL}/api/donation-requests/my-requests?page=${page}&limit=${API_PAGE_SIZE}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(await getApiError(response));
  }

  return (await response.json()) as ApiResponse;
}

function MyDonationRequestsContent() {
  const [myRequests, setMyRequests] = useState<DashboardRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [viewingRequest, setViewingRequest] =
    useState<DashboardRequest | null>(null);
  const [editingRequest, setEditingRequest] =
    useState<DashboardRequest | null>(null);
  const [deletingRequest, setDeletingRequest] =
    useState<DashboardRequest | null>(null);

  const fetchMyRequests = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    try {
      // First request: get the first page and pagination information.
      const firstPayload = await fetchRequestPage(1);
      const firstRecords = getRecords(firstPayload);

      const totalPages = Math.max(
        1,
        firstPayload.pagination?.totalPages || 1
      );

      let allRecords = [...firstRecords];

      // Fetch the remaining pages when more than one page exists.
      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            fetchRequestPage(index + 2)
          )
        );

        for (const payload of remainingPages) {
          allRecords = [...allRecords, ...getRecords(payload)];
        }
      }

      setMyRequests(allRecords.map(mapApiRequest));
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Could not load your donation requests."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMyRequests();
  }, [fetchMyRequests]);

  const handleUpdateRequest = async (
    id: string,
    input: UpdateRequestInput
  ) => {
    setActionError("");
    setFeedback("");

    try {
      const response = await fetch(
        `${API_URL}/api/donation-requests/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      setEditingRequest(null);
      setFeedback("Donation request updated successfully.");

      await fetchMyRequests();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to update donation request."
      );
    }
  };

  const handleDeleteRequest = async () => {
    if (!deletingRequest || isDeleting) return;

    setIsDeleting(true);
    setActionError("");
    setFeedback("");

    try {
      const requestToDelete = deletingRequest;

      const response = await fetch(
        `${API_URL}/api/donation-requests/${requestToDelete.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      setMyRequests((previous) =>
        previous.filter((item) => item.id !== requestToDelete.id)
      );

      setDeletingRequest(null);
      setFeedback(
        `Deleted "${requestToDelete.recipientName}" successfully.`
      );
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to delete request."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusUpdate = async (
    request: DashboardRequest,
    status: "done" | "canceled"
  ) => {
    setActionError("");
    setFeedback("");

    try {
      const response = await fetch(
        `${API_URL}/api/donation-requests/${request.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      setMyRequests((previous) =>
        previous.map((item) =>
          item.id === request.id ? { ...item, status } : item
        )
      );

      setFeedback(
        `"${request.recipientName}" marked as ${
          status === "done" ? "Done" : "Canceled"
        } successfully.`
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to update donation status."
      );
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = myRequests.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;

      if (q) {
        const hay =
          `${item.recipientName} ${item.hospitalName} ${item.district} ${item.upazila} ${item.bloodGroup}`.toLowerCase();

        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "date-asc") {
        return a.donationDate.localeCompare(b.donationDate);
      }

      if (sortBy === "blood") {
        return a.bloodGroup.localeCompare(b.bloodGroup);
      }

      if (sortBy === "recipient") {
        return a.recipientName.localeCompare(b.recipientName);
      }

      return b.donationDate.localeCompare(a.donationDate);
    });
  }, [myRequests, searchQuery, statusFilter, sortBy]);

  const safePage = Math.min(
    currentPage,
    Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE))
  );

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const columns: DataTableColumn<DashboardRequest>[] = [
    {
      key: "recipient",
      header: "Recipient & Hospital",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#242124]">{row.recipientName}</p>
          <p className="text-xs text-[#77717A]">{row.hospitalName}</p>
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
      key: "blood",
      header: "Blood",
      render: (row) => (
        <span className="inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-[#FCEAEC] px-2 text-xs font-bold text-[#8F1830]">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: "dateTime",
      header: "Date & Time",
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <p className="font-medium text-[#242124]">{row.donationDate}</p>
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
            <span className="text-[#99939B]">Not assigned</span>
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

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

          {row.status === "inprogress" && (
            <>
              <button
                type="button"
                onClick={() => void handleStatusUpdate(row, "done")}
                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Done
              </button>

              <button
                type="button"
                onClick={() => void handleStatusUpdate(row, "canceled")}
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Donor Requests"
        title="My Donation Requests"
        description="View and manage the blood donation requests you have created."
        badge={
          <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
            {myRequests.length} Records
          </span>
        }
        actions={
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
          >
            <PlusCircleIcon className="h-4 w-4" />
            <span>Create Request</span>
          </Link>
        }
      />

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

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C35]"
        >
          {actionError}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-[#F1D8DC] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12">
        <SearchInput
          id="my-requests-search"
          label="Search"
          placeholder="Recipient, hospital, location..."
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          className="lg:col-span-5"
        />

        <FilterDropdown
          id="my-requests-status-filter"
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
          id="my-requests-sort"
          label="Sort By"
          value={sortBy}
          onChange={(val) => {
            setSortBy(val);
            setCurrentPage(1);
          }}
          options={[
            { value: "date-desc", label: "Newest Donation Date" },
            { value: "date-asc", label: "Earliest Donation Date" },
            { value: "blood", label: "Blood Group" },
            { value: "recipient", label: "Recipient Name" },
          ]}
          className="lg:col-span-4"
        />
      </div>

      {isLoading ? (
        <LoadingState />
      ) : pageError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-[#B91C35]">{pageError}</p>
          <button
            type="button"
            onClick={() => void fetchMyRequests()}
            className="mt-3 rounded-xl bg-[#B91C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8F1830]"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={paginatedRows}
            rowKey={(row) => row.id}
            emptyState={
              <EmptyState
                title="No matching donation requests"
                description="Adjust your search or status filter, or create a new donation request."
                action={
                  <Link
                    href="/dashboard/create-donation-request"
                    className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
                  >
                    Create Donation Request
                  </Link>
                }
              />
            }
          />

          <Pagination
            currentPage={safePage}
            totalItems={filteredAndSorted.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <RequestDetailModal
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
      />

      <EditRequestModal
        request={editingRequest}
        onClose={() => setEditingRequest(null)}
        onSave={handleUpdateRequest}
      />

      <ConfirmationModal
        open={Boolean(deletingRequest)}
        onClose={() => {
          if (!isDeleting) setDeletingRequest(null);
        }}
        title="Delete Donation Request"
        message={
          deletingRequest
            ? `Are you sure you want to delete the request for "${deletingRequest.recipientName}"?`
            : ""
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete Request"}
        onConfirm={() => void handleDeleteRequest()}
      />
    </div>
  );
}

export default function MyDonationRequestsPage() {
  return (
    <DashboardLayout
      allowedRoles={["donor"]}
      sectionName="My Donation Requests"
    >
      <MyDonationRequestsContent />
    </DashboardLayout>
  );
}
