export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ImpactMetric {
  id: "lives-saved" | "registered-donors" | "requests-fulfilled";
  label: string;
  value: string | null;
  placeholderLabel: string;
  commitment: string;
}

export interface WorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
  detail: string;
}

export const CONTACT_INFO = {
  email: "support@redora.org",
  phone: "+880 1712-345678",
  phoneHref: "tel:+8801712345678",
  hours: "Saturday – Thursday, 9:00 AM – 9:00 PM",
  coverage: "Districts & Upazilas nationwide",
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search" },
  { label: "Funding", href: "/funding" },
  { label: "Contact", href: "/#contact" },
];

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const DEFAULT_IMPACT_METRICS: ImpactMetric[] = [
  {
    id: "lives-saved",
    label: "Lives Saved",
    value: null,
    placeholderLabel: "Loading...",
    commitment:
      "Tracks verified completed donations supporting patients across communities.",
  },
  {
    id: "registered-donors",
    label: "Registered Donors",
    value: null,
    placeholderLabel: "Loading...",
    commitment:
      "Represents active donor profiles indexed by blood group, district, and upazila.",
  },
  {
    id: "requests-fulfilled",
    label: "Blood Requests Fulfilled",
    value: null,
    placeholderLabel: "Loading...",
    commitment:
      "Measures urgent blood requests successfully matched and completed.",
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: "01",
    title: "Find a Donor",
    description:
      "Search for donors by blood group and location.",
    detail:
      "Filter across all eight blood groups and local districts or upazilas to locate nearby volunteers quickly.",
  },
  {
    stepNumber: "02",
    title: "Connect",
    description:
      "Find relevant donation requests and connect with people who need blood.",
    detail:
      "Review clear request details including hospital location, blood group needed, and preferred donation timing.",
  },
  {
    stepNumber: "03",
    title: "Save Lives",
    description:
      "Donate blood and make a meaningful difference.",
    detail:
      "Coordinate safely with patients and healthcare facilities to turn a single donation into renewed hope.",
  },
];

