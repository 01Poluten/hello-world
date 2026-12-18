import { createClient } from "@/lib/supabase/client";
import type { AttendanceStatus, OwnerType } from "@/types";

export interface AttendanceRow { id: string; waktu: string; status: AttendanceStatus; owner_type: OwnerType; nama: string; jenjang: string | null }
export interface ScanResult { nama: string; owner_type: OwnerType; waktu: string; is_duplicate: boolean }

/** Catat absensi dari UID kartu (fungsi SQL record_attendance). */
export async function recordAttendance(uid: string): Promise<ScanResult> {
  const { data, error } = await createClient().rpc("record_attendance", { p_uid: uid });
  if (error) throw error;
  return (data as ScanResult[])[0];
}

/** Absensi pada rentang tanggal (format YYYY-MM-DD, WIB, inklusif). */
export async function getAttendanceReport(fromDate: string, toDate: string): Promise<AttendanceRow[]> {
  const from = new Date(`${fromDate}T00:00:00+07:00`);
  const to = new Date(new Date(`${toDate}T00:00:00+07:00`).getTime() + 86_400_000);
  const { data, error } = await createClient().rpc("attendance_report", { p_from: from.toISOString(), p_to: to.toISOString() });
  if (error) throw error;
  return data as AttendanceRow[];
}
