
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { UserRole } from "@/lib/auth-helpers";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { CheckIcon, EyeIcon, InfoIcon } from "@/components/ui/Icons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const PAGE_SIZE = 6;

type UserStatus = "active" | "blocked";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
  status: UserStatus;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt: string | null;
}

interface PendingUserAction {
  user: UserRecord;
  type: "toggle-status" | "make-volunteer" | "make-admin";
}

interface UsersResponse {
  success: boolean;
  message: string;
  data: UserRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function getApiError(response: Response) {
  try {
    const result = await response.json();
    return result.message || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AllUsersContent() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);

  const [viewingUser, setViewingUser] = useState<UserRecord | null>(null);
  const [pendingAction, setPendingAction] =
    useState<PendingUserAction | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });

      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }

      if (roleFilter) {
        params.set("role", roleFilter);
      }

      if (statusFilter) {
        params.set("status", statusFilter);
      }

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const result: UsersResponse = await response.json();

      if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid users response.");
      }

      setUsers(result.data);
      setTotalUsers(result.pagination?.total ?? result.data.length);

      const totalPages = result.pagination?.totalPages ?? 1;

      if (currentPage > totalPages) {
        setCurrentPage(Math.max(1, totalPages));
      }
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Could not load users."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchQuery, roleFilter, statusFilter]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const confirmDialogProps = useMemo(() => {
    if (!pendingAction) return null;

    const { user, type } = pendingAction;

    if (type === "toggle-status") {
      const nextActionLabel =
        user.status === "active" ? "Block" : "Unblock";

      return {
        title: `${nextActionLabel} User`,
        message: `Are you sure you want to ${nextActionLabel.toLowerCase()} "${user.name}"? This will update the user's account status.`,
        confirmLabel: `${nextActionLabel} User`,
        variant:
          user.status === "active"
            ? ("danger" as const)
            : ("primary" as const),
      };
    }

    const nextRole: UserRole =
      type === "make-volunteer" ? "volunteer" : "admin";

    return {
      title: `Promote User to ${nextRole === "admin" ? "Admin" : "Volunteer"}`,
      message: `Confirm changing "${user.name}" from ${user.role} to ${nextRole}.`,
      confirmLabel: `Make ${nextRole === "admin" ? "Admin" : "Volunteer"}`,
      variant: "primary" as const,
    };
  }, [pendingAction]);

  const handleConfirmPendingAction = async () => {
    if (!pendingAction || isActionLoading) return;

    const { user, type } = pendingAction;

    setIsActionLoading(true);
    setFeedback("");
    setFeedbackError(false);

    try {
      let endpoint = "";
      let body: { status?: UserStatus; role?: UserRole } = {};
      let successMessage = "";

      if (type === "toggle-status") {
        const nextStatus: UserStatus =
          user.status === "active" ? "blocked" : "active";

        endpoint = `${API_URL}/api/admin/users/${encodeURIComponent(user.id)}/status`;
        body = { status: nextStatus };

        successMessage = `${user.name} has been ${nextStatus === "blocked" ? "blocked" : "unblocked"} successfully.`;
      } else {
        const nextRole: UserRole =
          type === "make-volunteer" ? "volunteer" : "admin";

        endpoint = `${API_URL}/api/admin/users/${encodeURIComponent(user.id)}/role`;
        body = { role: nextRole };

        successMessage = `${user.name} has been promoted to ${nextRole} successfully.`;
      }

      const response = await fetch(endpoint, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Action failed.");
      }

      setPendingAction(null);
      setFeedback(successMessage);

      await fetchUsers();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Could not update the user."
      );
      setFeedbackError(true);
    } finally {
      setIsActionLoading(false);
    }
  };

  const columns: DataTableColumn<UserRecord>[] = [
    {
      key: "avatar",
      header: "Avatar",
      render: (row) => (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEAEC] text-xs font-bold text-[#8F1830]">
          {row.name.charAt(0).toUpperCase()}
        </span>
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#242124]">{row.name}</p>
          <p className="text-xs text-[#77717A]">
            {row.bloodGroup || "—"} • {row.district || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (row) => (
        <span className="text-xs text-[#77717A]">{row.email}</span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => <StatusBadge status={row.role} />,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewingUser(row)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </button>

          <button
            type="button"
            disabled={isActionLoading}
            onClick={() =>
              setPendingAction({ user: row, type: "toggle-status" })
            }
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              row.status === "active"
                ? "border border-red-200 bg-red-50/70 text-[#B91C35] hover:bg-[#B91C35] hover:text-white"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {row.status === "active" ? "Block" : "Unblock"}
          </button>

          {row.role === "donor" ? (
            <button
              type="button"
              disabled={isActionLoading}
              onClick={() =>
                setPendingAction({ user: row, type: "make-volunteer" })
              }
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
            >
              Make Volunteer
            </button>
          ) : null}

          {row.role !== "admin" ? (
            <button
              type="button"
              disabled={isActionLoading}
              onClick={() =>
                setPendingAction({ user: row, type: "make-admin" })
              }
              className="rounded-lg border border-[#8F1830]/25 bg-[#FCEAEC] px-2.5 py-1.5 text-xs font-semibold text-[#8F1830] hover:bg-[#8F1830] hover:text-white disabled:opacity-50"
            >
              Make Admin
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin User Management"
        title="All Users"
        description="Manage registered users, filter accounts, block access, and promote user roles."
        badge={
          <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
            {totalUsers} Users
          </span>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
        <p>
          User records, account status, and role information are retrieved
          directly from the REDORA database. Changes are saved to MongoDB.
        </p>
      </div>

      {feedback ? (
        <div
          role={feedbackError ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedbackError
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckIcon
              className={`h-4 w-4 ${
                feedbackError ? "text-red-700" : "text-emerald-700"
              }`}
            />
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

      <div className="grid gap-4 rounded-2xl border border-[#F1D8DC] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12">
        <SearchInput
          id="admin-users-search"
          label="Search Users"
          placeholder="Name, email, district..."
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          className="lg:col-span-6"
        />

        <FilterDropdown
          id="admin-users-role"
          label="Role"
          value={roleFilter}
          placeholderOption="All Roles"
          onChange={(val) => {
            setRoleFilter(val);
            setCurrentPage(1);
          }}
          options={[
            { value: "donor", label: "Donor" },
            { value: "volunteer", label: "Volunteer" },
            { value: "admin", label: "Admin" },
          ]}
          className="lg:col-span-3"
        />

        <FilterDropdown
          id="admin-users-status"
          label="Account Status"
          value={statusFilter}
          placeholderOption="All Statuses"
          onChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          options={[
            { value: "active", label: "Active" },
            { value: "blocked", label: "Blocked" },
          ]}
          className="lg:col-span-3"
        />
      </div>

      {pageError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <p className="text-sm font-medium text-[#B91C35]">{pageError}</p>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="mt-4 rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
          >
            Try Again
          </button>
        </div>
      ) : isLoading ? (
        <LoadingState />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={users}
            rowKey={(row) => row.id}
            emptyState={
              <EmptyState
                title="No users match your filters"
                description="Clear the search input or reset role and status filters to view all users."
              />
            }
          />

          <Pagination
            currentPage={currentPage}
            totalItems={totalUsers}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {/* User Detail Modal */}
      <Modal
        open={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        title={viewingUser ? viewingUser.name : "User Details"}
        description="Registered REDORA account details"
      >
        {viewingUser ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-4">
              <div className="min-w-0">
                <p className="font-bold text-[#242124]">
                  {viewingUser.name}
                </p>
                <p className="break-all text-xs text-[#77717A]">
                  {viewingUser.email}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-1.5">
                <StatusBadge status={viewingUser.role} />
                <StatusBadge status={viewingUser.status} />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[#F5E4E7] p-3">
                <dt className="text-[#77717A]">Blood Group</dt>
                <dd className="mt-1 font-bold text-[#B91C35]">
                  {viewingUser.bloodGroup || "—"}
                </dd>
              </div>

              <div className="rounded-xl border border-[#F5E4E7] p-3">
                <dt className="text-[#77717A]">Location</dt>
                <dd className="mt-1 font-semibold text-[#242124]">
                  {viewingUser.upazila || "—"},{" "}
                  {viewingUser.district || "—"}
                </dd>
              </div>

              <div className="col-span-2 rounded-xl border border-[#F5E4E7] p-3">
                <dt className="text-[#77717A]">Joined Date</dt>
                <dd className="mt-1 font-semibold text-[#242124]">
                  {formatDate(viewingUser.createdAt)}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(pendingAction && confirmDialogProps)}
        onClose={() => {
          if (!isActionLoading) setPendingAction(null);
        }}
        title={confirmDialogProps?.title ?? ""}
        message={
          confirmDialogProps?.message ?? ""
        }
        confirmLabel={
          isActionLoading
            ? "Please wait..."
            : confirmDialogProps?.confirmLabel ?? "Confirm"
        }
        variant={confirmDialogProps?.variant ?? "danger"}
        onConfirm={handleConfirmPendingAction}
      />
    </div>
  );
}

export default function AllUsersPage() {
  return (
    <DashboardLayout allowedRoles={["admin"]} sectionName="All Users">
      <AllUsersContent />
    </DashboardLayout>
  );
}
