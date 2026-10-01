import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CLEAN_ROOMS,
  DEMO_USERS,
  INITIAL_ADMIN_USERS,
  INITIAL_DAMAGE_REPORTS,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_OCCUPANCIES,
  INITIAL_PENDING_APPROVALS,
  INITIAL_RESIDENTS,
  INITIAL_ROOMS,
  INITIAL_USERS,
  INITIAL_WHATSAPP_RECIPIENTS,
  INITIAL_WIFI_REPORTS,
  INITIAL_WIFI_ZONES,
} from '../data/initialData';
import {
  DamageReport,
  DamageReportStatus,
  DamageUrgency,
  NotificationLog,
  Occupancy,
  OccupancyType,
  PendingResidentApproval,
  Resident,
  ResidentType,
  Room,
  User,
  WhatsAppRecipient,
  WifiIssueType,
  WifiReport,
  WifiReportStatus,
  WifiZone,
} from '../types';
import { dispatchWhatsAppNotification } from '../utils/whatsapp';

interface KostContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  isAuthenticated: boolean;
  loginAsUser: (user: User) => void;
  loginWithCredentials: (identifier: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  users: User[];
  rooms: Room[];
  residents: Resident[];
  occupancies: Occupancy[];
  wifiZones: WifiZone[];
  wifiReports: WifiReport[];
  damageReports: DamageReport[];
  notificationLogs: NotificationLog[];
  whatsAppRecipients: WhatsAppRecipient[];
  pendingApprovals: PendingResidentApproval[];
  approveResident: (approvalId: string) => { success: boolean; error?: string };
  rejectResident: (approvalId: string, reason?: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;
  toast: { text: string; type?: 'success' | 'info' | 'warning' | 'error' } | null;
  showToast: (text: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  addWifiReport: (zoneId: string, jenis: WifiIssueType, deskripsi: string) => WifiReport;
  updateWifiReportStatus: (id: string, status: WifiReportStatus, catatan?: string) => void;
  supportWifiReport: (id: string) => boolean;
  addDamageReport: (report: Omit<DamageReport, 'id' | 'created_at' | 'updated_at' | 'status'>) => DamageReport;
  updateDamageReportStatus: (
    id: string,
    status: DamageReportStatus,
    data?: { catatan?: string; jadwal_perbaikan?: string; biaya?: number }
  ) => void;
  addResident: (resident: Omit<Resident, 'id'>, roomId: string, jenisHunian: 'MENGHUNI' | 'BARANG_SAJA') => { success: boolean; error?: string };
  updateResident: (id: string, resident: Partial<Resident>) => void;
  transferResidentRoom: (residentId: string, newRoomId: string) => { success: boolean; error?: string };
  checkoutResident: (residentId: string) => void;
  markRoomVacant: (roomId: string) => void;
  updateRoom: (id: string, data: Partial<Room>) => void;
  updateWhatsAppRecipients: (recipients: WhatsAppRecipient[]) => void;
  retryNotification: (logId: string) => void;
  importInitialData: (newRooms: Room[], newResidents: Resident[], newOccupancies: Occupancy[]) => void;
  resetAllData: () => void;
  clearAllDummyData: () => void;
  loadDemoData: () => void;
  registerNewResidentApplicant: (applicantData: {
    nama: string;
    email: string;
    no_hp: string;
    jenis_kelamin: 'L' | 'P';
    kampus_jurusan: string;
    target_room_id: string;
    tipe: ResidentType;
    jenis_hunian: OccupancyType;
    password?: string;
    catatan?: string;
    kendaraan?: { jenis: 'MOTOR' | 'MOBIL'; plat: string };
  }) => { success: boolean; error?: string; approvalId?: string };
  getZoneStatus: (zoneId: string) => 'NORMAL' | 'GANGGUAN';
  getRoomOccupancy: (roomId: string) => {
    room: Room;
    occupancies: Occupancy[];
    residents: Resident[];
    count: number;
    isBarangSaja: boolean;
    isFull: boolean;
    statusLabel: 'Kosong' | 'Terisi' | 'Penuh' | 'Perbaikan' | 'Non-sewa';
  };
}

const KostContext = createContext<KostContextType | undefined>(undefined);

// Deployment Mode:
// By default, system starts in 'fresh' mode (bersih & kosong untuk operasional nyata).
// If VITE_APP_MODE is set to 'demo', system will preload mock students & sample tickets.
const isDemoModeConfigured = import.meta.env.VITE_APP_MODE === 'demo';

// Storage key version v2 ensures clean deployment without stale dummy cache
const STORAGE_KEY = 'kost_isnina_state_v2';

export const KostProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_user');
    return saved ? JSON.parse(saved) : INITIAL_ADMIN_USERS[0];
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_authenticated');
    return saved === 'true';
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_users');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? DEMO_USERS : INITIAL_ADMIN_USERS;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_rooms');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_ROOMS : CLEAN_ROOMS;
  });

  const [residents, setResidents] = useState<Resident[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_residents');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_RESIDENTS : [];
  });

  const [occupancies, setOccupancies] = useState<Occupancy[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_occupancies');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_OCCUPANCIES : [];
  });

  const [wifiZones, setWifiZones] = useState<WifiZone[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_wifizones');
    return saved ? JSON.parse(saved) : INITIAL_WIFI_ZONES;
  });

  const [wifiReports, setWifiReports] = useState<WifiReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_wifireports');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_WIFI_REPORTS : [];
  });

  const [damageReports, setDamageReports] = useState<DamageReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_damagereports');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_DAMAGE_REPORTS : [];
  });

  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_notiflogs');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_NOTIFICATION_LOGS : [];
  });

  const [whatsAppRecipients, setWhatsAppRecipients] = useState<WhatsAppRecipient[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_warecipients');
    return saved ? JSON.parse(saved) : INITIAL_WHATSAPP_RECIPIENTS;
  });

  const [pendingApprovals, setPendingApprovals] = useState<PendingResidentApproval[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_pendingapprovals');
    if (saved) return JSON.parse(saved);
    return isDemoModeConfigured ? INITIAL_PENDING_APPROVALS : [];
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type?: 'success' | 'info' | 'warning' | 'error' } | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_authenticated', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_residents', JSON.stringify(residents));
  }, [residents]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_occupancies', JSON.stringify(occupancies));
  }, [occupancies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_wifizones', JSON.stringify(wifiZones));
  }, [wifiZones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_wifireports', JSON.stringify(wifiReports));
  }, [wifiReports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_damagereports', JSON.stringify(damageReports));
  }, [damageReports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_notiflogs', JSON.stringify(notificationLogs));
  }, [notificationLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_warecipients', JSON.stringify(whatsAppRecipients));
  }, [whatsAppRecipients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_pendingapprovals', JSON.stringify(pendingApprovals));
  }, [pendingApprovals]);

  const showToast = (text: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const getZoneStatus = (zoneId: string): 'NORMAL' | 'GANGGUAN' => {
    const zone = wifiZones.find((z) => z.id === zoneId);
    if (zone?.status_override) {
      return zone.status_override;
    }
    // Check if any open wifi reports (BARU, DITERIMA, DIPROSES)
    const hasOpenReport = wifiReports.some(
      (r) => r.wifi_zone_id === zoneId && ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)
    );
    return hasOpenReport ? 'GANGGUAN' : 'NORMAL';
  };

  const getRoomOccupancy = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId) || {
      id: roomId,
      nomor: '??',
      block_code: 'AB',
      lantai: 1,
      wifi_zone_id: 'AB_LT1',
      tipe: 'NON_AC',
      kapasitas: 2,
      status_manual: null,
    };

    const activeOccs = occupancies.filter((o) => o.room_id === roomId && o.tanggal_keluar === null);
    const residentList = activeOccs
      .map((o) => residents.find((res) => res.id === o.resident_id))
      .filter((res): res is Resident => Boolean(res));

    const count = activeOccs.filter((o) => o.jenis_hunian === 'MENGHUNI').length;
    const isBarangSaja = activeOccs.some((o) => o.jenis_hunian === 'BARANG_SAJA');

    let statusLabel: 'Kosong' | 'Terisi' | 'Penuh' | 'Perbaikan' | 'Non-sewa' = 'Kosong';

    if (room.status_manual === 'NON_SEWA') {
      statusLabel = 'Non-sewa';
    } else if (room.status_manual === 'PERBAIKAN') {
      statusLabel = 'Perbaikan';
    } else if (count >= room.kapasitas) {
      statusLabel = 'Penuh';
    } else if (count > 0 || isBarangSaja) {
      statusLabel = 'Terisi';
    }

    return {
      room,
      occupancies: activeOccs,
      residents: residentList,
      count,
      isBarangSaja,
      isFull: count >= room.kapasitas,
      statusLabel,
    };
  };

  const addWifiReport = (zoneId: string, jenis: WifiIssueType, deskripsi: string) => {
    const targetZone = wifiZones.find((z) => z.id === zoneId);
    const newRep: WifiReport = {
      id: `wifi_${Date.now()}`,
      wifi_zone_id: zoneId,
      reporter_id: currentUser.id,
      reporter_name: currentUser.nama,
      reporter_room: currentUser.kamar_nomor,
      jenis,
      deskripsi,
      status: 'BARU',
      dukungan_count: 0,
      pendukung_ids: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setWifiReports((prev) => [newRep, ...prev]);

    // Dispatch WhatsApp automatically
    const logs = dispatchWhatsAppNotification('WIFI', newRep, whatsAppRecipients, targetZone?.nama);
    setNotificationLogs((prev) => [...logs, ...prev]);

    showToast(`Laporan gangguan WiFi terkirim! Notifikasi WhatsApp diteruskan ke Ibu Kost.`, 'success');
    return newRep;
  };

  const updateWifiReportStatus = (id: string, status: WifiReportStatus, catatan?: string) => {
    setWifiReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const resolved_at = status === 'SELESAI' ? new Date().toISOString() : r.resolved_at;
          return {
            ...r,
            status,
            catatan: catatan !== undefined ? catatan : r.catatan,
            updated_at: new Date().toISOString(),
            resolved_at,
          };
        }
        return r;
      })
    );
    showToast(`Status laporan WiFi diperbarui menjadi ${status}`, 'info');
  };

  const supportWifiReport = (id: string) => {
    let success = false;
    setWifiReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          if (r.pendukung_ids.includes(currentUser.id)) {
            showToast('Anda sudah memberikan dukungan untuk laporan ini', 'info');
            return r;
          }
          success = true;
          return {
            ...r,
            dukungan_count: r.dukungan_count + 1,
            pendukung_ids: [...r.pendukung_ids, currentUser.id],
            updated_at: new Date().toISOString(),
          };
        }
        return r;
      })
    );
    if (success) {
      showToast('Dukungan (+1) berhasil ditambahkan untuk memperkuat laporan!', 'success');
    }
    return success;
  };

  const addDamageReport = (reportData: Omit<DamageReport, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
    const newRep: DamageReport = {
      ...reportData,
      id: `dmg_${Date.now()}`,
      status: 'BARU',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setDamageReports((prev) => [newRep, ...prev]);

    // Dispatch WhatsApp automatically
    const logs = dispatchWhatsAppNotification('KERUSAKAN', newRep, whatsAppRecipients);
    setNotificationLogs((prev) => [...logs, ...prev]);

    showToast(`Laporan kerusakan dikirim! Notifikasi otomatis terkirim ke WhatsApp Ibu Kost.`, 'success');
    return newRep;
  };

  const updateDamageReportStatus = (
    id: string,
    status: DamageReportStatus,
    data?: { catatan?: string; jadwal_perbaikan?: string; biaya?: number }
  ) => {
    setDamageReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const resolved_at = status === 'SELESAI' ? new Date().toISOString() : r.resolved_at;
          return {
            ...r,
            status,
            catatan: data?.catatan !== undefined ? data.catatan : r.catatan,
            jadwal_perbaikan: data?.jadwal_perbaikan !== undefined ? data.jadwal_perbaikan : r.jadwal_perbaikan,
            biaya: data?.biaya !== undefined ? data.biaya : r.biaya,
            updated_at: new Date().toISOString(),
            resolved_at,
          };
        }
        return r;
      })
    );
    showToast(`Status perbaikan diperbarui menjadi ${status}`, 'info');
  };

  const addResident = (
    residentData: Omit<Resident, 'id'>,
    roomId: string,
    jenisHunian: 'MENGHUNI' | 'BARANG_SAJA'
  ) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return { success: false, error: 'Kamar tidak ditemukan' };

    if (room.status_manual === 'NON_SEWA') {
      return { success: false, error: 'Kamar ini berstatus Non-sewa (kamar satpam/fasilitas), tidak bisa ditempati' };
    }

    if (room.status_manual === 'PERBAIKAN') {
      return { success: false, error: 'Kamar sedang dalam masa perbaikan teknis' };
    }

    // Check capacity
    const occInfo = getRoomOccupancy(roomId);
    if (jenisHunian === 'MENGHUNI' && occInfo.count >= room.kapasitas) {
      return {
        success: false,
        error: `Kapasitas kamar ${room.nomor} sudah penuh (Maksimal ${room.kapasitas} orang)`,
      };
    }

    // Gender check warning
    const isPutraBlock = room.block_code === 'AB';
    const isPutriBlock = ['C', 'D', 'E', 'PAV'].includes(room.block_code);

    if (isPutraBlock && residentData.jenis_kelamin === 'P') {
      showToast(`Peringatan: Penghuni Putri ditempatkan di Gedung ${room.block_code} (Khusus Putra).`, 'warning');
    } else if (isPutriBlock && residentData.jenis_kelamin === 'L') {
      showToast(`Peringatan: Penghuni Putra ditempatkan di Gedung ${room.block_code} (Khusus Putri).`, 'warning');
    }

    const newResId = `res_${Date.now()}`;
    const newResident: Resident = {
      ...residentData,
      id: newResId,
    };

    const newOcc: Occupancy = {
      id: `occ_${Date.now()}`,
      room_id: roomId,
      resident_id: newResId,
      jenis_hunian: jenisHunian,
      tanggal_masuk: new Date().toISOString().split('T')[0],
      tanggal_keluar: null,
    };

    setResidents((prev) => [...prev, newResident]);
    setOccupancies((prev) => [...prev, newOcc]);

    showToast(`Penghuni ${newResident.nama || 'Pendamping'} berhasil ditempatkan di Kamar ${room.nomor}`, 'success');
    return { success: true };
  };

  const updateResident = (id: string, updatedData: Partial<Resident>) => {
    setResidents((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedData } : r)));
    showToast('Data penghuni berhasil diperbarui', 'info');
  };

  const transferResidentRoom = (residentId: string, newRoomId: string) => {
    const room = rooms.find((r) => r.id === newRoomId);
    if (!room) return { success: false, error: 'Kamar tujuan tidak ditemukan' };

    const occInfo = getRoomOccupancy(newRoomId);
    if (occInfo.count >= room.kapasitas) {
      return { success: false, error: `Kamar tujuan ${room.nomor} sudah penuh` };
    }

    // End current active occupancy
    const now = new Date().toISOString().split('T')[0];
    setOccupancies((prev) => {
      const updated = prev.map((o) => {
        if (o.resident_id === residentId && o.tanggal_keluar === null) {
          return { ...o, tanggal_keluar: now };
        }
        return o;
      });

      // Add new occupancy
      const newOcc: Occupancy = {
        id: `occ_${Date.now()}`,
        room_id: newRoomId,
        resident_id: residentId,
        jenis_hunian: 'MENGHUNI',
        tanggal_masuk: now,
        tanggal_keluar: null,
      };

      return [...updated, newOcc];
    });

    showToast(`Penghuni berhasil dipindahkan ke Kamar ${room.nomor}`, 'success');
    return { success: true };
  };

  const checkoutResident = (residentId: string) => {
    const now = new Date().toISOString().split('T')[0];
    setOccupancies((prev) =>
      prev.map((o) => (o.resident_id === residentId && o.tanggal_keluar === null ? { ...o, tanggal_keluar: now } : o))
    );
    showToast('Checkout berhasil dicatat. Status kamar disesuaikan secara otomatis.', 'info');
  };

  const markRoomVacant = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;
    const now = new Date().toISOString().split('T')[0];

    // Checkout all active occupancies in this room
    setOccupancies((prev) =>
      prev.map((o) => (o.room_id === roomId && o.tanggal_keluar === null ? { ...o, tanggal_keluar: now } : o))
    );

    // Reset manual status if any (e.g. PERBAIKAN or NON_SEWA)
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, status_manual: null } : r))
    );

    showToast(`Kamar ${room.nomor} berhasil dikosongkan dan siap disewa!`, 'success');
  };

  const approveResident = (approvalId: string) => {
    const appr = pendingApprovals.find((a) => a.id === approvalId);
    if (!appr) return { success: false, error: 'Data pengajuan calon penghuni tidak ditemukan' };

    // Attempt to add resident to the target room
    const result = addResident(
      {
        nama: appr.nama,
        email: appr.email,
        no_hp: appr.no_hp,
        password: appr.password,
        jenis_kelamin: appr.jenis_kelamin,
        kampus_jurusan: appr.kampus_jurusan,
        tipe: appr.tipe,
        keterangan: appr.catatan,
        kendaraan: appr.kendaraan,
      },
      appr.target_room_id,
      appr.jenis_hunian
    );

    if (result.success) {
      setPendingApprovals((prev) => prev.filter((a) => a.id !== approvalId));

      // Dispatch auto notification for tenant & Ibu Kost
      const targetRoom = rooms.find((r) => r.id === appr.target_room_id);
      const newLog: NotificationLog = {
        id: `notif_${Date.now()}`,
        report_type: 'SISTEM',
        report_id: appr.id,
        recipient_nama: 'Ibu Hj. Isnina (Pemilik Kost)',
        recipient_no: '6281298765432',
        channel: 'WHATSAPP',
        pesan: `[PERSETUJUAN PENGHUNI BARU] Pendaftaran calon penghuni atas nama ${appr.nama} (${appr.kampus_jurusan}) di Kamar ${targetRoom?.nomor || appr.target_room_nomor} telah DISETUJUI oleh pengelola. Akun kamar siap digunakan.`,
        status: 'TERKIRIM',
        waktu: new Date().toISOString(),
      };
      setNotificationLogs((prev) => [newLog, ...prev]);

      showToast(`Persetujuan berhasil! ${appr.nama} kini resmi menjadi penghuni Kamar ${appr.target_room_nomor}.`, 'success');
      return { success: true };
    } else {
      showToast(result.error || 'Gagal menyetujui calon penghuni', 'error');
      return result;
    }
  };

  const registerNewResidentApplicant = (data: {
    nama: string;
    email: string;
    no_hp: string;
    jenis_kelamin: 'L' | 'P';
    kampus_jurusan: string;
    target_room_id: string;
    tipe: ResidentType;
    jenis_hunian: OccupancyType;
    password?: string;
    catatan?: string;
    kendaraan?: { jenis: 'MOTOR' | 'MOBIL'; plat: string };
  }) => {
    const targetRoom = rooms.find((r) => r.id === data.target_room_id);
    if (!targetRoom) {
      return { success: false, error: 'Kamar yang dipilih tidak valid.' };
    }

    if (targetRoom.status_manual === 'NON_SEWA') {
      return { success: false, error: 'Kamar ini tidak disewakan (kamar satpam/fasilitas pengelola).' };
    }

    if (targetRoom.status_manual === 'PERBAIKAN') {
      return { success: false, error: 'Kamar ini sedang dalam masa perbaikan dan belum dapat disewa.' };
    }

    const roomOcc = getRoomOccupancy(targetRoom.id);
    if (data.jenis_hunian === 'MENGHUNI' && roomOcc.count >= targetRoom.kapasitas) {
      return {
        success: false,
        error: `Kamar ${targetRoom.nomor} sudah penuh (kapasitas ${targetRoom.kapasitas} orang). Silakan pilih kamar lainnya.`,
      };
    }

    const newApproval: PendingResidentApproval = {
      id: `appr_${Date.now()}`,
      nama: data.nama.trim(),
      email: data.email.trim(),
      no_hp: data.no_hp.trim(),
      jenis_kelamin: data.jenis_kelamin,
      kampus_jurusan: data.kampus_jurusan.trim(),
      target_room_id: targetRoom.id,
      target_room_nomor: targetRoom.nomor,
      target_room_block: targetRoom.block_code,
      target_room_tipe: targetRoom.tipe,
      tanggal_pengajuan: new Date().toISOString(),
      tipe: data.tipe,
      jenis_hunian: data.jenis_hunian,
      catatan: data.catatan,
      kendaraan: data.kendaraan,
      password: data.password || '123456',
      status: 'PENDING',
    };

    setPendingApprovals((prev) => [newApproval, ...prev]);

    // Dispatch WhatsApp Notification to Ibu Kost
    const newLog: NotificationLog = {
      id: `notif_${Date.now()}`,
      report_type: 'SISTEM',
      report_id: newApproval.id,
      recipient_nama: 'Ibu Hj. Isnina (Pemilik Kost)',
      recipient_no: '6281298765432',
      channel: 'WHATSAPP',
      pesan: `[PENDAFTARAN PENGHUNI BARU] Calon penghuni atas nama ${data.nama} (${data.kampus_jurusan}, No WA: ${data.no_hp}) telah mengajukan permohonan sewa untuk Kamar ${targetRoom.nomor} (${targetRoom.tipe}, Gedung ${targetRoom.block_code}). Silakan tinjau dan verifikasi di Dashboard Pengelola.`,
      status: 'TERKIRIM',
      waktu: new Date().toISOString(),
    };
    setNotificationLogs((prev) => [newLog, ...prev]);

    showToast(`Pendaftaran calon penghuni berhasil dikirim! Menunggu persetujuan Ibu Kost.`, 'success');
    return { success: true, approvalId: newApproval.id };
  };

  const rejectResident = (approvalId: string, reason?: string) => {
    const appr = pendingApprovals.find((a) => a.id === approvalId);
    setPendingApprovals((prev) => prev.filter((a) => a.id !== approvalId));
    showToast(`Pengajuan calon penghuni ${appr ? appr.nama : ''} telah ditolak${reason ? `: ${reason}` : ''}.`, 'info');
  };

  const updateRoom = (id: string, data: Partial<Room>) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
    showToast('Data kamar berhasil disimpan', 'success');
  };

  const updateWhatsAppRecipients = (recipients: WhatsAppRecipient[]) => {
    setWhatsAppRecipients(recipients);
    showToast('Penerima notifikasi WhatsApp berhasil diperbarui', 'success');
  };

  const retryNotification = (logId: string) => {
    setNotificationLogs((prev) =>
      prev.map((l) => (l.id === logId ? { ...l, status: 'TERKIRIM', waktu: new Date().toISOString() } : l))
    );
    showToast('Pengiriman ulang notifikasi WhatsApp berhasil disimulasikan', 'success');
  };

  const importInitialData = (newRooms: Room[], newResidents: Resident[], newOccupancies: Occupancy[]) => {
    setRooms(newRooms);
    setResidents(newResidents);
    setOccupancies(newOccupancies);
    showToast(`Impor data awal berhasil! (${newRooms.length} kamar, ${newResidents.length} penghuni)`, 'success');
  };

  const loginAsUser = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    showToast(`Selamat datang kembali, ${user.nama}!`, 'success');
  };

  const loginWithCredentials = (identifier: string, _password?: string) => {
    const trimmed = identifier.trim().toLowerCase();
    if (!trimmed) {
      return { success: false, error: 'Silakan masukkan nomor kamar, email, atau nomor HP' };
    }

    // Check if it's a room number (e.g. "01", "1", "31", "58")
    const cleanRoomNo = trimmed.replace(/\D/g, '').padStart(2, '0');
    const matchedRoom = rooms.find((r) => r.nomor === cleanRoomNo || r.nomor === trimmed);

    if (matchedRoom) {
      const occInfo = getRoomOccupancy(matchedRoom.id);
      if (occInfo.count > 0 && occInfo.residents.length > 0) {
        const primaryRes = occInfo.residents[0];
        const existingUser = users.find((u) => u.kamar_nomor === matchedRoom.nomor);
        const userToLogin: User = existingUser || {
          id: `usr_${primaryRes.id}`,
          nama: primaryRes.nama || `Penghuni Kamar ${matchedRoom.nomor}`,
          email: primaryRes.email || `kamar${matchedRoom.nomor}@kostisnina.id`,
          role: 'PENGHUNI',
          no_hp: primaryRes.no_hp || '+62800000000',
          kamar_nomor: matchedRoom.nomor,
        };
        loginAsUser(userToLogin);
        return { success: true };
      } else {
        return {
          success: false,
          error: `Kamar ${matchedRoom.nomor} saat ini kosong / belum memiliki penghuni aktif.`,
        };
      }
    }

    // Check matching predefined users by email or phone
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === trimmed ||
        u.no_hp.replace(/\D/g, '') === trimmed.replace(/\D/g, '') ||
        u.nama.toLowerCase().includes(trimmed)
    );

    if (matchedUser) {
      loginAsUser(matchedUser);
      return { success: true };
    }

    // Check matching residents by email, phone, or name
    const matchedResident = residents.find(
      (r) =>
        r.email?.toLowerCase() === trimmed ||
        r.no_hp.replace(/\D/g, '') === trimmed.replace(/\D/g, '') ||
        r.nama.toLowerCase().includes(trimmed)
    );

    if (matchedResident) {
      if (_password && matchedResident.password && matchedResident.password !== _password) {
        return { success: false, error: 'Password atau PIN tidak cocok.' };
      }
      const activeOcc = occupancies.find(
        (o) => o.resident_id === matchedResident.id && o.tanggal_keluar === null
      );
      const room = activeOcc ? rooms.find((r) => r.id === activeOcc.room_id) : null;
      const userToLogin: User = {
        id: `usr_${matchedResident.id}`,
        nama: matchedResident.nama,
        email: matchedResident.email || `${matchedResident.id}@kostisnina.id`,
        role: 'PENGHUNI',
        no_hp: matchedResident.no_hp,
        kamar_nomor: room?.nomor,
      };
      loginAsUser(userToLogin);
      return { success: true };
    }

    // Check if there is a pending registration
    const matchedPending = pendingApprovals.find(
      (p) =>
        p.email.toLowerCase() === trimmed ||
        p.no_hp.replace(/\D/g, '') === trimmed.replace(/\D/g, '') ||
        p.nama.toLowerCase().includes(trimmed) ||
        p.target_room_nomor === cleanRoomNo
    );

    if (matchedPending) {
      return {
        success: false,
        error: `Pendaftaran atas nama ${matchedPending.nama} (Kamar ${matchedPending.target_room_nomor}) berstatus MENUNGGU PERSETUJUAN Ibu Kost. Akun akan aktif setelah diverifikasi pengelola.`,
      };
    }

    return {
      success: false,
      error: 'Akun tidak ditemukan. Masukkan nomor kamar (mis: 01, 31), nomor HP, atau daftar akun baru.',
    };
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('Anda telah keluar dari sistem Kost Isnina.', 'info');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const clearAllDummyData = () => {
    setResidents([]);
    setOccupancies([]);
    setWifiReports([]);
    setDamageReports([]);
    setNotificationLogs([]);
    setPendingApprovals([]);
    setUsers(INITIAL_ADMIN_USERS);
    // Restore physical rooms structure to clean rentable state
    setRooms(CLEAN_ROOMS);
    setWifiZones(INITIAL_WIFI_ZONES.map((z) => ({ ...z, status_override: null })));
    localStorage.setItem(STORAGE_KEY + '_residents', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_occupancies', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_wifireports', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_damagereports', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_notiflogs', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_pendingapprovals', JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY + '_users', JSON.stringify(INITIAL_ADMIN_USERS));
    localStorage.setItem(STORAGE_KEY + '_rooms', JSON.stringify(CLEAN_ROOMS));
    showToast('Mode Fresh Start Aktif: Seluruh data dummy telah dibersihkan! 58 kamar siap digunakan operasional nyata.', 'success');
  };

  const loadDemoData = () => {
    setRooms(INITIAL_ROOMS);
    setResidents(INITIAL_RESIDENTS);
    setOccupancies(INITIAL_OCCUPANCIES);
    setWifiZones(INITIAL_WIFI_ZONES);
    setWifiReports(INITIAL_WIFI_REPORTS);
    setDamageReports(INITIAL_DAMAGE_REPORTS);
    setNotificationLogs(INITIAL_NOTIFICATION_LOGS);
    setWhatsAppRecipients(INITIAL_WHATSAPP_RECIPIENTS);
    setPendingApprovals(INITIAL_PENDING_APPROVALS);
    setUsers(DEMO_USERS);
    localStorage.setItem(STORAGE_KEY + '_rooms', JSON.stringify(INITIAL_ROOMS));
    localStorage.setItem(STORAGE_KEY + '_residents', JSON.stringify(INITIAL_RESIDENTS));
    localStorage.setItem(STORAGE_KEY + '_occupancies', JSON.stringify(INITIAL_OCCUPANCIES));
    localStorage.setItem(STORAGE_KEY + '_wifireports', JSON.stringify(INITIAL_WIFI_REPORTS));
    localStorage.setItem(STORAGE_KEY + '_damagereports', JSON.stringify(INITIAL_DAMAGE_REPORTS));
    localStorage.setItem(STORAGE_KEY + '_notiflogs', JSON.stringify(INITIAL_NOTIFICATION_LOGS));
    localStorage.setItem(STORAGE_KEY + '_warecipients', JSON.stringify(INITIAL_WHATSAPP_RECIPIENTS));
    localStorage.setItem(STORAGE_KEY + '_pendingapprovals', JSON.stringify(INITIAL_PENDING_APPROVALS));
    localStorage.setItem(STORAGE_KEY + '_users', JSON.stringify(DEMO_USERS));
    showToast('Data simulasi demo (50+ mahasiswa & laporan uji coba) berhasil dimuat kembali.', 'info');
  };

  const resetAllData = () => {
    if (isDemoModeConfigured) {
      loadDemoData();
    } else {
      clearAllDummyData();
    }
    setCurrentUser(INITIAL_ADMIN_USERS[0]);
    setIsAuthenticated(false);
    showToast('Semua data Kost Isnina telah di-reset ke pengaturan awal.', 'info');
  };

  return (
    <KostContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthenticated,
        loginAsUser,
        loginWithCredentials,
        logout,
        theme,
        setTheme,
        toggleTheme,
        users,
        rooms,
        residents,
        occupancies,
        wifiZones,
        wifiReports,
        damageReports,
        notificationLogs,
        whatsAppRecipients,
        pendingApprovals,
        approveResident,
        rejectResident,
        registerNewResidentApplicant,
        activeTab,
        setActiveTab,
        selectedRoomId,
        setSelectedRoomId,
        toast,
        showToast,
        addWifiReport,
        updateWifiReportStatus,
        supportWifiReport,
        addDamageReport,
        updateDamageReportStatus,
        addResident,
        updateResident,
        transferResidentRoom,
        checkoutResident,
        markRoomVacant,
        updateRoom,
        updateWhatsAppRecipients,
        retryNotification,
        importInitialData,
        resetAllData,
        clearAllDummyData,
        loadDemoData,
        getZoneStatus,
        getRoomOccupancy,
      }}
    >
      {children}
    </KostContext.Provider>
  );
};

export const useKost = () => {
  const context = useContext(KostContext);
  if (!context) {
    throw new Error('useKost must be used within a KostProvider');
  }
  return context;
};
