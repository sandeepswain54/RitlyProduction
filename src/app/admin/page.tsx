import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

async function AdminGate() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }
  return <DashboardShell />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC] text-[14px] font-semibold text-[#5A155D]">
          Loading Super Admin Portal...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
