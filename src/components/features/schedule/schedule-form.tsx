"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DAYS } from "@/lib/constants";
import { scheduleSchema, type MemberValues } from "@/lib/validations";

interface Props {
  defaultValues: MemberValues; teachers: { id: string; nama: string }[];
  onSubmit: (values: MemberValues) => Promise<void>;
}

/** Form tambah/ubah jadwal kelas. */
export function ScheduleForm({ defaultValues, teachers, onSubmit }: Props) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<MemberValues>({
    resolver: zodResolver(scheduleSchema), defaultValues,
  });
  const field = (name: string, label: string, type = "text") => (
    <label className="block space-y-1.5 text-sm">
      <span>{label}</span>
      <Input type={type} {...register(name)} />
      {errors[name] && <span className="text-destructive">{errors[name]?.message}</span>}
    </label>
  );
  const selectClass = "h-10 w-full rounded-lg border bg-background px-3 text-sm";
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <label className="block space-y-1.5 text-sm">
        <span>Hari</span>
        <select className={selectClass} {...register("hari")}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select>
      </label>
      <div className="grid grid-cols-2 gap-3">{field("jam_mulai", "Jam Mulai", "time")}{field("jam_selesai", "Jam Selesai", "time")}</div>
      {field("mata_pelajaran", "Mata Pelajaran")}
      <label className="block space-y-1.5 text-sm">
        <span>Pengajar</span>
        <select className={selectClass} {...register("teacher_id")}>
          <option value="">Belum ditentukan</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
        </select>
      </label>
      {field("ruang", "Ruang")}
      {field("jenjang", "Jenjang")}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
    </form>
  );
}
