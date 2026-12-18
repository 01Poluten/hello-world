"use client";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getNavForRole, type NavGroup, type NavLink } from "@/config/nav";
import { useUiStore } from "@/store/use-ui-store";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

interface ItemProps { collapsed?: boolean; onNavigate?: () => void }

function Item({ link, collapsed, onNavigate }: ItemProps & { link: NavLink }) {
  const active = usePathname() === link.href;
  return (
    <Link
      href={link.href} onClick={onNavigate} title={link.title} aria-current={active ? "page" : undefined}
      className={cn("flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted transition-colors duration-150 hover:text-foreground",
        active && "bg-primary/10 font-medium text-primary", collapsed && "justify-center px-0")}
    >
      <link.icon className="h-4 w-4 shrink-0" />
      <span className={cn(collapsed && "sr-only")}>{link.title}</span>
    </Link>
  );
}

function Group({ group, onNavigate }: ItemProps & { group: NavGroup }) {
  const pathname = usePathname();
  const hasActive = group.children.some((c) => c.href === pathname);
  const [open, setOpen] = useState(hasActive);
  useEffect(() => { if (hasActive) setOpen(true); }, [hasActive]);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-muted hover:text-foreground">
        <group.icon className="h-4 w-4" />
        {group.title}
        <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform duration-200", open && "rotate-180")} />
      </button>
      {open && <div className="ml-4 border-l pl-2">{group.children.map((l) => <Item key={l.href} link={l} onNavigate={onNavigate} />)}</div>}
    </div>
  );
}

export function NavList({ role, collapsed, onNavigate }: ItemProps & { role: Role }) {
  return (
    <nav className="space-y-1">
      {getNavForRole(role).map((item) => {
        if (!("children" in item)) return <Item key={item.title} link={item} collapsed={collapsed} onNavigate={onNavigate} />;
        if (collapsed) return item.children.map((l) => <Item key={l.href} link={l} collapsed />);
        return <Group key={item.title} group={item} onNavigate={onNavigate} />;
      })}
    </nav>
  );
}

export function Sidebar({ role, className }: { role: Role; className?: string }) {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  useEffect(() => { void useUiStore.persist.rehydrate(); }, []);
  return (
    <aside className={cn("sticky top-0 hidden h-screen shrink-0 overflow-y-auto border-r bg-surface p-3 transition-[width] duration-200 md:block",
      collapsed ? "w-16" : "w-60", className)}>
      <p className="mb-4 flex h-9 items-center px-3 font-semibold">{collapsed ? "B" : "Administrasi Bimbel"}</p>
      <NavList role={role} collapsed={collapsed} />
    </aside>
  );
}
