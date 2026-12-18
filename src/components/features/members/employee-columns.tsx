"use client";
import { MemberManager } from "@/components/features/members/member-manager";
import { employeeSchema } from "@/lib/validations";
import { employeeService } from "@/services/api/employee";
import type { Employee } from "@/types";

export function EmployeesManager() {
  return (
    <MemberManager<Employee>
      label="Karyawan" role="employee" service={employeeService} schema={employeeSchema}
      fields={[{ name: "nama", label: "Nama Lengkap" }, { name: "nip", label: "NIP" }, { name: "jabatan", label: "Jabatan" }, { name: "no_hp", label: "Nomor HP" }]}
      columns={[{ accessorKey: "nip", header: "NIP" }, { accessorKey: "jabatan", header: "Jabatan" }, { accessorKey: "no_hp", header: "Nomor HP" }]}
    />
  );
}
