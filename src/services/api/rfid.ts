import { createClient } from "@/lib/supabase/client";
import type { CardStatus, OwnerType, RfidCard } from "@/types";

export type RfidCardRow = RfidCard & { nama: string };
export type OwnerOptions = Record<OwnerType, { id: string; nama: string }[]>;

export async function getRfidCards(): Promise<RfidCardRow[]> {
  const { data, error } = await createClient().rpc("rfid_card_list");
  if (error) throw error;
  return data as RfidCardRow[];
}

export async function createRfidCard(values: { uid: string; owner_type: string; owner_id: string }) {
  const { error } = await createClient().from("rfid_cards").insert({ ...values, uid: values.uid.trim() }).select("id").single();
  if (error) throw error;
}

export async function setRfidCardStatus(id: string, status: CardStatus) {
  const { error } = await createClient().from("rfid_cards").update({ status }).eq("id", id).select("id").single();
  if (error) throw error;
}

/** Anggota aktif yang bisa diberi kartu (admin). */
export async function getOwnerOptions(): Promise<OwnerOptions> {
  const supabase = createClient();
  const load = async (table: string) => {
    const { data, error } = await supabase.from(table).select("id,nama").eq("status", "aktif").order("nama");
    if (error) throw error;
    return data;
  };
  const [student, teacher, employee] = await Promise.all([load("students"), load("teachers"), load("employees")]);
  return { student, teacher, employee };
}
