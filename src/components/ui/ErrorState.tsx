import type { ReactNode } from "react";
import { AlertCircleIcon } from "@/components/ui/Icons";

interface ErrorStateProps {
  title?: string;
  description: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "Unable to load content",
  description,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-[#F0C4CB] bg-white px-6 py-14 text-center shadow-[var(--shadow-card)]"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECEE] text-crimson">
        <AlertCircleIcon className="h-7 w-7" />
      </span>
      <h3 className="display-heading mt-5 text-lg">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
