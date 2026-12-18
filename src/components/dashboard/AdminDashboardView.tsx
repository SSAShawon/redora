
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState } from "@/components/ui/LoadingState";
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

export function AdminDashboardView() {
  const { displayName } = useDashboardSession();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const fetchDashboardStats = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/dashboard-stats`,
        {
          method: "GET",
          credentials: "include",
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
    void fetchDashboardStats();
  }, [fetchDashboardStats]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (pageError || !stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Admin Control Center"
          title={`Welcome, ${displayName}`}
          description="Manage platform users, blood donation requests, and homepage content."
        />

        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <p className="text-sm font-medium text-[#B91C35]">
            {pageError || "Dashboard data is unavailable."}
          </p>

          <button
            type="button"
            onClick={() => void fetchDashboardStats()}
            className="mt-4 rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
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
        eyebrow="Admin Control Center"
        title={`Welcome, ${displayName}`}
        description="Manage platform users, blood donation requests, and homepage content."
        badge={
          <span className="rounded-full bg-[#8F1830] px-3 py-1 text-xs font-semibold text-white">
            Admin View
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/all-users"
              className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2 text-xs font-semibold text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
            >
              Manage Users
            </Link>

            <Link
              href="/dashboard/all-blood-donation-request"
              className="rounded-xl bg-[#B91C35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8F1830]"
            >
              Manage Requests
            </Link>
          </div>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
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
          value="N/A"
          badgeText="Unavailable"
          helperText="Payment integration is not connected yet."
          icon={<WalletIcon className="h-5 w-5" />}
        />
      </div>

      {/* Donation Request Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="admin-chart-heading"
          className="min-w-0 rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="admin-chart-heading"
                className="text-lg font-bold text-[#242124]"
              >
                Donation Request Overview
              </h2>

              <p className="text-xs text-[#77717A]">
                Live status breakdown and distribution across all 8 blood groups.
              </p>
            </div>

            <span className="rounded-full border border-[#F1D8DC] bg-[#FFF8F7] px-2.5 py-1 text-[11px] font-medium text-[#8F1830]">
              {stats.totalRequests} Total
            </span>
          </div>

          {/* Status Summary */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statusItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#F5E4E7] bg-[#FFF8F7]/60 p-3"
              >
                <p className="text-xs text-[#77717A]">{item.label}</p>

                <p className="mt-1 text-xl font-bold text-[#242124]">
                  {item.count}
                </p>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1D8DC]">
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
          <div className="mt-6 border-t border-[#F5E4E7] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#77717A]">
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
                    <span className="text-[11px] font-bold text-[#8F1830]">
                      {count}
                    </span>

                    <div className="flex w-full max-w-8 flex-1 items-end rounded-lg bg-[#FFF8F7] p-0.5">
                      <div
                        className="w-full rounded-md bg-[#B91C35] transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>

                    <span className="text-[11px] font-semibold text-[#242124]">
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
          <div className="rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5">
            <h2
              id="admin-quick-actions-heading"
              className="text-lg font-bold text-[#242124]"
            >
              Quick Management Actions
            </h2>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/dashboard/all-users"
                className="flex items-center justify-between rounded-xl border border-[#F1D8DC] bg-[#FFF8F7]/70 p-3.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50"
              >
                <span className="flex items-center gap-2.5">
                  <UsersIcon className="h-4.5 w-4.5 text-[#B91C35]" />
                  <span>User Directory &amp; Role Management</span>
                </span>

                <ArrowRightIcon className="h-4 w-4 text-[#B91C35]" />
              </Link>

              <Link
                href="/dashboard/all-blood-donation-request"
                className="flex items-center justify-between rounded-xl border border-[#F1D8DC] bg-[#FFF8F7]/70 p-3.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50"
              >
                <span className="flex items-center gap-2.5">
                  <ListChecksIcon className="h-4.5 w-4.5 text-[#B91C35]" />
                  <span>All Blood Donation Requests</span>
                </span>

                <ArrowRightIcon className="h-4 w-4 text-[#B91C35]" />
              </Link>

              <Link
                href="/dashboard/content-management"
                className="flex items-center justify-between rounded-xl border border-[#F1D8DC] bg-[#FFF8F7]/70 p-3.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50"
              >
                <span className="flex items-center gap-2.5">
                  <MegaphoneIcon className="h-4.5 w-4.5 text-[#B91C35]" />
                  <span>Content &amp; Announcements Management</span>
                </span>

                <ArrowRightIcon className="h-4 w-4 text-[#B91C35]" />
              </Link>
            </div>
          </div>

          {/* Real Account Summary */}
          <div className="rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5">
            <h2 className="text-base font-bold text-[#242124]">
              Platform Account Overview
            </h2>

            <p className="mt-1 text-xs text-[#77717A]">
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
                      <span className="font-medium text-[#242124]">
                        {item.label}
                      </span>

                      <span className="font-semibold text-[#8F1830]">
                        {item.count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#F1D8DC]">
                      <div
                        className="h-full rounded-full bg-[#B91C35] transition-all"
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
      <section className="rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#242124]">
            Recent Donation Requests
          </h2>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="text-xs font-semibold text-[#B91C35] hover:underline"
          >
            View All Requests
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-[#F5E4E7] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-[#77717A]">
                <th className="py-2.5 pr-4">Recipient</th>
                <th className="py-2.5 pr-4">Blood</th>
                <th className="py-2.5 pr-4">Location</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F5E4E7]">
              {stats.recentRequests.length > 0 ? (
                stats.recentRequests.map((request) => (
                  <tr key={request._id}>
                    <td className="py-3 pr-4 font-semibold text-[#242124]">
                      {request.recipientName}
                    </td>

                    <td className="py-3 pr-4">
                      <span className="rounded-lg bg-[#FCEAEC] px-2 py-0.5 text-xs font-bold text-[#8F1830]">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="py-3 pr-4 text-xs text-[#77717A]">
                      {request.upazila}, {request.district}
                    </td>

                    <td className="py-3 pr-4 text-xs text-[#77717A]">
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
                    className="py-8 text-center text-sm text-[#77717A]"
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
