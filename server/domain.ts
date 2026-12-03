import { randomUUID } from 'node:crypto';
import type { DamageReport, NotificationLog, Occupancy, Resident, Room, User, WifiReport } from '../src/types/index.ts';
import type { Snapshot } from '../src/types/sync.ts';
import { formatWhatsAppMessage } from '../src/utils/whatsapp.ts';
import { hashPassword } from './auth.ts';
import type { ParsedCommand } from './commands.ts';
import type { Store, StoredState } from './store.ts';

export class RequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function requireFound<T>(value: T | undefined, message: string): T {
  if (!value) throw new RequestError(404, message);
  return value;
}

function ensure(condition: unknown, message: string, status = 409): asserts condition {
  if (!condition) throw new RequestError(status, message);
}

function isManager(user: User | null) {
  return user?.role === 'ADMIN' || user?.role === 'PEMILIK';
}

function requireManager(user: User | null) {
  ensure(isManager(user), 'Aksi ini hanya tersedia untuk pengelola.', 403);
}

function openReport(status: WifiReport['status'] | DamageReport['status']) {
  return status !== 'SELESAI' && status !== 'DITOLAK';
}

function activeRoom(state: StoredState, user: User | null) {
  if (user?.role !== 'PENGHUNI') return undefined;
  const ids = new Set(state.data.residents.filter((resident) => resident.user_id === user.id).map((resident) => resident.id));
  const occupancy = state.data.occupancies.find((item) => ids.has(item.resident_id) && item.tanggal_keluar === null && item.jenis_hunian === 'MENGHUNI');
  return occupancy && state.data.rooms.find((room) => room.id === occupancy.room_id);
}

function roomOccupancy(state: StoredState, roomId: string) {
  return state.data.occupancies.filter((item) => item.room_id === roomId && item.tanggal_keluar === null && item.jenis_hunian === 'MENGHUNI').length;
}

function checkPlacement(state: StoredState, room: Room, occupancy: Occupancy['jenis_hunian'], gender: Resident['jenis_kelamin']) {
  ensure(!room.status_manual, 'Kamar ini sedang diperbaiki atau tidak disewakan.');
  ensure((room.block_code === 'AB') === (gender === 'L'), 'Pilihan gedung tidak sesuai dengan penempatan penghuni.');
  if (occupancy === 'MENGHUNI') ensure(roomOccupancy(state, room.id) < room.kapasitas, 'Kapasitas kamar sudah penuh.');
}

function jakartaDate(now: Date) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', dateStyle: 'short' }).format(now);
}

function placeResident(state: StoredState, resident: Omit<Resident, 'id'>, room: Room, occupancy: Occupancy['jenis_hunian'], now: Date, startDate = jakartaDate(now)) {
  checkPlacement(state, room, occupancy, resident.jenis_kelamin);
  const person = { ...resident, id: randomUUID() };
  state.data.residents.push(person);
  state.data.occupancies.push({
    id: randomUUID(), room_id: room.id, resident_id: person.id,
    jenis_hunian: occupancy, tanggal_masuk: startDate, tanggal_keluar: null,
  });
  return person;
}

function queueWhatsApp(
  state: StoredState,
  type: NotificationLog['report_type'],
  recordId: string,
  message: string,
  now: Date
) {
  const logs: NotificationLog[] = state.data.whatsAppRecipients.filter((recipient) => recipient.aktif).map((recipient) => ({
    id: randomUUID(), report_type: type, report_id: recordId,
    recipient_nama: recipient.nama, recipient_no: recipient.no_whatsapp,
    channel: 'WHATSAPP', pesan: message, status: 'ANTRI', waktu: now.toISOString(),
  }));
  state.data.notificationLogs.unshift(...logs);
}

function checkRoom(state: StoredState, room: Room) {
  const zone = state.data.wifiZones.find((item) => item.id === room.wifi_zone_id);
  ensure(zone && zone.block_code === room.block_code && zone.lantai === room.lantai, 'Zona WiFi harus sesuai dengan gedung dan lantai.');
  ensure(room.kapasitas > 0 || room.status_manual === 'NON_SEWA', 'Kapasitas kamar sewa minimal satu orang.');
  ensure(!room.nomor_meter_listrik || /^\d{11,12}$/.test(room.nomor_meter_listrik), 'Nomor meter listrik harus terdiri dari 11–12 digit.');
}

function importRooms(state: StoredState, command: Extract<ParsedCommand, { type: 'data.import' }>, now: Date) {
  const data = state.data;
  const roomIds = new Map<string, string>();
  const seen = new Set<string>();
  for (const entry of command.rooms) {
    ensure(!seen.has(entry.nomor) && !roomIds.has(entry.id), 'Impor memiliki nomor kamar ganda.');
    seen.add(entry.nomor);
    const existing = data.rooms.find((room) => room.nomor === entry.nomor);
    const next: Room = {
      ...existing, ...entry, id: existing?.id ?? randomUUID(),
      nomor_meter_listrik: entry.nomor_meter_listrik ?? existing?.nomor_meter_listrik,
    };
    checkRoom(state, next);
    if (existing) {
      ensure(roomOccupancy(state, existing.id) <= next.kapasitas, 'Kapasitas impor lebih kecil dari jumlah penghuni aktif.');
      ensure(next.status_manual !== 'NON_SEWA' || !data.occupancies.some((item) => item.room_id === existing.id && item.tanggal_keluar === null), 'Kamar dengan penghuni aktif tidak dapat ditetapkan sebagai non-sewa.');
      Object.assign(existing, next);
    } else {
      data.rooms.push(next);
    }
    roomIds.set(entry.id, next.id);
  }

  const residents = new Map(command.residents.map((resident) => [resident.id, resident]));
  ensure(residents.size === command.residents.length, 'Impor memiliki ID penghuni ganda.');
  const imported = new Set<string>();
  for (const item of command.occupancies) {
    const source = requireFound(residents.get(item.resident_id), 'Penghuni impor tidak ditemukan.');
    const room = requireFound(data.rooms.find((entry) => entry.id === roomIds.get(item.room_id)), 'Kamar impor tidak ditemukan.');
    ensure(!item.tanggal_keluar && !imported.has(item.resident_id), 'CSV hanya mendukung satu penempatan aktif per penghuni.');
    imported.add(item.resident_id);
    const { id: sourceId, ...details } = source;
    const active = data.occupancies.filter((entry) => entry.room_id === room.id && entry.tanggal_keluar === null);
    const matches = (resident: Resident) =>
      resident.nama.trim().toLowerCase() === details.nama.toLowerCase() || Boolean(details.email && resident.email === details.email);
    if (active.some((entry) => data.residents.some((resident) => resident.id === entry.resident_id && matches(resident)))) continue;
    placeResident(state, details, room, item.jenis_hunian, now, item.tanggal_masuk);
  }
}

export function applyCommand(state: StoredState, command: ParsedCommand, user: User | null, now: Date, siteUrl: string) {
  const data = state.data;
  const stamp = now.toISOString();
  const findRoom = (id: string) => requireFound(data.rooms.find((room) => room.id === id), 'Kamar tidak ditemukan.');
  const assignedRoom = activeRoom(state, user);
  if (command.type !== 'application.create') ensure(user, 'Silakan masuk untuk melanjutkan.', 401);

  switch (command.type) {
    case 'wifi.create': {
      ensure(user, 'Silakan masuk untuk melanjutkan.', 401);
      const zone = requireFound(data.wifiZones.find((item) => item.id === command.zoneId), 'Zona WiFi tidak ditemukan.');
      ensure(isManager(user) || assignedRoom?.wifi_zone_id === zone.id, 'Anda hanya dapat melaporkan zona kamar sendiri.', 403);
      ensure(!data.wifiReports.some((item) => item.wifi_zone_id === zone.id && openReport(item.status)), 'Sudah ada laporan aktif di zona ini. Gunakan dukungan +1.');
      const report: WifiReport = {
        id: randomUUID(), wifi_zone_id: zone.id, jenis: command.kind, deskripsi: command.description,
        reporter_id: user.id, reporter_name: user.nama, reporter_room: assignedRoom?.nomor,
        status: 'BARU', dukungan_count: 0, pendukung_ids: [], created_at: stamp, updated_at: stamp,
      };
      data.wifiReports.unshift(report);
      queueWhatsApp(state, 'WIFI', report.id, formatWhatsAppMessage('WIFI', report, zone.nama, siteUrl), now);
      break;
    }
    case 'wifi.support': {
      ensure(user, 'Silakan masuk untuk melanjutkan.', 401);
      const report = requireFound(data.wifiReports.find((item) => item.id === command.id), 'Laporan WiFi tidak ditemukan.');
      ensure(isManager(user) || assignedRoom?.wifi_zone_id === report.wifi_zone_id, 'Anda hanya dapat mendukung laporan di zona sendiri.', 403);
      ensure(openReport(report.status), 'Laporan ini sudah ditutup.');
      ensure(report.reporter_id !== user.id, 'Laporan Anda sudah tercatat tanpa dukungan tambahan.');
      ensure(!report.pendukung_ids.includes(user.id), 'Anda sudah mendukung laporan ini.');
      report.pendukung_ids.push(user.id);
      report.dukungan_count = report.pendukung_ids.length;
      break;
    }
    case 'wifi.status': {
      requireManager(user);
      const report = requireFound(data.wifiReports.find((item) => item.id === command.id), 'Laporan WiFi tidak ditemukan.');
      ensure(!command.expected || report.updated_at === command.expected, 'Laporan berubah sejak dibuka. Buka kembali sebelum menyimpan.');
      ensure(!openReport(command.status) || !data.wifiReports.some((item) => item.id !== report.id && item.wifi_zone_id === report.wifi_zone_id && openReport(item.status)), 'Zona ini sudah memiliki laporan aktif lain.');
      report.status = command.status;
      if (command.note !== undefined) report.catatan = command.note || undefined;
      report.updated_at = new Date(Math.max(now.getTime(), Date.parse(report.updated_at) + 1)).toISOString();
      report.resolved_at = command.status === 'SELESAI' ? report.resolved_at || stamp : undefined;
      break;
    }
    case 'damage.create': {
      ensure(user, 'Silakan masuk untuk melanjutkan.', 401);
      const input = command.report;
      const room = input.lokasi_tipe === 'KAMAR' ? findRoom(input.room_id ?? '') : undefined;
      ensure(isManager(user) || assignedRoom, 'Akun belum memiliki penempatan kamar aktif.', 403);
      ensure(isManager(user) || (room ? room.id === assignedRoom?.id : input.block_code === assignedRoom?.block_code), 'Laporkan kendala dari kamar atau gedung Anda.', 403);
      ensure(!data.damageReports.some((entry) => entry.reporter_id === user.id && openReport(entry.status) &&
        entry.lokasi_tipe === input.lokasi_tipe && entry.block_code === (room?.block_code ?? input.block_code) &&
        entry.room_id === room?.id && entry.deskripsi === input.deskripsi && entry.kategori === input.kategori &&
        entry.lokasi_detail === input.lokasi_detail), 'Laporan yang sama masih dalam penanganan.');
      const report: DamageReport = {
        ...input, room_id: room?.id, room_nomor: room?.nomor, block_code: room?.block_code ?? input.block_code,
        id: randomUUID(), reporter_id: user.id, reporter_name: user.nama, reporter_room: assignedRoom?.nomor,
        status: 'BARU', created_at: stamp, updated_at: stamp,
      };
      data.damageReports.unshift(report);
      queueWhatsApp(state, 'KERUSAKAN', report.id, formatWhatsAppMessage('KERUSAKAN', report, undefined, siteUrl), now);
      break;
    }
    case 'damage.status': {
      requireManager(user);
      const report = requireFound(data.damageReports.find((item) => item.id === command.id), 'Laporan kerusakan tidak ditemukan.');
      ensure(!command.expected || report.updated_at === command.expected, 'Laporan berubah sejak dibuka. Buka kembali sebelum menyimpan.');
      const fields = command.values;
      const date = fields?.jadwal_perbaikan ?? report.jadwal_perbaikan;
      ensure(command.status !== 'DIJADWALKAN' || date, 'Isi tanggal perbaikan untuk menjadwalkan laporan.');
      if (fields?.catatan !== undefined) report.catatan = fields.catatan || undefined;
      if (fields?.jadwal_perbaikan !== undefined) report.jadwal_perbaikan = fields.jadwal_perbaikan || undefined;
      if (fields?.biaya !== undefined) report.biaya = fields.biaya ?? undefined;
      report.status = command.status;
      report.updated_at = new Date(Math.max(now.getTime(), Date.parse(report.updated_at) + 1)).toISOString();
      report.resolved_at = command.status === 'SELESAI' ? report.resolved_at || stamp : undefined;
      break;
    }
    case 'application.create': {
      const { target_room_id, password, jenis_hunian, catatan, ...profile } = command.data;
      const room = findRoom(target_room_id);
      checkPlacement(state, room, jenis_hunian, profile.jenis_kelamin);
      ensure(!data.users.some((item) => item.email === profile.email) &&
        !data.pendingApprovals.some((item) => item.email === profile.email && item.status === 'PENDING'),
      'Alamat email ini sudah memiliki akun atau pengajuan aktif.');
      const id = randomUUID();
      state.passwords[id] = hashPassword(password);
      data.pendingApprovals.unshift({
        ...profile, kampus_jurusan: profile.kampus_jurusan || '', id, target_room_id, jenis_hunian, catatan, target_room_nomor: room.nomor,
        target_room_block: room.block_code, target_room_tipe: room.tipe, tanggal_pengajuan: stamp, status: 'PENDING',
      });
      queueWhatsApp(state, 'SISTEM', id, 'Pengajuan sewa baru untuk Kamar ' + room.nomor + '. Tinjau di dashboard: ' + siteUrl, now);
      return { applicationId: id };
    }
    case 'application.approve':
    case 'application.reject': {
      requireManager(user);
      const application = requireFound(data.pendingApprovals.find((item) => item.id === command.id), 'Pengajuan tidak ditemukan.');
      ensure(application.status === 'PENDING', 'Pengajuan ini sudah ditinjau.');
      if (command.type === 'application.reject') {
        application.status = 'DITOLAK';
        application.alasan_penolakan = command.reason;
        delete state.passwords[application.id];
        break;
      }
      ensure(!data.users.some((item) => item.email === application.email), 'Alamat email sudah memiliki akun.');
      const room = findRoom(application.target_room_id);
      const { nama, email, no_hp, kendaraan, tipe, jenis_kelamin, kampus_jurusan } = application;
      placeResident(state, { user_id: application.id, nama, email, no_hp, kendaraan, tipe, jenis_kelamin, kampus_jurusan, keterangan: application.catatan }, room, application.jenis_hunian, now);
      data.users.push({ id: application.id, nama, email, no_hp, role: 'PENGHUNI', created_at: stamp });
      application.status = 'DISETUJUI';
      queueWhatsApp(state, 'SISTEM', application.id, 'Pengajuan Kamar ' + room.nomor + ' disetujui. Ringkasan: ' + siteUrl, now);
      break;
    }
    case 'resident.add': {
      requireManager(user);
      const room = findRoom(command.roomId);
      const profile = command.resident;
      const existing = data.users.find((item) => item.email === profile.email);
      ensure(!existing || (existing.role === 'PENGHUNI' && !activeRoom(state, existing)), 'Akun ini sudah memiliki penempatan aktif.');
      placeResident(state, { ...profile, user_id: existing?.id }, room, command.occupancy, now);
      break;
    }
    case 'resident.update': {
      requireManager(user);
      const resident = requireFound(data.residents.find((item) => item.id === command.id), 'Penghuni tidak ditemukan.');
      const account = data.users.find((item) => item.id === resident.user_id);
      if (account) {
        if (command.values.email !== undefined) {
          ensure(command.values.email && !data.users.some((item) => item.id !== account.id && item.email === command.values.email), 'Email akun harus unik dan valid.');
          account.email = command.values.email;
        }
        if (command.values.nama !== undefined) account.nama = command.values.nama;
        if (command.values.no_hp !== undefined) account.no_hp = command.values.no_hp;
      }
      Object.assign(resident, command.values);
      break;
    }
    case 'resident.move':
    case 'resident.checkout': {
      requireManager(user);
      const resident = requireFound(data.residents.find((item) => item.id === command.id), 'Penghuni tidak ditemukan.');
      const current = requireFound(data.occupancies.find((item) => item.resident_id === resident.id && item.tanggal_keluar === null), 'Penempatan aktif tidak ditemukan.');
      if (command.type === 'resident.move') {
        const room = findRoom(command.roomId);
        ensure(current.room_id !== room.id, 'Penghuni sudah menempati kamar ini.');
        checkPlacement(state, room, current.jenis_hunian, resident.jenis_kelamin);
        data.occupancies.push({
          id: randomUUID(), resident_id: resident.id, room_id: room.id,
          jenis_hunian: current.jenis_hunian, tanggal_masuk: jakartaDate(now), tanggal_keluar: null,
        });
      }
      current.tanggal_keluar = jakartaDate(now);
      break;
    }
    case 'room.vacate': {
      requireManager(user);
      const room = findRoom(command.id);
      ensure(room.status_manual !== 'NON_SEWA', 'Kamar non-sewa tidak dapat dikosongkan.');
      data.occupancies.forEach((item) => {
        if (item.room_id === room.id && item.tanggal_keluar === null) item.tanggal_keluar = jakartaDate(now);
      });
      break;
    }
    case 'room.save': {
      const old = data.rooms.find((room) => room.id === command.id);
      if (!isManager(user)) {
        ensure(assignedRoom?.id === command.id && Object.keys(command.values).every((key) => key === 'nomor_meter_listrik'), 'Hanya nomor meter kamar sendiri yang dapat diubah.', 403);
      }
      const next = { ...old, ...command.values, id: command.id } as Room;
      ensure(next.nomor && next.tipe && next.status_manual !== undefined, 'Lengkapi detail kamar.');
      next.nomor_meter_listrik = next.nomor_meter_listrik || undefined;
      checkRoom(state, next);
      ensure(!data.rooms.some((room) => room.id !== next.id && room.nomor === next.nomor), 'Nomor kamar sudah terdaftar.');
      ensure(roomOccupancy(state, next.id) <= next.kapasitas, 'Kapasitas baru lebih kecil dari jumlah penghuni aktif.');
      ensure(next.status_manual !== 'NON_SEWA' || !data.occupancies.some((item) => item.room_id === next.id && item.tanggal_keluar === null), 'Kamar dengan penghuni aktif tidak dapat dijadikan non-sewa.');
      if (old) Object.assign(old, next);
      else data.rooms.push(next);
      break;
    }
    case 'recipients.save':
      requireManager(user);
      ensure(new Set(command.recipients.map((item) => item.id)).size === command.recipients.length, 'Penerima duplikat.');
      data.whatsAppRecipients = command.recipients;
      break;
    case 'data.import':
      requireManager(user);
      importRooms(state, command, now);
      break;
  }
  return {};
}

export function snapshot(state: StoredState, user: User | null, storage: Store['storage']): Snapshot {
  const manager = isManager(user);
  const assigned = activeRoom(state, user);
  const displayUser = user ? { ...user, kamar_nomor: assigned?.nomor } : null;
  const data = state.data;
  const occupiedSeats = Object.fromEntries(data.rooms.map((room) => [room.id, roomOccupancy(state, room.id)]));
  const residentIds = new Set(data.residents.filter((item) => user && item.user_id === user.id).map((item) => item.id));
  const residents = manager ? data.residents : data.residents.filter((item) => residentIds.has(item.id));
  const occupancies = manager ? data.occupancies : data.occupancies.filter((item) => residentIds.has(item.resident_id));
  const rooms = manager ? data.rooms : data.rooms.map((room) => ({
    ...room, nomor_meter_listrik: assigned?.id === room.id ? room.nomor_meter_listrik : undefined,
  }));
  return {
    revision: state.revision, user: displayUser, storage, occupiedSeats,
    data: {
      rooms,
      users: manager ? data.users.map((account) => ({
        ...account, kamar_nomor: activeRoom(state, account)?.nomor,
      })) : displayUser ? [displayUser] : [],
      residents, occupancies,
      wifiZones: data.wifiZones.map((zone) => ({
        ...zone,
        status_override: data.wifiReports.some((item) => item.wifi_zone_id === zone.id && openReport(item.status))
          ? 'GANGGUAN' : zone.status_override,
      })),
      wifiReports: manager ? data.wifiReports : user ? data.wifiReports
        .filter((item) => item.reporter_id === user.id || item.wifi_zone_id === assigned?.wifi_zone_id)
        .map((item) => ({
          ...item, reporter_id: item.reporter_id === user.id ? user.id : '',
          reporter_name: item.reporter_id === user.id ? item.reporter_name : 'Penghuni satu zona',
          reporter_room: item.reporter_id === user.id ? item.reporter_room : undefined,
          pendukung_ids: item.pendukung_ids.includes(user.id) ? [user.id] : [],
        })) : [],
      damageReports: manager ? data.damageReports : user ? data.damageReports.filter((item) => item.reporter_id === user.id) : [],
      notificationLogs: manager ? data.notificationLogs : [],
      whatsAppRecipients: manager ? data.whatsAppRecipients : user ? data.whatsAppRecipients.filter((item) => item.aktif && item.peran === 'UTAMA') : [],
      pendingApprovals: manager ? data.pendingApprovals.filter((item) => item.status === 'PENDING') : [],
    },
  };
}
