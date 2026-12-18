import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const TZ = "Asia/Jakarta";

/** Awal hari ini (00:00 WIB) sebagai string ISO. */
export const todayStartWib = () => `${new Date().toLocaleDateString("sv-SE", { timeZone: TZ })}T00:00:00+07:00`;

/** Nama hari ini dalam bahasa Indonesia, mis. "Senin". */
export const todayHari = () => new Date().toLocaleDateString("id-ID", { weekday: "long", timeZone: TZ });

export const formatWib = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });
