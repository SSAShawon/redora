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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6C2C8] bg-white px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEAEC] text-[#B91C35]">
        {icon ?? <DropletIcon className="h-6 w-6" />}
      </span>
      <h3 className="mt-4 text-base font-bold text-[#242124]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#77717A]">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
