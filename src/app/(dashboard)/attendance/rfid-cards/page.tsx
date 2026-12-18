import type { Metadata } from "next";
import { RfidCardList } from "@/components/features/attendance/rfid-card-list";
import { requireRole } from "@/lib/supabase/guard";

export const metadata: Metadata = { title: "Kartu RFID" };

export default async function RfidCardsPage() {
  const role = await requireRole(["admin", "employee"]);
  return <RfidCardList canEdit={role === "admin"} />;
}
