import { Field, ScheduleList, Section } from "@/components/features/dashboard/widgets";
import { PageHeader } from "@/components/shared/page-header";
import { createClient } from "@/lib/supabase/server";
import { todayHari } from "@/lib/utils";
import type { Employee, Schedule } from "@/types";

export async function EmployeeDashboard() {
  const supabase = await createClient();
  const [me, schedules] = await Promise.all([
    supabase.from("employees").select("*").maybeSingle<Employee>(),
    supabase.from("schedules").select("*, teacher_name").eq("hari", todayHari()),
  ]);
  return (
    <>
      <PageHeader title="Dashboard Karyawan" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Profil Saya">
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Nama" value={me.data?.nama} /><Field label="NIP" value={me.data?.nip} />
            <Field label="Jabatan" value={me.data?.jabatan} /><Field label="Nomor HP" value={me.data?.no_hp} />
          </dl>
        </Section>
        <Section title="Pengumuman"><p className="text-sm text-muted">Belum ada pengumuman.</p></Section>
        <Section title="Jadwal Tugas Hari Ini" className="lg:col-span-2"><ScheduleList rows={(schedules.data ?? []) as Schedule[]} /></Section>
      </div>
    </>
  );
}
