"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ScanLine } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { OWNER_LABELS } from "@/lib/constants";
import { cn, formatWib } from "@/lib/utils";
import { recordAttendance } from "@/services/api/attendance";

/** Input untuk reader RFID (berperilaku seperti keyboard): fokus otomatis, Enter untuk kirim. */
export function RfidScanInput({ className }: { className?: string }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uid, setUid] = useState("");
  useEffect(() => inputRef.current?.focus(), []);

  const scan = useMutation({
    mutationFn: recordAttendance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attendance"] }),
    onSettled: () => { setUid(""); inputRef.current?.focus(); },
  });
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (uid.trim() && !scan.isPending) scan.mutate(uid.trim());
  };
  const err = scan.error as { code?: string; message?: string } | null;
  const result = scan.data;

  return (
    <div className={cn("space-y-4", className)}>
      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <ScanLine className="h-5 w-5 text-primary" aria-hidden />
        <Input ref={inputRef} value={uid} onChange={(e) => setUid(e.target.value)} onBlur={() => !scan.isPending && inputRef.current?.focus()}
          aria-label="UID kartu RFID" placeholder="Tempelkan kartu pada reader..." autoComplete="off" />
      </form>
      <div aria-live="polite">
        {err && <p role="alert" className="rounded-lg border border-destructive p-4 text-sm text-destructive">
          {err.code === "P0001" ? err.message : "Gagal mencatat absensi. Coba lagi."}</p>}
        {result && !err && (
          <div className="rounded-lg border border-primary bg-primary/10 p-4">
            <p className="text-lg font-semibold">{result.nama}</p>
            <p className="text-sm text-muted">
              {OWNER_LABELS[result.owner_type]} · {result.is_duplicate ? `Sudah absen hari ini pukul ${formatWib(result.waktu)}` : `Hadir ${formatWib(result.waktu)}`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
