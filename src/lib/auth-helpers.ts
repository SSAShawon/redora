import type { BloodGroup } from "@/lib/homepage-data";

export type UserRole = "donor" | "admin" | "volunteer";
export type UserStatus = "active" | "blocked";

export interface SessionUserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  bloodGroup: BloodGroup | string;
  district: string;
  upazila: string;
  image?: string | null;
}

export function normalizeUserRole(rawRole: unknown): UserRole {
  if (rawRole === "admin" || rawRole === "volunteer" || rawRole === "donor") {
    return rawRole;
  }
  return "donor";
}

export function normalizeUserStatus(rawStatus: unknown): UserStatus {
  if (rawStatus === "blocked" || rawStatus === "active") {
    return rawStatus;
  }
  return "active";
}

export function extractSessionUserProfile(
  rawUser: Record<string, unknown> | null | undefined
): SessionUserProfile | null {
  if (!rawUser) return null;

  const id = typeof rawUser.id === "string" ? rawUser.id : "";
  const name = typeof rawUser.name === "string" ? rawUser.name : "REDORA Member";
  const email = typeof rawUser.email === "string" ? rawUser.email : "";

  if (!id && !email) return null;

  return {
    id,
    name,
    email,
    role: normalizeUserRole(rawUser.role),
    status: normalizeUserStatus(rawUser.status),
    bloodGroup:
      typeof rawUser.bloodGroup === "string" ? rawUser.bloodGroup : "Not set",
    district:
      typeof rawUser.district === "string" ? rawUser.district : "Not set",
    upazila: typeof rawUser.upazila === "string" ? rawUser.upazila : "Not set",
    image: typeof rawUser.image === "string" ? rawUser.image : null,
  };
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "volunteer":
      return "Volunteer";
    default:
      return "Donor";
  }
}

export const DEV_ROLE_PREVIEW_STORAGE_KEY = "redora_dev_role_preview";

export function isDevRolePreviewAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_ENABLE_ROLE_PREVIEW === "true"
  );
}
