import type { ReactNode } from "react";
import { DropletIcon } from "@/components/ui/Icons";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E6C2C8] bg-white/70 px-6 py-14 text-center">
      <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-blush text-crimson">
        {icon ?? <DropletIcon className="h-7 w-7" />}
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-rose/80"
        />
      </span>
      <h3 className="display-heading mt-5 text-lg">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
