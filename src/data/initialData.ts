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
    nama: 'Muhammad Rayhan Ramadhan',
    email: 'rayhanramadan402@gmail.com',
    role: 'ADMIN',
    no_hp: '+6285776418145',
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

// Helper to construct all 58 rooms strictly based on physical specifications:
export const INITIAL_ROOMS: Room[] = [
  // Gedung A & B Lantai 1: A 01-04, B 05-08
  { id: 'rm_01', nomor: '01', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556601' },
  { id: 'rm_02', nomor: '02', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556602' },
  { id: 'rm_03', nomor: '03', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556603' },
  { id: 'rm_04', nomor: '04', block_code: 'AB', gedung: 'A', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556604' },
  { id: 'rm_05', nomor: '05', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556605' },
  { id: 'rm_06', nomor: '06', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556606' },
  { id: 'rm_07', nomor: '07', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556607' },
  { id: 'rm_08', nomor: '08', block_code: 'AB', gedung: 'B', lantai: 1, wifi_zone_id: 'AB_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556608' },

  // Gedung A & B Lantai 2: A 09-12, B 13-16
  { id: 'rm_09', nomor: '09', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556609' },
  { id: 'rm_10', nomor: '10', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556610' },
  { id: 'rm_11', nomor: '11', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556611' },
  { id: 'rm_12', nomor: '12', block_code: 'AB', gedung: 'A', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556612' },
  { id: 'rm_13', nomor: '13', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556613' },
  { id: 'rm_14', nomor: '14', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556614' },
  { id: 'rm_15', nomor: '15', block_code: 'AB', gedung: 'B', lantai: 2, wifi_zone_id: 'AB_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556615' },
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

  // Gedung C: Rumah 1 Level (25-30, 46, 47) - 28 Satpam NON-SEWA
  { id: 'rm_25', nomor: '25', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556625' },
  { id: 'rm_26', nomor: '26', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556626' },
  { id: 'rm_27', nomor: '27', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556627' },
  { id: 'rm_28', nomor: '28', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 0, status_manual: 'NON_SEWA', keterangan: 'Kamar Satpam (Fasilitas Keamanan - Non-Sewa)' },
  { id: 'rm_29', nomor: '29', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556629' },
  { id: 'rm_30', nomor: '30', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556630' },
  { id: 'rm_46', nomor: '46', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556646' },
  { id: 'rm_47', nomor: '47', block_code: 'C', lantai: null, wifi_zone_id: 'C_ALL', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556647' },

  // Gedung D: 15 kamar (31-45), 5 per lantai
  { id: 'rm_31', nomor: '31', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556631' },
  { id: 'rm_32', nomor: '32', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556632' },
  { id: 'rm_33', nomor: '33', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556633' },
  { id: 'rm_34', nomor: '34', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556634' },
  { id: 'rm_35', nomor: '35', block_code: 'D', lantai: 1, wifi_zone_id: 'D_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556635' },
  { id: 'rm_36', nomor: '36', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556636' },
  { id: 'rm_37', nomor: '37', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556637' },
  { id: 'rm_38', nomor: '38', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556638' },
  { id: 'rm_39', nomor: '39', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556639' },
  { id: 'rm_40', nomor: '40', block_code: 'D', lantai: 2, wifi_zone_id: 'D_LT2', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556640' },
  { id: 'rm_41', nomor: '41', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556641' },
  { id: 'rm_42', nomor: '42', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556642' },
  { id: 'rm_43', nomor: '43', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556643' },
  { id: 'rm_44', nomor: '44', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556644' },
  { id: 'rm_45', nomor: '45', block_code: 'D', lantai: 3, wifi_zone_id: 'D_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556645' },

  // Gedung E: 9 kamar (48-56), 3 per lantai
  { id: 'rm_48', nomor: '48', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556648' },
  { id: 'rm_49', nomor: '49', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556649' },
  { id: 'rm_50', nomor: '50', block_code: 'E', lantai: 1, wifi_zone_id: 'E_LT1', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556650' },
  { id: 'rm_51', nomor: '51', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556651' },
  { id: 'rm_52', nomor: '52', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556652' },
  { id: 'rm_53', nomor: '53', block_code: 'E', lantai: 2, wifi_zone_id: 'E_LT2', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556653' },
  { id: 'rm_54', nomor: '54', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556654' },
  { id: 'rm_55', nomor: '55', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556655' },
  { id: 'rm_56', nomor: '56', block_code: 'E', lantai: 3, wifi_zone_id: 'E_LT3', tipe: 'NON_AC', kapasitas: 2, status_manual: null, nomor_meter_listrik: '1420556656' },

  // Paviliun Suites: 57, 58 (Non-AC saat ini, kapasitas 3)
  { id: 'rm_57', nomor: '57', block_code: 'PAV', lantai: null, wifi_zone_id: 'PAV', tipe: 'NON_AC', kapasitas: 3, status_manual: null, nomor_meter_listrik: '1420556657' },
  { id: 'rm_58', nomor: '58', block_code: 'PAV', lantai: null, wifi_zone_id: 'PAV', tipe: 'NON_AC', kapasitas: 3, status_manual: null, nomor_meter_listrik: '1420556658' },
];

// Clean state of all 58 rooms for fresh production deployment
export const CLEAN_ROOMS: Room[] = INITIAL_ROOMS.map((r) => ({
  ...r,
  status_manual: r.status_manual === 'NON_SEWA' ? 'NON_SEWA' : null,
  keterangan: r.id === 'rm_28' ? 'Kamar Satpam (Fasilitas Keamanan - Non-Sewa)' : undefined,
}));

// Fresh state: Zero dummy residents
export const INITIAL_RESIDENTS: Resident[] = [];

// Fresh state: Zero dummy occupancies
export const INITIAL_OCCUPANCIES: Occupancy[] = [];

// Fresh state: Zero dummy damage tickets
export const INITIAL_DAMAGE_REPORTS: DamageReport[] = [];

// Fresh state: Zero dummy wifi reports
export const INITIAL_WIFI_REPORTS: WifiReport[] = [];

// Fresh state: Zero dummy notification logs
export const INITIAL_NOTIFICATION_LOGS: NotificationLog[] = [];

// Fresh state: Zero dummy pending approvals
export const INITIAL_PENDING_APPROVALS: PendingResidentApproval[] = [];

// WhatsApp notification recipients for Pengelola Kost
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
    nama: 'Muhammad Rayhan Ramadhan (Admin Pengelola)',
    no_whatsapp: (import.meta.env?.VITE_ADMIN_WHATSAPP || '6285776418145').replace(/\D/g, ''),
    peran: 'CADANGAN',
    aktif: true,
  },
];

export const INITIAL_WHATSAPP_RECIPIENTS: WhatsAppRecipient[] = getInitialWhatsAppRecipients();
