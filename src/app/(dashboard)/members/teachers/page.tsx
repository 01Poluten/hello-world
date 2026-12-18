import type { Metadata } from "next";
import { TeachersManager } from "@/components/features/members/teacher-columns";

export const metadata: Metadata = { title: "Data Pengajar" };

export default function TeachersPage() {
  return <TeachersManager />;
}
