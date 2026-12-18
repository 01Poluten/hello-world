import { BookOpen, Briefcase, ClipboardCheck, GraduationCap } from "lucide-react";
import { AttendanceList, Section, withOwnerNames } from "@/components/features/dashboard/widgets";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { createClient } from "@/lib/supabase/server";
import { todayStartWib } from "@/lib/utils";
import type { Attendance } from "@/types";

export async function AdminDashboard() {
  const supabase = await createClient();
  const count = async (table: string, since?: string) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (since) q = q.gte("waktu", since);
    return (await q).count ?? 0;
  };
  const [students, teachers, employees, today, recent] = await Promise.all([
    count("students"), count("teachers"), count("employees"), count("attendance", todayStartWib()),
    supabase.from("attendance").select("*").order("waktu", { ascending: false }).limit(8),
  ]);
  const rows = await withOwnerNames(supabase, (recent.data ?? []) as Attendance[]);

  return (
    <>
      <PageHeader title="Dashboard Admin" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Pelajar" value={students} icon={GraduationCap} />
        <StatCard title="Pengajar" value={teachers} icon={BookOpen} />
        <StatCard title="Karyawan" value={employees} icon={Briefcase} />
        <StatCard title="Absensi Hari Ini" value={today} icon={ClipboardCheck} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Absensi Terbaru"><AttendanceList rows={rows} /></Section>
        <Section title="Grafik Kehadiran">
          <p className="grid h-40 place-items-center rounded-lg border border-dashed text-sm text-muted">Grafik akan ditambahkan nanti</p>
        </Section>
      </div>
    </>
  );
}
