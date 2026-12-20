"use client";

import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { DonorDashboardView } from "@/components/dashboard/DonorDashboardView";
import { AdminDashboardView } from "@/components/dashboard/AdminDashboardView";

function DashboardOverviewContent() {
  const { effectiveRole } = useDashboardSession();

  // Admins and volunteers share the same dashboard home page.
  if (effectiveRole === "admin" || effectiveRole === "volunteer") {
    return <AdminDashboardView />;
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
