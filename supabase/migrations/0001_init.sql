create type public.user_role as enum ('admin','student','teacher','employee');
create type public.owner_type as enum ('student','teacher','employee');
create type public.member_status as enum ('aktif','nonaktif');
create type public.card_status as enum ('aktif','diblokir');
create type public.attendance_status as enum ('hadir','izin','sakit','alpa');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null, email text not null,
  role public.user_role not null default 'student',
  avatar_url text, created_at timestamptz not null default now()
);
create table public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null, nis text not null unique, jenjang text not null,
  wali_murid text, no_hp text, status public.member_status not null default 'aktif',
  rfid_uid text unique, created_at timestamptz not null default now()
);
create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null, nip text not null unique, mata_pelajaran text not null,
  no_hp text, status public.member_status not null default 'aktif',
  rfid_uid text unique, created_at timestamptz not null default now()
);
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null, nip text not null unique, jabatan text not null,
  no_hp text, status public.member_status not null default 'aktif',
  rfid_uid text unique, created_at timestamptz not null default now()
);
create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  hari text not null check (hari in ('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu')),
  jam_mulai time not null, jam_selesai time not null check (jam_selesai > jam_mulai),
  mata_pelajaran text not null,
  teacher_id uuid references public.teachers(id) on delete set null,
  ruang text not null, jenjang text not null, created_at timestamptz not null default now()
);
create table public.rfid_cards (
  id uuid primary key default gen_random_uuid(),
  uid text not null unique, owner_id uuid not null, owner_type public.owner_type not null,
  status public.card_status not null default 'aktif', created_at timestamptz not null default now()
);
create unique index one_active_card on public.rfid_cards (owner_type, owner_id) where status = 'aktif';
create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  rfid_uid text, owner_id uuid not null, owner_type public.owner_type not null,
  waktu timestamptz not null default now(),
  status public.attendance_status not null default 'hadir',
  created_at timestamptz not null default now()
);
-- Satu absensi per orang per hari (WIB)
create unique index one_attendance_per_day on public.attendance
  (owner_type, owner_id, ((waktu at time zone 'Asia/Jakarta')::date));

-- Profil otomatis. Role TIDAK dibaca dari metadata agar tidak bisa daftar sebagai admin.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nama, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)), new.email);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.my_role() returns public.user_role
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = auth.uid() $$;
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce(public.my_role() = 'admin', false) $$;

create function public.owns(p_type public.owner_type, p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case p_type
    when 'student' then exists (select 1 from public.students where id = p_id and profile_id = auth.uid())
    when 'teacher' then exists (select 1 from public.teachers where id = p_id and profile_id = auth.uid())
    else exists (select 1 from public.employees where id = p_id and profile_id = auth.uid())
  end $$;

-- Pengajar melihat absensi pelajar di jenjang yang ia ajar
create function public.teaches_student(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s
    join public.schedules j on j.jenjang = s.jenjang
    join public.teachers t on t.id = j.teacher_id
    where s.id = p_student and t.profile_id = auth.uid()) $$;

-- Nama pengajar untuk jadwal, tanpa membuka tabel teachers: select('*, teacher_name')
create function public.teacher_name(s public.schedules) returns text
language sql stable security definer set search_path = '' as
$$ select nama from public.teachers where id = s.teacher_id $$;

create function public.protect_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah role';
  end if;
  return new;
end $$;
create trigger protect_profile_role before update on public.profiles
  for each row execute function public.protect_role();

-- rfid_cards adalah sumber utama; kolom rfid_uid pada anggota disinkronkan
create function public.sync_rfid() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then
    update public.students set rfid_uid = null where rfid_uid = old.uid;
    update public.teachers set rfid_uid = null where rfid_uid = old.uid;
    update public.employees set rfid_uid = null where rfid_uid = old.uid;
  end if;
  if tg_op <> 'DELETE' and new.status = 'aktif' then
    execute format('update public.%I set rfid_uid = $1 where id = $2', new.owner_type::text || 's')
      using new.uid, new.owner_id;
    if not found then raise exception 'Pemilik kartu tidak ditemukan'; end if;
  end if;
  return null;
end $$;
create trigger sync_rfid_cards after insert or update or delete on public.rfid_cards
  for each row execute function public.sync_rfid();

-- Scan kartu (admin & karyawan)
create function public.record_attendance(p_uid text)
returns table (nama text, owner_type public.owner_type, waktu timestamptz, is_duplicate boolean)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare c public.rfid_cards; v_id uuid; v_nama text; v_status public.member_status;
begin
  if coalesce(public.my_role() not in ('admin','employee'), true) then
    raise exception 'Akses ditolak';
  end if;
  select * into c from public.rfid_cards where uid = trim(p_uid) and status = 'aktif';
  if not found then raise exception 'Kartu tidak terdaftar atau diblokir'; end if;
  execute format('select nama, status from public.%I where id = $1', c.owner_type::text || 's')
    into v_nama, v_status using c.owner_id;
  if v_status is distinct from 'aktif' then raise exception 'Anggota tidak aktif'; end if;
  insert into public.attendance (rfid_uid, owner_id, owner_type)
    values (c.uid, c.owner_id, c.owner_type)
    on conflict do nothing returning id into v_id;
  return query select v_nama, c.owner_type, a.waktu, v_id is null
    from public.attendance a
    where a.owner_id = c.owner_id and a.owner_type = c.owner_type
    order by a.waktu desc limit 1;
end $$;
revoke execute on function public.record_attendance(text) from public, anon;
grant execute on function public.record_attendance(text) to authenticated;

-- RLS
do $$ declare t text; begin
  foreach t in array array['profiles','students','teachers','employees','schedules','rfid_cards','attendance'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

create policy own_read on public.profiles for select to authenticated using (id = auth.uid());
create policy own_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own_read on public.students for select to authenticated using (profile_id = auth.uid());
create policy own_read on public.teachers for select to authenticated using (profile_id = auth.uid());
create policy own_read on public.employees for select to authenticated using (profile_id = auth.uid());
create policy scoped_read on public.schedules for select to authenticated using (
  public.my_role() = 'employee'
  or public.owns('teacher', teacher_id)
  or jenjang in (select jenjang from public.students where profile_id = auth.uid()));
create policy scoped_read on public.rfid_cards for select to authenticated using (
  public.my_role() = 'employee' or public.owns(owner_type, owner_id));
create policy scoped_read on public.attendance for select to authenticated using (
  public.my_role() = 'employee' or public.owns(owner_type, owner_id)
  or (owner_type = 'student' and public.teaches_student(owner_id)));
create policy employee_insert on public.attendance for insert to authenticated
  with check (public.my_role() = 'employee');

/* SEED DEMO (opsional, jalankan terpisah)
1. Authentication > Users > Add user (centang Auto Confirm):
   admin@bimbel.test, pelajar@bimbel.test, pengajar@bimbel.test, karyawan@bimbel.test
2. Jalankan:
update public.profiles set role='admin' where email='admin@bimbel.test';
update public.profiles set role='teacher' where email='pengajar@bimbel.test';
update public.profiles set role='employee' where email='karyawan@bimbel.test';
insert into public.students (profile_id,nama,nis,jenjang)
  select id,'Budi Santoso','S001','SMP' from public.profiles where email='pelajar@bimbel.test';
insert into public.teachers (profile_id,nama,nip,mata_pelajaran)
  select id,'Siti Rahma','T001','Matematika' from public.profiles where email='pengajar@bimbel.test';
insert into public.employees (profile_id,nama,nip,jabatan)
  select id,'Andi Wijaya','K001','Administrasi' from public.profiles where email='karyawan@bimbel.test';
insert into public.schedules (hari,jam_mulai,jam_selesai,mata_pelajaran,teacher_id,ruang,jenjang)
  select 'Senin','15:00','16:30','Matematika',id,'R1','SMP' from public.teachers where nip='T001';
insert into public.rfid_cards (uid,owner_id,owner_type)
  select '0001234567',id,'student' from public.students where nis='S001';
*/
