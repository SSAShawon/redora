"use client";

import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
} from "@/components/ui/Icons";

interface RequestDetailModalProps {
  request: DemoDonationRequest | null;
  onClose: () => void;
  showRequesterEmail?: boolean;
}

export function RequestDetailModal({
  request,
  onClose,
  showRequesterEmail = false,
}: RequestDetailModalProps) {
  if (!request) return null;

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title={`Donation Request — ${request.recipientName}`}
      description={`Request ID: ${request.id.toUpperCase()} (Demo Record)`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 min-w-12 items-center justify-center rounded-xl bg-[#B91C35] px-3 text-lg font-bold text-white">
              {request.bloodGroup}
            </span>
            <div>
              <p className="text-sm font-bold text-[#242124]">
                {request.recipientName}
              </p>
              <p className="text-xs text-[#77717A]">
                Requested by {request.requesterName}
              </p>
            </div>
          </div>

          <StatusBadge status={request.status} />
        </div>

        <dl className="grid gap-3.5 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-[#F5E4E7] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
              <BuildingIcon className="h-3.5 w-3.5 text-[#B91C35]" />
              <span>Hospital</span>
            </dt>
            <dd className="mt-1 font-medium text-[#242124]">
              {request.hospitalName}
            </dd>
          </div>

          <div className="rounded-xl border border-[#F5E4E7] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
              <MapPinIcon className="h-3.5 w-3.5 text-[#B91C35]" />
              <span>Location</span>
            </dt>
            <dd className="mt-1 font-medium text-[#242124]">
              {request.upazila}, {request.district}
            </dd>
          </div>

          <div className="rounded-xl border border-[#F5E4E7] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
              <CalendarIcon className="h-3.5 w-3.5 text-[#B91C35]" />
              <span>Donation Date</span>
            </dt>
            <dd className="mt-1 font-medium text-[#242124]">
              {request.donationDate}
            </dd>
          </div>

          <div className="rounded-xl border border-[#F5E4E7] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#77717A]">
              <ClockIcon className="h-3.5 w-3.5 text-[#B91C35]" />
              <span>Donation Time</span>
            </dt>
            <dd className="mt-1 font-medium text-[#242124]">
              {request.donationTime}
            </dd>
          </div>
        </dl>

        <div className="rounded-xl border border-[#F5E4E7] p-3.5 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#77717A]">
            Full Address
          </p>
          <p className="mt-1 text-[#242124]">{request.fullAddress}</p>
        </div>

        <div className="rounded-xl border border-[#F5E4E7] p-3.5 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#77717A]">
            Request Message
          </p>
          <p className="mt-1 leading-relaxed text-[#242124]">
            {request.requestMessage}
          </p>
        </div>

        {(request.donorName || (showRequesterEmail && request.requesterEmail)) && (
          <div className="rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-3.5 text-xs text-[#77717A] space-y-1">
            {request.donorName ? (
              <p>
                <span className="font-semibold text-[#242124]">
                  Assigned Donor:
                </span>{" "}
                {request.donorName}
              </p>
            ) : null}
            {showRequesterEmail && request.requesterEmail ? (
              <p>
                <span className="font-semibold text-[#242124]">
                  Requester Email:
                </span>{" "}
                {request.requesterEmail}
              </p>
            ) : null}
          </div>
        )}

        <div className="flex justify-end border-t border-[#F5E4E7] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8F1830]"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
