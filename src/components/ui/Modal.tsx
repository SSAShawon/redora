"use client";

import { useEffect, type ReactNode } from "react";
import { CloseIcon } from "@/components/ui/Icons";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-ink/45 backdrop-blur-[3px]"
      />

      <div
        className={`animate-scale-in relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-mist bg-white shadow-[var(--shadow-pop)] ${maxWidthClass}`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-3xl border-b border-mist-soft bg-white/95 px-6 pt-6 pb-4 backdrop-blur-sm">
          <div>
            <h2
              id="modal-title"
              className="display-heading text-xl sm:text-2xl"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {description}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-1.5 -mt-1 shrink-0 rounded-xl border border-mist-soft p-2 text-muted transition-all duration-200 hover:rotate-90 hover:border-mist hover:bg-blush hover:text-burgundy"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pt-5 pb-6">{children}</div>
      </div>
    </div>
  );
}
