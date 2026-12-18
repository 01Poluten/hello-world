"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { getScheduleColumns } from "@/components/features/schedule/schedule-columns";
import { ScheduleForm } from "@/components/features/schedule/schedule-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useUser } from "@/hooks/use-user";
import { DAYS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from "@/services/api/schedule";
import type { Schedule } from "@/types";

/** Jadwal kelas: semua role melihat (dibatasi RLS), hanya admin yang mengubah. */
export function ScheduleManager() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const canEdit = user?.role === "admin";
  const [editing, setEditing] = useState<Schedule | "new" | null>(null);
  const [deleting, setDeleting] = useState<Schedule | null>(null);

  const list = useQuery({ queryKey: ["schedules"], queryFn: getSchedules });
  const teachers = useQuery({
    queryKey: ["teachers", "options"], enabled: canEdit,
    queryFn: async () => {
      const { data, error } = await createClient().from("teachers").select("id,nama").eq("status", "aktif").order("nama");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["schedules"] });
  const save = useMutation({
    mutationFn: (values: Record<string, string | null>) =>
      editing && editing !== "new" ? updateSchedule(editing.id, values) : createSchedule(values),
    onSuccess: () => { setEditing(null); return refresh(); },
  });
  const remove = useMutation({
    mutationFn: deleteSchedule,
    onSuccess: () => { setDeleting(null); return refresh(); },
  });

  const columns = useMemo(
    () => getScheduleColumns(canEdit ? {
      onEdit: (s) => { save.reset(); setEditing(s); },
      onDelete: (s) => { remove.reset(); setDeleting(s); },
    } : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canEdit],
  );
  const jenjang = [...new Set((list.data ?? []).map((s) => s.jenjang))].sort();
  const row = editing && editing !== "new" ? editing : null;
  const defaults = {
    hari: row?.hari ?? "Senin", jam_mulai: row?.jam_mulai.slice(0, 5) ?? "", jam_selesai: row?.jam_selesai.slice(0, 5) ?? "",
    mata_pelajaran: row?.mata_pelajaran ?? "", teacher_id: row?.teacher_id ?? "", ruang: row?.ruang ?? "", jenjang: row?.jenjang ?? "",
  };

  return (
    <>
      <PageHeader title="Jadwal Kelas"
        action={canEdit && <Button onClick={() => { save.reset(); setEditing("new"); }}><Plus className="h-4 w-4" />Tambah Jadwal</Button>} />
      {list.isError && <p role="alert" className="mb-3 text-sm text-destructive">Gagal memuat jadwal.</p>}
      <DataTable data={list.data ?? []} columns={columns} isLoading={list.isLoading}
        filters={[{ columnId: "hari", label: "Hari", options: [...DAYS] }, { columnId: "jenjang", label: "Jenjang", options: jenjang }]} />

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Tambah Jadwal" : "Ubah Jadwal"}>
        {save.isError && <p role="alert" className="mb-3 text-sm text-destructive">Gagal menyimpan jadwal. Coba lagi.</p>}
        <ScheduleForm defaultValues={defaults} teachers={teachers.data ?? []}
          onSubmit={async (values) => {
            const payload = { ...values, teacher_id: values.teacher_id || null };
            await save.mutateAsync(payload).catch(() => undefined);
          }} />
      </Dialog>
      <Dialog open={deleting !== null} onClose={() => setDeleting(null)} title="Hapus Jadwal">
        <p className="mb-4 text-sm">Hapus jadwal {deleting?.mata_pelajaran} hari {deleting?.hari}?</p>
        {remove.isError && <p role="alert" className="mb-3 text-sm text-destructive">Gagal menghapus. Coba lagi.</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
          <Button disabled={remove.isPending} onClick={() => deleting && remove.mutate(deleting.id)}>Hapus</Button>
        </div>
      </Dialog>
    </>
  );
}
