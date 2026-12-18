
"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { extractSessionUserProfile } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { FormInput } from "@/components/ui/FormInput";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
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

function DonationRequestDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const sessionUser = extractSessionUserProfile(
    session?.user as Record<string, unknown> | undefined
  );

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchRequest = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/donation-requests/${id}`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(
            payload.message || "Failed to load donation request."
          );
        }

        const item = payload?.data?.data ?? payload?.data;

        if (!item) {
          throw new Error("Donation request not found.");
        }

        setRequest({
          id: String(item._id ?? item.id),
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
  }, [id]);

  const handleConfirmDonation = async () => {
    if (!request || !sessionUser) return;

    try {
      setIsSubmitting(true);
      setActionError("");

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

      setSuccessMessage(
        payload.message || "You have successfully accepted this request."
      );

      setModalOpen(false);
    } catch (err) {
      setActionError(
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

  return (
    <>
      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8F1830] hover:underline"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span>Back to Pending Requests</span>
          </Link>

          {isLoading ? (
            <div className="mt-6">
              <LoadingState label="Loading donation request details..." />
            </div>
          ) : error || !request ? (
            <div className="mt-6">
              <ErrorState
                title="Donation request not found"
                description={
                  error || "This donation request could not be found."
                }
                action={
                  <Link
                    href="/donation-requests"
                    className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
                  >
                    Browse Pending Requests
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900"
                >
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="font-bold">
                      Donation Commitment Confirmed!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                      {successMessage} The request status is now{" "}
                      <strong>In Progress</strong>.
                    </p>
                  </div>
                </div>
              )}

              <article className="overflow-hidden rounded-3xl border border-[#F1D8DC] bg-white shadow-sm shadow-[#8F1830]/5">
                <div className="border-b border-[#F5E4E7] bg-[#FFF8F7]/70 p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex h-16 min-w-16 items-center justify-center rounded-2xl bg-[#B91C35] px-4 text-2xl font-bold text-white shadow-sm shadow-[#B91C35]/20">
                        {request.bloodGroup}
                      </span>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C35]">
                          Blood Donation Request
                        </p>

                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#242124] sm:text-3xl">
                          {request.recipientName}
                        </h1>

                        <p className="mt-1 text-xs text-[#77717A]">
                          {request.requesterName
                            ? `Requested by ${request.requesterName}`
                            : "Blood donation request"}{" "}
                          {request.createdAt &&
                            `• Posted ${formatDate(request.createdAt)}`}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={request.status} />
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7]/45 p-4">
                      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                        <BuildingIcon className="h-4 w-4 text-[#B91C35]" />
                        <span>Hospital Name</span>
                      </dt>
                      <dd className="mt-1.5 text-sm font-semibold text-[#242124]">
                        {request.hospitalName}
                      </dd>
                    </div>

                    <div className="rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7]/45 p-4">
                      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                        <MapPinIcon className="h-4 w-4 text-[#B91C35]" />
                        <span>District &amp; Upazila</span>
                      </dt>
                      <dd className="mt-1.5 text-sm font-semibold text-[#242124]">
                        {request.upazila}, {request.district}
                      </dd>
                    </div>

                    <div className="rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7]/45 p-4">
                      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                        <CalendarIcon className="h-4 w-4 text-[#B91C35]" />
                        <span>Donation Date</span>
                      </dt>
                      <dd className="mt-1.5 text-sm font-semibold text-[#242124]">
                        {formatDate(request.donationDate)}
                      </dd>
                    </div>

                    <div className="rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7]/45 p-4">
                      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                        <ClockIcon className="h-4 w-4 text-[#B91C35]" />
                        <span>Donation Time</span>
                      </dt>
                      <dd className="mt-1.5 text-sm font-semibold text-[#242124]">
                        {request.donationTime}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 rounded-2xl border border-[#F5E4E7] p-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                      Full Hospital Address
                    </h2>
                    <p className="mt-1.5 text-sm text-[#242124]">
                      {request.fullAddress}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-[#F5E4E7] p-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-[#77717A]">
                      Request Message
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#242124]">
                      {request.requestMessage}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#F5E4E7] bg-[#FFF8F7] p-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35]">
                      <UserIcon className="h-4.5 w-4.5" />
                    </span>

                    <div className="text-xs text-[#77717A]">
                      <p className="font-semibold text-[#242124]">
                        Requester:{" "}
                        {request.requesterName || "REDORA Member"}
                      </p>
                      <p>
                        Private email and contact details are protected.
                      </p>
                    </div>
                  </div>

                  {actionError && (
                    <div
                      role="alert"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {actionError}
                    </div>
                  )}

                  <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#F5E4E7] pt-6 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-[#77717A]">
                      {request.status === "pending"
                        ? isOwnRequest
                          ? "You cannot donate to your own request."
                          : "Ready to help? Confirm your commitment to this blood donation request."
                        : `This request is currently marked "${request.status}".`}
                    </p>

                    <button
                      type="button"
                      disabled={
                        request.status !== "pending" ||
                        isOwnRequest ||
                        sessionLoading
                      }
                      onClick={() => {
                        setActionError("");
                        setModalOpen(true);
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B91C35] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-colors hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-600 sm:w-auto"
                    >
                      <HeartHandshakeIcon className="h-4.5 w-4.5" />
                      <span>
                        {request.status !== "pending"
                          ? "Already In Progress / Closed"
                          : isOwnRequest
                            ? "Cannot Donate to Own Request"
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
          <p className="text-sm text-[#77717A]">
            Checking your Better Auth session...
          </p>
        ) : sessionUser ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-3.5 text-xs text-[#77717A]">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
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
              value={sessionUser.email}
              readOnly
            />

            <div className="flex flex-col-reverse gap-2.5 border-t border-[#F5E4E7] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmDonation}
                className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Confirming..." : "Confirm Donation"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#77717A]">
              Please sign in with your REDORA donor account so your verified
              donor identity can be attached to this donation commitment.
            </p>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7]"
              >
                Join as a Donor
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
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
    <div className="flex min-h-screen flex-col bg-[#FFF8F7] text-[#242124]">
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
