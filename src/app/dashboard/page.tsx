"use client";

import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { DonorDashboardView } from "@/components/dashboard/DonorDashboardView";
import { AdminDashboardView } from "@/components/dashboard/AdminDashboardView";
import { VolunteerDashboardView } from "@/components/dashboard/VolunteerDashboardView";

function DashboardOverviewContent() {
  const { effectiveRole } = useDashboardSession();

  if (effectiveRole === "admin") {
    return <AdminDashboardView />;
  }

  if (effectiveRole === "volunteer") {
    return <VolunteerDashboardView />;
  }

  return <DonorDashboardView />;
}

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <DashboardOverviewContent />
    </DashboardLayout>
  );
}
