"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { MemberForm, type MemberField } from "@/components/features/members/member-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import type { MemberSchema, MemberValues } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { MemberPayload, MemberService } from "@/services/api/member";
import type { Member, OwnerType } from "@/types";

export interface MemberConfig<T extends Member> {
  label: string; role: OwnerType; service: MemberService<T>;
  fields: MemberField[]; schema: MemberSchema; columns: ColumnDef<T>[];
}

const errorText = (error: unknown) =>
  (error as { code?: string }).code === "23505" ? "NIS/NIP atau akun login sudah dipakai." : "Gagal menyimpan perubahan. Coba lagi.";

export function MemberManager<T extends Member>({ label, role, service, fields, schema, columns }: MemberConfig<T>) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);

  const list = useQuery({ queryKey: ["members", role], queryFn: service.list });
  const accounts = useQuery({
    queryKey: ["accounts", role],
    queryFn: async () => {
      const { data, error } = await createClient().from("profiles").select("id,nama,email").eq("role", role).order("nama");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["members", role] });
  const save = useMutation({
    mutationFn: (values: MemberPayload) =>
      editing && editing !== "new" ? service.update(editing.id, values) : service.create(values),
    onSuccess: () => { setEditing(null); return refresh(); },
  });
  const remove = useMutation({
    mutationFn: (id: string) => service.remove(id),
    onSuccess: () => { setDeleting(null); return refresh(); },
  });

  const open = (target: T | "new") => { save.reset(); setEditing(target); };
  const row = editing === "new" ? null : (editing as unknown as Record<string, string | null> | null);
  const defaults: MemberValues = Object.fromEntries(
    [...fields.map((f) => f.name), "profile_id"].map((name) => [name, row?.[name] ?? ""]),
  );
  defaults.status = row?.status ?? "aktif";

  const allColumns: ColumnDef<T>[] = [
    { accessorKey: "nama", header: "Nama Lengkap" },
    ...columns,
    { accessorKey: "rfid_uid", header: "Kartu RFID", cell: ({ row }) => row.original.rfid_uid ?? "Belum ada" },
    {
      accessorKey: "status", header: "Status", filterFn: "equalsString",
      cell: ({ row }) => (
        <span className={cn("rounded-md px-2 py-1 text-xs font-medium",
          row.original.status === "aktif" ? "bg-primary/10 text-primary" : "bg-border text-muted")}>
          {row.original.status === "aktif" ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
    {
      id: "actions", header: "Aksi",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label={`Ubah ${row.original.nama}`} onClick={() => open(row.original)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label={`Hapus ${row.original.nama}`} onClick={() => { remove.reset(); setDeleting(row.original); }}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={`Data ${label}`} action={<Button onClick={() => open("new")}><Plus className="h-4 w-4" />Tambah {label}</Button>} />
      {list.isError && <p role="alert" className="mb-3 text-sm text-destructive">Gagal memuat data.</p>}
      <DataTable data={list.data ?? []} columns={allColumns} isLoading={list.isLoading}
        filters={[{ columnId: "status", label: "Status", options: ["aktif", "nonaktif"] }]} />

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Tambah" : "Ubah"} ${label}`}>
        {save.isError && <p role="alert" className="mb-3 text-sm text-destructive">{errorText(save.error)}</p>}
        <MemberForm fields={fields} schema={schema} defaultValues={defaults} accounts={accounts.data ?? []}
          onSubmit={async (values) => {
            const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === "" ? null : v]));
            await save.mutateAsync(payload).catch(() => undefined);
          }} />
      </Dialog>

      <Dialog open={deleting !== null} onClose={() => setDeleting(null)} title={`Hapus ${label}`}>
        <p className="mb-4 text-sm">Hapus {deleting?.nama}? Kartu RFID miliknya ikut terhapus.</p>
        {remove.isError && <p role="alert" className="mb-3 text-sm text-destructive">Gagal menghapus. Coba lagi.</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
          <Button disabled={remove.isPending} onClick={() => deleting && remove.mutate(deleting.id)}>Hapus</Button>
        </div>
      </Dialog>
    </>
  );
}
