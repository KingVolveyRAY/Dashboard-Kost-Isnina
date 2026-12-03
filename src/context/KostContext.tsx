import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Command } from '../../server/commands';
import type { ApplicationStatus, KostData, Outcome, Snapshot } from '../types/sync';
import type {
  DamageReport, DamageReportStatus, Occupancy, OccupancyType, Resident, ResidentType,
  Room, User, WhatsAppRecipient, WifiIssueType, WifiReportStatus,
} from '../types';

type ToastType = 'success' | 'info' | 'warning' | 'error';
type ApplicantData = {
  nama: string; email: string; no_hp: string; jenis_kelamin: 'L' | 'P';
  kampus_jurusan: string; target_room_id: string; tipe: ResidentType; jenis_hunian: OccupancyType;
  password: string; catatan?: string; kendaraan?: Resident['kendaraan'];
};

const empty: KostData = {
  users: [], rooms: [], residents: [], occupancies: [], wifiZones: [], wifiReports: [],
  damageReports: [], notificationLogs: [], whatsAppRecipients: [], pendingApprovals: [],
};

const guest: User = { id: '', nama: '', email: '', no_hp: '', role: 'PENGHUNI' };
const managerTabs = ['rooms', 'residents', 'settings', 'import'];
const endpoint = '/api/kost';

type ApiResponse = { snapshot?: Snapshot; applicationId?: string; application?: ApplicationStatus };

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function api(data?: object): Promise<ApiResponse> {
  const response = await fetch(endpoint, {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    ...(data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new ApiError(result?.error || 'Server tidak dapat dihubungi. Coba lagi.', response.status);
  }
  return result;
}

function requireSnapshot(result: ApiResponse): Snapshot {
  if (!result.snapshot) throw new ApiError('Server belum mengirim data terbaru.', 503);
  return result.snapshot;
}

function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Koneksi terputus. Periksa jaringan dan coba lagi.';
}

interface ReportRoute { tab: 'wifi' | 'damage'; id?: string; roomNumber?: string }

function readReportLink(): ReportRoute | null {
  const room = window.location.pathname.match(/^\/lapor\/kamar\/(\d{2,4})\/?$/);
  if (room) return { tab: 'damage', roomNumber: room[1] };
  const match = window.location.pathname.match(/^\/laporan\/(wifi|kerusakan)\/([A-Za-z0-9_-]+)\/?$/);
  return match ? { tab: match[1] === 'wifi' ? 'wifi' : 'damage', id: match[2] } : null;
}

function useKostState() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [syncError, setSyncError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => localStorage.getItem('kost_isnina_state_v3_theme') === 'light' ? 'light' : 'dark');
  const [route, setRoute] = useState(readReportLink);
  const [activeTab, setTab] = useState(() => route?.tab || 'dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type: ToastType } | null>(null);
  const operation = useRef(false);
  const generation = useRef(0);
  const refreshInFlight = useRef(false);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((text: string, type: ToastType = 'info') => {
    clearTimeout(toastTimeout.current);
    setToast({ text, type });
    toastTimeout.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => () => clearTimeout(toastTimeout.current), []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('kost_isnina_state_v3_theme', theme);
  }, [theme]);

  const refresh = useCallback(async () => {
    if (refreshInFlight.current || operation.current) return;
    refreshInFlight.current = true;
    const current = generation.current;
    try {
      const next = requireSnapshot(await api());
      if (generation.current !== current || operation.current) return;
      setSnapshot((previous) => {
        if (previous && previous.user?.id === next.user?.id && previous.revision >= next.revision && previous.storage === next.storage) return previous;
        return next;
      });
      setSyncError('');
    } catch (error) {
      if (generation.current === current) setSyncError(errorMessage(error));
    } finally {
      refreshInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, 4000);
    const visible = () => { if (!document.hidden) void refresh(); };
    const routeChanged = () => {
      const next = readReportLink();
      setRoute(next);
      setTab(next?.tab || 'dashboard');
    };
    window.addEventListener('focus', refresh);
    window.addEventListener('popstate', routeChanged);
    document.addEventListener('visibilitychange', visible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('popstate', routeChanged);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [refresh]);

  const data = snapshot?.data ?? empty;
  const currentUser = snapshot?.user ?? guest;
  const isAuthenticated = Boolean(snapshot?.user);
  const manager = currentUser.role !== 'PENGHUNI';

  function setActiveTab(tab: string) {
    if (!manager && (managerTabs.includes(tab) || tab === 'registered-users')) return;
    if (tab === 'registered-users' && currentUser.role !== 'ADMIN') return;
    if (route) history.replaceState(null, '', '/');
    setRoute(null);
    setTab(tab);
  }

  function openReport(type: 'WIFI' | 'KERUSAKAN', id: string) {
    const tab = type === 'WIFI' ? 'wifi' : 'damage';
    history.pushState(null, '', '/laporan/' + (type === 'WIFI' ? 'wifi/' : 'kerusakan/') + encodeURIComponent(id));
    setRoute({ tab, id });
    setTab(tab);
  }

  async function loginWithCredentials(identifier: string, password: string): Promise<Outcome> {
    if (operation.current) return { success: false, error: 'Tunggu permintaan sebelumnya.' };
    operation.current = true;
    generation.current++;
    setIsSaving(true);
    try {
      const result = await api({ op: 'login', identifier, password });
      setSnapshot(requireSnapshot(result));
      setSyncError('');
      setTab(route?.tab || 'dashboard');
      setSelectedRoomId(null);
      return { success: true };
    } catch (error) {
      return { success: false, error: errorMessage(error) };
    } finally {
      operation.current = false;
      setIsSaving(false);
    }
  }

  async function logout() {
    if (operation.current) return;
    operation.current = true;
    generation.current++;
    setIsSaving(true);
    try {
      await api({ op: 'logout' });
      setSnapshot(null);
      setSelectedRoomId(null);
      setRoute(null);
      setTab('dashboard');
      history.replaceState(null, '', '/');
      setToast(null);
    } catch (error) {
      showToast(errorMessage(error), 'error');
    } finally {
      operation.current = false;
      setIsSaving(false);
      void refresh();
    }
  }

  async function mutate(command: Command, message: string): Promise<Outcome> {
    if (operation.current) return { success: false, error: 'Tunggu permintaan sebelumnya.' };
    operation.current = true;
    generation.current++;
    setIsSaving(true);
    const request = { op: 'mutate', requestId: crypto.randomUUID(), command };
    try {
      // Reuse the operation ID if the response is lost after the database committed.
      const result = await api(request).catch((error) => {
        if (error instanceof ApiError) throw error;
        return api(request);
      });
      setSnapshot(requireSnapshot(result));
      setSyncError('');
      showToast(message, 'success');
      return { success: true, applicationId: result.applicationId };
    } catch (error) {
      const message = errorMessage(error);
      showToast(message, 'error');
      if (error instanceof ApiError && error.status === 401) setSnapshot(null);
      return { success: false, error: message };
    } finally {
      operation.current = false;
      setIsSaving(false);
      void refresh();
    }
  }

  async function lookupApplication(id: string, phone: string): Promise<ApplicationStatus> {
    const { application } = await api({ op: 'lookup', id, phone });
    if (!application) throw new ApiError('Status pengajuan belum tersedia.', 503);
    return application;
  }

  async function testEmail(): Promise<Outcome> {
    try {
      await api({ op: 'testEmail' });
      showToast('Brevo menerima permintaan email uji.', 'success');
      return { success: true };
    } catch (error) {
      const message = errorMessage(error);
      showToast(message, 'error');
      return { success: false, error: message };
    }
  }

  function getRoomOccupancy(roomId: string) {
    const room = data.rooms.find((entry) => entry.id === roomId);
    const occupancies = data.occupancies.filter((item) => item.room_id === roomId && item.tanggal_keluar === null);
    const residents = occupancies.map((item) => data.residents.find((resident) => resident.id === item.resident_id)).filter((resident): resident is Resident => Boolean(resident));
    const count = snapshot?.occupiedSeats[roomId] ?? 0;
    const isBarangSaja = occupancies.some((item) => item.jenis_hunian === 'BARANG_SAJA');
    const isFull = Boolean(room?.kapasitas && count >= room.kapasitas);
    const statusLabel = room?.status_manual === 'NON_SEWA' ? 'Non-sewa' :
      room?.status_manual === 'PERBAIKAN' ? 'Perbaikan' : isFull ? 'Penuh' : count || isBarangSaja ? 'Terisi' : 'Kosong';
    return { room, occupancies, residents, count, isBarangSaja, isFull, statusLabel };
  }

  function getZoneStatus(zoneId: string) {
    const active = data.wifiReports.some((report) =>
      report.wifi_zone_id === zoneId && report.status !== 'SELESAI' && report.status !== 'DITOLAK'
    );
    return active ? 'GANGGUAN' : data.wifiZones.find((zone) => zone.id === zoneId)?.status_override || 'NORMAL';
  }

  return {
    ...data, currentUser, isAuthenticated, storage: snapshot?.storage, syncError, isSaving, refresh,
    activeTab: !manager && managerTabs.concat('registered-users').includes(activeTab) ? 'dashboard' : activeTab,
    setActiveTab, selectedRoomId, setSelectedRoomId, openReport, reportLink: route,
    theme, setTheme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    showToast, toast, loginWithCredentials, logout, lookupApplication, testEmail,
    getRoomOccupancy, getZoneStatus,
    addWifiReport: (zoneId: string, kind: WifiIssueType, description: string) =>
      mutate({ type: 'wifi.create', zoneId, kind, description }, 'Laporan WiFi tersimpan.'),
    updateWifiReportStatus: (id: string, status: WifiReportStatus, note?: string, expected?: string) =>
      mutate({ type: 'wifi.status', id, status, note, expected }, 'Status laporan WiFi diperbarui.'),
    supportWifiReport: (id: string) => mutate({ type: 'wifi.support', id }, 'Dukungan berhasil ditambahkan.'),
    addDamageReport: (report: Omit<DamageReport, 'id' | 'created_at' | 'updated_at' | 'status'>) =>
      mutate({ type: 'damage.create', report }, 'Laporan kerusakan tersimpan.'),
    updateDamageReportStatus: (id: string, status: DamageReportStatus,
      values?: { catatan?: string; jadwal_perbaikan?: string; biaya?: number | null }, expected?: string) =>
      mutate({ type: 'damage.status', id, status, values, expected }, 'Status laporan kerusakan diperbarui.'),
    registerNewResidentApplicant: (data: ApplicantData) =>
      mutate({ type: 'application.create', data }, 'Pengajuan tersimpan. Simpan kode untuk cek status.'),
    approveResident: (id: string) => mutate({ type: 'application.approve', id }, 'Pengajuan disetujui.'),
    rejectResident: (id: string, reason?: string) => mutate({ type: 'application.reject', id, reason }, 'Pengajuan ditolak.'),
    addResident: (resident: Omit<Resident, 'id'>, roomId: string, occupancy: OccupancyType) =>
      mutate({ type: 'resident.add', resident, roomId, occupancy }, 'Penghuni berhasil ditempatkan.'),
    updateResident: (id: string, values: Partial<Resident>) => mutate({ type: 'resident.update', id, values }, 'Data penghuni diperbarui.'),
    transferResidentRoom: (id: string, roomId: string) => mutate({ type: 'resident.move', id, roomId }, 'Penghuni berhasil dipindahkan.'),
    checkoutResident: (id: string) => mutate({ type: 'resident.checkout', id }, 'Checkout berhasil dicatat.'),
    markRoomVacant: (id: string) => mutate({ type: 'room.vacate', id }, 'Penghuni kamar berhasil dikeluarkan.'),
    updateRoom: (id: string, values: Partial<Room>) => mutate({ type: 'room.save', id, values }, 'Data kamar disimpan.'),
    updateWhatsAppRecipients: (recipients: WhatsAppRecipient[]) =>
      mutate({ type: 'recipients.save', recipients }, 'Daftar penerima WhatsApp diperbarui.'),
    importInitialData: (rooms: Room[], residents: Resident[], occupancies: Occupancy[]) =>
      mutate({ type: 'data.import', rooms, residents, occupancies }, 'Impor kamar dan penghuni tersimpan.'),
  };
}

const KostContext = createContext<ReturnType<typeof useKostState> | null>(null);

export function KostProvider({ children }: { children: React.ReactNode }) {
  const value = useKostState();
  return <KostContext.Provider value={value}>{children}</KostContext.Provider>;
}

export function useKost() {
  const context = useContext(KostContext);
  if (!context) throw new Error('useKost requires a KostProvider');
  return context;
}
