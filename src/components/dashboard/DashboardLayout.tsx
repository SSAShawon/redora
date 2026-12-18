"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/lib/auth-helpers";
import {
  DEV_QA_FIXTURE_STORAGE_KEY,
  useDashboardSession,
} from "@/lib/use-dashboard-session";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { AccessDeniedState } from "@/components/dashboard/AccessDeniedState";

interface DashboardLayoutProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  sectionName?: string;
}

export function DashboardLayout({
  children,
  allowedRoles,
  sectionName = "this dashboard page",
}: DashboardLayoutProps) {
  const router = useRouter();
  const {
    isPending,
    sessionUser,
    effectiveRole,
    displayName,
    displayAvatarUrl,
    isBlocked,
    devPreviewRole,
    canSwitchDevRole,
    setDevPreviewRole,
  } = useDashboardSession();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isPending && !sessionUser) {
      router.replace("/login");
    }
  }, [isPending, sessionUser, router]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      setDevPreviewRole(null);
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(DEV_QA_FIXTURE_STORAGE_KEY);
      }
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Dashboard logout error:", error);
    } finally {
      setSigningOut(false);
    }
  };

  if (isPending || !sessionUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8F7] px-4">
        <div className="w-full max-w-md">
          <LoadingState
            label={
              isPending
                ? "Verifying your REDORA session..."
                : "Redirecting to Sign In..."
            }
          />
        </div>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8F7] px-4">
        <div className="w-full max-w-md">
          <ErrorState
            title="Account Restricted"
            description="Your account status is currently marked as blocked. Please contact REDORA support for assistance."
            action={
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
              >
                Sign Out
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const isRolePermitted =
    !allowedRoles || allowedRoles.includes(effectiveRole);

  return (
    <div className="flex min-h-screen bg-[#FFF8F7] text-[#242124]">
      <DashboardSidebar
        role={effectiveRole}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
        signingOut={signingOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          displayName={displayName}
          avatarUrl={displayAvatarUrl}
          effectiveRole={effectiveRole}
          sessionRole={sessionUser.role}
          devPreviewRole={devPreviewRole}
          canSwitchDevRole={canSwitchDevRole}
          onChangeDevRole={setDevPreviewRole}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onLogout={handleLogout}
          signingOut={signingOut}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {isRolePermitted ? (
              children
            ) : (
              <AccessDeniedState
                currentRole={effectiveRole}
                allowedRoles={allowedRoles ?? []}
                sectionName={sectionName}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
