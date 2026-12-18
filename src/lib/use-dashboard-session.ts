"use client";

import { useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import {
  extractSessionUserProfile,
  type SessionUserProfile,
  type UserRole,
} from "@/lib/auth-helpers";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";

export const DEV_QA_FIXTURE_STORAGE_KEY = "redora_dev_qa_fixture";

export interface DashboardSessionState {
  isPending: boolean;
  sessionUser: SessionUserProfile | null;
  effectiveRole: UserRole;
  displayName: string;
  displayEmail: string;
  displayBloodGroup: string;
  displayDistrict: string;
  displayUpazila: string;
  displayAvatarUrl: string | null;
  isBlocked: boolean;
  devPreviewRole: UserRole | null;
  canSwitchDevRole: boolean;
  setDevPreviewRole: (role: UserRole | null) => void;
}

function subscribeNoop(): () => void {
  return () => {};
}

function readDevQaFixtureRole(): UserRole | null {
  if (process.env.NODE_ENV !== "development") return null;
  try {
    const val = window.sessionStorage.getItem(DEV_QA_FIXTURE_STORAGE_KEY);
    if (val === "donor" || val === "admin" || val === "volunteer") {
      return val;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function getServerNull(): UserRole | null {
  return null;
}

export function useDashboardSession(): DashboardSessionState {
  const { data: session, isPending } = authClient.useSession();
  const {
    profileOverride,
    devPreviewRole,
    canSwitchDevRole,
    setDevPreviewRole,
  } = useRedoraDemo();

  const devQaFixtureRole = useSyncExternalStore(
    subscribeNoop,
    readDevQaFixtureRole,
    getServerNull
  );

  const realSessionUser = extractSessionUserProfile(
    session?.user as Record<string, unknown> | undefined
  );

  const sessionUser: SessionUserProfile | null =
    realSessionUser ??
    (process.env.NODE_ENV === "development" && devQaFixtureRole
      ? {
          id: "dev-qa-fixture",
          name: `Dev QA (${devQaFixtureRole})`,
          email: "qa-fixture@local.invalid",
          role: devQaFixtureRole,
          status: "active",
          bloodGroup: "O+",
          district: "Dhaka",
          upazila: "Dhanmondi",
          image: null,
        }
      : null);

  const effectiveRole: UserRole =
    canSwitchDevRole && devPreviewRole
      ? devPreviewRole
      : sessionUser?.role ?? "donor";

  return {
    isPending: devQaFixtureRole ? false : isPending,
    sessionUser,
    effectiveRole,
    displayName: profileOverride?.name || sessionUser?.name || "",
    displayEmail: sessionUser?.email || "",
    displayBloodGroup:
      profileOverride?.bloodGroup || sessionUser?.bloodGroup || "Not set",
    displayDistrict:
      profileOverride?.district || sessionUser?.district || "Not set",
    displayUpazila:
      profileOverride?.upazila || sessionUser?.upazila || "Not set",
    displayAvatarUrl:
      profileOverride?.avatarPreviewUrl !== undefined
        ? profileOverride.avatarPreviewUrl
        : sessionUser?.image ?? null,
    isBlocked: sessionUser?.status === "blocked",
    devPreviewRole,
    canSwitchDevRole,
    setDevPreviewRole,
  };
}
