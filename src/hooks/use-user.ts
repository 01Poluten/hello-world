"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

/** Profil (termasuk role) pengguna yang sedang login. */
export function useUser() {
  const [supabase] = useState(() => createClient());
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<Profile | null> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void queryClient.invalidateQueries({ queryKey: ["current-user"] });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [supabase, queryClient]);
  return query;
}
