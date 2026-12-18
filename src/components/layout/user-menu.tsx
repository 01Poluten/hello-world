"use client";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function UserMenu({ name, roleLabel, className }: { name: string; roleLabel: string; className?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  async function logout() {
    await createClient().auth.signOut();
    queryClient.clear();
    router.replace("/login");
    router.refresh();
  }
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="text-right text-sm leading-tight">
        <p className="max-w-40 truncate font-medium">{name}</p>
        <p className="text-muted">{roleLabel}</p>
      </div>
      <Button variant="outline" size="icon" onClick={logout} aria-label="Keluar"><LogOut className="h-4 w-4" /></Button>
    </div>
  );
}
