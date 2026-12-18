import type { Metadata } from "next";
import { EmployeesManager } from "@/components/features/members/employee-columns";

export const metadata: Metadata = { title: "Data Karyawan" };

export default function EmployeesPage() {
  return <EmployeesManager />;
}
