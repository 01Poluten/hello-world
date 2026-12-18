import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/types";

/** Pakai di Server Component: arahkan ke /dashboard jika role tidak diizinkan. */
export async function requireRole(roles: Role[]) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_role");
  if (!data || !roles.includes(data as Role)) redirect("/dashboard");
  return data as Role;
}
