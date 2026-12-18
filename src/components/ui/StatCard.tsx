import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  badgeText?: string;
  icon: ReactNode;
  accent?: "crimson" | "burgundy" | "neutral";
}

export function StatCard({
  label,
  value,
  helperText,
  badgeText,
  icon,
  accent = "crimson",
}: StatCardProps) {
  const valueColor =
    accent === "burgundy"
      ? "text-[#8F1830]"
      : accent === "crimson"
      ? "text-[#B91C35]"
      : "text-[#242124]";

  return (
    <article className="rounded-2xl border border-[#F1D8DC] bg-white p-5 shadow-xs shadow-[#8F1830]/5 transition-colors hover:border-[#E3BAC2] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35]">
          {icon}
        </div>
        {badgeText ? (
          <span className="rounded-full border border-[#F1D8DC] bg-[#FFF8F7] px-2.5 py-0.5 text-[11px] font-medium text-[#77717A]">
            {badgeText}
          </span>
        ) : null}
      </div>

      <p className={`mt-5 text-3xl font-bold tracking-tight ${valueColor}`}>
        {value}
      </p>
      <h3 className="mt-1 text-sm font-semibold text-[#242124]">{label}</h3>
      {helperText ? (
        <p className="mt-1 text-xs leading-relaxed text-[#77717A]">
          {helperText}
        </p>
      ) : null}
    </article>
  );
}
