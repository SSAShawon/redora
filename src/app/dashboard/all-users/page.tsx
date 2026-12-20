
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
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { EyeIcon, InfoIcon } from "@/components/ui/Icons";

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
  const toast = useToast();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [pageError, setPageError] = useState("");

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
    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchUsers());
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
      toast.success("User updated", successMessage);

      await fetchUsers();
    } catch (error) {
      toast.error(
        "Action failed",
        error instanceof Error
          ? error.message
          : "Could not update the user."
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  const columns: DataTableColumn<UserRecord>[] = [
    {
      key: "avatar",
      header: "Avatar",
      render: (row) => (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush text-xs font-bold text-burgundy">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.image}
              alt={`${row.name || "User"} avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            (row.name || "U").charAt(0).toUpperCase()
          )}
        </span>
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.name}</p>
          <p className="text-xs text-muted">
            {row.bloodGroup || "—"} • {row.district || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (row) => (
        <span className="text-xs text-muted">{row.email}</span>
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
            title="View user details"
            className="btn btn-secondary btn-sm"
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
            className={`btn btn-sm disabled:opacity-50 ${
              row.status === "active"
                ? "btn-danger"
                : "btn-success"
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
              className="btn btn-sm border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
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
              className="btn btn-sm bg-blush text-burgundy hover:bg-burgundy hover:text-white disabled:opacity-50"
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
          <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
            {totalUsers} Users
          </span>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          User records, account status, and role information are retrieved
          directly from the REDORA database. Changes are saved to MongoDB.
        </p>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-12">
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
          className="rounded-3xl border border-[#F0C4CB] bg-white p-6 text-center shadow-[var(--shadow-card)]"
        >
          <p className="text-sm font-medium text-crimson">{pageError}</p>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="btn btn-primary mt-4"
          >
            Try Again
          </button>
        </div>
      ) : isLoading ? (
        <TableSkeleton rows={6} />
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
            <div className="flex items-center justify-between gap-3 rounded-xl border border-mist bg-ivory p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush text-sm font-bold text-burgundy">
                  {viewingUser.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={viewingUser.image}
                      alt={`${viewingUser.name || "User"} avatar`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (viewingUser.name || "U").charAt(0).toUpperCase()
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-ink">
                    {viewingUser.name}
                  </p>
                  <p className="break-all text-xs text-muted">
                    {viewingUser.email}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-1.5">
                <StatusBadge status={viewingUser.role} />
                <StatusBadge status={viewingUser.status} />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-mist-soft p-3">
                <dt className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                  Blood Group
                </dt>
                <dd className="font-display mt-1 text-base font-semibold text-crimson">
                  {viewingUser.bloodGroup || "—"}
                </dd>
              </div>

              <div className="rounded-xl border border-mist-soft p-3">
                <dt className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                  Location
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {viewingUser.upazila || "—"},{" "}
                  {viewingUser.district || "—"}
                </dd>
              </div>

              <div className="col-span-2 rounded-xl border border-mist-soft p-3">
                <dt className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                  Joined Date
                </dt>
                <dd className="mt-1 font-semibold text-ink">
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
