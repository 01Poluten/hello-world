"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { OWNER_LABELS } from "@/lib/constants";
import { rfidCardSchema, type MemberValues } from "@/lib/validations";
import { createRfidCard, getOwnerOptions, getRfidCards, setRfidCardStatus, type OwnerOptions, type RfidCardRow } from "@/services/api/rfid";
import type { CardStatus, OwnerType } from "@/types";

const errorText = (e: unknown) => {
  const err = e as { code?: string; message?: string };
  if (err.code === "23505") return "UID sudah terdaftar, atau anggota ini sudah punya kartu aktif.";
  return err.code === "P0001" && err.message ? err.message : "Gagal menyimpan. Coba lagi.";
};

function CardForm({ owners, onSubmit }: { owners: OwnerOptions | undefined; onSubmit: (v: MemberValues) => Promise<void> }) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<MemberValues>({
    resolver: zodResolver(rfidCardSchema), defaultValues: { uid: "", owner_type: "student", owner_id: "" },
  });
  const options = owners?.[watch("owner_type") as OwnerType] ?? [];
  const selectClass = "h-10 w-full rounded-lg border bg-background px-3 text-sm";
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <label className="block space-y-1.5 text-sm">
        <span>UID Kartu</span><Input autoComplete="off" {...register("uid")} />
        {errors.uid && <span className="text-destructive">{errors.uid.message}</span>}
      </label>
      <label className="block space-y-1.5 text-sm">
        <span>Tipe Pemilik</span>
        <select className={selectClass} {...register("owner_type")}>
          {Object.entries(OWNER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="block space-y-1.5 text-sm">
        <span>Pemilik</span>
        <select className={selectClass} {...register("owner_id")}>
          <option value="">Pilih pemilik</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.nama}</option>)}
        </select>
        {errors.owner_id && <span className="text-destructive">Pilih pemilik kartu</span>}
      </label>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
    </form>
  );
}

/** Daftar kartu RFID. `canEdit` (admin) membuka registrasi dan blokir/aktifkan. */
export function RfidCardList({ canEdit }: { canEdit: boolean }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const list = useQuery({ queryKey: ["rfid-cards"], queryFn: getRfidCards });
  const owners = useQuery({ queryKey: ["owner-options"], queryFn: getOwnerOptions, enabled: canEdit });
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["rfid-cards"] }), queryClient.invalidateQueries({ queryKey: ["members"] })]);
  const create = useMutation({ mutationFn: createRfidCard, onSuccess: () => { setOpen(false); return refresh(); } });
  const toggle = useMutation({ mutationFn: ({ id, status }: { id: string; status: CardStatus }) => setRfidCardStatus(id, status), onSuccess: refresh });

  const columns: ColumnDef<RfidCardRow>[] = [
    { accessorKey: "uid", header: "UID" },
    { accessorKey: "nama", header: "Pemilik" },
    { accessorKey: "owner_type", header: "Tipe", cell: ({ row }) => OWNER_LABELS[row.original.owner_type] },
    { accessorKey: "status", header: "Status", filterFn: "equalsString", cell: ({ row }) => (row.original.status === "aktif" ? "Aktif" : "Diblokir") },
  ];
  if (canEdit) {
    columns.push({
      id: "actions", header: "Aksi",
      cell: ({ row }) => (
        <Button variant="outline" disabled={toggle.isPending}
          onClick={() => toggle.mutate({ id: row.original.id, status: row.original.status === "aktif" ? "diblokir" : "aktif" })}>
          {row.original.status === "aktif" ? "Blokir" : "Aktifkan"}
        </Button>
      ),
    });
  }

  return (
    <>
      <PageHeader title="Kartu RFID" action={canEdit && <Button onClick={() => { create.reset(); setOpen(true); }}><Plus className="h-4 w-4" />Daftarkan Kartu</Button>} />
      {(list.isError || toggle.isError) && <p role="alert" className="mb-3 text-sm text-destructive">{toggle.isError ? errorText(toggle.error) : "Gagal memuat kartu."}</p>}
      <DataTable data={list.data ?? []} columns={columns} isLoading={list.isLoading}
        filters={[{ columnId: "status", label: "Status", options: ["aktif", "diblokir"] }]} />
      <Dialog open={open} onClose={() => setOpen(false)} title="Daftarkan Kartu RFID">
        {create.isError && <p role="alert" className="mb-3 text-sm text-destructive">{errorText(create.error)}</p>}
        <CardForm owners={owners.data} onSubmit={async (v) => { await create.mutateAsync({ uid: v.uid, owner_type: v.owner_type, owner_id: v.owner_id }).catch(() => undefined); }} />
      </Dialog>
    </>
  );
}
