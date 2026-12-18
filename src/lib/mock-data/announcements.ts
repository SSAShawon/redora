export type AnnouncementAudience = "All Visitors" | "Donors" | "Volunteers";
export type AnnouncementStatus = "Published" | "Draft";

export interface DemoAnnouncement {
  id: string;
  title: string;
  summary: string;
  audience: AnnouncementAudience;
  status: AnnouncementStatus;
  updatedAt: string;
}

export const INITIAL_DEMO_ANNOUNCEMENTS: DemoAnnouncement[] = [
  {
    id: "ann-01",
    title: "Winter Community Blood Preparedness Drive (Demo)",
    summary:
      "Encouraging healthy eligible donors across Dhaka, Chattogram, and Sylhet to review their availability before year-end hospital schedules.",
    audience: "Donors",
    status: "Published",
    updatedAt: "2026-12-15",
  },
  {
    id: "ann-02",
    title: "Hospital Coordination Etiquette Guide (Demo)",
    summary:
      "Volunteers should confirm hospital blood bank desk hours and patient ward details before marking requests as in-progress.",
    audience: "Volunteers",
    status: "Published",
    updatedAt: "2026-12-12",
  },
  {
    id: "ann-03",
    title: "Upcoming Live Metrics API Integration Notice (Demo)",
    summary:
      "Platform-wide donation counts and regional request feeds will transition from demo previews to live MongoDB telemetry.",
    audience: "All Visitors",
    status: "Draft",
    updatedAt: "2026-12-17",
  },
];
