"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEV_ROLE_PREVIEW_STORAGE_KEY,
  isDevRolePreviewAllowed,
  type UserRole,
} from "@/lib/auth-helpers";
import type { BloodGroup } from "@/lib/homepage-data";

export interface ProfileOverrideData {
  name: string;
  bloodGroup: BloodGroup | string;
  district: string;
  upazila: string;
  avatarPreviewUrl?: string | null;
}

export interface UpdateRequestInput {
  recipientName: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

interface RedoraContextValue {
  profileOverride: ProfileOverrideData | null;
  devPreviewRole: UserRole | null;
  canSwitchDevRole: boolean;
  setDevPreviewRole: (role: UserRole | null) => void;
  setProfileOverride: (data: ProfileOverrideData | null) => void;
}

const RedoraDemoContext = createContext<RedoraContextValue | null>(null);

const DEV_ROLE_EVENT = "redora-dev-role-change";

function subscribeDevRole(callback: () => void): () => void {
  window.addEventListener(DEV_ROLE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DEV_ROLE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readDevRoleSnapshot(): UserRole | null {
  if (!isDevRolePreviewAllowed()) return null;
  try {
    const saved = window.sessionStorage.getItem(DEV_ROLE_PREVIEW_STORAGE_KEY);
    if (saved === "donor" || saved === "admin" || saved === "volunteer") {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function getServerDevRoleSnapshot(): UserRole | null {
  return null;
}

export function RedoraDemoProvider({ children }: { children: ReactNode }) {
  const [profileOverride, setProfileOverride] =
    useState<ProfileOverrideData | null>(null);

  const canSwitchDevRole = isDevRolePreviewAllowed();
  const devPreviewRole = useSyncExternalStore(
    subscribeDevRole,
    readDevRoleSnapshot,
    getServerDevRoleSnapshot
  );

  const setDevPreviewRole = (role: UserRole | null) => {
    if (!canSwitchDevRole) return;
    try {
      if (role) {
        window.sessionStorage.setItem(DEV_ROLE_PREVIEW_STORAGE_KEY, role);
      } else {
        window.sessionStorage.removeItem(DEV_ROLE_PREVIEW_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(DEV_ROLE_EVENT));
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <RedoraDemoContext.Provider
      value={{
        profileOverride,
        devPreviewRole,
        canSwitchDevRole,
        setDevPreviewRole,
        setProfileOverride,
      }}
    >
      {children}
    </RedoraDemoContext.Provider>
  );
}

export function useRedoraDemo() {
  const ctx = useContext(RedoraDemoContext);
  if (!ctx) {
    throw new Error("useRedoraDemo must be used inside RedoraDemoProvider");
  }
  return ctx;
}
