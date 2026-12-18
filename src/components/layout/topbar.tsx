"use client";
import { Menu, PanelLeft } from "lucide-react";
import { useState } from "react";
import { NavList } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useUiStore } from "@/store/use-ui-store";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

const ROLE_LABELS: Record<Role, string> = { admin: "Admin", student: "Pelajar", teacher: "Pengajar", employee: "Karyawan" };

export function Topbar({ role, name, className }: { role: Role; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useUiStore((s) => s.toggleSidebar);
  return (
    <header className={cn("sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4", className)}>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buka menu"><Menu className="h-4 w-4" /></Button>
        </SheetTrigger>
        <SheetContent><NavList role={role} onNavigate={() => setOpen(false)} /></SheetContent>
      </Sheet>
      <Button variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Ciutkan sidebar" onClick={toggle}>
        <PanelLeft className="h-4 w-4" />
      </Button>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserMenu name={name} roleLabel={ROLE_LABELS[role]} />
      </div>
    </header>
  );
}
