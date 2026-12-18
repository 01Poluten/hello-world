import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({ title, value, icon: Icon, className }: { title: string; value: number | string; icon: LucideIcon; className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-surface p-4", className)}>
      <div className="flex items-center justify-between text-sm text-muted">{title}<Icon className="h-4 w-4" /></div>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}
