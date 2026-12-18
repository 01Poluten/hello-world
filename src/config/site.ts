export const siteConfig = {
  name: "Administrasi Bimbel",
  description: "Sistem administrasi bimbingan belajar",
  /** Pendaftaran mandiri; default mati karena akun dibuat admin. */
  registerEnabled: process.env.NEXT_PUBLIC_ENABLE_REGISTER === "true",
};
