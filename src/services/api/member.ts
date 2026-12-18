import { createClient } from "@/lib/supabase/client";

export type MemberTable = "students" | "teachers" | "employees";
export type MemberPayload = Record<string, string | null>;

export interface MemberService<T> {
  list: () => Promise<T[]>;
  create: (values: MemberPayload) => Promise<void>;
  update: (id: string, values: MemberPayload) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

/** CRUD anggota. `.single()` membuat penolakan RLS (0 baris) menjadi error. */
export function createMemberService<T>(table: MemberTable): MemberService<T> {
  return {
    async list() {
      const { data, error } = await createClient().from(table).select("*").order("nama");
      if (error) throw error;
      return data as T[];
    },
    async create(values) {
      const { error } = await createClient().from(table).insert(values).select("id").single();
      if (error) throw error;
    },
    async update(id, values) {
      const { error } = await createClient().from(table).update(values).eq("id", id).select("id").single();
      if (error) throw error;
    },
    async remove(id) {
      const { error } = await createClient().from(table).delete().eq("id", id).select("id").single();
      if (error) throw error;
    },
  };
}
