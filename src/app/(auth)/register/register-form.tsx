"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  nama: z.string().trim().min(1, "Wajib diisi"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});
type Values = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit({ nama, email, password }: Values) {
    const { data, error } = await createClient().auth.signUp({
      email, password, options: { data: { nama }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) return setError("root", { message: "Pendaftaran gagal. Periksa data Anda atau coba lagi." });
    if (data.session) { router.replace("/dashboard"); router.refresh(); } else setSent(true);
  }

  if (sent) return <p role="status" className="text-sm">Pendaftaran berhasil. Periksa email Anda untuk konfirmasi.</p>;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {(["nama", "email", "password"] as const).map((name) => (
        <label key={name} className="block space-y-1.5 text-sm">
          <span>{{ nama: "Nama Lengkap", email: "Email", password: "Kata Sandi" }[name]}</span>
          <Input type={name === "password" ? "password" : name === "email" ? "email" : "text"} autoComplete={name === "password" ? "new-password" : name} {...register(name)} />
          {errors[name] && <span className="text-destructive">{errors[name]?.message}</span>}
        </label>
      ))}
      {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Memproses..." : "Daftar"}</Button>
    </form>
  );
}
