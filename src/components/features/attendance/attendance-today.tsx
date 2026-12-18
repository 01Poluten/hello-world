"use client";
import { useQuery } from "@tanstack/react-query";
import { attendanceColumns } from "@/components/features/attendance/attendance-columns";
import { DataTable } from "@/components/shared/data-table";
import { getAttendanceReport } from "@/services/api/attendance";

/** Riwayat absensi hari ini (WIB). */
export function AttendanceToday() {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
  const { data, isLoading } = useQuery({ queryKey: ["attendance", "today", today], queryFn: () => getAttendanceReport(today, today) });
  return <DataTable data={data ?? []} columns={attendanceColumns} isLoading={isLoading} />;
}
