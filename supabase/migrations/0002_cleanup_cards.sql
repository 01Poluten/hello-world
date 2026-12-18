-- Hapus kartu RFID saat anggotanya dihapus (riwayat absensi tetap disimpan)
create function public.delete_member_cards() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.rfid_cards where owner_id = old.id;
  return old;
end $$;
create trigger cleanup_cards after delete on public.students for each row execute function public.delete_member_cards();
create trigger cleanup_cards after delete on public.teachers for each row execute function public.delete_member_cards();
create trigger cleanup_cards after delete on public.employees for each row execute function public.delete_member_cards();
