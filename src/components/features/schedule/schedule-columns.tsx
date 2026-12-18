import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Schedule } from "@/types";

interface Actions { onEdit: (s: Schedule) => void; onDelete: (s: Schedule) => void }

/** Kolom jadwal. Kolom aksi hanya muncul jika `actions` diberikan (admin). */
export function getScheduleColumns(actions?: Actions): ColumnDef<Schedule>[] {
  const columns: ColumnDef<Schedule>[] = [
    { accessorKey: "hari", header: "Hari", filterFn: "equalsString" },
    { id: "jam", header: "Jam", enableSorting: false, accessorFn: (r) => `${r.jam_mulai.slice(0, 5)} - ${r.jam_selesai.slice(0, 5)}` },
    { accessorKey: "mata_pelajaran", header: "Mata Pelajaran" },
    { accessorKey: "teacher_name", header: "Pengajar", cell: ({ row }) => row.original.teacher_name ?? "-" },
    { accessorKey: "ruang", header: "Ruang" },
    { accessorKey: "jenjang", header: "Jenjang", filterFn: "equalsString" },
  ];
  if (actions) {
    columns.push({
      id: "actions", header: "Aksi",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label="Ubah jadwal" onClick={() => actions.onEdit(row.original)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label="Hapus jadwal" onClick={() => actions.onDelete(row.original)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    });
  }
  return columns;
}
