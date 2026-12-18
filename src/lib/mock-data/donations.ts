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
  createdAt: string;
}

export const INITIAL_DEMO_REQUESTS: DemoDonationRequest[] = [
  {
    id: "req-101",
    recipientName: "Kamrul Hasan (Demo)",
    requesterName: "Arif Hossain",
    requesterEmail: "arif.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Dhanmondi",
    hospitalName: "Green Crescent Medical Hospital",
    fullAddress: "House 24, Road 6, Dhanmondi, Dhaka 1205",
    donationDate: "2026-12-20",
    donationTime: "10:30",
    requestMessage:
      "Patient requires 1 unit of O+ whole blood ahead of scheduled orthopedic surgery. Please coordinate at the hospital blood bank desk.",
    status: "pending",
    featured: true,
    createdAt: "2026-12-16",
  },
  {
    id: "req-102",
    recipientName: "Mehnaz Sultana (Demo)",
    requesterName: "Farzana Akter",
    requesterEmail: "farzana.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "A+",
    district: "Chattogram",
    upazila: "Panchlaish",
    hospitalName: "Chattogram Metro Care Center",
    fullAddress: "18 O.R. Nizam Road, Panchlaish, Chattogram",
    donationDate: "2026-12-21",
    donationTime: "14:00",
    requestMessage:
      "Urgent A+ blood support requested for post-operative recovery in Ward 4B.",
    status: "pending",
    featured: true,
    createdAt: "2026-12-16",
  },
  {
    id: "req-103",
    recipientName: "Shakibul Alam (Demo)",
    requesterName: "Nabil Rahman",
    requesterEmail: "nabil.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "B-",
    district: "Sylhet",
    upazila: "Sylhet Sadar",
    hospitalName: "Sylhet City General Clinic",
    fullAddress: "Mirboxtula Main Road, Sylhet Sadar, Sylhet",
    donationDate: "2026-12-22",
    donationTime: "09:00",
    requestMessage:
      "Looking for a B- donor available in the morning for routine transfusion support.",
    status: "pending",
    featured: true,
    createdAt: "2026-12-17",
  },
  {
    id: "req-104",
    recipientName: "Rehana Begum (Demo)",
    requesterName: "You (Demo Request)",
    requesterEmail: "",
    ownerScope: "session",
    bloodGroup: "A+",
    district: "Cumilla",
    upazila: "Debidwar",
    hospitalName: "Debidwar Upazila Health Complex",
    fullAddress: "Hospital Road, Debidwar, Cumilla",
    donationDate: "2026-12-23",
    donationTime: "11:00",
    requestMessage:
      "Sample personal pending request created to demonstrate donor request management.",
    status: "pending",
    featured: false,
    createdAt: "2026-12-17",
  },
  {
    id: "req-105",
    recipientName: "Tariqul Islam (Demo)",
    requesterName: "You (Demo Request)",
    requesterEmail: "",
    ownerScope: "session",
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Mirpur",
    hospitalName: "Mirpur Community Medical Center",
    fullAddress: "Section 10, Block C, Mirpur, Dhaka",
    donationDate: "2026-12-19",
    donationTime: "15:30",
    requestMessage:
      "Donor matched and currently coordinating arrival with the medical facility.",
    status: "inprogress",
    featured: false,
    donorName: "Tanvir Ahmed",
    createdAt: "2026-12-15",
  },
  {
    id: "req-106",
    recipientName: "Salma Khatun (Demo)",
    requesterName: "You (Demo Request)",
    requesterEmail: "",
    ownerScope: "session",
    bloodGroup: "B+",
    district: "Dhaka",
    upazila: "Uttara",
    hospitalName: "Uttara Crescent Specialized Hospital",
    fullAddress: "Sector 7, Road 14, Uttara, Dhaka",
    donationDate: "2026-12-12",
    donationTime: "10:00",
    requestMessage: "Completed blood support for maternity ward patient.",
    status: "done",
    featured: false,
    donorName: "Nusrat Jahan",
    createdAt: "2026-12-10",
  },
  {
    id: "req-107",
    recipientName: "Imran Chowdhury (Demo)",
    requesterName: "Sabbir Mahmud",
    requesterEmail: "sabbir.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "AB+",
    district: "Rajshahi",
    upazila: "Boalia",
    hospitalName: "Padma Regional Medical Hospital",
    fullAddress: "Laxmipur Mor, Boalia, Rajshahi",
    donationDate: "2026-12-24",
    donationTime: "12:00",
    requestMessage:
      "1 unit AB+ needed for thalassemia follow-up care. Screening desk opens at 11:30 AM.",
    status: "pending",
    featured: false,
    createdAt: "2026-12-17",
  },
  {
    id: "req-108",
    recipientName: "Fariha Nawar (Demo)",
    requesterName: "Tahmid Hasan",
    requesterEmail: "tahmid.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "O-",
    district: "Khulna",
    upazila: "Sonadanga",
    hospitalName: "Khulna Central Care Hospital",
    fullAddress: "Sonadanga R/A, Phase 2, Khulna",
    donationDate: "2026-12-25",
    donationTime: "16:00",
    requestMessage:
      "Rare O- blood group needed for emergency surgery reserve.",
    status: "pending",
    featured: false,
    createdAt: "2026-12-17",
  },
  {
    id: "req-109",
    recipientName: "Anisur Rahman (Demo)",
    requesterName: "You (Demo Request)",
    requesterEmail: "",
    ownerScope: "session",
    bloodGroup: "A-",
    district: "Dhaka",
    upazila: "Gulshan",
    hospitalName: "Metropolitan Heart & Vascular Unit",
    fullAddress: "Road 71, Gulshan 2, Dhaka",
    donationDate: "2026-12-09",
    donationTime: "09:30",
    requestMessage: "Surgery postponed by attending physician; request closed.",
    status: "canceled",
    featured: false,
    createdAt: "2026-12-07",
  },
  {
    id: "req-110",
    recipientName: "Lamiya Tabassum (Demo)",
    requesterName: "Rashedul Haque",
    requesterEmail: "rashed.demo@redora.local",
    ownerScope: "community",
    bloodGroup: "AB-",
    district: "Barishal",
    upazila: "Barishal Sadar",
    hospitalName: "Barishal Riverfront General Hospital",
    fullAddress: "Band Road, Barishal Sadar, Barishal",
    donationDate: "2026-12-26",
    donationTime: "10:15",
    requestMessage:
      "Seeking AB- donor for upcoming scheduled hematology consultation.",
    status: "pending",
    featured: false,
    createdAt: "2026-12-17",
  },
];
