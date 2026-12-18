import { AttendanceList, Field, ScheduleList, Section } from "@/components/features/dashboard/widgets";
import { PageHeader } from "@/components/shared/page-header";
import { createClient } from "@/lib/supabase/server";
import type { Attendance, RfidCard, Schedule, Student } from "@/types";

export async function StudentDashboard() {
  const supabase = await createClient();
  const [me, schedules, attendance, card] = await Promise.all([
    supabase.from("students").select("*").maybeSingle<Student>(),
    supabase.from("schedules").select("*, teacher_name"),
    supabase.from("attendance").select("*").order("waktu", { ascending: false }).limit(10),
    supabase.from("rfid_cards").select("*").eq("status", "aktif").maybeSingle<RfidCard>(),
  ]);
  const student = me.data;
  return (
    <>
      <PageHeader title="Dashboard Pelajar" />
      {!student && <p className="mb-4 text-sm text-muted">Akun Anda belum dihubungkan ke data pelajar. Hubungi admin.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Profil Saya">
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Nama" value={student?.nama} /><Field label="NIS" value={student?.nis} />
            <Field label="Jenjang" value={student?.jenjang} /><Field label="Wali Murid" value={student?.wali_murid} />
          </dl>
        </Section>
        <Section title="Kartu RFID Saya">
          <dl className="grid grid-cols-2 gap-3"><Field label="UID" value={card.data?.uid ?? "Belum ada kartu"} /><Field label="Status" value={card.data?.status} /></dl>
        </Section>
        <Section title="Jadwal Kelas Saya"><ScheduleList rows={(schedules.data ?? []) as Schedule[]} /></Section>
        <Section title="Riwayat Absensi Saya"><AttendanceList rows={(attendance.data ?? []) as Attendance[]} /></Section>
      </div>
    </>
  );
}
