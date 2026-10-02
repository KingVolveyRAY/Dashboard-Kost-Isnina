-- ===================================================================
-- SKEMA BASIS DATA SUPABASE UNTUK DASHBOARD KOST ISNINA UIN JAKARTA
-- Jalankan skrip SQL ini di Supabase Dashboard -> SQL Editor
-- ===================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. TABEL PROFILES (Terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  email text not null,
  role text not null check (role in ('PEMILIK', 'ADMIN', 'PENGHUNI')) default 'PENGHUNI',
  no_hp text,
  kamar_nomor text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Trigger otomatis membuat profile saat ada user baru sign up di auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, nama, role, no_hp, kamar_nomor)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'PENGHUNI'),
    coalesce(new.raw_user_meta_data->>'no_hp', ''),
    new.raw_user_meta_data->>'kamar_nomor'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. TABEL WIFI_ZONES (11 Router WiFi)
create table if not exists public.wifi_zones (
  id text primary key,
  nama text not null,
  block_code text not null,
  lantai integer,
  mencakup_lantai_servis boolean default false,
  status_override text check (status_override in ('NORMAL', 'GANGGUAN')),
  deskripsi text
);

-- 4. TABEL ROOMS (58 Kamar Fisik)
create table if not exists public.rooms (
  id text primary key,
  nomor text not null unique,
  block_code text not null,
  gedung text,
  lantai integer,
  wifi_zone_id text references public.wifi_zones(id) on delete set null,
  tipe text not null check (tipe in ('AC', 'NON_AC')),
  kapasitas integer not null default 2,
  status_manual text check (status_manual in ('PERBAIKAN', 'NON_SEWA')),
  nomor_meter_listrik text,
  keterangan text
);

-- 5. TABEL RESIDENTS (Data Penghuni Asli)
create table if not exists public.residents (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  nama text not null,
  tipe text not null check (tipe in ('UTAMA', 'PENDAMPING')) default 'UTAMA',
  no_hp text not null,
  email text,
  jenis_kelamin text check (jenis_kelamin in ('L', 'P')),
  kampus_jurusan text,
  keterangan text,
  kendaraan jsonb,
  created_at timestamptz default now()
);

-- 6. TABEL OCCUPANCIES (Penempatan Kamar)
create table if not exists public.occupancies (
  id text primary key,
  room_id text not null references public.rooms(id) on delete cascade,
  resident_id text not null references public.residents(id) on delete cascade,
  jenis_hunian text not null check (jenis_hunian in ('MENGHUNI', 'BARANG_SAJA')) default 'MENGHUNI',
  tanggal_masuk date not null default current_date,
  tanggal_keluar date
);

-- 7. TABEL WIFI_REPORTS (Pelaporan Gangguan WiFi)
create table if not exists public.wifi_reports (
  id text primary key,
  wifi_zone_id text not null references public.wifi_zones(id) on delete cascade,
  reporter_id text,
  reporter_name text not null,
  reporter_room text,
  jenis text not null check (jenis in ('PUTUS_TOTAL', 'LAMBAT', 'TIDAK_BISA_CONNECT', 'SINYAL_LEMAH')),
  deskripsi text not null,
  status text not null check (status in ('BARU', 'DITERIMA', 'DIPROSES', 'SELESAI')) default 'BARU',
  pendukung_ids text[] default '{}',
  catatan text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 8. TABEL DAMAGE_REPORTS (Pelaporan Kerusakan Fasilitas)
create table if not exists public.damage_reports (
  id text primary key,
  reporter_id text,
  reporter_name text not null,
  reporter_room text,
  lokasi_tipe text not null check (lokasi_tipe in ('KAMAR', 'AREA_BERSAMA')),
  room_id text references public.rooms(id) on delete set null,
  room_nomor text,
  block_code text not null,
  lokasi_detail text not null,
  kategori text not null,
  deskripsi text not null,
  urgensi text not null check (urgensi in ('RENDAH', 'SEDANG', 'TINGGI')) default 'SEDANG',
  status text not null check (status in ('BARU', 'DITERIMA', 'DIJADWALKAN', 'SEDANG_DIKERJAKAN', 'SELESAI')) default 'BARU',
  foto_url text,
  jadwal_perbaikan text,
  biaya numeric,
  catatan text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 9. TABEL PENDING_APPROVALS (Pendaftaran Calon Penghuni Baru)
create table if not exists public.pending_approvals (
  id text primary key,
  nama text not null,
  email text not null,
  no_hp text not null,
  jenis_kelamin text check (jenis_kelamin in ('L', 'P')),
  kampus_jurusan text,
  target_room_id text references public.rooms(id) on delete set null,
  target_room_nomor text,
  target_room_block text,
  target_room_tipe text,
  tanggal_pengajuan timestamptz default now(),
  tipe text not null default 'UTAMA',
  jenis_hunian text not null default 'MENGHUNI',
  catatan text,
  kendaraan jsonb,
  status text not null check (status in ('PENDING', 'DISETUJUI', 'DITOLAK')) default 'PENDING'
);

-- 10. PRE-SEED: 11 ZONA ROUTER WIFI
insert into public.wifi_zones (id, nama, block_code, lantai, mencakup_lantai_servis, deskripsi)
values
  ('AB_LT1', 'A-B Lantai 1', 'AB', 1, false, 'Router bersama Lantai 1 Gedung A (01-04) & Gedung B (05-08)'),
  ('AB_LT2', 'A-B Lantai 2', 'AB', 2, false, 'Router bersama Lantai 2 Gedung A (09-12) & Gedung B (13-16)'),
  ('AB_LT3', 'A-B Lantai 3 (+ Lt 4)', 'AB', 3, true, 'Router Lantai 3 A-B (17-24) dan memancar ke area servis Lt 4'),
  ('C_ALL', 'Gedung C (Satu Rumah)', 'C', null, false, 'Router utama Gedung C (rumah satu level, kamar 25-30, 46, 47)'),
  ('D_LT1', 'D Lantai 1', 'D', 1, false, 'Router Gedung D Lantai 1 (Kamar 31-35)'),
  ('D_LT2', 'D Lantai 2', 'D', 2, false, 'Router Gedung D Lantai 2 (Kamar 36-40)'),
  ('D_LT3', 'D Lantai 3 (+ Lt 4)', 'D', 3, true, 'Router Gedung D Lantai 3 (Kamar 41-45) dan area servis Lantai 4'),
  ('E_LT1', 'E Lantai 1', 'E', 1, false, 'Router Gedung E Lantai 1 (Kamar 48-50)'),
  ('E_LT2', 'E Lantai 2', 'E', 2, false, 'Router Gedung E Lantai 2 (Kamar 51-53)'),
  ('E_LT3', 'E Lantai 3 (+ Lt 4)', 'E', 3, true, 'Router Gedung E Lantai 3 (Kamar 54-56) dan area servis Lantai 4'),
  ('PAV', 'Paviliun Suites', 'PAV', null, false, 'Router Paviliun Suites (Kamar 57-58)')
on conflict (id) do nothing;

-- 11. PRE-SEED: 58 KAMAR FISIK LENGKAP
insert into public.rooms (id, nomor, block_code, gedung, lantai, wifi_zone_id, tipe, kapasitas, status_manual, nomor_meter_listrik, keterangan)
values
  -- Gedung A & B Lt 1
  ('rm_01', '01', 'AB', 'A', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_02', '02', 'AB', 'A', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_03', '03', 'AB', 'A', 1, 'AB_LT1', 'NON_AC', 2, null, null, null),
  ('rm_04', '04', 'AB', 'A', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_05', '05', 'AB', 'B', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_06', '06', 'AB', 'B', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_07', '07', 'AB', 'B', 1, 'AB_LT1', 'AC', 2, null, null, null),
  ('rm_08', '08', 'AB', 'B', 1, 'AB_LT1', 'AC', 2, null, null, null),
  -- Gedung A & B Lt 2
  ('rm_09', '09', 'AB', 'A', 2, 'AB_LT2', 'NON_AC', 2, null, null, null),
  ('rm_10', '10', 'AB', 'A', 2, 'AB_LT2', 'NON_AC', 2, null, null, null),
  ('rm_11', '11', 'AB', 'A', 2, 'AB_LT2', 'AC', 2, null, null, null),
  ('rm_12', '12', 'AB', 'A', 2, 'AB_LT2', 'NON_AC', 2, null, null, null),
  ('rm_13', '13', 'AB', 'B', 2, 'AB_LT2', 'AC', 2, null, null, null),
  ('rm_14', '14', 'AB', 'B', 2, 'AB_LT2', 'NON_AC', 2, null, null, null),
  ('rm_15', '15', 'AB', 'B', 2, 'AB_LT2', 'AC', 2, null, null, null),
  ('rm_16', '16', 'AB', 'B', 2, 'AB_LT2', 'AC', 2, null, null, null),
  -- Gedung A & B Lt 3
  ('rm_17', '17', 'AB', 'A', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  ('rm_18', '18', 'AB', 'A', 3, 'AB_LT3', 'AC', 2, null, null, null),
  ('rm_19', '19', 'AB', 'A', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  ('rm_20', '20', 'AB', 'A', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  ('rm_21', '21', 'AB', 'B', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  ('rm_22', '22', 'AB', 'B', 3, 'AB_LT3', 'AC', 2, null, null, null),
  ('rm_23', '23', 'AB', 'B', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  ('rm_24', '24', 'AB', 'B', 3, 'AB_LT3', 'NON_AC', 2, null, null, null),
  -- Gedung C
  ('rm_25', '25', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  ('rm_26', '26', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  ('rm_27', '27', 'C', null, null, 'C_ALL', 'AC', 2, null, null, null),
  ('rm_28', '28', 'C', null, null, 'C_ALL', 'NON_AC', 0, 'NON_SEWA', null, 'Kamar Satpam (Fasilitas Keamanan - Non-Sewa)'),
  ('rm_29', '29', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  ('rm_30', '30', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  ('rm_46', '46', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  ('rm_47', '47', 'C', null, null, 'C_ALL', 'NON_AC', 2, null, null, null),
  -- Gedung D
  ('rm_31', '31', 'D', null, 1, 'D_LT1', 'AC', 2, null, null, null),
  ('rm_32', '32', 'D', null, 1, 'D_LT1', 'NON_AC', 2, null, null, null),
  ('rm_33', '33', 'D', null, 1, 'D_LT1', 'NON_AC', 2, null, null, null),
  ('rm_34', '34', 'D', null, 1, 'D_LT1', 'NON_AC', 2, null, null, null),
  ('rm_35', '35', 'D', null, 1, 'D_LT1', 'AC', 2, null, null, null),
  ('rm_36', '36', 'D', null, 2, 'D_LT2', 'AC', 2, null, null, null),
  ('rm_37', '37', 'D', null, 2, 'D_LT2', 'NON_AC', 2, null, null, null),
  ('rm_38', '38', 'D', null, 2, 'D_LT2', 'NON_AC', 2, null, null, null),
  ('rm_39', '39', 'D', null, 2, 'D_LT2', 'NON_AC', 2, null, null, null),
  ('rm_40', '40', 'D', null, 2, 'D_LT2', 'NON_AC', 2, null, null, null),
  ('rm_41', '41', 'D', null, 3, 'D_LT3', 'NON_AC', 2, null, null, null),
  ('rm_42', '42', 'D', null, 3, 'D_LT3', 'NON_AC', 2, null, null, null),
  ('rm_43', '43', 'D', null, 3, 'D_LT3', 'NON_AC', 2, null, null, null),
  ('rm_44', '44', 'D', null, 3, 'D_LT3', 'AC', 2, null, null, null),
  ('rm_45', '45', 'D', null, 3, 'D_LT3', 'NON_AC', 2, null, null, null),
  -- Gedung E
  ('rm_48', '48', 'E', null, 1, 'E_LT1', 'AC', 2, null, null, null),
  ('rm_49', '49', 'E', null, 1, 'E_LT1', 'AC', 2, null, null, null),
  ('rm_50', '50', 'E', null, 1, 'E_LT1', 'AC', 2, null, null, null),
  ('rm_51', '51', 'E', null, 2, 'E_LT2', 'AC', 2, null, null, null),
  ('rm_52', '52', 'E', null, 2, 'E_LT2', 'AC', 2, null, null, null),
  ('rm_53', '53', 'E', null, 2, 'E_LT2', 'AC', 2, null, null, null),
  ('rm_54', '54', 'E', null, 3, 'E_LT3', 'AC', 2, null, null, null),
  ('rm_55', '55', 'E', null, 3, 'E_LT3', 'AC', 2, null, null, null),
  ('rm_56', '56', 'E', null, 3, 'E_LT3', 'NON_AC', 2, null, null, null),
  -- Paviliun Suites
  ('rm_57', '57', 'PAV', null, null, 'PAV', 'NON_AC', 3, null, null, null),
  ('rm_58', '58', 'PAV', null, null, 'PAV', 'NON_AC', 3, null, null, null)
on conflict (id) do nothing;

-- 12. ENABLE ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.wifi_zones enable row level security;
alter table public.residents enable row level security;
alter table public.occupancies enable row level security;
alter table public.wifi_reports enable row level security;
alter table public.damage_reports enable row level security;
alter table public.pending_approvals enable row level security;

-- Policies: Read-access untuk publik/user terautentikasi (Idempotent: drop if exists sebelum create)
drop policy if exists "Allow public read rooms" on public.rooms;
create policy "Allow public read rooms" on public.rooms for select using (true);

drop policy if exists "Allow public read wifi_zones" on public.wifi_zones;
create policy "Allow public read wifi_zones" on public.wifi_zones for select using (true);

drop policy if exists "Allow all users read profiles" on public.profiles;
create policy "Allow all users read profiles" on public.profiles for select using (true);

drop policy if exists "Allow users update own profile" on public.profiles;
create policy "Allow users update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "Allow authenticated read residents" on public.residents;
create policy "Allow authenticated read residents" on public.residents for select using (true);

drop policy if exists "Allow authenticated write residents" on public.residents;
create policy "Allow authenticated write residents" on public.residents for all using (true);

drop policy if exists "Allow authenticated read occupancies" on public.occupancies;
create policy "Allow authenticated read occupancies" on public.occupancies for select using (true);

drop policy if exists "Allow authenticated write occupancies" on public.occupancies;
create policy "Allow authenticated write occupancies" on public.occupancies for all using (true);

drop policy if exists "Allow all read wifi_reports" on public.wifi_reports;
create policy "Allow all read wifi_reports" on public.wifi_reports for select using (true);

drop policy if exists "Allow all create wifi_reports" on public.wifi_reports;
create policy "Allow all create wifi_reports" on public.wifi_reports for insert with check (true);

drop policy if exists "Allow authenticated update wifi_reports" on public.wifi_reports;
create policy "Allow authenticated update wifi_reports" on public.wifi_reports for update using (true);

drop policy if exists "Allow all read damage_reports" on public.damage_reports;
create policy "Allow all read damage_reports" on public.damage_reports for select using (true);

drop policy if exists "Allow all create damage_reports" on public.damage_reports;
create policy "Allow all create damage_reports" on public.damage_reports for insert with check (true);

drop policy if exists "Allow authenticated update damage_reports" on public.damage_reports;
create policy "Allow authenticated update damage_reports" on public.damage_reports for update using (true);

drop policy if exists "Allow all create pending_approvals" on public.pending_approvals;
create policy "Allow all create pending_approvals" on public.pending_approvals for insert with check (true);

drop policy if exists "Allow authenticated read pending_approvals" on public.pending_approvals;
create policy "Allow authenticated read pending_approvals" on public.pending_approvals for select using (true);

drop policy if exists "Allow authenticated update pending_approvals" on public.pending_approvals;
create policy "Allow authenticated update pending_approvals" on public.pending_approvals for update using (true);

-- 13. ENABLE REALTIME BROADCAST (Sinkronisasi Otomatis Antar Perangkat HP & Laptop)
alter table public.wifi_reports replica identity full;
alter table public.damage_reports replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wifi_reports'
  ) then
    alter publication supabase_realtime add table public.wifi_reports;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'damage_reports'
  ) then
    alter publication supabase_realtime add table public.damage_reports;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'residents'
  ) then
    alter publication supabase_realtime add table public.residents;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'occupancies'
  ) then
    alter publication supabase_realtime add table public.occupancies;
  end if;
end $$;

