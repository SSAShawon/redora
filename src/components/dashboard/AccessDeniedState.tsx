import Link from "next/link";
import { getRoleLabel, type UserRole } from "@/lib/auth-helpers";
import { LockIcon } from "@/components/ui/Icons";

interface AccessDeniedStateProps {
  currentRole: UserRole;
  allowedRoles: UserRole[];
  sectionName: string;
}

export function AccessDeniedState({
  currentRole,
  allowedRoles,
  sectionName,
}: AccessDeniedStateProps) {
  const allowedText = allowedRoles.map(getRoleLabel).join(" or ");

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-[#F1D8DC] bg-white p-8 text-center shadow-sm shadow-[#8F1830]/5"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEAEC] text-[#B91C35]">
        <LockIcon className="h-7 w-7" />
      </span>

      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#242124]">
        Access Restricted
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-[#77717A]">
        Your current role (<strong className="text-[#242124]">{getRoleLabel(currentRole)}</strong>)
        does not have permission to view{" "}
        <strong className="text-[#242124]">{sectionName}</strong>. This
        workspace requires <strong className="text-[#8F1830]">{allowedText}</strong>{" "}
        access.
      </p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8F1830]"
        >
          Return to My Dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-[#E8D5D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#242124] transition-colors hover:bg-[#FFF8F7]"
        >
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
