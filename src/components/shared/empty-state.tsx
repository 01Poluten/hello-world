import { cn } from "@/lib/utils";

export function EmptyState({ message, className }: { message: string; className?: string }) {
  return <p className={cn("p-8 text-center text-sm text-muted", className)}>{message}</p>;
}
