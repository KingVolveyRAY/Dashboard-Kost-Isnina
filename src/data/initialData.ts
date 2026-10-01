import {
  BlockCode,
  DamageReport,
  NotificationLog,
  Occupancy,
  PendingResidentApproval,
  Resident,
  Room,
  User,
  WhatsAppRecipient,
  WifiReport,
  WifiZone,
} from '../types';

export const INITIAL_ADMIN_USERS: User[] = [
  {
    id: 'usr_pemilik',
    nama: 'Ibu Hj. Isnina',
    email: 'isnina.owner@kostisnina.id',
    role: 'PEMILIK',
    no_hp: '+6281298765432',
    avatar_url: '',
  },
  {
    id: 'usr_admin',
    nama: 'Budi Santoso (Admin Pengelola)',
    email: 'admin@kostisnina.id',
    role: 'ADMIN',
    no_hp: '+6281311223344',
    avatar_url: '',
  },
];

export const DEMO_USERS: User[] = [
  ...INITIAL_ADMIN_USERS,
  {
    id: 'usr_farhan',
    nama: 'Farhan Maulana',
    email: 'farhan.uin@gmail.com',
    role: 'PENGHUNI',
    no_hp: '+6285712345678',
    kamar_nomor: '01',
    avatar_url: '',
  },
  {
    id: 'usr_aulia',
    nama: 'Aulia Rahmawati',
    email: 'aulia.rahma@gmail.com',
    role: 'PENGHUNI',
    no_hp: '+6285890123456',
    kamar_nomor: '31',
    avatar_url: '',
  },
];

export const INITIAL_USERS: User[] = INITIAL_ADMIN_USERS;

export const INITIAL_WIFI_ZONES: WifiZone[] = [
  {
    id: 'AB_LT1',
    nama: 'A-B Lantai 1',
    block_code: 'AB',
    lantai: 1,
    deskripsi: 'Router bersama Lantai 1 Gedung A (01-04) & Gedung B (05-08)',
  },
  {
    id: 'AB_LT2',
    nama: 'A-B Lantai 2',
    block_code: 'AB',
    lantai: 2,
    deskripsi: 'Router bersama Lantai 2 Gedung A (09-12) & Gedung B (13-16)',
  },
  {
    id: 'AB_LT3',
    nama: 'A-B Lantai 3 (+ Lt 4)',
    block_code: 'AB',
    lantai: 3,
    mencakup_lantai_servis: true,
    deskripsi: 'Router Lantai 3 A-B (17-24) dan memancar ke area servis Lt 4 (jemur/dapur/cuci)',
  },
  {
    id: 'C_ALL',
    nama: 'Gedung C (Satu Rumah)',
    block_code: 'C',
    lantai: null,
    deskripsi: 'Router utama Gedung C (rumah satu level, kamar 25-30, 46, 47)',
  },
  {
    id: 'D_LT1',
    nama: 'D Lantai 1',
    block_code: 'D',
    lantai: 1,
    deskripsi: 'Router Gedung D Lantai 1 (Kamar 31-35)',
  },
  {
    id: 'D_LT2',
    nama: 'D Lantai 2',
    block_code: 'D',
    lantai: 2,
    deskripsi: 'Router Gedung D Lantai 2 (Kamar 36-40)',
  },
  {
    id: 'D_LT3',
    nama: 'D Lantai 3 (+ Lt 4)',
    block_code: 'D',
    lantai: 3,
    mencakup_lantai_servis: true,
    deskripsi: 'Router Gedung D Lantai 3 (Kamar 41-45) dan area servis Lantai 4',
  },
  {
    id: 'E_LT1',
    nama: 'E Lantai 1',
    block_code: 'E',
    lantai: 1,
    deskripsi: 'Router Gedung E Lantai 1 (Kamar 48-50)',
  },
  {
    id: 'E_LT2',
    nama: 'E Lantai 2',
    block_code: 'E',
    lantai: 2,
    deskripsi: 'Router Gedung E Lantai 2 (Kamar 51-53)',
  },
  {
    id: 'E_LT3',
    nama: 'E Lantai 3 (+ Lt 4)',
    block_code: 'E',
    lantai: 3,
    mencakup_lantai_servis: true,
    deskripsi: 'Router Gedung E Lantai 3 (Kamar 54-56) dan area servis Lantai 4',
  },
  {
    id: 'PAV',
    nama: 'Paviliun Suites',
    block_code: 'PAV',
    lantai: null,
    deskripsi: 'Router Paviliun Suites (Kamar 57-58)',
  },
];

// Helper to construct all 58 rooms strictly based on PRD specifications:
export const INITIAL_ROOMS: Room[] = [
  // Gedung A & B Lantai 1: A 01-04, B 05-08
  { id: 'rm_01', nomor: '01', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556601' },
  { id: 'rm_02', nomor: '02', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556602' },
  { id: 'rm_03', nomor: '03', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556603' },
  { id: 'rm_04', nomor: '04', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556604' },
  { id: 'rm_05', nomor: '05', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556605' },
  { id: 'rm_06', nomor: '06', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556606', keterangan: 'Kamar Kosong / Siap Huni' },
  { id: 'rm_07', nomor: '07', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556607' },
  { id: 'rm_08', nomor: '08', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556608' },

  // Gedung A & B Lantai 2: A 09-12, B 13-16
  { id: 'rm_09', nomor: '09', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556609' },
  { id: 'rm_10', nomor: '10', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556610' },
  { id: 'rm_11', nomor: '11', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556611' },
  { id: 'rm_12', nomor: '12', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556612' },
  { id: 'rm_13', nomor: '13', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556613' },
  { id: 'rm_14', nomor: '14', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556614' },
  { id: 'rm_15', nomor: '15', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556615', keterangan: 'Sewa Barang Saja' },
  { id: 'rm_16', nomor: '16', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556616' },

  // Gedung A & B Lantai 3: A 17-20, B 21-24
  { id: 'rm_17', nomor: '17', block_code: 'AB', gedung: 'A', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556617' },
  { id: 'rm_18', nomor: '18', block_code: 'AB', gedung: 'A', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556618' },
  { id: 'rm_19', nomor: '19', block_code: 'AB', gedung: 'A', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556619' },
  { id: 'rm_20', nomor: '20', block_code: 'AB', gedung: 'A', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556620' },
  { id: 'rm_21', nomor: '21', block_code: 'AB', gedung: 'B', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556621' },
  { id: 'rm_22', nomor: '22', block_code: 'AB', gedung: 'B', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556622' },
  { id: 'rm_23', nomor: '23', block_code: 'AB', gedung: 'B', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556623' },
  { id: 'rm_24', nomor: '24', block_code: 'AB', gedung: 'B', lantai: 3, wifi_zone_id: 'AB_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556624' },

  // Gedung C: Rumah 1 Level (25-30, 46, 47) - 27 AC, sisanya NON-AC; 28 Satpam NON-SEWA, 46 Kosong
  { id: 'rm_25', nomor: '25', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556625' },
  { id: 'rm_26', nomor: '26', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556626' },
  { id: 'rm_27', nomor: '27', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556627' },
  { id: 'rm_28', nomor: '28', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 0, status_manual: 'NON_SEWA', keterangan: 'Kamar Satpam (Fasilitas Keamanan - Non-Sewa)' },
  { id: 'rm_29', nomor: '29', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556629' },
  { id: 'rm_30', nomor: '30', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556630' },
  { id: 'rm_46', nomor: '46', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556646', keterangan: 'Kamar Kosong / Siap Huni' },
  { id: 'rm_47', nomor: '47', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556647' },

  // Gedung D: 15 kamar (31-45), 5 per lantai
  // Lt 1: 31, 35 (AC); 32, 33, 34 (Non-AC)
  { id: 'rm_31', nomor: '31', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556631' },
  { id: 'rm_32', nomor: '32', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556632' },
  { id: 'rm_33', nomor: '33', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556633' },
  { id: 'rm_34', nomor: '34', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556634' },
  { id: 'rm_35', nomor: '35', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556635' },
  // Lt 2: 36 (AC); 37, 38, 39, 40 (Non-AC)
  { id: 'rm_36', nomor: '36', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556636' },
  { id: 'rm_37', nomor: '37', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556637' },
  { id: 'rm_38', nomor: '38', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556638', keterangan: 'Sewa Barang Saja' },
  { id: 'rm_39', nomor: '39', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556639' },
  { id: 'rm_40', nomor: '40', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556640' },
  // Lt 3: 44 (AC); 41, 42, 43, 45 (Non-AC)
  { id: 'rm_41', nomor: '41', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556641' },
  { id: 'rm_42', nomor: '42', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556642' },
  { id: 'rm_43', nomor: '43', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556643' },
  { id: 'rm_44', nomor: '44', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556644', keterangan: 'Kamar Kosong / Siap Huni' },
  { id: 'rm_45', nomor: '45', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556645' },

  // Gedung E: 9 kamar (48-56), 3 per lantai
  // Lt 1: 48, 49, 50 (AC)
  { id: 'rm_48', nomor: '48', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556648' },
  { id: 'rm_49', nomor: '49', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556649' },
  { id: 'rm_50', nomor: '50', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556650' },
  // Lt 2: 51, 52, 53 (AC)
  { id: 'rm_51', nomor: '51', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556651' },
  { id: 'rm_52', nomor: '52', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556652' },
  { id: 'rm_53', nomor: '53', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556653' },
  // Lt 3: 54, 55 (AC); 56 (Non-AC)
  { id: 'rm_54', nomor: '54', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556654' },
  { id: 'rm_55', nomor: '55', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556655' },
  { id: 'rm_56', nomor: '56', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556656' },

  // Paviliun Suites: 57, 58 (Non-AC saat ini, kapasitas 3)
  { id: 'rm_57', nomor: '57', block_code: 'PAV', lantai: null, wifi_zone_id: 'PAV', tipe: 'NON_AC', kapasitas: 3, status_manual: null, nomor_meter_listrik: '1420556657' },
];

// Clean state of all 58 rooms for fresh production deployment
export const CLEAN_ROOMS: Room[] = INITIAL_ROOMS.map((r) => ({
  ...r,
  status_manual: r.status_manual === 'NON_SEWA' ? 'NON_SEWA' : null,
  keterangan: r.id === 'rm_28' ? 'Kamar Satpam (Fasilitas Keamanan - Non-Sewa)' : undefined,
}));

export const INITIAL_RESIDENTS: Resident[] = [
  // Gedung A & B (Putra)
  { id: 'res_01', user_id: 'usr_farhan', nama: 'Farhan Maulana', tipe: 'UTAMA', no_hp: '+6285712345678', email: 'farhan.uin@gmail.com', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FITK Pend. TIK', kendaraan: { jenis: 'MOTOR', plat: 'B 3841 SQN' } },
  { id: 'res_02', nama: 'Rian Hidayat', tipe: 'UTAMA', no_hp: '+6281234567802', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FEB Manajemen', kendaraan: { jenis: 'MOTOR', plat: 'B 4912 CDX' } },
  { id: 'res_03', nama: 'Daffa Pratama', tipe: 'UTAMA', no_hp: '+6281234567803', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FSH Hukum Pidana Islam' },
  { id: 'res_04', nama: 'Zacky Alamsyah', tipe: 'UTAMA', no_hp: '+6281234567804', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FDK Komunikasi Penyiaran', kendaraan: { jenis: 'MOTOR', plat: 'B 6214 KLO' } },
  { id: 'res_05', nama: 'Muhammad Ilham', tipe: 'UTAMA', no_hp: '+6281234567805', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FST Teknik Informatika', kendaraan: { jenis: 'MOTOR', plat: 'B 1092 VZA' } },
  // rm_06 is EMPTY
  { id: 'res_07', nama: 'Fajar Nugroho', tipe: 'UTAMA', no_hp: '+6281234567807', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - Fakultas Kedokteran', kendaraan: { jenis: 'MOBIL', plat: 'B 1888 ISN' } },
  { id: 'res_08', nama: 'Dimas Ardiansyah', tipe: 'UTAMA', no_hp: '+6281234567808', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FDI Dirasat Islamiyah', kendaraan: { jenis: 'MOTOR', plat: 'B 5821 PQR' } },
  { id: 'res_09', nama: 'Bagus Setiawan', tipe: 'UTAMA', no_hp: '+6281234567809', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FITK Bhs Inggris' },
  { id: 'res_10', nama: 'Alif Kurnia', tipe: 'UTAMA', no_hp: '+6281234567810', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - Psikologi', kendaraan: { jenis: 'MOTOR', plat: 'B 7741 NMX' } },
  { id: 'res_11', nama: 'Teguh Wicaksono', tipe: 'UTAMA', no_hp: '+6281234567811', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FEB Akuntansi' },
  { id: 'res_12', nama: 'Rifqi Fauzan', tipe: 'UTAMA', no_hp: '+6281234567812', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FST Biologi' },
  { id: 'res_13', nama: 'Hendra Saputra', tipe: 'UTAMA', no_hp: '+6281234567813', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FDK Jurnalistik', kendaraan: { jenis: 'MOTOR', plat: 'B 3012 WEP' } },
  { id: 'res_14', nama: 'Bayu Prasetyo', tipe: 'UTAMA', no_hp: '+6281234567814', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FSH Perbandingan Mazhab' },
  { id: 'res_15', nama: 'Genta Dirgantara', tipe: 'UTAMA', no_hp: '+6281234567815', jenis_kelamin: 'L', kampus_jurusan: 'Alumni (Sewa Barang Buku & Koleksi)' },
  { id: 'res_16', nama: 'Fakhri Ramadhan', tipe: 'UTAMA', no_hp: '+6281234567816', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FKIK Farmasi', kendaraan: { jenis: 'MOTOR', plat: 'B 4103 VBK' } },
  { id: 'res_17', nama: 'Anwar Sadat', tipe: 'UTAMA', no_hp: '+6281234567817', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - Ushuluddin Tafsir Hadis' },
  { id: 'res_18', nama: 'Yusuf Habibi', tipe: 'UTAMA', no_hp: '+6281234567818', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FEB Perbankan Syariah', kendaraan: { jenis: 'MOTOR', plat: 'B 6902 KJH' } },
  { id: 'res_19', nama: 'Kurniawan Dwi', tipe: 'UTAMA', no_hp: '+6281234567819', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FST Sistem Informasi' },
  { id: 'res_20', nama: 'Rafi Ahmad', tipe: 'UTAMA', no_hp: '+6281234567820', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FITK Pend. Agama Islam' },
  { id: 'res_21', nama: 'Pandu Wijaya', tipe: 'UTAMA', no_hp: '+6281234567821', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - Psikologi', kendaraan: { jenis: 'MOTOR', plat: 'B 5519 ZAQ' } },
  { id: 'res_22', nama: 'Aditya Bagus', tipe: 'UTAMA', no_hp: '+6281234567822', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - Kedokteran Co-Ass' },
  { id: 'res_23', nama: 'Syahrul Ramli', tipe: 'UTAMA', no_hp: '+6281234567823', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FDK Dakwah' },
  { id: 'res_24', nama: 'Wildan Mukhallad', tipe: 'UTAMA', no_hp: '+6281234567824', jenis_kelamin: 'L', kampus_jurusan: 'UIN Jakarta - FSH Hukum Ekonomi Syariah', kendaraan: { jenis: 'MOTOR', plat: 'B 2291 NBR' } },

  // Gedung C (Putri)
  { id: 'res_25', nama: 'Siti Sarah', tipe: 'UTAMA', no_hp: '+6285812345625', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FEB Manajemen', kendaraan: { jenis: 'MOTOR', plat: 'B 6620 MKA' } },
  { id: 'res_26', nama: 'Nadia Az-Zahra', tipe: 'UTAMA', no_hp: '+6285812345626', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FITK Pendidikan Matematika' },
  { id: 'res_27', nama: 'Putri Ayu Wandira', tipe: 'UTAMA', no_hp: '+6285812345627', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FKIK Kedokteran Gigi', kendaraan: { jenis: 'MOTOR', plat: 'B 3912 FKL' } },
  // rm_28 satpam non-sewa
  { id: 'res_29', nama: 'Devi Anggraini', tipe: 'UTAMA', no_hp: '+6285812345629', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FSH Ilmu Hukum' },
  { id: 'res_30', nama: 'Lestari Handayani', tipe: 'UTAMA', no_hp: '+6285812345630', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Psikologi' },
  // rm_46 empty
  { id: 'res_47', nama: 'Rania Salsabila', tipe: 'UTAMA', no_hp: '+6285812345647', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FDK Komunikasi' },

  // Gedung D (Putri)
  { id: 'res_31', user_id: 'usr_aulia', nama: 'Aulia Rahmawati', tipe: 'UTAMA', no_hp: '+6285890123456', email: 'aulia.rahma@gmail.com', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Kedokteran FKIK', kendaraan: { jenis: 'MOBIL', plat: 'B 2334 KLO' } },
  { id: 'res_31_p', nama: 'Adik dari Aulia (Nisa)', tipe: 'PENDAMPING', no_hp: '+6285890123499', jenis_kelamin: 'P', keterangan: 'Adik kandung dari Aulia' },
  { id: 'res_32', nama: 'Hanifah Syahidah', tipe: 'UTAMA', no_hp: '+6285812345632', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FDI Studi Islam', kendaraan: { jenis: 'MOTOR', plat: 'B 4142 QRT' } },
  { id: 'res_33', nama: 'Zahra Fairuz', tipe: 'UTAMA', no_hp: '+6285812345633', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FEB Ilmu Ekonomi' },
  { id: 'res_34', nama: 'Meisya Clarissa', tipe: 'UTAMA', no_hp: '+6285812345634', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FST Kimia', kendaraan: { jenis: 'MOTOR', plat: 'B 5591 VVC' } },
  { id: 'res_35', nama: 'Annisa Fitri', tipe: 'UTAMA', no_hp: '+6285812345635', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Farmasi FKIK' },
  { id: 'res_36', nama: 'Salma Nuraini', tipe: 'UTAMA', no_hp: '+6285812345636', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FITK Bhs Arab', kendaraan: { jenis: 'MOTOR', plat: 'B 6289 ZXC' } },
  { id: 'res_37', nama: 'Rizka Maulida', tipe: 'UTAMA', no_hp: '+6285812345637', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Psikologi' },
  { id: 'res_38', nama: 'Khoirunnisa', tipe: 'UTAMA', no_hp: '+6285812345638', jenis_kelamin: 'P', kampus_jurusan: 'Alumni (Sewa Simpan Arsip & Properti)' },
  { id: 'res_39', nama: 'Bella Shofia', tipe: 'UTAMA', no_hp: '+6285812345639', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FDK Public Relations', kendaraan: { jenis: 'MOTOR', plat: 'B 3310 JKL' } },
  { id: 'res_40', nama: 'Tasya Kamila', tipe: 'UTAMA', no_hp: '+6285812345640', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FEB Manajemen' },
  { id: 'res_41', nama: 'Dinda Kirana', tipe: 'UTAMA', no_hp: '+6285812345641', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Ushuluddin Akidah' },
  { id: 'res_42', nama: 'Safira Anandita', tipe: 'UTAMA', no_hp: '+6285812345642', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FST Teknik Tambang', kendaraan: { jenis: 'MOTOR', plat: 'B 1928 ASD' } },
  { id: 'res_43', nama: 'Intan Permata', tipe: 'UTAMA', no_hp: '+6285812345643', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FITK PGMI' },
  // rm_44 empty
  { id: 'res_45', nama: 'Khadijah Al-Kubro', tipe: 'UTAMA', no_hp: '+6285812345645', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FSH Hukum Tata Negara' },

  // Gedung E (Putri)
  { id: 'res_48', nama: 'Syifa Fauziyah', tipe: 'UTAMA', no_hp: '+6285812345648', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Kedokteran FKIK', kendaraan: { jenis: 'MOTOR', plat: 'B 4410 QWE' } },
  { id: 'res_49', nama: 'Nurul Hidayah', tipe: 'UTAMA', no_hp: '+6285812345649', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Farmasi' },
  { id: 'res_50', nama: 'Mega Utami', tipe: 'UTAMA', no_hp: '+6285812345650', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FEB Perbankan Syariah', kendaraan: { jenis: 'MOTOR', plat: 'B 7701 TYU' } },
  { id: 'res_51', nama: 'Cynthia Dewi', tipe: 'UTAMA', no_hp: '+6285812345651', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FDK Jurnalistik' },
  { id: 'res_52', nama: 'Melati Sukma', tipe: 'UTAMA', no_hp: '+6285812345652', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FST Agribisnis', kendaraan: { jenis: 'MOTOR', plat: 'B 5509 BNM' } },
  { id: 'res_53', nama: 'Indah Kusuma', tipe: 'UTAMA', no_hp: '+6285812345653', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Psikologi' },
  { id: 'res_54', nama: 'Farida Hanum', tipe: 'UTAMA', no_hp: '+6285812345654', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FDI Bahasa Arab' },
  { id: 'res_55', nama: 'Gita Gutawa', tipe: 'UTAMA', no_hp: '+6285812345655', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - FITK Pendidikan Fisika', kendaraan: { jenis: 'MOTOR', plat: 'B 2210 POI' } },
  { id: 'res_56', nama: 'Tiara Andini', tipe: 'UTAMA', no_hp: '+6285812345656', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Ushuluddin Ilmu Al-Quran' },

  // Paviliun Suites (Putri - Kapasitas 3)
  { id: 'res_57_1', nama: 'Rania Khadijah', tipe: 'UTAMA', no_hp: '+6285812345657', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Magister FDK', kendaraan: { jenis: 'MOTOR', plat: 'B 3819 LKM' } },
  { id: 'res_57_2', nama: 'Teman dari Rania (Fani)', tipe: 'PENDAMPING', no_hp: '+6285812345658', jenis_kelamin: 'P', keterangan: 'Teman sekamar Rania' },
  { id: 'res_58_1', nama: 'Aisyah Humaira', tipe: 'UTAMA', no_hp: '+6285812345659', jenis_kelamin: 'P', kampus_jurusan: 'UIN Jakarta - Magister Kedokteran Tropis', kendaraan: { jenis: 'MOTOR', plat: 'B 6701 JJJ' } },
];

export const INITIAL_OCCUPANCIES: Occupancy[] = [
  // AB
  { id: 'occ_01', room_id: 'rm_01', resident_id: 'res_01', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-15', tanggal_keluar: null },
  { id: 'occ_02', room_id: 'rm_02', resident_id: 'res_02', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-01', tanggal_keluar: null },
  { id: 'occ_03', room_id: 'rm_03', resident_id: 'res_03', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-20', tanggal_keluar: null },
  { id: 'occ_04', room_id: 'rm_04', resident_id: 'res_04', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-10', tanggal_keluar: null },
  { id: 'occ_05', room_id: 'rm_05', resident_id: 'res_05', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-12', tanggal_keluar: null },
  // rm_06 EMPTY
  { id: 'occ_07', room_id: 'rm_07', resident_id: 'res_07', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  { id: 'occ_08', room_id: 'rm_08', resident_id: 'res_08', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-25', tanggal_keluar: null },
  { id: 'occ_09', room_id: 'rm_09', resident_id: 'res_09', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-05', tanggal_keluar: null },
  { id: 'occ_10', room_id: 'rm_10', resident_id: 'res_10', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-18', tanggal_keluar: null },
  { id: 'occ_11', room_id: 'rm_11', resident_id: 'res_11', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-15', tanggal_keluar: null },
  { id: 'occ_12', room_id: 'rm_12', resident_id: 'res_12', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-02', tanggal_keluar: null },
  { id: 'occ_13', room_id: 'rm_13', resident_id: 'res_13', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-05', tanggal_keluar: null },
  { id: 'occ_14', room_id: 'rm_14', resident_id: 'res_14', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-30', tanggal_keluar: null },
  { id: 'occ_15', room_id: 'rm_15', resident_id: 'res_15', jenis_hunian: 'BARANG_SAJA', tanggal_masuk: '2025-07-01', tanggal_keluar: null },
  { id: 'occ_16', room_id: 'rm_16', resident_id: 'res_16', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-11', tanggal_keluar: null },
  { id: 'occ_17', room_id: 'rm_17', resident_id: 'res_17', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-10', tanggal_keluar: null },
  { id: 'occ_18', room_id: 'rm_18', resident_id: 'res_18', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-14', tanggal_keluar: null },
  { id: 'occ_19', room_id: 'rm_19', resident_id: 'res_19', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-03', tanggal_keluar: null },
  { id: 'occ_20', room_id: 'rm_20', resident_id: 'res_20', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-22', tanggal_keluar: null },
  { id: 'occ_21', room_id: 'rm_21', resident_id: 'res_21', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-28', tanggal_keluar: null },
  { id: 'occ_22', room_id: 'rm_22', resident_id: 'res_22', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  { id: 'occ_23', room_id: 'rm_23', resident_id: 'res_23', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-08', tanggal_keluar: null },
  { id: 'occ_24', room_id: 'rm_24', resident_id: 'res_24', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-17', tanggal_keluar: null },

  // C
  { id: 'occ_25', room_id: 'rm_25', resident_id: 'res_25', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-10', tanggal_keluar: null },
  { id: 'occ_26', room_id: 'rm_26', resident_id: 'res_26', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-15', tanggal_keluar: null },
  { id: 'occ_27', room_id: 'rm_27', resident_id: 'res_27', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  // rm_28 is satpam
  { id: 'occ_29', room_id: 'rm_29', resident_id: 'res_29', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-20', tanggal_keluar: null },
  { id: 'occ_30', room_id: 'rm_30', resident_id: 'res_30', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-01', tanggal_keluar: null },
  // rm_46 EMPTY
  { id: 'occ_47', room_id: 'rm_47', resident_id: 'res_47', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-12', tanggal_keluar: null },

  // D
  { id: 'occ_31_1', room_id: 'rm_31', resident_id: 'res_31', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  { id: 'occ_31_2', room_id: 'rm_31', resident_id: 'res_31_p', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-05', tanggal_keluar: null },
  { id: 'occ_32', room_id: 'rm_32', resident_id: 'res_32', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-18', tanggal_keluar: null },
  { id: 'occ_33', room_id: 'rm_33', resident_id: 'res_33', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-03', tanggal_keluar: null },
  { id: 'occ_34', room_id: 'rm_34', resident_id: 'res_34', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-25', tanggal_keluar: null },
  { id: 'occ_35', room_id: 'rm_35', resident_id: 'res_35', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-10', tanggal_keluar: null },
  { id: 'occ_36', room_id: 'rm_36', resident_id: 'res_36', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-05', tanggal_keluar: null },
  { id: 'occ_37', room_id: 'rm_37', resident_id: 'res_37', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-22', tanggal_keluar: null },
  { id: 'occ_38', room_id: 'rm_38', resident_id: 'res_38', jenis_hunian: 'BARANG_SAJA', tanggal_masuk: '2025-07-15', tanggal_keluar: null },
  { id: 'occ_39', room_id: 'rm_39', resident_id: 'res_39', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-14', tanggal_keluar: null },
  { id: 'occ_40', room_id: 'rm_40', resident_id: 'res_40', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-08', tanggal_keluar: null },
  { id: 'occ_41', room_id: 'rm_41', resident_id: 'res_41', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-29', tanggal_keluar: null },
  { id: 'occ_42', room_id: 'rm_42', resident_id: 'res_42', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-16', tanggal_keluar: null },
  { id: 'occ_43', room_id: 'rm_43', resident_id: 'res_43', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-19', tanggal_keluar: null },
  // rm_44 EMPTY
  { id: 'occ_45', room_id: 'rm_45', resident_id: 'res_45', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-01', tanggal_keluar: null },

  // E
  { id: 'occ_48', room_id: 'rm_48', resident_id: 'res_48', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  { id: 'occ_49', room_id: 'rm_49', resident_id: 'res_49', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-11', tanggal_keluar: null },
  { id: 'occ_50', room_id: 'rm_50', resident_id: 'res_50', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-20', tanggal_keluar: null },
  { id: 'occ_51', room_id: 'rm_51', resident_id: 'res_51', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-15', tanggal_keluar: null },
  { id: 'occ_52', room_id: 'rm_52', resident_id: 'res_52', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-02', tanggal_keluar: null },
  { id: 'occ_53', room_id: 'rm_53', resident_id: 'res_53', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-27', tanggal_keluar: null },
  { id: 'occ_54', room_id: 'rm_54', resident_id: 'res_54', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-10', tanggal_keluar: null },
  { id: 'occ_55', room_id: 'rm_55', resident_id: 'res_55', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-09-04', tanggal_keluar: null },
  { id: 'occ_56', room_id: 'rm_56', resident_id: 'res_56', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-30', tanggal_keluar: null },

  // Paviliun (Kapasitas 3)
  { id: 'occ_57_1', room_id: 'rm_57', resident_id: 'res_57_1', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-07-20', tanggal_keluar: null },
  { id: 'occ_57_2', room_id: 'rm_57', resident_id: 'res_57_2', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
  { id: 'occ_58_1', room_id: 'rm_58', resident_id: 'res_58_1', jenis_hunian: 'MENGHUNI', tanggal_masuk: '2025-08-01', tanggal_keluar: null },
];

export const INITIAL_WIFI_REPORTS: WifiReport[] = [
  {
    id: 'wifi_rep_01',
    wifi_zone_id: 'D_LT2',
    reporter_id: 'res_36',
    reporter_name: 'Salma Nuraini',
    reporter_room: '36',
    jenis: 'LAMBAT',
    deskripsi: 'Sinyal router D Lantai 2 sangat lambat dan sering drop saat jam kuliah daring sore hari.',
    status: 'BARU',
    dukungan_count: 2,
    pendukung_ids: ['res_37', 'res_39'],
    created_at: '2026-10-01T07:15:00Z',
    updated_at: '2026-10-01T07:15:00Z',
  },
  {
    id: 'wifi_rep_02',
    wifi_zone_id: 'AB_LT3',
    reporter_id: 'res_18',
    reporter_name: 'Yusuf Habibi',
    reporter_room: '18',
    jenis: 'PUTUS_PUTUS',
    deskripsi: 'Di lantai 3 dan area jemuran lantai 4 router sering reconnect setiap 5 menit.',
    status: 'DIPROSES',
    catatan: 'Teknisi Biznet/IndiHome dijadwalkan cek router jam 13:00 WIB',
    dukungan_count: 3,
    pendukung_ids: ['res_21', 'res_22', 'res_24'],
    created_at: '2026-09-30T19:30:00Z',
    updated_at: '2026-10-01T06:00:00Z',
  },
];

export const INITIAL_DAMAGE_REPORTS: DamageReport[] = [
  {
    id: 'dmg_rep_01',
    reporter_id: 'res_01',
    reporter_name: 'Farhan Maulana',
    reporter_room: '01',
    lokasi_tipe: 'KAMAR',
    room_id: 'rm_01',
    room_nomor: '01',
    block_code: 'AB',
    lokasi_detail: 'Kamar Mandi Dalam Kamar 01',
    kategori: 'Kamar Mandi / Kran Air',
    deskripsi: 'Kran shower bocor menetes terus sehingga lantai becek dan token listrik pompa boros.',
    urgensi: 'TINGGI',
    status: 'BARU',
    created_at: '2026-10-01T07:45:00Z',
    updated_at: '2026-10-01T07:45:00Z',
  },
  {
    id: 'dmg_rep_02',
    reporter_id: 'res_31',
    reporter_name: 'Aulia Rahmawati',
    reporter_room: '31',
    lokasi_tipe: 'AREA_BERSAMA',
    block_code: 'D',
    lokasi_detail: 'Lantai 4 Area Jemur & Cuci Gedung D',
    kategori: 'Mesin Cuci Bersama',
    deskripsi: 'Mesin cuci nomor 2 tabung pengering bergetar keras dan tidak mau membuang air putaran terakhir.',
    urgensi: 'SEDANG',
    status: 'DIJADWALKAN',
    jadwal_perbaikan: '2026-10-02T10:00',
    biaya: 150000,
    catatan: 'Pak Tukang Servis Sharp sudah dihubungi, sparepart seal karet diganti besok.',
    created_at: '2026-09-30T14:20:00Z',
    updated_at: '2026-10-01T05:30:00Z',
  },
  {
    id: 'dmg_rep_03',
    reporter_id: 'res_11',
    reporter_name: 'Teguh Wicaksono',
    reporter_room: '11',
    lokasi_tipe: 'KAMAR',
    room_id: 'rm_11',
    room_nomor: '11',
    block_code: 'AB',
    lokasi_detail: 'Kamar 11 Lt 2 Gedung A',
    kategori: 'AC (Air Conditioner)',
    deskripsi: 'AC kurang dingin dan ada rembesan air menetes di dinding dekat meja belajar.',
    urgensi: 'SEDANG',
    status: 'DITERIMA',
    catatan: 'Akan dimasukkan ke jadwal cuci AC berkala minggu ini.',
    created_at: '2026-09-29T11:00:00Z',
    updated_at: '2026-09-30T09:00:00Z',
  },
];

export const getInitialWhatsAppRecipients = (): WhatsAppRecipient[] => [
  {
    id: 'rcp_01',
    nama: 'Ibu Hj. Isnina (Pemilik Kost)',
    no_whatsapp: (import.meta.env?.VITE_OWNER_WHATSAPP || '6281298765432').replace(/\D/g, ''),
    peran: 'UTAMA',
    aktif: true,
  },
  {
    id: 'rcp_02',
    nama: 'Budi Santoso (Admin & Pengelola Lapangan)',
    no_whatsapp: (import.meta.env?.VITE_ADMIN_WHATSAPP || '6281311223344').replace(/\D/g, ''),
    peran: 'CADANGAN',
    aktif: true,
  },
];

export const INITIAL_WHATSAPP_RECIPIENTS: WhatsAppRecipient[] = getInitialWhatsAppRecipients();

export const INITIAL_NOTIFICATION_LOGS: NotificationLog[] = [
  {
    id: 'log_01',
    report_type: 'KERUSAKAN',
    report_id: 'dmg_rep_01',
    recipient_nama: 'Ibu Hj. Isnina (Pemilik Kost)',
    recipient_no: '6281298765432',
    channel: 'WHATSAPP',
    pesan: '[URGENSI TINGGI] Laporan Kerusakan Baru di Kamar 01 (Gedung AB): Kamar Mandi / Kran Air bocor menetes terus. Pelapor: Farhan Maulana.',
    status: 'TERKIRIM',
    waktu: '2026-10-01T07:45:15Z',
  },
  {
    id: 'log_02',
    report_type: 'WIFI',
    report_id: 'wifi_rep_01',
    recipient_nama: 'Ibu Hj. Isnina (Pemilik Kost)',
    recipient_no: '6281298765432',
    channel: 'WHATSAPP',
    pesan: '[GANGGUAN WIFI] Zona D Lantai 2 dilaporkan: LAMBAT. Pelapor: Salma Nuraini (Kamar 36). Sudah ada 2 dukungan penghuni lain.',
    status: 'TERKIRIM',
    waktu: '2026-10-01T07:15:20Z',
  },
];

export const INITIAL_PENDING_APPROVALS: PendingResidentApproval[] = [
  {
    id: 'appr_01',
    nama: 'Muhammad Zaki Al-Faruq',
    email: 'zaki.alfaruq@mhs.uinjkt.ac.id',
    no_hp: '+6281388992211',
    jenis_kelamin: 'L',
    kampus_jurusan: 'UIN Jakarta - Fakultas Syariah & Hukum (HKI)',
    target_room_id: 'rm_06',
    target_room_nomor: '06',
    target_room_block: 'AB',
    target_room_tipe: 'AC',
    tanggal_pengajuan: '2026-10-01T08:30:00Z',
    tipe: 'UTAMA',
    jenis_hunian: 'MENGHUNI',
    catatan: 'Mahasiswa baru semester 1, lampirkan KTM & bukti transfer DP sewa',
    kendaraan: {
      jenis: 'MOTOR',
      plat: 'B 4123 SFD',
    },
    status: 'PENDING',
  },
  {
    id: 'appr_02',
    nama: 'Nabila Zahra Putri',
    email: 'nabila.zahra@mhs.uinjkt.ac.id',
    no_hp: '+6285711223399',
    jenis_kelamin: 'P',
    kampus_jurusan: 'UIN Jakarta - Fakultas Kedokteran (Pendidikan Dokter)',
    target_room_id: 'rm_44',
    target_room_nomor: '44',
    target_room_block: 'D',
    target_room_tipe: 'AC',
    tanggal_pengajuan: '2026-10-01T09:15:00Z',
    tipe: 'UTAMA',
    jenis_hunian: 'MENGHUNI',
    catatan: 'Koas di RS Fatmawati / UIN, mohon kamar lantai 3 yang tenang',
    kendaraan: {
      jenis: 'MOTOR',
      plat: 'B 3981 KLR',
    },
    status: 'PENDING',
  },
  {
    id: 'appr_03',
    nama: 'Dimas Aditya Saputra',
    email: 'dimas.aditya@mhs.uinjkt.ac.id',
    no_hp: '+6281299887766',
    jenis_kelamin: 'L',
    kampus_jurusan: 'UIN Jakarta - Fakultas Sains & Teknologi (Teknik Informatika)',
    target_room_id: 'rm_20',
    target_room_nomor: '20',
    target_room_block: 'AB',
    target_room_tipe: 'NON_AC',
    tanggal_pengajuan: '2026-10-01T09:40:00Z',
    tipe: 'PENDAMPING',
    jenis_hunian: 'MENGHUNI',
    catatan: 'Rencana sekamar dengan teman satu jurusan untuk tugas akhir',
    status: 'PENDING',
  },
];
