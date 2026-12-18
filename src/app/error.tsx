"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="p-8">
      <h1 className="mb-3 text-xl font-semibold">Halaman gagal dimuat</h1>
      <Button onClick={reset}>Coba lagi</Button>
    </main>
  );
}
