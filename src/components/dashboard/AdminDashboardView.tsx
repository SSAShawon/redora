
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { authFetch } from "@/lib/api-fetch";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  RequestActivityChart,
  type RequestActivity,
} from "@/components/dashboard/RequestActivityChart";
import {
  ArrowRightIcon,
  DropletIcon,
  InfoIcon,
  ListChecksIcon,
  MegaphoneIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/Icons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface RecentRequest {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  donationDate: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  createdAt: string;
}

interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalVolunteers: number;
  totalAdmins: number;
  totalRequests: number;
  totalFunding: number;
  byStatus: {
    pending: number;
    inprogress: number;
    done: number;
    canceled: number;
  };
  byBloodGroup: {
    group: string;
    count: number;
  }[];
  recentRequests: RecentRequest[];
  requestActivity?: RequestActivity;
}

async function getApiError(response: Response) {
  try {
    const result = await response.json();
    return result.message || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

function formatDate(value: string) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatFunding(value: number) {
  return `৳${Math.round(value || 0).toLocaleString("en-IN")}`;
}

export function AdminDashboardView() {
  const { displayName, effectiveRole } = useDashboardSession();
  const isAdmin = effectiveRole === "admin";
  const workspaceEyebrow = isAdmin
    ? "Admin Control Center"
    : "Volunteer Workspace";
  const workspaceDescription = isAdmin
    ? "Manage platform users, blood donation requests, and homepage content."
    : "Monitor platform statistics and community blood donation requests.";

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const fetchDashboardStats = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    try {
      const response = await authFetch(
        `${API_URL}/api/admin/dashboard-stats`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const result = await response.json();

      if (!result.success || !result.data) {
        throw new Error("Invalid dashboard response.");
      }

      setStats(result.data);
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Could not load admin dashboard."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchDashboardStats());
  }, [fetchDashboardStats]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (pageError || !stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={workspaceEyebrow}
          title={`Welcome, ${displayName}`}
          description={workspaceDescription}
        />

        <div
          role="alert"
          className="rounded-3xl border border-[#F0C4CB] bg-white p-8 text-center shadow-[var(--shadow-card)]"
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDECEE] text-crimson">
            <InfoIcon className="h-6 w-6" />
          </span>
          <p className="display-heading mt-4 text-lg">
            {pageError || "Dashboard data is unavailable."}
          </p>

          <button
            type="button"
            onClick={() => void fetchDashboardStats()}
            className="btn btn-primary mt-5"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const maxBloodCount = Math.max(
    1,
    ...stats.byBloodGroup.map((item) => item.count)
  );

  const statusItems = [
    {
      label: "Pending",
      count: stats.byStatus.pending,
      barClass: "bg-amber-500",
    },
    {
      label: "In Progress",
      count: stats.byStatus.inprogress,
      barClass: "bg-sky-600",
    },
    {
      label: "Done",
      count: stats.byStatus.done,
      barClass: "bg-emerald-600",
    },
    {
      label: "Canceled",
      count: stats.byStatus.canceled,
      barClass: "bg-zinc-400",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={workspaceEyebrow}
        title={`Welcome, ${displayName}`}
        description={workspaceDescription}
        badge={
          <span className="rounded-full bg-burgundy px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wider text-white uppercase">
            {isAdmin ? "Admin View" : "Volunteer View"}
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2.5">
            {isAdmin ? (
              <Link href="/dashboard/all-users" className="btn btn-secondary">
                Manage Users
              </Link>
            ) : null}

            <Link
              href="/dashboard/all-blood-donation-request"
              className="btn btn-primary"
            >
              {isAdmin ? "Manage Requests" : "View All Requests"}
            </Link>
          </div>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          Dashboard statistics and donation requests are retrieved directly
          from the REDORA database.
        </p>
      </div>

      {/* Key Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          badgeText="Live Data"
          helperText={`${stats.totalVolunteers} volunteers • ${stats.totalAdmins} admins`}
          icon={<UsersIcon className="h-5 w-5" />}
          accent="burgundy"
        />

        <StatCard
          label="Total Donors"
          value={stats.totalDonors}
          badgeText="Live Data"
          helperText="Registered donor accounts"
          icon={<DropletIcon className="h-5 w-5" />}
        />

        <StatCard
          label="Total Donation Requests"
          value={stats.totalRequests}
          badgeText="Live Data"
          helperText={`${stats.byStatus.pending} pending • ${stats.byStatus.done} done`}
          icon={<ListChecksIcon className="h-5 w-5" />}
        />

        <StatCard
          label="Total Funding"
          value={formatFunding(stats.totalFunding)}
          badgeText="Live Data"
          helperText="Recorded community contributions"
          icon={<WalletIcon className="h-5 w-5" />}
        />
      </div>

      {/* Donation Request Activity — daily / weekly / monthly */}
      {stats.requestActivity ? (
        <RequestActivityChart activity={stats.requestActivity} />
      ) : null}

      {/* Donation Request Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="admin-chart-heading"
          className="card min-w-0 p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="admin-chart-heading"
                className="display-heading text-lg"
              >
                Donation Request Overview
              </h2>

              <p className="mt-1 text-xs text-muted">
                Live status breakdown and distribution across all 8 blood groups.
              </p>
            </div>

            <span className="rounded-full border border-mist bg-ivory px-2.5 py-1 font-mono text-[0.625rem] font-semibold tracking-wider text-burgundy uppercase">
              {stats.totalRequests} Total
            </span>
          </div>

          {/* Status Summary */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statusItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-mist-soft bg-ivory/60 p-3 transition-colors duration-200 hover:bg-ivory"
              >
                <p className="text-xs text-muted">{item.label}</p>

                <p className="font-display mt-1 text-xl font-semibold text-ink tabular-nums">
                  {item.count}
                </p>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-mist">
                  <div
                    className={`h-full rounded-full ${item.barClass}`}
                    style={{
                      width: `${
                        stats.totalRequests > 0
                          ? Math.round(
                              (item.count / stats.totalRequests) * 100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Blood Group Chart */}
          <div className="mt-6 border-t border-mist-soft pt-5">
            <p className="font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
              Requests by Blood Group
            </p>

            <div className="mt-4 grid h-36 grid-cols-8 items-end gap-2 sm:gap-3">
              {BLOOD_GROUPS.map((group) => {
                const item = stats.byBloodGroup.find(
                  (entry) => entry.group === group
                );

                const count = item?.count ?? 0;

                const heightPct = Math.max(
                  12,
                  Math.round((count / maxBloodCount) * 100)
                );

                return (
                  <div
                    key={group}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[11px] font-bold text-burgundy tabular-nums">
                      {count}
                    </span>

                    <div className="flex w-full max-w-8 flex-1 items-end rounded-lg bg-ivory p-0.5">
                      <div
                        className="w-full rounded-md bg-crimson transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>

                    <span className="text-[11px] font-semibold text-ink">
                      {group}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Management Actions */}
        <section
          aria-labelledby="admin-quick-actions-heading"
          className="min-w-0 space-y-6 lg:col-span-5"
        >
          <div className="card p-6">
            <h2
              id="admin-quick-actions-heading"
              className="display-heading text-lg"
            >
              Quick Management Actions
            </h2>

            <div className="mt-4 space-y-2.5">
              {isAdmin ? (
                <Link
                  href="/dashboard/all-users"
                  className="group flex items-center justify-between rounded-xl border border-mist-soft bg-ivory/70 p-3.5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson hover:bg-blush-soft hover:shadow-[var(--shadow-card)]"
                >
                  <span className="flex items-center gap-2.5">
                    <UsersIcon className="h-4.5 w-4.5 text-crimson" />
                    <span>User Directory &amp; Role Management</span>
                  </span>

                  <ArrowRightIcon className="h-4 w-4 text-crimson transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ) : null}

              <Link
                href="/dashboard/all-blood-donation-request"
                className="group flex items-center justify-between rounded-xl border border-mist-soft bg-ivory/70 p-3.5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson hover:bg-blush-soft hover:shadow-[var(--shadow-card)]"
              >
                <span className="flex items-center gap-2.5">
                  <ListChecksIcon className="h-4.5 w-4.5 text-crimson" />
                  <span>All Blood Donation Requests</span>
                </span>

                <ArrowRightIcon className="h-4 w-4 text-crimson transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              {isAdmin ? (
                <Link
                  href="/dashboard/content-management"
                  className="group flex items-center justify-between rounded-xl border border-mist-soft bg-ivory/70 p-3.5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson hover:bg-blush-soft hover:shadow-[var(--shadow-card)]"
                >
                  <span className="flex items-center gap-2.5">
                    <MegaphoneIcon className="h-4.5 w-4.5 text-crimson" />
                    <span>Content &amp; Announcements Management</span>
                  </span>

                  <ArrowRightIcon className="h-4 w-4 text-crimson transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ) : null}
            </div>
          </div>

          {/* Real Account Summary */}
          <div className="card p-6">
            <h2 className="display-heading text-base">
              Platform Account Overview
            </h2>

            <p className="mt-1 text-xs text-muted">
              Current registered accounts by role.
            </p>

            <div className="mt-5 space-y-4">
              {[
                { label: "Donors", count: stats.totalDonors },
                { label: "Volunteers", count: stats.totalVolunteers },
                { label: "Admins", count: stats.totalAdmins },
              ].map((item) => {
                const percentage =
                  stats.totalUsers > 0
                    ? Math.round((item.count / stats.totalUsers) * 100)
                    : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">
                        {item.label}
                      </span>

                      <span className="font-mono font-semibold text-burgundy tabular-nums">
                        {item.count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-mist">
                      <div
                        className="h-full rounded-full bg-crimson transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Donation Requests */}
      <section className="card p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="display-heading text-lg">
            Recent Donation Requests
          </h2>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="link-underline text-xs font-semibold text-crimson"
          >
            View All Requests
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-mist-soft text-left text-sm">
            <thead>
              <tr className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                <th className="py-2.5 pr-4">Recipient</th>
                <th className="py-2.5 pr-4">Blood</th>
                <th className="py-2.5 pr-4">Location</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-mist-soft">
              {stats.recentRequests.length > 0 ? (
                stats.recentRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition-colors duration-200 hover:bg-blush-soft/60"
                  >
                    <td className="py-3 pr-4 font-semibold text-ink">
                      {request.recipientName}
                    </td>

                    <td className="py-3 pr-4">
                      <span className="font-display rounded-lg bg-blush px-2 py-0.5 text-sm font-semibold text-burgundy">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="py-3 pr-4 text-xs text-muted">
                      {request.upazila}, {request.district}
                    </td>

                    <td className="py-3 pr-4 text-xs text-muted">
                      {formatDate(request.donationDate)}
                    </td>

                    <td className="py-3">
                      <StatusBadge status={request.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted"
                  >
                    No donation requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
