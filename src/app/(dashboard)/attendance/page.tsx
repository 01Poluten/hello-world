import type { Metadata } from "next";
import { AttendanceToday } from "@/components/features/attendance/attendance-today";
import { RfidScanInput } from "@/components/features/attendance/rfid-scan-input";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/supabase/guard";

export const metadata: Metadata = { title: "Scan Absensi" };

export default async function AttendancePage() {
  await requireRole(["admin", "employee"]);
  return (
    <>
      <PageHeader title="Scan Absensi" />
      <RfidScanInput className="mb-8 max-w-xl" />
      <h2 className="mb-3 font-medium">Riwayat Hari Ini</h2>
      <AttendanceToday />
    </>
  );
}
