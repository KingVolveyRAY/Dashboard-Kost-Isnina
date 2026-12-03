export type Role = 'PEMILIK' | 'ADMIN' | 'PENGHUNI';

export type BlockCode = 'AB' | 'C' | 'D' | 'E' | 'PAV';

export type BlockGender = 'PUTRA' | 'PUTRI';

export type RoomType = 'AC' | 'NON_AC';

export type RoomStatusManual = 'PERBAIKAN' | 'NON_SEWA' | null;

export type OccupancyType = 'MENGHUNI' | 'BARANG_SAJA';

export type ResidentType = 'UTAMA' | 'PENDAMPING';

export type WifiIssueType = 'TIDAK_ADA_KONEKSI' | 'LAMBAT' | 'PUTUS_PUTUS' | 'LAINNYA';

export type WifiReportStatus = 'BARU' | 'DITERIMA' | 'DIPROSES' | 'SELESAI' | 'DITOLAK';

export type DamageLocationType = 'KAMAR' | 'AREA_BERSAMA';

export type DamageUrgency = 'RENDAH' | 'SEDANG' | 'TINGGI';

export type DamageReportStatus = 'BARU' | 'DITERIMA' | 'DIJADWALKAN' | 'DIPROSES' | 'SELESAI' | 'DITOLAK';

export interface User {
  id: string;
  nama: string;
  email: string;
  role: Role;
  no_hp: string;
  kamar_nomor?: string;
  avatar_url?: string;
  created_at?: string;
}

export interface WifiZone {
  id: string;
  nama: string; // e.g. "A-B Lantai 1", "D Lantai 2", "C (Rumah 1 Level)"
  block_code: BlockCode;
  lantai: number | null; // null for C & Pav
  mencakup_lantai_servis?: boolean;
  status_override?: 'NORMAL' | 'GANGGUAN' | null;
  deskripsi: string;
}

export interface Room {
  id: string;
  nomor: string; // "01" - "58"
  block_code: BlockCode;
  gedung?: 'A' | 'B' | null;
  lantai: number | null;
  wifi_zone_id: string;
  tipe: RoomType;
  kapasitas: number; // default 2, paviliun 3
  status_manual: RoomStatusManual;
  nomor_meter_listrik?: string;
  keterangan?: string;
  fasilitas?: string[];
  harga_sewa?: number;
}

export interface Resident {
  id: string;
  user_id?: string;
  nama: string;
  tipe: ResidentType;
  no_hp: string;
  email?: string;
  jenis_kelamin: 'L' | 'P';
  kampus_jurusan?: string;
  kontak_darurat?: string;
  keterangan?: string; // e.g. "teman dari Siti", "adik dari Farhan"
  kendaraan?: {
    jenis: 'MOTOR' | 'MOBIL';
    plat: string;
  };
}

export interface Occupancy {
  id: string;
  room_id: string;
  resident_id: string;
  jenis_hunian: OccupancyType;
  tanggal_masuk: string;
  tanggal_keluar: string | null;
}

export interface WifiReport {
  id: string;
  wifi_zone_id: string;
  reporter_id: string;
  reporter_name: string;
  reporter_room?: string;
  jenis: WifiIssueType;
  deskripsi: string;
  status: WifiReportStatus;
  catatan?: string;
  dukungan_count: number;
  pendukung_ids: string[];
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface DamageReport {
  id: string;
  reporter_id: string;
  reporter_name: string;
  reporter_room?: string;
  lokasi_tipe: DamageLocationType;
  room_id?: string;
  room_nomor?: string;
  block_code: BlockCode;
  lokasi_detail: string;
  kategori: string;
  deskripsi: string;
  urgensi: DamageUrgency;
  status: DamageReportStatus;
  jadwal_perbaikan?: string;
  biaya?: number;
  catatan?: string;
  foto_url?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface NotificationLog {
  id: string;
  report_type: 'WIFI' | 'KERUSAKAN' | 'SISTEM';
  report_id: string;
  recipient_nama: string;
  recipient_no: string;
  channel: 'WHATSAPP' | 'IN_APP' | 'EMAIL';
  pesan: string;
  status: 'TERKIRIM' | 'ANTRI' | 'GAGAL';
  waktu: string;
  error?: string;
}

export interface WhatsAppRecipient {
  id: string;
  nama: string;
  no_whatsapp: string;
  peran: 'UTAMA' | 'CADANGAN';
  aktif: boolean;
}

export interface PendingResidentApproval {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  jenis_kelamin: 'L' | 'P';
  kampus_jurusan: string;
  target_room_id: string;
  target_room_nomor: string;
  target_room_block: BlockCode;
  target_room_tipe: RoomType;
  tanggal_pengajuan: string;
  tipe: ResidentType;
  jenis_hunian: OccupancyType;
  catatan?: string;
  kendaraan?: {
    jenis: 'MOTOR' | 'MOBIL';
    plat: string;
  };
  status: 'PENDING' | 'DISETUJUI' | 'DITOLAK';
  alasan_penolakan?: string;
}
