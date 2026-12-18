import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ATTENDANCE_LABELS } from "@/lib/constants";
import { cn, formatWib } from "@/lib/utils";
import type { Attendance, Schedule } from "@/types";

export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border bg-surface p-4", className)}>
      <h2 className="mb-3 font-medium">{title}</h2>
      {children}
    </section>
  );
}

export function ScheduleList({ rows }: { rows: Schedule[] }) {
  if (!rows.length) return <EmptyState message="Belum ada jadwal." />;
  return (
    <ul className="divide-y text-sm">
      {rows.map((s) => (
        <li key={s.id} className="flex justify-between gap-3 py-2">
          <span>{s.mata_pelajaran}<span className="block text-muted">{s.hari}, {s.jam_mulai.slice(0, 5)}-{s.jam_selesai.slice(0, 5)} · {s.ruang}</span></span>
          <span className="text-right text-muted">{s.teacher_name ?? s.jenjang}</span>
        </li>
      ))}
    </ul>
  );
}

export function AttendanceList({ rows }: { rows: (Attendance & { nama?: string })[] }) {
  if (!rows.length) return <EmptyState message="Belum ada absensi." />;
  return (
    <ul className="divide-y text-sm">
      {rows.map((a) => (
        <li key={a.id} className="flex justify-between gap-3 py-2">
          <span>{a.nama ?? formatWib(a.waktu)}{a.nama && <span className="block text-muted">{formatWib(a.waktu)}</span>}</span>
          <span className="text-muted">{ATTENDANCE_LABELS[a.status]}</span>
        </li>
      ))}
    </ul>
  );
}

export function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return <div className="text-sm"><dt className="text-muted">{label}</dt><dd>{value || "-"}</dd></div>;
}

/** Lengkapi riwayat absensi dengan nama pemilik (hanya terbaca oleh admin). */
export async function withOwnerNames(supabase: SupabaseClient, rows: Attendance[]) {
  const names = new Map<string, string>();
  for (const [type, table] of [["student", "students"], ["teacher", "teachers"], ["employee", "employees"]] as const) {
    const ids = rows.filter((r) => r.owner_type === type).map((r) => r.owner_id);
    if (!ids.length) continue;
    const { data } = await supabase.from(table).select("id,nama").in("id", ids);
    data?.forEach((d) => names.set(d.id, d.nama));
  }
  return rows.map((r) => ({ ...r, nama: names.get(r.owner_id) ?? "-" }));
}
