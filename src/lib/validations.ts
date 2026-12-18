import { z } from "zod";

export type MemberValues = Record<string, string>;
export type MemberSchema = z.ZodType<MemberValues, z.ZodTypeDef, MemberValues>;

const required = z.string().trim().min(1, "Wajib diisi");
const optional = z.string().trim();
const base = {
  nama: required,
  no_hp: optional.regex(/^[0-9+\- ]*$/, "Nomor HP tidak valid"),
  status: z.enum(["aktif", "nonaktif"]),
  profile_id: optional,
};
const schema = (shape: z.ZodRawShape) => z.object({ ...base, ...shape }) as unknown as MemberSchema;

export const studentSchema = schema({ nis: required, jenjang: required, wali_murid: optional });
export const teacherSchema = schema({ nip: required, mata_pelajaran: required });
export const employeeSchema = schema({ nip: required, jabatan: required });

import { DAYS } from "@/lib/constants";

export const scheduleSchema = z
  .object({
    hari: z.enum(DAYS), jam_mulai: required, jam_selesai: required,
    mata_pelajaran: required, teacher_id: optional, ruang: required, jenjang: required,
  })
  .refine((v) => v.jam_selesai > v.jam_mulai, { message: "Jam selesai harus setelah jam mulai", path: ["jam_selesai"] }) as unknown as MemberSchema;

export const rfidCardSchema = z.object({
  uid: required, owner_type: z.enum(["student", "teacher", "employee"]), owner_id: required,
}) as unknown as MemberSchema;
