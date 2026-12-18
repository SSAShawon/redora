"use client";

import { Modal } from "@/components/ui/Modal";
import { AlertCircleIcon } from "@/components/ui/Icons";

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
}

export function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
}: ConfirmationModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            variant === "danger"
              ? "bg-red-50 text-[#B91C35]"
              : "bg-[#FCEAEC] text-[#8F1830]"
          }`}
        >
          <AlertCircleIcon className="h-5 w-5" />
        </span>
        <p className="text-sm leading-relaxed text-[#77717A]">{message}</p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] transition-colors hover:bg-[#FFF8F7]"
        >
          {cancelLabel}
        </button>

        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
            variant === "danger"
              ? "bg-[#B91C35] hover:bg-[#8F1830]"
              : "bg-[#8F1830] hover:bg-[#B91C35]"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
