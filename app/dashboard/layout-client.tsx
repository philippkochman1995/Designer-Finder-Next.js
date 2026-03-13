"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

export default function DashboardLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requireDesigner>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

