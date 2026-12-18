"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: Values) {
    const { error } = await createClient().auth.signInWithPassword(values);
    if (error) {
      setError("root", { message: error.code === "invalid_credentials" ? "Email atau kata sandi salah." : "Gagal masuk. Coba lagi." });
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <label className="block space-y-1.5 text-sm">
        <span>Email</span>
        <Input type="email" autoComplete="email" {...register("email")} />
        {errors.email && <span className="text-destructive">{errors.email.message}</span>}
      </label>
      <label className="block space-y-1.5 text-sm">
        <span>Kata Sandi</span>
        <Input type="password" autoComplete="current-password" {...register("password")} />
        {errors.password && <span className="text-destructive">{errors.password.message}</span>}
      </label>
      {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Memproses..." : "Masuk"}</Button>
    </form>
  );
}
