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

function DetailCell({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-mist-soft bg-ivory/50 p-3.5 transition-colors duration-200 hover:bg-ivory">
      <dt className="flex items-center gap-1.5 font-mono text-[0.625rem] font-semibold tracking-[0.12em] text-muted uppercase">
        <span className="text-crimson">{icon}</span>
        <span>{label}</span>
      </dt>
      <dd className="mt-1.5 text-sm font-medium text-ink">{children}</dd>
    </div>
  );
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mist bg-ivory p-4">
          <div className="flex items-center gap-3">
            <span className="font-display inline-flex h-12 min-w-12 items-center justify-center rounded-xl bg-crimson px-3 text-lg font-semibold text-white shadow-[0_14px_28px_-16px_rgba(185,28,53,0.7)]">
              {request.bloodGroup}
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                {request.recipientName}
              </p>
              <p className="text-xs text-muted">
                Requested by {request.requesterName}
              </p>
            </div>
          </div>

          <StatusBadge status={request.status} />
        </div>

        <dl className="grid gap-3.5 text-sm sm:grid-cols-2">
          <DetailCell
            icon={<BuildingIcon className="h-3.5 w-3.5" />}
            label="Hospital"
          >
            {request.hospitalName}
          </DetailCell>

          <DetailCell
            icon={<MapPinIcon className="h-3.5 w-3.5" />}
            label="Location"
          >
            {request.upazila}, {request.district}
          </DetailCell>

          <DetailCell
            icon={<CalendarIcon className="h-3.5 w-3.5" />}
            label="Donation Date"
          >
            {request.donationDate}
          </DetailCell>

          <DetailCell
            icon={<ClockIcon className="h-3.5 w-3.5" />}
            label="Donation Time"
          >
            {request.donationTime}
          </DetailCell>
        </dl>

        <div className="rounded-xl border border-mist-soft p-3.5 text-sm">
          <p className="font-mono text-[0.625rem] font-semibold tracking-[0.12em] text-muted uppercase">
            Full Address
          </p>
          <p className="mt-1.5 text-ink">{request.fullAddress}</p>
        </div>

        <div className="rounded-xl border border-mist-soft p-3.5 text-sm">
          <p className="font-mono text-[0.625rem] font-semibold tracking-[0.12em] text-muted uppercase">
            Request Message
          </p>
          <p className="mt-1.5 leading-relaxed text-ink">
            {request.requestMessage}
          </p>
        </div>

        {(request.donorName ||
          (showRequesterEmail && request.requesterEmail)) && (
          <div className="space-y-1 rounded-xl border border-mist bg-ivory p-3.5 text-xs text-muted">
            {request.donorName ? (
              <p>
                <span className="font-semibold text-ink">
                  Assigned Donor:
                </span>{" "}
                {request.donorName}
              </p>
            ) : null}
            {showRequesterEmail && request.requesterEmail ? (
              <p>
                <span className="font-semibold text-ink">
                  Requester Email:
                </span>{" "}
                {request.requesterEmail}
              </p>
            ) : null}
          </div>
        )}

        <div className="flex justify-end border-t border-mist-soft pt-4">
          <button type="button" onClick={onClose} className="btn btn-primary">
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
