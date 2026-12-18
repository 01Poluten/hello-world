import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg border bg-surface p-6">
        <h1 className="text-xl font-semibold">Masuk</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Gunakan akun yang diberikan admin bimbel.</p>
        <LoginForm />
      </div>
    </main>
  );
}
