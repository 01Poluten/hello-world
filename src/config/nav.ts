import { BookOpen, Briefcase, CalendarDays, ClipboardCheck, CreditCard, FileBarChart, GraduationCap, LayoutDashboard, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/types";

export interface NavLink { title: string; href: string; icon: LucideIcon; roles: Role[] }
export interface NavGroup { title: string; icon: LucideIcon; roles: Role[]; children: NavLink[] }
export type NavItem = NavLink | NavGroup;

const ALL: Role[] = ["admin", "student", "teacher", "employee"];
const ADMIN: Role[] = ["admin"];
const STAFF: Role[] = ["admin", "employee"];
const REPORT: Role[] = ["admin", "teacher", "employee"];

export const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ALL },
  { title: "Data Anggota", icon: Users, roles: ADMIN, children: [
    { title: "Pelajar", href: "/members/students", icon: GraduationCap, roles: ADMIN },
    { title: "Pengajar", href: "/members/teachers", icon: BookOpen, roles: ADMIN },
    { title: "Karyawan", href: "/members/employees", icon: Briefcase, roles: ADMIN },
  ] },
  { title: "Jadwal", href: "/schedule", icon: CalendarDays, roles: ALL },
  { title: "Absensi", icon: ClipboardCheck, roles: REPORT, children: [
    { title: "Scan / Input", href: "/attendance", icon: ClipboardCheck, roles: STAFF },
    { title: "Laporan", href: "/attendance/report", icon: FileBarChart, roles: REPORT },
    { title: "Kartu RFID", href: "/attendance/rfid-cards", icon: CreditCard, roles: STAFF },
  ] },
];

/** Menu yang boleh dilihat oleh role tertentu. */
export const getNavForRole = (role: Role): NavItem[] =>
  navItems
    .filter((item) => item.roles.includes(role))
    .map((item) => "children" in item ? { ...item, children: item.children.filter((l) => l.roles.includes(role)) } : item);
