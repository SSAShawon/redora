"use client";

import Link from "next/link";
import { getRoleLabel, type UserRole } from "@/lib/auth-helpers";
import { MenuIcon, UserIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";

interface DashboardHeaderProps {
  displayName: string;
  avatarUrl: string | null;
  effectiveRole: UserRole;
  sessionRole: UserRole;
  devPreviewRole: UserRole | null;
  canSwitchDevRole: boolean;
  onChangeDevRole: (role: UserRole | null) => void;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
  signingOut: boolean;
}

export function DashboardHeader({
  displayName,
  avatarUrl,
  effectiveRole,
  sessionRole,
  devPreviewRole,
  canSwitchDevRole,
  onChangeDevRole,
  onOpenMobileSidebar,
  onLogout,
  signingOut,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#F1D8DC] bg-[#FFF8F7]/95 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open dashboard menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F1D8DC] bg-white text-[#242124] transition-colors hover:bg-[#FCEAEC] hover:text-[#8F1830] lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C35]">
              {getRoleLabel(effectiveRole)} Workspace
            </p>
            <p className="text-xs text-[#77717A] hidden sm:block">
              REDORA Blood Donation Platform
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Controlled Development-Only Role Preview Fixture */}
          {canSwitchDevRole ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-[#F1D8DC] bg-white px-2.5 py-1.5">
              <label
                htmlFor="dev-role-preview"
                className="text-[11px] font-semibold text-[#77717A] whitespace-nowrap"
              >
                Dev Role View:
              </label>
              <select
                id="dev-role-preview"
                value={devPreviewRole ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeDevRole(
                    val === "donor" || val === "admin" || val === "volunteer"
                      ? val
                      : null
                  );
                }}
                className="bg-transparent text-xs font-semibold text-[#8F1830] outline-none"
              >
                <option value="">Session ({getRoleLabel(sessionRole)})</option>
                <option value="donor">Donor</option>
                <option value="admin">Admin</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>
          ) : null}

          <NotificationPanel />

          <Link
            href="/dashboard/profile"
            aria-label="Open profile settings"
            className="flex items-center gap-2.5 rounded-xl border border-[#F1D8DC] bg-white px-3 py-1.5 transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/40"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-[#F1D8DC]"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCEAEC] text-xs font-bold text-[#8F1830]">
                {displayName ? (
                  displayName.charAt(0).toUpperCase()
                ) : (
                  <UserIcon className="h-4 w-4" />
                )}
              </span>
            )}

            <div className="hidden text-left sm:block">
              <p className="max-w-[140px] truncate text-xs font-semibold text-[#242124]">
                {displayName}
              </p>
            </div>

            <StatusBadge status={effectiveRole} />
          </Link>

          <button
            type="button"
            onClick={onLogout}
            disabled={signingOut}
            className="hidden rounded-xl border border-[#E8D5D8] bg-white px-3 py-2 text-xs font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 hover:text-[#8F1830] disabled:opacity-60 sm:inline-flex"
          >
            {signingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </header>
  );
}
