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
      className="animate-fade-up mx-auto max-w-xl rounded-3xl border border-mist bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10"
    >
      <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blush text-crimson">
        <LockIcon className="h-8 w-8" />
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-full bg-burgundy ring-4 ring-white"
        />
      </span>

      <h1 className="display-heading mt-6 text-2xl">Access restricted</h1>

      <p className="mt-3.5 text-sm leading-relaxed text-muted">
        Your current role (
        <strong className="text-ink">{getRoleLabel(currentRole)}</strong>)
        does not have permission to view{" "}
        <strong className="text-ink">{sectionName}</strong>. This workspace
        requires <strong className="text-burgundy">{allowedText}</strong>{" "}
        access.
      </p>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/dashboard" className="btn btn-primary">
          Return to My Dashboard
        </Link>
        <Link href="/" className="btn btn-secondary">
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
