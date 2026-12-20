"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { InfoIcon, MegaphoneIcon } from "@/components/ui/Icons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface PendingRequest {
  id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  hospitalName: string;
  status: "pending" | "inprogress" | "done" | "canceled";
}

interface ApiRequest {
  _id?: string;
  id?: string;
  recipientName?: string;
  bloodGroup?: string;
  district?: string;
  hospitalName?: string;
  status?: PendingRequest["status"];
}

function ContentManagementContent() {
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchRequests = async () => {
      try {
        setLoadError("");
        const response = await fetch(
          `${API_URL}/api/donation-requests?page=1&limit=100`,
          { method: "GET", signal: controller.signal }
        );
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(
            payload.message || "Failed to load pending requests."
          );
        }

        const records: ApiRequest[] = Array.isArray(payload.data)
          ? payload.data
          : [];

        setPendingRequests(
          records
            .filter((item) => (item.status ?? "pending") === "pending")
            .map((item) => ({
              id: String(item._id ?? item.id ?? ""),
              recipientName: item.recipientName ?? "",
              bloodGroup: item.bloodGroup ?? "",
              district: item.district ?? "",
              hospitalName: item.hospitalName ?? "",
              status: item.status ?? "pending",
            }))
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "Failed to load pending requests."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchRequests();
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin Content Studio"
        title="Content & Announcements Management"
        description="Review homepage structure and live pending donation requests displayed on the public site."
        actions={
          <Link href="/" className="btn btn-secondary">
            View Live Homepage
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          Homepage donation requests are loaded directly from the live backend
          database. Announcement management will become available once the CMS
          API is connected.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card min-w-0 p-6 lg:col-span-5">
          <h2 className="display-heading text-lg">
            Homepage Content Overview
          </h2>
          <p className="mt-1 text-xs text-muted">
            Summary of active sections configured on REDORA&apos;s public landing
            page.
          </p>

          <dl className="mt-5 space-y-3 text-xs">
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">Hero Headline</dt>
              <dd className="mt-1 text-ink">
                Be Someone&apos;s Reason to Live.
              </dd>
            </div>
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">Tagline</dt>
              <dd className="mt-1 text-ink">Every Drop. A New Hope.</dd>
            </div>
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">
                Pending Requests Live
              </dt>
              <dd className="mt-1 text-ink">
                {isLoading
                  ? "Loading..."
                  : `${pendingRequests.length} pending request(s) available`}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card min-w-0 p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-crimson">
              <MegaphoneIcon className="h-5 w-5" />
            </span>
            <h2 className="display-heading text-lg">
              Live Pending Donation Requests
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted">
            These pending requests are fetched from the backend and shown on the
            homepage and public donation request listing.
          </p>

          {isLoading ? (
            <p className="mt-4 text-sm text-muted">Loading requests...</p>
          ) : loadError ? (
            <p role="alert" className="mt-4 text-sm text-crimson">
              {loadError}
            </p>
          ) : pendingRequests.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No pending requests"
                description="There are currently no pending donation requests in the database."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-mist-soft">
              {pendingRequests.map((req) => (
                <li
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg bg-crimson px-2 font-mono text-xs font-bold text-white">
                      {req.bloodGroup}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {req.recipientName}
                      </p>
                      <p className="text-xs text-muted">
                        {req.hospitalName} • {req.district}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={req.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ContentManagementPage() {
  return (
    <DashboardLayout
      allowedRoles={["admin"]}
      sectionName="Content Management"
    >
      <ContentManagementContent />
    </DashboardLayout>
  );
}
