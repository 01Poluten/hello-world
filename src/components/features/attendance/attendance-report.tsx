"use client";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { attendanceColumns } from "@/components/features/attendance/attendance-columns";
import { DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ATTENDANCE_LABELS, OWNER_LABELS } from "@/lib/constants";
import { formatWib } from "@/lib/utils";
import { getAttendanceReport, type AttendanceRow } from "@/services/api/attendance";
import type { AttendanceStatus } from "@/types";
import { ClipboardCheck } from "lucide-react";

const STATUSES = Object.keys(ATTENDANCE_LABELS) as AttendanceStatus[];
// Awali sel berawalan = + - @ dengan ' agar tidak dieksekusi sebagai rumus di Excel.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

function exportCsv(rows: AttendanceRow[], from: string, to: string) {
  const lines = [["Waktu", "Nama", "Tipe", "Jenjang", "Status"].join(",")].concat(
    rows.map((r) => [formatWib(r.waktu), r.nama, OWNER_LABELS[r.owner_type], r.jenjang ?? "", ATTENDANCE_LABELS[r.status]].map(cell).join(",")),
  );
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `absensi-${from}-${to}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

/** Laporan absensi: rentang tanggal di server, filter jenjang/status di tabel. */
export function AttendanceReport() {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const valid = from !== "" && to !== "" && from <= to;
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["attendance", "report", from, to], queryFn: () => getAttendanceReport(from, to), enabled: valid,
  });
  const jenjang = [...new Set(data.map((r) => r.jenjang).filter((j): j is string => !!j))].sort();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5 text-sm"><span>Dari</span><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="space-y-1.5 text-sm"><span>Sampai</span><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <Button variant="outline" disabled={!data.length} onClick={() => exportCsv(data, from, to)}><Download className="h-4 w-4" />Ekspor CSV</Button>
      </div>
      {!valid && <p role="alert" className="text-sm text-destructive">Rentang tanggal tidak valid.</p>}
      {isError && <p role="alert" className="text-sm text-destructive">Gagal memuat laporan.</p>}
      <div className="grid gap-3 sm:grid-cols-4" aria-label="Ringkasan periode">
        {STATUSES.map((s) => (
          <StatCard key={s} title={ATTENDANCE_LABELS[s]} value={data.filter((r) => r.status === s).length} icon={ClipboardCheck} />
        ))}
      </div>
      <DataTable data={data} columns={attendanceColumns} isLoading={isLoading && valid}
        filters={[{ columnId: "jenjang", label: "Jenjang", options: jenjang }, { columnId: "status", label: "Status", options: STATUSES }]} />
    </div>
  );
}
