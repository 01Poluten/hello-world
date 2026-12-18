-- Laporan absensi lengkap dengan nama; cakupan data mengikuti role (admin/karyawan: semua,
-- pengajar: pelajar jenjangnya + dirinya sendiri).
create function public.attendance_report(p_from timestamptz, p_to timestamptz)
returns table (id uuid, waktu timestamptz, status public.attendance_status,
               owner_type public.owner_type, nama text, jenjang text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.waktu, a.status, a.owner_type, coalesce(s.nama, t.nama, e.nama), s.jenjang
  from public.attendance a
  left join public.students s on a.owner_type = 'student' and s.id = a.owner_id
  left join public.teachers t on a.owner_type = 'teacher' and t.id = a.owner_id
  left join public.employees e on a.owner_type = 'employee' and e.id = a.owner_id
  where a.waktu >= p_from and a.waktu < p_to
    and (public.my_role() in ('admin', 'employee')
         or public.owns(a.owner_type, a.owner_id)
         or (a.owner_type = 'student' and public.teaches_student(a.owner_id)))
  order by a.waktu desc $$;

-- Daftar kartu dengan nama pemilik (admin & karyawan)
create function public.rfid_card_list()
returns table (id uuid, uid text, owner_id uuid, owner_type public.owner_type,
               status public.card_status, nama text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.uid, c.owner_id, c.owner_type, c.status, coalesce(s.nama, t.nama, e.nama), c.created_at
  from public.rfid_cards c
  left join public.students s on c.owner_type = 'student' and s.id = c.owner_id
  left join public.teachers t on c.owner_type = 'teacher' and t.id = c.owner_id
  left join public.employees e on c.owner_type = 'employee' and e.id = c.owner_id
  where public.my_role() in ('admin', 'employee')
  order by c.created_at desc $$;

revoke execute on function public.attendance_report(timestamptz, timestamptz) from public, anon;
revoke execute on function public.rfid_card_list() from public, anon;
grant execute on function public.attendance_report(timestamptz, timestamptz) to authenticated;
grant execute on function public.rfid_card_list() to authenticated;
