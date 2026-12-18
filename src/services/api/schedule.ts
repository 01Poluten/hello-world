import { DAYS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { MemberPayload } from "@/services/api/member";
import type { Schedule } from "@/types";

export async function getSchedules(): Promise<Schedule[]> {
  const { data, error } = await createClient().from("schedules").select("*, teacher_name");
  if (error) throw error;
  const rows = data as Schedule[];
  const day = (h: string) => DAYS.findIndex((d) => d === h);
  return rows.sort((a, b) => day(a.hari) - day(b.hari) || a.jam_mulai.localeCompare(b.jam_mulai));
}

export async function createSchedule(values: MemberPayload) {
  const { error } = await createClient().from("schedules").insert(values).select("id").single();
  if (error) throw error;
}

export async function updateSchedule(id: string, values: MemberPayload) {
  const { error } = await createClient().from("schedules").update(values).eq("id", id).select("id").single();
  if (error) throw error;
}

export async function deleteSchedule(id: string) {
  const { error } = await createClient().from("schedules").delete().eq("id", id).select("id").single();
  if (error) throw error;
}
