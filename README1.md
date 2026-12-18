# Administrasi Bimbel

Next.js 15 (App Router) + TypeScript + Tailwind + Supabase (Auth, PostgreSQL, RLS). Role: admin, pelajar, pengajar, karyawan.

## 1. Setup Supabase
1. Buat project di [supabase.com](https://supabase.com).
2. **Project Settings > API**: salin Project URL dan anon key.
3. `cp .env.example .env.local`, lalu isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Jangan pernah memakai service_role key di frontend.
4. **SQL Editor**: jalankan berurutan `supabase/migrations/0001_init.sql`, `0002_cleanup_cards.sql`, `0003_report_functions.sql` (atau `supabase db push` dengan Supabase CLI).
5. **Authentication > Sign In / Providers**: matikan "Allow new users to sign up" (akun dibuat admin).

## 2. Akun demo
1. **Authentication > Users > Add user** (centang Auto Confirm): `admin@bimbel.test`, `pelajar@bimbel.test`, `pengajar@bimbel.test`, `karyawan@bimbel.test`.
2. Jalankan SQL seed pada komentar di akhir `0001_init.sql` (mengatur role dan membuat data contoh).
3. Role hanya bisa diubah admin atau lewat SQL Editor: `update public.profiles set role='admin' where email='...';`
4. Akun baru perlu dihubungkan ke data anggota: Data Anggota > Ubah > "Akun Login". Tanpa itu, dashboard pelajar/pengajar/karyawan kosong.

## 3. Jalankan lokal
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck && npm run lint
```
Tambahkan `http://localhost:3000/auth/callback` ke **Authentication > URL Configuration > Redirect URLs**.

## 4. Deploy ke Vercel
1. Push repo ke GitHub.
2. vercel.com > Add New > Project > import repo (Next.js terdeteksi otomatis).
3. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (opsional `NEXT_PUBLIC_ENABLE_REGISTER`).
4. Deploy.
5. Supabase **Authentication > URL Configuration**: Site URL = `https://your-app.vercel.app`; Redirect URLs tambah `https://your-app.vercel.app/auth/callback`.
6. Preview deployment: tambahkan pola `https://*-<tim>.vercel.app/**` ke Redirect URLs. Custom domain: tambahkan di Vercel lalu perbarui Site URL. `vercel.json` tidak diperlukan.

Runtime: `src/middleware.ts` berjalan di Edge Runtime (default Next.js); `@supabase/ssr` kompatibel. Route Handler dan Server Component berjalan di Node.js.

## 5. Kustomisasi
- **Tambah menu**: tambahkan item di `src/config/nav.ts` (`roles` menentukan siapa yang melihat), buat halamannya, dan jaga dengan `requireRole([...])` serta RLS.
- **Tambah role**: `alter type public.user_role add value '...'`, perbarui `Role` di `src/types/index.ts`, `nav.ts`, `dashboard/page.tsx`, policy RLS, dan label di `topbar.tsx`.
- **Tema**: warna ada sebagai variabel HSL di `src/app/globals.css` (`:root` terang, `.dark` gelap). Default gelap diatur di `components/shared/providers.tsx`.
- **Pendaftaran mandiri**: `NEXT_PUBLIC_ENABLE_REGISTER=true` dan aktifkan sign up di Supabase.

## Catatan keamanan dan perilaku
- Role dibaca dari tabel `profiles`, bukan metadata. Trigger mencegah non-admin mengubah role.
- Semua akses data dibatasi RLS; pengecekan role di UI hanya kemudahan.
- Absensi dibatasi satu kali per orang per hari (WIB) dan dicatat lewat fungsi `record_attendance`.
- Tabel memuat data sisi klien (maks. ~1000 baris per query Supabase).
