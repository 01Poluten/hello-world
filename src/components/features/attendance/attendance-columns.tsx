import type { ColumnDef } from "@tanstack/react-table";
import { ATTENDANCE_LABELS, OWNER_LABELS } from "@/lib/constants";
import { formatWib } from "@/lib/utils";
import type { AttendanceRow } from "@/services/api/attendance";

export const attendanceColumns: ColumnDef<AttendanceRow>[] = [
  { accessorKey: "waktu", header: "Waktu", cell: ({ row }) => formatWib(row.original.waktu) },
  { accessorKey: "nama", header: "Nama" },
  { accessorKey: "owner_type", header: "Tipe", cell: ({ row }) => OWNER_LABELS[row.original.owner_type] },
  { accessorKey: "jenjang", header: "Jenjang", filterFn: "equalsString", cell: ({ row }) => row.original.jenjang ?? "-" },
  { accessorKey: "status", header: "Status", filterFn: "equalsString", cell: ({ row }) => ATTENDANCE_LABELS[row.original.status] },
];
