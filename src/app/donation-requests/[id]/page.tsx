"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { extractSessionUserProfile } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { FormInput } from "@/components/ui/FormInput";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useToast } from "@/components/ui/ToastProvider";
import {
  BuildingIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ClockIcon,
  HeartHandshakeIcon,
  InfoIcon,
  MapPinIcon,
  UserIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface DonationRequest {
  id: string;
  recipientName: string;
  requesterId: string;
  requesterName?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  createdAt: string;
  donorId?: string | null;
}

function formatDate(value: string) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function DetailTile({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-mist-soft bg-ivory/60 p-4 transition-colors duration-200 hover:bg-ivory">
      <dt className="flex items-center gap-2 font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
        <span className="text-crimson">{icon}</span>
        <span>{label}</span>
      </dt>
      <dd className="mt-2 text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

function DonationRequestDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const sessionUser = extractSessionUserProfile(
    session?.user as Record<string, unknown> | undefined
  );

  const isAuthenticated = Boolean(session?.user);

  const fromParam = searchParams.get("from");
  const fromMyRequests = fromParam === "my-donation-requests";
  const fromDashboard = fromParam === "dashboard";
  const isStaffRole =
    sessionUser?.role === "admin" || sessionUser?.role === "volunteer";

  const backLink = fromMyRequests
    ? {
        href: "/dashboard/my-donation-requests",
        label: "Back to My Requests",
      }
    : fromDashboard
      ? isStaffRole
        ? {
            href: "/dashboard/all-blood-donation-request",
            label: "Back to Dashboard Requests",
          }
        : {
            href: "/dashboard/my-donation-requests",
            label: "Back to My Requests",
          }
      : {
          href: "/donation-requests",
          label: "Back to Pending Requests",
        };

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Donation request details are private: guests are sent to the login page
  // and brought back here after signing in.
  useEffect(() => {
    if (!sessionLoading && !isAuthenticated) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/donation-requests/${id}`)}`
      );
    }
  }, [id, router, sessionLoading, isAuthenticated]);

  useEffect(() => {
    // Wait until the session state is known, and never fetch for guests.
    if (sessionLoading || !isAuthenticated) return;

    const controller = new AbortController();

    const fetchRequest = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/donation-requests/${id}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const payload = await response.json().catch(() => null);

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message || "Failed to load donation request."
          );
        }

        const item = payload?.data?.data ?? payload?.data;

        if (!item) {
          throw new Error("Donation request not found.");
        }

        setRequest({
          id: String(item._id ?? item.id ?? id),
          recipientName: item.recipientName ?? "",
          requesterId: item.requesterId ?? "",
          requesterName: item.requesterName ?? "",
          bloodGroup: item.bloodGroup ?? "",
          district: item.district ?? "",
          upazila: item.upazila ?? "",
          hospitalName: item.hospitalName ?? "",
          fullAddress: item.fullAddress ?? "",
          donationDate: item.donationDate ?? "",
          donationTime: item.donationTime ?? "",
          requestMessage: item.requestMessage ?? "",
          status: item.status ?? "pending",
          createdAt: item.createdAt ?? "",
          donorId: item.donorId ?? null,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the request."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchRequest();

    return () => controller.abort();
  }, [id, sessionLoading, isAuthenticated]);

  const handleConfirmDonation = async () => {
    if (!request || !sessionUser) return;

    try {
      setIsSubmitting(true);

      const response = await fetch(
        `${API_URL}/api/donation-requests/${id}/accept`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          payload.message || "Failed to accept donation request."
        );
      }

      const item = payload?.data?.data ?? payload?.data;

      if (item) {
        setRequest((previous) =>
          previous
            ? {
                ...previous,
                status: item.status ?? "inprogress",
                donorId: item.donorId ?? session?.user?.id ?? null,
              }
            : previous
        );
      } else {
        setRequest((previous) =>
          previous ? { ...previous, status: "inprogress" } : previous
        );
      }

      toast.success(
        "Donation commitment confirmed!",
        payload.message ||
          "You have accepted this request. Its status is now In Progress."
      );

      setModalOpen(false);
    } catch (err) {
      toast.error(
        "Could not accept request",
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOwnRequest =
    !!sessionUser &&
    !!request &&
    request.requesterId === session?.user?.id;

  // Only donor accounts can respond to donation requests (matches the API).
  const isDonorAccount =
    !sessionUser || sessionUser.role === "donor";
  const canDonate =
    !!request &&
    request.status === "pending" &&
    !isOwnRequest &&
    isDonorAccount;

  return (
    <>
      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href={backLink.href}
            className="link-underline inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span>{backLink.label}</span>
          </Link>

          {isLoading || sessionLoading || !isAuthenticated ? (
            <div className="mt-6">
              <LoadingState
                label={
                  !sessionLoading && !isAuthenticated
                    ? "Redirecting to sign in..."
                    : "Loading donation request details..."
                }
              />
            </div>
          ) : error || !request ? (
            <div className="mt-6">
              <ErrorState
                title="Donation request not found"
                description={
                  error || "This donation request could not be found."
                }
                action={
                  <Link href={backLink.href} className="btn btn-primary">
                    {backLink.label}
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="animate-fade-up mt-6 space-y-6">
              <article className="card overflow-hidden">
                {/* Header band */}
                <div className="relative border-b border-mist-soft bg-gradient-to-br from-ivory via-white to-blush-soft/60 p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-8 h-40 w-40 rounded-full bg-blush blur-2xl"
                  />

                  <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="font-display inline-flex h-16 min-w-16 items-center justify-center rounded-2xl bg-crimson px-4 text-2xl font-semibold text-white shadow-[0_20px_40px_-20px_rgba(185,28,53,0.75)]">
                        {request.bloodGroup}
                      </span>

                      <div>
                        <p className="eyebrow">Blood Donation Request</p>
                        <h1 className="display-heading mt-1.5 text-2xl sm:text-3xl">
                          {request.recipientName}
                        </h1>
                        <p className="mt-1.5 text-xs text-muted">
                          {request.requesterName
                            ? `Requested by ${request.requesterName}`
                            : "Blood donation request"}
                          {request.createdAt &&
                            ` • Posted ${formatDate(request.createdAt)}`}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={request.status} />
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <DetailTile
                      icon={<BuildingIcon className="h-4 w-4" />}
                      label="Hospital Name"
                    >
                      {request.hospitalName}
                    </DetailTile>

                    <DetailTile
                      icon={<MapPinIcon className="h-4 w-4" />}
                      label="District & Upazila"
                    >
                      {request.upazila}, {request.district}
                    </DetailTile>

                    <DetailTile
                      icon={<CalendarIcon className="h-4 w-4" />}
                      label="Donation Date"
                    >
                      {formatDate(request.donationDate)}
                    </DetailTile>

                    <DetailTile
                      icon={<ClockIcon className="h-4 w-4" />}
                      label="Donation Time"
                    >
                      {request.donationTime}
                    </DetailTile>
                  </dl>

                  <div className="mt-4 rounded-2xl border border-mist-soft p-4">
                    <h2 className="font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
                      Full Hospital Address
                    </h2>
                    <p className="mt-2 text-sm text-ink">
                      {request.fullAddress}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-mist-soft p-4">
                    <h2 className="font-mono text-[0.625rem] font-semibold tracking-[0.14em] text-muted uppercase">
                      Request Message
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      {request.requestMessage}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-mist bg-ivory p-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-crimson">
                      <UserIcon className="h-4.5 w-4.5" />
                    </span>

                    <div className="text-xs text-muted">
                      <p className="font-semibold text-ink">
                        Requester:{" "}
                        {request.requesterName || "REDORA Member"}
                      </p>
                      <p>
                        Private email and contact details are protected.
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-mist pt-6 sm:flex-row sm:items-center">
                    <p className="max-w-md text-xs leading-relaxed text-muted">
                      {request.status === "pending"
                        ? isOwnRequest
                          ? "You cannot donate to your own request."
                          : !isDonorAccount
                            ? "Only donor accounts can accept donation requests."
                            : "Ready to help? Confirm your commitment to this blood donation request."
                        : `This request is currently marked "${request.status}".`}
                    </p>

                    <button
                      type="button"
                      disabled={!canDonate || sessionLoading}
                      onClick={() => setModalOpen(true)}
                      className="btn btn-primary btn-lg w-full group disabled:border disabled:border-mist disabled:bg-white disabled:text-muted disabled:shadow-none sm:w-auto"
                    >
                      <HeartHandshakeIcon className="h-4.5 w-4.5 transition-transform duration-300 group-hover:-rotate-6" />
                      <span>
                        {request.status !== "pending"
                          ? "Already In Progress / Closed"
                          : isOwnRequest
                            ? "Cannot Donate to Own Request"
                            : !isDonorAccount
                              ? "Donor Accounts Only"
                              : "Donate"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          )}
        </div>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => !isSubmitting && setModalOpen(false)}
        title="Confirm Blood Donation"
        description="Review your authenticated donor details before confirming."
      >
        {sessionLoading ? (
          <p className="text-sm text-muted">
            Checking your Better Auth session...
          </p>
        ) : sessionUser ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleConfirmDonation();
            }}
            className="space-y-4"
          >
            <div className="flex items-start gap-2.5 rounded-xl border border-mist bg-ivory p-3.5 text-xs text-muted">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
              <p>
                By confirming, you agree to help with this blood donation
                request. Only one donor can accept a request.
              </p>
            </div>

            <FormInput
              id="donate-modal-name"
              label="Donor Name"
              value={sessionUser.name}
              readOnly
            />

            <FormInput
              id="donate-modal-email"
              label="Donor Email"
              type="email"
              value={sessionUser.email}
              readOnly
            />

            <div className="flex flex-col-reverse gap-2.5 border-t border-mist-soft pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setModalOpen(false)}
                className="btn btn-secondary disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                    />
                    Confirming…
                  </>
                ) : (
                  "Confirm Donation"
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              Please sign in with your REDORA donor account so your verified
              donor identity can be attached to this donation commitment.
            </p>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <Link
                href={`/register?redirect=${encodeURIComponent(
                  `/donation-requests/${id}`
                )}`}
                className="btn btn-secondary"
              >
                Join as a Donor
              </Link>

              <Link
                href={`/login?redirect=${encodeURIComponent(
                  `/donation-requests/${id}`
                )}`}
                className="btn btn-primary"
              >
                Sign In to Donate
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export default function DonationRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Navbar />

      <Suspense
        fallback={
          <main className="flex-1 py-14">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <LoadingState label="Loading donation request details..." />
            </div>
          </main>
        }
      >
        <DonationRequestDetailContent params={params} />
      </Suspense>

      <Footer />
    </div>
  );
}
