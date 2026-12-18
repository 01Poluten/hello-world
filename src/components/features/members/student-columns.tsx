"use client";
import { MemberManager } from "@/components/features/members/member-manager";
import { studentSchema } from "@/lib/validations";
import { studentService } from "@/services/api/student";
import type { Student } from "@/types";

export function StudentsManager() {
  return (
    <MemberManager<Student>
      label="Pelajar" role="student" service={studentService} schema={studentSchema}
      fields={[{ name: "nama", label: "Nama Lengkap" }, { name: "nis", label: "NIS" }, { name: "jenjang", label: "Jenjang" }, { name: "wali_murid", label: "Wali Murid" }, { name: "no_hp", label: "Nomor HP" }]}
      columns={[{ accessorKey: "nis", header: "NIS" }, { accessorKey: "jenjang", header: "Jenjang" }, { accessorKey: "wali_murid", header: "Wali Murid" }, { accessorKey: "no_hp", header: "Nomor HP" }]}
    />
  );
}
