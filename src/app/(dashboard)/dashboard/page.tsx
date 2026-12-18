import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/features/dashboard/admin-dashboard";
import { EmployeeDashboard } from "@/components/features/dashboard/employee-dashboard";
import { StudentDashboard } from "@/components/features/dashboard/student-dashboard";
import { TeacherDashboard } from "@/components/features/dashboard/teacher-dashboard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: role } = await supabase.rpc("my_role");
  switch (role) {
    case "admin": return <AdminDashboard />;
    case "student": return <StudentDashboard />;
    case "teacher": return <TeacherDashboard />;
    case "employee": return <EmployeeDashboard />;
    default: redirect("/login");
  }
}
