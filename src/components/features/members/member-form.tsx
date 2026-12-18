"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MemberSchema, MemberValues } from "@/lib/validations";
import { cn } from "@/lib/utils";

export interface MemberField { name: string; label: string }
export interface Account { id: string; nama: string; email: string }
interface Props {
  fields: MemberField[]; schema: MemberSchema; defaultValues: MemberValues; accounts: Account[];
  onSubmit: (values: MemberValues) => Promise<void>; className?: string;
}

/** Form tambah/ubah yang dipakai pelajar, pengajar, dan karyawan. */
export function MemberForm({ fields, schema, defaultValues, accounts, onSubmit, className }: Props) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<MemberValues>({
    resolver: zodResolver(schema), defaultValues,
  });
  const selectClass = "h-10 w-full rounded-lg border bg-background px-3 text-sm";
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={cn("space-y-4", className)}>
      {fields.map((f) => (
        <label key={f.name} className="block space-y-1.5 text-sm">
          <span>{f.label}</span>
          <Input {...register(f.name)} />
          {errors[f.name] && <span className="text-destructive">{errors[f.name]?.message}</span>}
        </label>
      ))}
      <label className="block space-y-1.5 text-sm">
        <span>Status</span>
        <select className={selectClass} {...register("status")}>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </label>
      <label className="block space-y-1.5 text-sm">
        <span>Akun Login</span>
        <select className={selectClass} {...register("profile_id")}>
          <option value="">Belum dihubungkan</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.nama} ({a.email})</option>)}
        </select>
      </label>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
    </form>
  );
}
