import type { Metadata } from "next";
import { AttendanceReport } from "@/components/features/attendance/attendance-report";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/supabase/guard";

export const metadata: Metadata = { title: "Laporan Absensi" };

export default async function AttendanceReportPage() {
  await requireRole(["admin", "teacher", "employee"]);
  return (
    <>
      <PageHeader title="Laporan Absensi" />
      <AttendanceReport />
    </>
  );
}
