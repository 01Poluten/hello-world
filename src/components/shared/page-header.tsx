import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Judul halaman dengan aksi opsional. */
export function PageHeader({ title, action, className }: { title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-center justify-between gap-3", className)}>
      <h1 className="text-2xl font-semibold">{title}</h1>
      {action}
    </div>
  );
}
