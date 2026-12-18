import type { ReactNode } from "react";

type BadgeVariant =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled"
  | "active"
  | "blocked"
  | "donor"
  | "volunteer"
  | "admin"
  | "Available"
  | "Recently Donated"
  | "Demo Completed"
  | "Demo Pending"
  | "Published"
  | "Draft";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  inprogress: "border-sky-200 bg-sky-50 text-sky-800",
  done: "border-emerald-200 bg-emerald-50 text-emerald-800",
  canceled: "border-zinc-200 bg-zinc-100 text-zinc-700",
  active: "border-emerald-200 bg-emerald-50 text-emerald-800",
  blocked: "border-red-200 bg-red-50 text-[#B91C35]",
  donor: "border-[#F1D8DC] bg-[#FCEAEC] text-[#8F1830]",
  volunteer: "border-indigo-200 bg-indigo-50 text-indigo-800",
  admin: "border-[#8F1830]/25 bg-[#8F1830] text-white",
  Available: "border-emerald-200 bg-emerald-50 text-emerald-800",
  "Recently Donated": "border-amber-200 bg-amber-50 text-amber-800",
  "Demo Completed": "border-emerald-200 bg-emerald-50 text-emerald-800",
  "Demo Pending": "border-amber-200 bg-amber-50 text-amber-800",
  Published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Draft: "border-zinc-200 bg-zinc-100 text-zinc-700",
};

const LABELS: Partial<Record<BadgeVariant, string>> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
  active: "Active",
  blocked: "Blocked",
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

interface StatusBadgeProps {
  status: BadgeVariant;
  children?: ReactNode;
  className?: string;
}

export function StatusBadge({
  status,
  children,
  className = "",
}: StatusBadgeProps) {
  const styles =
    VARIANT_CLASSES[status] ?? "border-[#F1D8DC] bg-[#FFF8F7] text-[#242124]";
  const label = children ?? LABELS[status] ?? status;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap ${styles} ${className}`}
    >
      {label}
    </span>
  );
}
