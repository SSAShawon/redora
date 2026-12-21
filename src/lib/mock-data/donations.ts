import type { BloodGroup } from "@/lib/homepage-data";

export type DonationRequestStatus =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled";

export interface DemoDonationRequest {
  id: string;
  recipientName: string;
  requesterName: string;
  /** Used only inside authenticated owner/admin contexts; never rendered on public views */
  requesterEmail: string;
  ownerScope: "session" | "community";
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationRequestStatus;
  featured: boolean;
  donorName?: string;
  /** Only populated while an assigned donor is active (status is inprogress). */
  donorEmail?: string;
  createdAt: string;
}
