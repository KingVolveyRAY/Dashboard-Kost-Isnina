import { z } from 'zod';

export const wifiStatuses = ['BARU', 'DITERIMA', 'DIPROSES', 'SELESAI', 'DITOLAK'] as const;
export const damageStatuses = ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES', 'SELESAI', 'DITOLAK'] as const;
const block = z.enum(['AB', 'C', 'D', 'E', 'PAV']);
const id = z.string().min(1).max(96);
const text = (max = 2000) => z.string().trim().min(1).max(max);
const optionalText = z.string().trim().max(2000).optional();
const roomNumber = z.string().trim().regex(/^\d{1,4}$/).transform((value) => String(Number(value)).padStart(2, '0'));
const phone = z.string().trim().max(32).transform((value) => value.replace(/\D/g, '').replace(/^0/, '62'));
const contact = phone.pipe(z.string().min(9).max(16));
const password = z.string().min(8).max(128);
const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const occupancyType = z.enum(['MENGHUNI', 'BARANG_SAJA']);
const date = z.iso.date();

const resident = z.object({
  nama: text(120),
  no_hp: phone.refine((value) => value === '' || (value.length >= 9 && value.length <= 16)),
  email: z.union([email, z.literal('')]).optional(),
  tipe: z.enum(['UTAMA', 'PENDAMPING']),
  jenis_kelamin: z.enum(['L', 'P']),
  kampus_jurusan: optionalText,
  kontak_darurat: optionalText,
  keterangan: optionalText,
  kendaraan: z.object({ jenis: z.enum(['MOTOR', 'MOBIL']), plat: text(32) }).optional(),
});

const room = z.object({
  nomor: roomNumber,
  block_code: block,
  gedung: z.enum(['A', 'B']).nullish(),
  lantai: z.number().int().min(1).max(6).nullable(),
  wifi_zone_id: id,
  tipe: z.enum(['AC', 'NON_AC']),
  kapasitas: z.number().int().min(0).max(30),
  status_manual: z.enum(['PERBAIKAN', 'NON_SEWA']).nullable(),
  nomor_meter_listrik: z.union([z.string().regex(/^\d{11,12}$/), z.literal(''), z.null()]).optional(),
  keterangan: optionalText,
  fasilitas: z.array(text(250)).max(50).optional(),
  harga_sewa: z.number().finite().nonnegative().optional(),
});

const occupant = z.object({
  id,
  room_id: id,
  resident_id: id,
  jenis_hunian: occupancyType,
  tanggal_masuk: date,
  tanggal_keluar: date.nullable(),
});

const recipient = z.object({
  id, nama: text(120), no_whatsapp: contact, peran: z.enum(['UTAMA', 'CADANGAN']), aktif: z.boolean(),
});

export const loginSchema = z.object({ identifier: text(254), password: z.string().min(1).max(128) });
export const lookupSchema = z.object({ id: z.uuid(), phone: contact });

export const commandSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('wifi.create'), zoneId: id, kind: z.enum(['TIDAK_ADA_KONEKSI', 'LAMBAT', 'PUTUS_PUTUS', 'LAINNYA']), description: text() }),
  z.object({ type: z.literal('wifi.support'), id }),
  z.object({ type: z.literal('wifi.status'), id, status: z.enum(wifiStatuses), note: optionalText, expected: z.string().optional() }),
  z.object({
    type: z.literal('damage.create'),
    report: z.object({
      lokasi_tipe: z.enum(['KAMAR', 'AREA_BERSAMA']),
      room_id: id.optional(),
      block_code: block,
      lokasi_detail: text(200),
      kategori: text(120),
      deskripsi: text(),
      urgensi: z.enum(['RENDAH', 'SEDANG', 'TINGGI']),
    }),
  }),
  z.object({
    type: z.literal('damage.status'), id, status: z.enum(damageStatuses), expected: z.string().optional(),
    values: z.object({
      catatan: optionalText,
      jadwal_perbaikan: z.union([date, z.iso.datetime({ local: true }), z.literal('')]).optional(),
      biaya: z.number().nonnegative().max(1e10).nullable().optional(),
    }).optional(),
  }),
  z.object({
    type: z.literal('resident.add'), resident, roomId: id, occupancy: occupancyType,
  }),
  z.object({ type: z.literal('resident.update'), id, values: resident.partial() }),
  z.object({ type: z.literal('resident.move'), id, roomId: id }),
  z.object({ type: z.literal('resident.checkout'), id }),
  z.object({ type: z.literal('room.vacate'), id }),
  z.object({ type: z.literal('room.save'), id, values: room.partial() }),
  z.object({ type: z.literal('recipients.save'), recipients: z.array(recipient).max(20) }),
  z.object({
    type: z.literal('application.create'),
    data: resident.extend({ email, no_hp: contact, password, target_room_id: id, jenis_hunian: occupancyType, catatan: optionalText }),
  }),
  z.object({ type: z.literal('application.approve'), id }),
  z.object({ type: z.literal('application.reject'), id, reason: optionalText }),
  z.object({
    type: z.literal('data.import'),
    rooms: z.array(room.extend({ id })).min(1).max(500),
    residents: z.array(resident.extend({ id })).max(1000),
    occupancies: z.array(occupant).max(1000),
  }),
]);

export const mutationSchema = z.object({ requestId: z.uuid(), command: commandSchema });

export type Command = z.input<typeof commandSchema>;
export type ParsedCommand = z.output<typeof commandSchema>;
