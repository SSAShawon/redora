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
  pending: "border-[#F2DDB4] bg-[#FDF4E3] text-[#A45C07]",
  inprogress: "border-[#C6E1F3] bg-[#EAF4FB] text-[#1D6FA5]",
  done: "border-[#C9E9DA] bg-[#E9F7F0] text-[#0F7B54]",
  canceled: "border-[#E5E1E3] bg-[#F4F2F3] text-[#6B6569]",
  active: "border-[#C9E9DA] bg-[#E9F7F0] text-[#0F7B54]",
  blocked: "border-[#F0C4CB] bg-[#FDECEE] text-crimson",
  donor: "border-mist bg-blush text-burgundy",
  volunteer: "border-indigo-200 bg-indigo-50 text-indigo-800",
  admin: "border-burgundy bg-burgundy text-white",
  Available: "border-[#C9E9DA] bg-[#E9F7F0] text-[#0F7B54]",
  "Recently Donated": "border-[#F2DDB4] bg-[#FDF4E3] text-[#A45C07]",
  "Demo Completed": "border-[#C9E9DA] bg-[#E9F7F0] text-[#0F7B54]",
  "Demo Pending": "border-[#F2DDB4] bg-[#FDF4E3] text-[#A45C07]",
  Published: "border-[#C9E9DA] bg-[#E9F7F0] text-[#0F7B54]",
  Draft: "border-[#E5E1E3] bg-[#F4F2F3] text-[#6B6569]",
};

/** Status dots give the badge system a quiet, readable rhythm. */
const VARIANT_DOTS: Partial<Record<BadgeVariant, string>> = {
  pending: "bg-[#D98A0B]",
  inprogress: "bg-[#1D6FA5] animate-pulse",
  done: "bg-[#0F7B54]",
  canceled: "bg-[#99939B]",
  active: "bg-[#0F7B54]",
  blocked: "bg-crimson",
  Available: "bg-[#0F7B54]",
  "Recently Donated": "bg-[#D98A0B]",
  Published: "bg-[#0F7B54]",
  Draft: "bg-[#99939B]",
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
    VARIANT_CLASSES[status] ?? "border-mist bg-ivory text-ink";
  const dot = VARIANT_DOTS[status];
  const label = children ?? LABELS[status] ?? status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 ${styles} ${className}`}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
        />
      ) : null}
      {label}
    </span>
  );
}
