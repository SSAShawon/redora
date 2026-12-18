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
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-12 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#B91C35]">
        <AlertCircleIcon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-base font-bold text-[#242124]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#77717A]">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
