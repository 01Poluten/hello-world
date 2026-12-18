import type { Metadata } from "next";
import { ScheduleManager } from "@/components/features/schedule/schedule-manager";

export const metadata: Metadata = { title: "Jadwal" };

export default function SchedulePage() {
  return <ScheduleManager />;
}
