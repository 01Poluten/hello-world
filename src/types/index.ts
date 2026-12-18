export type Role = "admin" | "student" | "teacher" | "employee";
export type OwnerType = Exclude<Role, "admin">;
export type MemberStatus = "aktif" | "nonaktif";
export type CardStatus = "aktif" | "diblokir";
export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alpa";

interface Entity { id: string; created_at: string }
export interface Profile extends Entity { nama: string; email: string; role: Role; avatar_url: string | null }
export interface Member extends Entity {
  profile_id: string | null; nama: string; no_hp: string | null; status: MemberStatus; rfid_uid: string | null;
}
export interface Student extends Member { nis: string; jenjang: string; wali_murid: string | null }
export interface Teacher extends Member { nip: string; mata_pelajaran: string }
export interface Employee extends Member { nip: string; jabatan: string }
export interface Schedule extends Entity {
  hari: string; jam_mulai: string; jam_selesai: string; mata_pelajaran: string;
  teacher_id: string | null; teacher_name?: string | null; ruang: string; jenjang: string;
}
export interface Attendance extends Entity {
  rfid_uid: string | null; owner_id: string; owner_type: OwnerType; waktu: string; status: AttendanceStatus;
}
export interface RfidCard extends Entity { uid: string; owner_id: string; owner_type: OwnerType; status: CardStatus }
