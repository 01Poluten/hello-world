import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  if (!siteConfig.registerEnabled) notFound();
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg border bg-surface p-6">
        <h1 className="text-xl font-semibold">Daftar</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Akun baru berperan Pelajar sampai admin mengubahnya.</p>
        <RegisterForm />
        <p className="mt-4 text-sm text-muted">Sudah punya akun? <Link href="/login" className="text-primary underline">Masuk</Link></p>
      </div>
    </main>
  );
}
