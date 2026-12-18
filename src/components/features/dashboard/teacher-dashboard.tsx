import { ATTENDANCE_LABELS } from "@/lib/constants";
import { ScheduleList, Section } from "@/components/features/dashboard/widgets";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ClipboardCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { todayStartWib } from "@/lib/utils";
import type { AttendanceStatus, Schedule } from "@/types";

export async function TeacherDashboard() {
  const supabase = await createClient();
  const [schedules, attendance] = await Promise.all([
    supabase.from("schedules").select("*"),
    supabase.from("attendance").select("status").eq("owner_type", "student").gte("waktu", todayStartWib()),
  ]);
  const totals: Record<AttendanceStatus, number> = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  (attendance.data ?? []).forEach((a) => { totals[a.status as AttendanceStatus] += 1; });

  return (
    <>
      <PageHeader title="Dashboard Pengajar" />
      <Section title="Ringkasan Absensi Pelajar Hari Ini" className="mb-4">
        <div className="grid gap-3 sm:grid-cols-4">
          {(Object.keys(totals) as AttendanceStatus[]).map((k) => (
            <StatCard key={k} title={ATTENDANCE_LABELS[k]} value={totals[k]} icon={ClipboardCheck} />
          ))}
        </div>
      </Section>
      <Section title="Jadwal Mengajar Saya"><ScheduleList rows={(schedules.data ?? []) as Schedule[]} /></Section>
    </>
  );
}
