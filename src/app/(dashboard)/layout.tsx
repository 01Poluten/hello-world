import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  // Tidak redirect ke /login: middleware akan memantulkannya kembali (loop).
  if (!profile) throw new Error("Profil pengguna tidak ditemukan. Hubungi admin.");

  return (
    <div className="flex min-h-screen">
      <Sidebar role={profile.role} />
      <div className="min-w-0 flex-1">
        <Topbar role={profile.role} name={profile.nama} />
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
