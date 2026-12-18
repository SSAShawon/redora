"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  DemoDonationRequest,
  DonationRequestStatus,
} from "@/lib/mock-data/donations";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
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

export function VolunteerDashboardView() {
  const { displayName } = useDashboardSession();
  const { requests, updateRequestStatus } = useRedoraDemo();

  const [viewingRequest, setViewingRequest] =
    useState<DemoDonationRequest | null>(null);
  const [feedback, setFeedback] = useState("");

  const counts = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "pending").length,
      inprogress: requests.filter((r) => r.status === "inprogress").length,
      done: requests.filter((r) => r.status === "done").length,
    }),
    [requests]
  );

  const columns: DataTableColumn<DemoDonationRequest>[] = [
    {
      key: "recipient",
      header: "Recipient",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#242124]">{row.recipientName}</p>
          <p className="text-xs text-[#77717A]">{row.hospitalName}</p>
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
        <span className="text-xs text-[#77717A] whitespace-nowrap">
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
            onChange={(e) => {
              const nextStatus = e.target.value as DonationRequestStatus;
              updateRequestStatus(row.id, nextStatus);
              setFeedback(
                `Updated "${row.recipientName}" status to "${nextStatus}" (demo state).`
              );
            }}
            className="rounded-lg border border-[#E8D5D8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#242124] outline-none focus:border-[#B91C35]"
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
          Volunteer permissions allow viewing requests and updating donation
          statuses using local demo state. Editing request details, deleting
          requests, managing users, and content management are restricted to
          Admins.
        </p>
      </div>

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

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Donation Requests"
          value={counts.total}
          badgeText="Demo Data"
          icon={<ListChecksIcon className="h-5 w-5" />}
          accent="burgundy"
        />
        <StatCard
          label="Pending Requests"
          value={counts.pending}
          badgeText="Demo Data"
          icon={<ClockIcon className="h-5 w-5" />}
        />
        <StatCard
          label="In-Progress Requests"
          value={counts.inprogress}
          badgeText="Demo Data"
          icon={<HeartPulseIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Completed Requests"
          value={counts.done}
          badgeText="Demo Data"
          icon={<DropletIcon className="h-5 w-5" />}
        />
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#242124]">
            Recent Donation Requests (Demo)
          </h2>
          <Link
            href="/dashboard/all-blood-donation-request"
            className="text-xs font-semibold text-[#B91C35] hover:underline"
          >
            Manage Statuses &amp; Filters
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={requests.slice(0, 5)}
          rowKey={(row) => row.id}
        />
      </section>

      <RequestDetailModal
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
      />
    </div>
  );
}
