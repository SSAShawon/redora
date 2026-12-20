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
    <header className="sticky top-0 z-30 border-b border-mist/80 bg-ivory/90 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open dashboard menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-mist bg-white text-ink transition-all duration-200 hover:border-crimson hover:bg-blush hover:text-burgundy lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div>
            <p className="eyebrow flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-px w-4 bg-crimson/60"
              />
              {getRoleLabel(effectiveRole)} Workspace
            </p>
            <p className="mt-0.5 hidden text-xs text-muted sm:block">
              REDORA Blood Donation Platform
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Controlled development-only role preview fixture */}
          {canSwitchDevRole ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-mist bg-white px-2.5 py-1.5">
              <label
                htmlFor="dev-role-preview"
                className="font-mono text-[0.5625rem] font-semibold whitespace-nowrap text-muted"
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
                className="bg-transparent font-mono text-[0.6875rem] font-semibold text-burgundy outline-none"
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
            className="group flex items-center gap-2.5 rounded-xl border border-mist bg-white px-3 py-1.5 transition-all duration-200 hover:-translate-y-px hover:border-crimson hover:shadow-[0_10px_24px_-16px_rgba(185,28,53,0.5)]"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-mist transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blush text-xs font-bold text-burgundy transition-colors duration-300 group-hover:bg-crimson group-hover:text-white">
                {displayName ? (
                  displayName.charAt(0).toUpperCase()
                ) : (
                  <UserIcon className="h-4 w-4" />
                )}
              </span>
            )}

            <span className="hidden max-w-[140px] truncate text-left text-xs font-semibold text-ink sm:block">
              {displayName}
            </span>

            <StatusBadge status={effectiveRole} />
          </Link>

          <button
            type="button"
            onClick={onLogout}
            disabled={signingOut}
            className="btn btn-secondary btn-sm hidden sm:inline-flex"
          >
            {signingOut ? "Logging out…" : "Logout"}
          </button>
        </div>
      </div>
    </header>
  );
}
