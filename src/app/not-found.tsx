import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-8">
      <h1 className="mb-3 text-xl font-semibold">Halaman tidak ditemukan</h1>
      <Link href="/dashboard" className="text-primary underline">Kembali ke Dashboard</Link>
    </main>
  );
}
