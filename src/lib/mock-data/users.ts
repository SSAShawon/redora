import type { BloodGroup } from "@/lib/homepage-data";
import type { UserRole, UserStatus } from "@/lib/auth-helpers";

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  availability: "Available" | "Recently Donated";
  joinedAt: string;
  totalDonations: number;
}

export interface PublicDonorCardData {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  availability: "Available" | "Recently Donated";
  totalDonations: number;
}

export const INITIAL_DEMO_USERS: DemoUserRecord[] = [
  {
    id: "usr-01",
    name: "Nusrat Jahan",
    email: "nusrat.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Dhanmondi",
    availability: "Available",
    joinedAt: "2026-08-14",
    totalDonations: 4,
  },
  {
    id: "usr-02",
    name: "Tanvir Ahmed",
    email: "tanvir.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Mirpur",
    availability: "Available",
    joinedAt: "2026-09-02",
    totalDonations: 6,
  },
  {
    id: "usr-03",
    name: "Farhana Yasmin",
    email: "farhana.demo@redora.local",
    role: "volunteer",
    status: "active",
    bloodGroup: "B+",
    district: "Chattogram",
    upazila: "Pahartali",
    availability: "Available",
    joinedAt: "2026-07-19",
    totalDonations: 3,
  },
  {
    id: "usr-04",
    name: "Mahmudul Hasan",
    email: "mahmud.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "AB+",
    district: "Cumilla",
    upazila: "Debidwar",
    availability: "Recently Donated",
    joinedAt: "2026-10-05",
    totalDonations: 2,
  },
  {
    id: "usr-05",
    name: "Sadia Rahman",
    email: "sadia.demo@redora.local",
    role: "admin",
    status: "active",
    bloodGroup: "A-",
    district: "Dhaka",
    upazila: "Uttara",
    availability: "Available",
    joinedAt: "2026-06-11",
    totalDonations: 5,
  },
  {
    id: "usr-06",
    name: "Rafiqul Islam",
    email: "rafiq.demo@redora.local",
    role: "donor",
    status: "blocked",
    bloodGroup: "O-",
    district: "Rajshahi",
    upazila: "Boalia",
    availability: "Recently Donated",
    joinedAt: "2026-09-28",
    totalDonations: 1,
  },
  {
    id: "usr-07",
    name: "Tasnim Chowdhury",
    email: "tasnim.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "B-",
    district: "Sylhet",
    upazila: "Sylhet Sadar",
    availability: "Available",
    joinedAt: "2026-11-01",
    totalDonations: 3,
  },
  {
    id: "usr-08",
    name: "Mehedi Karim",
    email: "mehedi.demo@redora.local",
    role: "volunteer",
    status: "active",
    bloodGroup: "AB-",
    district: "Khulna",
    upazila: "Sonadanga",
    availability: "Available",
    joinedAt: "2026-08-22",
    totalDonations: 2,
  },
  {
    id: "usr-09",
    name: "Jannatul Ferdous",
    email: "jannat.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "A+",
    district: "Cumilla",
    upazila: "Comilla Sadar South",
    availability: "Available",
    joinedAt: "2026-11-12",
    totalDonations: 4,
  },
  {
    id: "usr-10",
    name: "Ashraful Alam",
    email: "ashraful.demo@redora.local",
    role: "donor",
    status: "active",
    bloodGroup: "O+",
    district: "Barishal",
    upazila: "Barishal Sadar",
    availability: "Available",
    joinedAt: "2026-10-18",
    totalDonations: 2,
  },
];

/**
 * Strips private fields (such as email) before exposing donor directory records
 * to public search views.
 */
export function toPublicDonorCards(
  users: DemoUserRecord[]
): PublicDonorCardData[] {
  return users
    .filter((u) => u.status === "active")
    .map((u) => ({
      id: u.id,
      name: u.name,
      bloodGroup: u.bloodGroup,
      district: u.district,
      upazila: u.upazila,
      availability: u.availability,
      totalDonations: u.totalDonations,
    }));
}
