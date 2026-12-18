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
import {
  INITIAL_DEMO_REQUESTS,
  type DemoDonationRequest,
  type DonationRequestStatus,
} from "@/lib/mock-data/donations";
import {
  INITIAL_DEMO_USERS,
  type DemoUserRecord,
} from "@/lib/mock-data/users";
import {
  INITIAL_DEMO_FUNDING,
  type DemoFundingRecord,
} from "@/lib/mock-data/funding";
import {
  INITIAL_DEMO_ANNOUNCEMENTS,
  type DemoAnnouncement,
} from "@/lib/mock-data/announcements";
import type { BloodGroup } from "@/lib/homepage-data";

export interface ProfileOverrideData {
  name: string;
  bloodGroup: BloodGroup | string;
  district: string;
  upazila: string;
  avatarPreviewUrl?: string | null;
}

export interface DemoNotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  read: boolean;
}

export interface CreateRequestInput {
  recipientName: string;
  requesterName: string;
  requesterEmail: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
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

interface RedoraDemoContextValue {
  requests: DemoDonationRequest[];
  users: DemoUserRecord[];
  fundingRecords: DemoFundingRecord[];
  announcements: DemoAnnouncement[];
  notifications: DemoNotificationItem[];
  profileOverride: ProfileOverrideData | null;
  devPreviewRole: UserRole | null;
  canSwitchDevRole: boolean;
  setDevPreviewRole: (role: UserRole | null) => void;
  setProfileOverride: (data: ProfileOverrideData | null) => void;
  createRequest: (input: CreateRequestInput) => DemoDonationRequest;
  updateRequest: (id: string, input: UpdateRequestInput) => void;
  deleteRequest: (id: string) => void;
  updateRequestStatus: (
    id: string,
    status: DonationRequestStatus,
    donorName?: string
  ) => void;
  toggleFeaturedRequest: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  updateUserRole: (id: string, role: UserRole) => void;
  addFundingRecord: (
    input: Omit<DemoFundingRecord, "id" | "date" | "status">
  ) => DemoFundingRecord;
  addAnnouncement: (
    input: Omit<DemoAnnouncement, "id" | "updatedAt">
  ) => DemoAnnouncement;
  updateAnnouncement: (
    id: string,
    input: Omit<DemoAnnouncement, "id" | "updatedAt">
  ) => void;
  deleteAnnouncement: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const INITIAL_NOTIFICATIONS: DemoNotificationItem[] = [
  {
    id: "notif-1",
    title: "Demo Mode Active",
    description:
      "Dashboard records and actions run on local frontend demo state until backend endpoints are wired.",
    timeLabel: "Now",
    read: false,
  },
  {
    id: "notif-2",
    title: "Pending Requests Available",
    description:
      "Review pending community blood requests in your district or respond from the public listing.",
    timeLabel: "Today",
    read: false,
  },
];

const RedoraDemoContext = createContext<RedoraDemoContextValue | null>(null);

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
  const [requests, setRequests] =
    useState<DemoDonationRequest[]>(INITIAL_DEMO_REQUESTS);
  const [users, setUsers] = useState<DemoUserRecord[]>(INITIAL_DEMO_USERS);
  const [fundingRecords, setFundingRecords] =
    useState<DemoFundingRecord[]>(INITIAL_DEMO_FUNDING);
  const [announcements, setAnnouncements] = useState<DemoAnnouncement[]>(
    INITIAL_DEMO_ANNOUNCEMENTS
  );
  const [notifications, setNotifications] =
    useState<DemoNotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [profileOverride, setProfileOverride] =
    useState<ProfileOverrideData | null>(null);
  const [sequenceCounter, setSequenceCounter] = useState(200);

  const canSwitchDevRole = isDevRolePreviewAllowed();
  const devPreviewRole = useSyncExternalStore(
    subscribeDevRole,
    readDevRoleSnapshot,
    getServerDevRoleSnapshot
  );

  const nextId = (prefix: string) => {
    const current = sequenceCounter;
    setSequenceCounter((prev) => prev + 1);
    return `${prefix}-${current}`;
  };

  const pushNotification = (title: string, description: string) => {
    setNotifications((prev) => [
      {
        id: `notif-${prev.length + 10}`,
        title,
        description,
        timeLabel: "Just now",
        read: false,
      },
      ...prev,
    ]);
  };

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

  const createRequest = (input: CreateRequestInput): DemoDonationRequest => {
    const created: DemoDonationRequest = {
      id: nextId("req"),
      recipientName: input.recipientName,
      requesterName: input.requesterName,
      requesterEmail: input.requesterEmail,
      ownerScope: "session",
      bloodGroup: input.bloodGroup,
      district: input.district,
      upazila: input.upazila,
      hospitalName: input.hospitalName,
      fullAddress: input.fullAddress,
      donationDate: input.donationDate,
      donationTime: input.donationTime,
      requestMessage: input.requestMessage,
      status: "pending",
      featured: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRequests((prev) => [created, ...prev]);
    pushNotification(
      "Donation Request Created (Demo)",
      `${created.bloodGroup} request for ${created.recipientName} added with Pending status.`
    );
    return created;
  };

  const updateRequest = (id: string, input: UpdateRequestInput) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...input } : item))
    );
  };

  const deleteRequest = (id: string) => {
    setRequests((prev) => prev.filter((item) => item.id !== id));
  };

  const updateRequestStatus = (
    id: string,
    status: DonationRequestStatus,
    donorName?: string
  ) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              donorName: donorName ?? item.donorName,
            }
          : item
      )
    );
    pushNotification(
      "Request Status Updated (Demo)",
      `Request ${id.toUpperCase()} moved to "${status}".`
    );
  };

  const toggleFeaturedRequest = (id: string) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, featured: !item.featured } : item
      )
    );
  };

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "blocked" : "active" }
          : u
      )
    );
  };

  const updateUserRole = (id: string, role: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role } : u))
    );
  };

  const addFundingRecord = (
    input: Omit<DemoFundingRecord, "id" | "date" | "status">
  ): DemoFundingRecord => {
    const created: DemoFundingRecord = {
      id: nextId("fund"),
      supporterName: input.supporterName,
      amountBdt: input.amountBdt,
      method: input.method,
      status: "Demo Completed",
      date: new Date().toISOString().slice(0, 10),
      note: input.note,
    };
    setFundingRecords((prev) => [created, ...prev]);
    return created;
  };

  const addAnnouncement = (
    input: Omit<DemoAnnouncement, "id" | "updatedAt">
  ): DemoAnnouncement => {
    const created: DemoAnnouncement = {
      id: nextId("ann"),
      ...input,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setAnnouncements((prev) => [created, ...prev]);
    return created;
  };

  const updateAnnouncement = (
    id: string,
    input: Omit<DemoAnnouncement, "id" | "updatedAt">
  ) => {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...input,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : a
      )
    );
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <RedoraDemoContext.Provider
      value={{
        requests,
        users,
        fundingRecords,
        announcements,
        notifications,
        profileOverride,
        devPreviewRole,
        canSwitchDevRole,
        setDevPreviewRole,
        setProfileOverride,
        createRequest,
        updateRequest,
        deleteRequest,
        updateRequestStatus,
        toggleFeaturedRequest,
        toggleUserStatus,
        updateUserRole,
        addFundingRecord,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        markAllNotificationsRead,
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
