"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUser } from "@/hooks/use-user";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({ nama: z.string().trim().min(1, "Wajib diisi") });
type Values = z.infer<typeof schema>;
const ROLES = { admin: "Admin", student: "Pelajar", teacher: "Pengajar", employee: "Karyawan" } as const;

/** Form profil: pengguna hanya bisa mengubah namanya (role dilindungi trigger di database). */
export function SettingsForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useUser();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<Values>({ resolver: zodResolver(schema) });
  useEffect(() => { if (user) reset({ nama: user.nama }); }, [user, reset]);

  const save = useMutation({
    mutationFn: async ({ nama }: Values) => {
      const { error } = await createClient().from("profiles").update({ nama }).eq("id", user!.id).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["current-user"] }); router.refresh(); },
  });

  if (isLoading || !user) return <div aria-label="Memuat" className="h-40 max-w-md animate-pulse rounded-lg bg-surface" />;
  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="max-w-md space-y-4 rounded-lg border bg-surface p-6">
      <label className="block space-y-1.5 text-sm">
        <span>Nama Lengkap</span><Input {...register("nama")} />
        {errors.nama && <span className="text-destructive">{errors.nama.message}</span>}
      </label>
      <label className="block space-y-1.5 text-sm"><span>Email</span><Input value={user.email} disabled readOnly /></label>
      <label className="block space-y-1.5 text-sm"><span>Peran</span><Input value={ROLES[user.role]} disabled readOnly /></label>
      {save.isError && <p role="alert" className="text-sm text-destructive">Gagal menyimpan. Coba lagi.</p>}
      {save.isSuccess && !isDirty && <p role="status" className="text-sm text-primary">Profil tersimpan.</p>}
      <Button type="submit" disabled={save.isPending || !isDirty}>{save.isPending ? "Menyimpan..." : "Simpan"}</Button>
    </form>
  );
}
