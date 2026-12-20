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
      <div className="flex items-start gap-3.5">
        <span
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            variant === "danger"
              ? "bg-[#FDECEE] text-crimson"
              : "bg-blush text-burgundy"
          }`}
        >
          <AlertCircleIcon className="h-5 w-5" />
        </span>
        <p className="pt-1.5 text-sm leading-relaxed text-muted">{message}</p>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-secondary"
        >
          {cancelLabel}
        </button>

        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`btn ${
            variant === "danger" ? "btn-primary" : "btn-primary"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
