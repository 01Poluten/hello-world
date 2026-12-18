"use client";
import { MemberManager } from "@/components/features/members/member-manager";
import { teacherSchema } from "@/lib/validations";
import { teacherService } from "@/services/api/teacher";
import type { Teacher } from "@/types";

export function TeachersManager() {
  return (
    <MemberManager<Teacher>
      label="Pengajar" role="teacher" service={teacherService} schema={teacherSchema}
      fields={[{ name: "nama", label: "Nama Lengkap" }, { name: "nip", label: "NIP" }, { name: "mata_pelajaran", label: "Mata Pelajaran" }, { name: "no_hp", label: "Nomor HP" }]}
      columns={[{ accessorKey: "nip", header: "NIP" }, { accessorKey: "mata_pelajaran", header: "Mata Pelajaran" }, { accessorKey: "no_hp", header: "Nomor HP" }]}
    />
  );
}
