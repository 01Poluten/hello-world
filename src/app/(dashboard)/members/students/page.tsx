import type { Metadata } from "next";
import { StudentsManager } from "@/components/features/members/student-columns";

export const metadata: Metadata = { title: "Data Pelajar" };

export default function StudentsPage() {
  return <StudentsManager />;
}
