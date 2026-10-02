import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Car,
  Check,
  CheckCircle2,
  Clock,
  DoorOpen,
  Edit3,
  Flame,
  GraduationCap,
  Home,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  QrCode,
  Shield,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { BlockCode, Room } from '../types';

export const DashboardView: React.FC<{
  onSelectRoom: (roomId: string) => void;
  onOpenAddResident: () => void;
  onOpenQrCode?: (room: Room) => void;
}> = ({ onSelectRoom, onOpenAddResident, onOpenQrCode }) => {
  const {
    currentUser,
    rooms,
    residents,
    occupancies,
    wifiZones,
    wifiReports,
    damageReports,
    pendingApprovals,
    approveResident,
    rejectResident,
    getZoneStatus,
    getRoomOccupancy,
    updateRoom,
    showToast,
    setActiveTab,
  } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Metrics computation strictly as per PRD:
  const totalRooms = rooms.length; // 58
  const nonSewaRooms = rooms.filter((r) => r.status_manual === 'NON_SEWA'); // 1 (Kamar 28 Satpam)
  const rentableRooms = rooms.filter((r) => r.status_manual !== 'NON_SEWA'); // 57

  const acRooms = rentableRooms.filter((r) => r.tipe === 'AC'); // 26
  const nonAcRooms = rentableRooms.filter((r) => r.tipe === 'NON_AC'); // 31

  // Count occupancy
  let occupiedRoomsCount = 0;
  let emptyRoomsCount = 0;
  let repairRoomsCount = 0;
  let totalActiveTenants = 0;
  let totalBarangSajaRooms = 0;

  for (const r of rentableRooms) {
    if (r.status_manual === 'PERBAIKAN') {
      repairRoomsCount++;
    } else {
      const occ = getRoomOccupancy(r.id);
      if (occ.isBarangSaja) {
        totalBarangSajaRooms++;
      }
      if (occ.count > 0 || occ.isBarangSaja) {
        occupiedRoomsCount++;
      } else {
        emptyRoomsCount++;
      }
      totalActiveTenants += occ.count;
    }
  }

  // Max rental capacity: 116 (excluding guard room)
  const maxCapacity = rentableRooms.reduce((acc, r) => acc + r.kapasitas, 0);

  // Parking calculations
  const motorCount = residents.filter((res) => res.kendaraan?.jenis === 'MOTOR').length;
  const mobilCount = residents.filter((res) => res.kendaraan?.jenis === 'MOBIL').length;

  // Open reports
  const openWifiReports = wifiReports.filter((r) => ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status));
  const openDamageReports = damageReports
    .filter((r) => ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES'].includes(r.status))
    .sort((a, b) => (a.urgensi === 'TINGGI' ? -1 : b.urgensi === 'TINGGI' ? 1 : 0));

  // Wifi Zones status summary
  const problematicZones = wifiZones.filter((z) => getZoneStatus(z.id) === 'GANGGUAN');

  // Sparkline calculations for key metrics
  const occupancyPercentage = rentableRooms.length > 0
    ? Math.round((occupiedRoomsCount / rentableRooms.length) * 100)
    : 0;

  const pendingRepairsCount = openDamageReports.length;

  const occupancySparklineData = [
    { label: 'H-6', value: Math.max(occupancyPercentage - 5, 70) },
    { label: 'H-5', value: Math.max(occupancyPercentage - 4, 72) },
    { label: 'H-4', value: Math.max(occupancyPercentage - 3, 75) },
    { label: 'H-3', value: Math.max(occupancyPercentage - 2, 78) },
    { label: 'H-2', value: Math.max(occupancyPercentage - 1, 80) },
    { label: 'H-1', value: Math.max(occupancyPercentage - 1, 82) },
    { label: 'Hari Ini', value: occupancyPercentage },
  ];

  const residentsSparklineData = [
    { label: 'H-6', value: Math.max(totalActiveTenants - 5, 0) },
    { label: 'H-5', value: Math.max(totalActiveTenants - 4, 0) },
    { label: 'H-4', value: Math.max(totalActiveTenants - 3, 0) },
    { label: 'H-3', value: Math.max(totalActiveTenants - 2, 0) },
    { label: 'H-2', value: Math.max(totalActiveTenants - 1, 0) },
    { label: 'H-1', value: totalActiveTenants },
    { label: 'Hari Ini', value: totalActiveTenants },
  ];

  const totalActiveMaintenance = openDamageReports.length + openWifiReports.length;
  const highUrgencyDamageCount = openDamageReports.filter((r) => r.urgensi === 'TINGGI').length;
  const scheduledDamageCount = openDamageReports.filter((r) => r.status === 'DIJADWALKAN').length;
  const inProgressDamageCount = openDamageReports.filter((r) => r.status === 'DIPROSES').length;

  const maintenanceSparklineData = [
    { label: 'H-6', value: Math.max(totalActiveMaintenance + 3, 2) },
    { label: 'H-5', value: Math.max(totalActiveMaintenance + 2, 2) },
    { label: 'H-4', value: Math.max(totalActiveMaintenance + 1, 1) },
    { label: 'H-3', value: Math.max(totalActiveMaintenance + 2, 2) },
    { label: 'H-2', value: Math.max(totalActiveMaintenance + 1, 1) },
    { label: 'H-1', value: totalActiveMaintenance },
    { label: 'Hari Ini', value: totalActiveMaintenance },
  ];

  const pendingApprovalsCount = pendingApprovals.length;
  const approvalsSparklineData = [
    { label: 'H-6', value: 1 },
    { label: 'H-5', value: 2 },
    { label: 'H-4', value: 1 },
    { label: 'H-3', value: 3 },
    { label: 'H-2', value: 2 },
    { label: 'H-1', value: 2 },
    { label: 'Hari Ini', value: pendingApprovalsCount },
  ];

  const [showApprovalModal, setShowApprovalModal] = useState(false);

  // Filter for denah tab
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<'ALL' | BlockCode>('ALL');

  const filteredDenahRooms = rooms.filter((r) => {
    if (selectedBlockFilter === 'ALL') return true;
    return r.block_code === selectedBlockFilter;
  });

  // Resident view specific data
  const myRoom = currentUser.kamar_nomor
    ? rooms.find((r) => r.nomor === currentUser.kamar_nomor)
    : null;
  const myRoomOcc = myRoom ? getRoomOccupancy(myRoom.id) : null;
  const myZone = myRoom ? wifiZones.find((z) => z.id === myRoom.wifi_zone_id) : null;
  const myZoneStatus = myZone ? getZoneStatus(myZone.id) : 'NORMAL';
  const myOpenReports = [
    ...wifiReports.filter(
      (r) => r.reporter_id === currentUser.id && ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)
    ),
    ...damageReports.filter(
      (r) => r.reporter_id === currentUser.id && ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES'].includes(r.status)
    ),
  ];

  const [isEditingMyMeter, setIsEditingMyMeter] = useState(false);
  const [myMeterInput, setMyMeterInput] = useState('');

  const handleStartEditMyMeter = () => {
    setMyMeterInput(myRoom?.nomor_meter_listrik || '');
    setIsEditingMyMeter(true);
  };

  const handleSaveMyMeter = () => {
    if (!myRoom) return;
    const cleanMeter = myMeterInput.trim();
    updateRoom(myRoom.id, { nomor_meter_listrik: cleanMeter || undefined });
    setIsEditingMyMeter(false);
    showToast(
      cleanMeter
        ? `Nomor meter PLN Kamar ${myRoom.nomor} berhasil disimpan!`
        : `Nomor meter PLN Kamar ${myRoom.nomor} telah dikosongkan.`,
      'success'
    );
  };

  // RESIDENT EXPERIENCE VIEW
  if (!isOwnerOrAdmin) {
    return (
      <div className="space-y-6 pb-12">
        {/* Welcome Banner */}
        <div className="p-6 bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl text-white shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-300">
                Beranda Penghuni Kost Isnina
              </span>
              <h1 className="text-2xl font-bold mt-1">Halo, {currentUser.nama}!</h1>
              <p className="text-xs text-slate-200 mt-1">
                Kamar {currentUser.kamar_nomor || '-'} · Gedung {myRoom?.block_code || 'Kost'} · Tipe {myRoom?.tipe || '-'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('wifi')}
                className="px-4 py-2.5 bg-white text-slate-900 hover:bg-emerald-50 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <Wifi className="w-4 h-4 text-emerald-700" />
                Lapor Gangguan WiFi
              </button>
              <button
                onClick={() => setActiveTab('damage')}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <Wrench className="w-4 h-4" />
                Lapor Kerusakan
              </button>
            </div>
          </div>
        </div>

        {/* Room & WiFi Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: My Room Info */}
          <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kamar Saya</span>
              <button
                onClick={() => myRoom && onSelectRoom(myRoom.id)}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                Detail Kamar →
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-mono font-bold text-xl border dark:border-emerald-800/40">
                {currentUser.kamar_nomor}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {myRoom?.block_code === 'AB'
                    ? `Gedung ${myRoom.gedung} Lt ${myRoom.lantai}`
                    : `Gedung ${myRoom?.block_code}`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tipe: {myRoom?.tipe} · Kapasitas {myRoomOcc?.count}/{myRoom?.kapasitas} orang
                </p>
              </div>
            </div>

            {myRoom && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Meter Listrik PLN:
                  </span>
                  {!isEditingMyMeter && (
                    <button
                      onClick={handleStartEditMyMeter}
                      className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                      title="Ubah No. Meter Listrik"
                    >
                      <Edit3 className="w-3 h-3 text-amber-500" />
                      {myRoom.nomor_meter_listrik ? 'Ubah' : 'Input'}
                    </button>
                  )}
                </div>

                {isEditingMyMeter ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={myMeterInput}
                      onChange={(e) => setMyMeterInput(e.target.value)}
                      placeholder="11-12 digit no. meter"
                      className="flex-1 px-2 py-1 bg-slate-50 dark:bg-slate-900 border border-amber-400 dark:border-amber-700 rounded-lg text-xs font-mono text-slate-900 dark:text-white outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveMyMeter}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-0.5 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      Simpan
                    </button>
                    <button
                      onClick={() => setIsEditingMyMeter(false)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {myRoom.nomor_meter_listrik || (
                        <span className="font-normal text-slate-400 italic">Belum diinput penghuni</span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400">Token mandiri</span>
                  </div>
                )}
              </div>
            )}

            {myRoom && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => onOpenQrCode?.(myRoom)}
                  className="w-full py-1.5 px-3 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Lihat QR Pintu Kamar Saya
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Wifi Status */}
          <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status WiFi Zona Anda</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  myZoneStatus === 'NORMAL'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                }`}
              >
                {myZoneStatus === 'NORMAL' ? 'Normal' : 'Ada Gangguan'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  myZoneStatus === 'NORMAL'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border dark:border-emerald-800/40'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border dark:border-rose-800/40'
                }`}
              >
                <Wifi className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{myZone?.nama || 'Router Kamar'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {myZoneStatus === 'NORMAL'
                    ? 'Koneksi internet router berjalan lancar'
                    : 'Sedang ada laporan gangguan dari penghuni lain'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <button
                onClick={() => setActiveTab('wifi')}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold block w-full text-center"
              >
                Periksa / Dukung Laporan Zona Ini →
              </button>
            </div>
          </div>

          {/* Card 3: Facilities Quick Guide */}
          <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Fasilitas Bersama</span>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <p className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Lantai 4: Mesin cuci, dapur bersama & area jemuran
              </p>
              <p className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Lantai 1: Kulkas bersama (harap beri label nama)
              </p>
              <p className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Parkir: Harap kunci ganda kendaraan Anda
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <button
                onClick={() => setActiveTab('facilities')}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold block w-full text-center"
              >
                Lihat Panduan & Aturan Lengkap →
              </button>
            </div>
          </div>
        </div>

        {/* My Active Reports */}
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Laporan Aktif Saya ({myOpenReports.length})</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pantau progres penanganan laporan gangguan yang telah Anda kirimkan
              </p>
            </div>
          </div>

          {myOpenReports.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-xs bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
              Tidak ada laporan aktif. Semua fasilitas dan WiFi di kamar Anda berfungsi dengan baik!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myOpenReports.map((r) => {
                const isWifi = 'wifi_zone_id' in r;
                return (
                  <div key={r.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isWifi ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                          }`}
                        >
                          {isWifi ? 'WIFI' : 'KERUSAKAN'}
                        </span>
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {isWifi ? (r as any).jenis : (r as any).kategori}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                          {new Date(r.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{r.deskripsi}</p>
                      {r.catatan && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/40 px-2 py-1 rounded-md">
                          💬 Catatan Pengelola: {r.catatan}
                        </p>
                      )}
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-lg font-semibold bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40 shrink-0">
                      {r.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // OWNER & ADMIN DASHBOARD VIEW
  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Ringkasan Pengelolaan Kost Isnina
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Data acuan operasional 58 kamar, 11 zona WiFi, dan pelaporan real-time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenQrCode?.(rooms[0])}
            className="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Lihat dan cetak stiker QR code pintu kamar"
          >
            <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            QR Stiker Pintu
          </button>
          <button
            onClick={onOpenAddResident}
            className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            + Input Penghuni
          </button>
          <button
            onClick={() => setActiveTab('rooms')}
            className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            Kelola Kamar
          </button>
        </div>
      </div>

      {/* TOP SUMMARY STATS SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Current Occupancy Rate */}
        <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Current Occupancy Rate
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                <TrendingUp className="w-3 h-3" /> +2.4% minggu ini
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {occupancyPercentage}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({occupiedRoomsCount}/{rentableRooms.length} kamar terisi)
              </span>
            </div>

            {/* Occupancy Progress Meter */}
            <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden mt-2.5 mb-1.5">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${occupancyPercentage}%` }}
              />
            </div>
          </div>

          <div className="h-12 w-full mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancySparklineData}>
                <defs>
                  <linearGradient id="gradOccupancy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded-md font-mono shadow-xs border border-slate-700">
                          {payload[0].payload.label}: {payload[0].value}%
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#059669"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#gradOccupancy)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{totalActiveTenants} Mahasiswa Aktif · {emptyRoomsCount} Kosong</span>
            <button
              onClick={() => setSelectedBlockFilter('ALL')}
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
            >
              Lihat Denah →
            </button>
          </div>
        </div>

        {/* Card 2: Active Maintenance Requests */}
        <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                Active Maintenance Requests
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  highUrgencyDamageCount > 0
                    ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 font-bold animate-pulse'
                    : totalActiveMaintenance > 0
                    ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60'
                    : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60'
                }`}
              >
                {highUrgencyDamageCount > 0 ? (
                  <>
                    <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                    {highUrgencyDamageCount} Kritis
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Terkendali
                  </>
                )}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {totalActiveMaintenance}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                tiket pemeliharaan aktif ({openDamageReports.length} sarana · {openWifiReports.length} WiFi)
              </span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 font-semibold border dark:border-rose-800/40">
                {scheduledDamageCount} Terjadwal
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 font-semibold border dark:border-blue-800/40">
                {inProgressDamageCount} Dikerjakan
              </span>
            </div>
          </div>

          <div className="h-12 w-full mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={maintenanceSparklineData}>
                <defs>
                  <linearGradient id="gradRepairs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded-md font-mono shadow-xs border border-slate-700">
                          {payload[0].payload.label}: {payload[0].value} tiket
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#e11d48"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#gradRepairs)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{problematicZones.length > 0 ? `${problematicZones.length} Router Gangguan` : '11 Zona WiFi Normal'}</span>
            <button
              onClick={() => setActiveTab('damage')}
              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 font-semibold cursor-pointer"
            >
              Kelola Kerusakan →
            </button>
          </div>
        </div>

        {/* Card 3: Pending Resident Approvals */}
        <div className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Pending Resident Approvals
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  pendingApprovalsCount > 0
                    ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800/60 font-bold'
                    : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70'
                }`}
              >
                {pendingApprovalsCount > 0 ? (
                  <>
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    {pendingApprovalsCount} Menunggu
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Selesai
                  </>
                )}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {pendingApprovalsCount}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                calon penghuni menunggu verifikasi penempatan
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
              {pendingApprovalsCount > 0
                ? `${pendingApprovals[0]?.nama} (${pendingApprovals[0]?.target_room_nomor}) & ${pendingApprovalsCount - 1} pendaftar lain`
                : 'Semua permohonan sewa baru telah disetujui & aktif'}
            </p>
          </div>

          <div className="h-12 w-full mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={approvalsSparklineData}>
                <defs>
                  <linearGradient id="gradApprovals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded-md font-mono shadow-xs border border-slate-700">
                          {payload[0].payload.label}: {payload[0].value} calon
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#gradApprovals)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <button
              onClick={() => setShowApprovalModal(true)}
              className="w-full py-1.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Tinjau & Setujui Calon ({pendingApprovalsCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* PENDING RESIDENT APPROVALS MODAL */}
      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Persetujuan Calon Penghuni Kost ({pendingApprovalsCount})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Verifikasi identitas mahasiswa UIN Jakarta dan tempatkan ke kamar resmi
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowApprovalModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-4 space-y-3.5">
              {pendingApprovals.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    Semua Pendaftaran Telah Diproses!
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    Saat ini tidak ada calon penghuni baru yang menunggu persetujuan. Anda dapat memasukkan data penghuni baru secara langsung.
                  </p>
                  <button
                    onClick={() => {
                      setShowApprovalModal(false);
                      onOpenAddResident();
                    }}
                    className="mt-4 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> + Input Penghuni Baru
                  </button>
                </div>
              ) : (
                pendingApprovals.map((appr) => {
                  const targetRoom = rooms.find((r) => r.id === appr.target_room_id);
                  const roomOcc = targetRoom ? getRoomOccupancy(targetRoom.id) : null;

                  return (
                    <div
                      key={appr.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/70 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3"
                    >
                      {/* Top Row: Applicant Profile & Target Room Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                              appr.jenis_kelamin === 'L'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border dark:border-blue-800/50'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border dark:border-rose-800/50'
                            }`}
                          >
                            {appr.nama.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900 dark:text-white">
                                {appr.nama}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.2 rounded font-semibold ${
                                  appr.tipe === 'UTAMA'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                                    : 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300'
                                }`}
                              >
                                {appr.tipe}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                              <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                              {appr.kampus_jurusan}
                            </p>
                          </div>
                        </div>

                        {/* Target Room Pill */}
                        <div className="sm:text-right shrink-0">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold font-mono">
                            <DoorOpen className="w-3.5 h-3.5" />
                            Kamar {targetRoom?.nomor || appr.target_room_nomor}
                            <span className="text-[10px] px-1 bg-white/70 dark:bg-slate-900 rounded font-normal font-sans">
                              {appr.target_room_tipe}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Gedung {appr.target_room_block} · Terisi {roomOcc ? roomOcc.count : 0}/
                            {targetRoom?.kapasitas || 2}
                          </p>
                        </div>
                      </div>

                      {/* Detail metadata: Contact, notes, vehicle */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white dark:bg-slate-900/80 p-3 rounded-lg border border-slate-200/80 dark:border-slate-800/80">
                        <div className="space-y-1">
                          <p className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-mono">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {appr.no_hp}
                          </p>
                          <p className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-mono text-[11px]">
                            <Mail className="w-3 h-3 text-slate-400" />
                            {appr.email}
                          </p>
                        </div>
                        <div className="space-y-1">
                          {appr.kendaraan && (
                            <p className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-mono text-[11px]">
                              <Car className="w-3 h-3 text-slate-400" />
                              Parkir {appr.kendaraan.jenis}: {appr.kendaraan.plat}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Pengajuan: {new Date(appr.tanggal_pengajuan).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>

                      {appr.catatan && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-amber-50/70 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200/70 dark:border-amber-900/50">
                          📝 {appr.catatan}
                        </p>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                        <button
                          onClick={() => rejectResident(appr.id)}
                          className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Tolak
                        </button>
                        <button
                          onClick={() => approveResident(appr.id)}
                          className="px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Setujui & Tempatkan di Kamar {appr.target_room_nomor}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Persetujuan otomatis menerbitkan notifikasi WhatsApp dan memperbarui okupansi kamar secara real-time.
              </span>
              <button
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DSH-01, DSH-02, DSH-03: Primary Stat Cards (60-30-10 clean tabular discipline) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Kamar */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Kamar Disewakan</span>
            <Home className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{rentableRooms.length}</span>
            <span className="text-xs text-slate-400 font-mono">(Total {totalRooms} km)</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Terisi: {occupiedRoomsCount}</span>
            <span className="text-slate-500 dark:text-slate-400">Kosong: {emptyRoomsCount}</span>
          </div>
        </div>

        {/* Metric 2: Penghuni Aktif vs Kapasitas Max */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Penghuni Aktif</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{totalActiveTenants}</span>
            <span className="text-xs text-slate-400 font-mono">/ {maxCapacity} maks</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Okupansi: {Math.round((totalActiveTenants / maxCapacity) * 100)}%</span>
            {totalBarangSajaRooms > 0 && (
              <span className="text-purple-600 dark:text-purple-400 font-medium">{totalBarangSajaRooms} km barang</span>
            )}
          </div>
        </div>

        {/* Metric 3: AC vs Non-AC */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Tipe Kamar Sewa</span>
            <Sparkles className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">{acRooms.length} AC</span>
            <span className="text-slate-400 font-mono">/</span>
            <span className="text-2xl font-bold text-slate-700 dark:text-slate-300 tabular-nums">{nonAcRooms.length} Non-AC</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>26 AC · 31 Non-AC</span>
            <span className="text-[11px] text-slate-400 font-mono">+1 Satpam</span>
          </div>
        </div>

        {/* Metric 4: WiFi Status & Laporan */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Jaringan & Gangguan</span>
            <Wifi className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold tabular-nums ${
                problematicZones.length > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {problematicZones.length > 0 ? `${problematicZones.length} Zona Gangguan` : '11 Zona Normal'}
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-rose-600 dark:text-rose-400 font-semibold">{openDamageReports.length} Kerusakan</span>
            <span className="text-blue-600 dark:text-blue-400 font-semibold">{openWifiReports.length} Tiket WiFi</span>
          </div>
        </div>
      </div>

      {/* DSH-07 & Quick Alerts Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Parking Quota Card */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Kapasitas Parkir Khusus</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Motor: <span className="tabular-nums">{motorCount}</span>/30 · Mobil:{' '}
                <span className="tabular-nums">{mobilCount}</span>/2
              </p>
            </div>
          </div>
          <span
            className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
              mobilCount >= 2
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
            }`}
          >
            {mobilCount >= 2 ? 'Mobil Penuh' : 'Slot Tersedia'}
          </span>
        </div>

        {/* Laporan Kerusakan Terbuka */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center text-rose-700 dark:text-rose-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Laporan Kerusakan Terbuka</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {openDamageReports.length} laporan{' '}
                {openDamageReports.some((r) => r.urgensi === 'TINGGI') && (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold text-xs">(Ada Urgensi Tinggi!)</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('damage')}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
          >
            Lihat Tiket →
          </button>
        </div>

        {/* Status WhatsApp Notification Ibu Kost */}
        <div className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">WhatsApp Alert Ibu Kost</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Aktif & Siap Menerima</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('settings')}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
          >
            Pengaturan →
          </button>
        </div>
      </div>

      {/* DSH-04: INTERACTIVE FLOOR PLAN / DENAH VISUAL OKUPANSI */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Denah Interaktif & Okupansi Kamar (58 Kamar)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik pada kotak kamar untuk melihat nama penghuni, nomor meter token listrik, dan detail
            </p>
          </div>

          {/* Segmented Filter Controls */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs overflow-x-auto border dark:border-slate-800">
            <button
              onClick={() => setSelectedBlockFilter('ALL')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'ALL'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua Gedung (58)
            </button>
            <button
              onClick={() => setSelectedBlockFilter('AB')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'AB'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              A & B Putra (24)
            </button>
            <button
              onClick={() => setSelectedBlockFilter('C')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'C'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              C Putri (8)
            </button>
            <button
              onClick={() => setSelectedBlockFilter('D')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'D'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              D Putri (15)
            </button>
            <button
              onClick={() => setSelectedBlockFilter('E')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'E'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              E Putri (9)
            </button>
            <button
              onClick={() => setSelectedBlockFilter('PAV')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBlockFilter === 'PAV'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Paviliun (2)
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700" />
            <span>Kosong / Tersedia (0)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-100 dark:bg-blue-950/70 border border-blue-300 dark:border-blue-700" />
            <span>Terisi Sebagian (1/2)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-indigo-200 dark:bg-indigo-950/70 border border-indigo-400 dark:border-indigo-700" />
            <span>Penuh (2/2 atau 3/3)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-purple-100 dark:bg-purple-950/70 border border-purple-300 dark:border-purple-700" />
            <span>Barang Saja</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
            <span>Non-sewa (Satpam)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded border border-cyan-400 dark:border-cyan-700 bg-cyan-50 dark:bg-cyan-950/60 font-bold text-[10px] text-cyan-800 dark:text-cyan-300 px-1">
              AC
            </span>
            <span>Tipe Ber-AC</span>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 pt-2">
          {filteredDenahRooms.map((room) => {
            const occ = getRoomOccupancy(room.id);
            const isAC = room.tipe === 'AC';
            const isNonSewa = room.status_manual === 'NON_SEWA';
            const isPerbaikan = room.status_manual === 'PERBAIKAN';

            let bgColor = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40';
            let badgeBg = 'text-emerald-700 dark:text-emerald-300 bg-white/80 dark:bg-slate-900/80';

            if (isNonSewa) {
              bgColor = 'bg-slate-100 dark:bg-slate-900/80 border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800';
              badgeBg = 'text-slate-600 dark:text-slate-400 bg-white/80 dark:bg-slate-950/80';
            } else if (isPerbaikan) {
              bgColor = 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40';
              badgeBg = 'text-amber-700 dark:text-amber-300 bg-white/80 dark:bg-slate-900/80';
            } else if (occ.isBarangSaja) {
              bgColor = 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800/60 text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/40';
              badgeBg = 'text-purple-700 dark:text-purple-300 bg-white/80 dark:bg-slate-900/80';
            } else if (occ.isFull) {
              bgColor = 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800/60 text-indigo-950 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/40';
              badgeBg = 'text-indigo-700 dark:text-indigo-300 bg-white/80 dark:bg-slate-900/80';
            } else if (occ.count > 0) {
              bgColor = 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800/60 text-blue-950 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-900/40';
              badgeBg = 'text-blue-700 dark:text-blue-300 bg-white/80 dark:bg-slate-900/80';
            }

            return (
              <button
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                className={`p-3 rounded-xl border transition-all text-left group relative shadow-2xs hover:shadow-xs focus-visible:outline-hidden cursor-pointer ${bgColor}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-lg text-slate-900 dark:text-white tracking-tight">
                    {room.nomor}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      isAC
                        ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {room.tipe}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    {room.block_code === 'AB'
                      ? `${room.gedung} · Lt ${room.lantai}`
                      : room.lantai
                      ? `${room.block_code} · Lt ${room.lantai}`
                      : `${room.block_code}`}
                  </span>
                  <span className={`font-mono font-bold px-1 rounded ${badgeBg}`}>
                    {isNonSewa ? 'Satpam' : occ.isBarangSaja ? 'Barang' : `${occ.count}/${room.kapasitas}`}
                  </span>
                </div>

                {/* Primary resident preview */}
                <div className="mt-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                  {isNonSewa
                    ? 'Pos Satpam'
                    : occ.residents.length > 0
                    ? occ.residents[0]?.nama
                    : '(Kosong)'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DSH-05: STATUS 11 ZONA WIFI & RIWAYAT GANGGUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Status 11 Zona WiFi (Router)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pemantauan per router & cakupan sinyal ke lantai 4
              </p>
            </div>
            <button
              onClick={() => setActiveTab('wifi')}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
            >
              Kelola WiFi →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {wifiZones.map((zone) => {
              const status = getZoneStatus(zone.id);
              const isNormal = status === 'NORMAL';
              const zoneReports = wifiReports.filter(
                (r) => r.wifi_zone_id === zone.id && ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)
              );

              return (
                <div
                  key={zone.id}
                  className={`p-3 rounded-xl border transition-colors flex items-center justify-between ${
                    isNormal
                      ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                      : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isNormal ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
                        }`}
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{zone.nama}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                      {zone.mencakup_lantai_servis ? '+ Lt 4 jemur/cuci' : zone.deskripsi}
                    </p>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                      isNormal
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 font-bold'
                    }`}
                  >
                    {isNormal ? 'Normal' : `${zoneReports.length} Laporan`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* DSH-06: LAPORAN TERBUKA URUT URGENSI */}
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Laporan Perlu Tindak Lanjut
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Diurutkan berdasarkan urgensi perbaikan sarana
              </p>
            </div>
            <button
              onClick={() => setActiveTab('damage')}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
            >
              Semua Kerusakan →
            </button>
          </div>

          <div className="space-y-2.5">
            {openDamageReports.slice(0, 4).map((r) => {
              const isTinggi = r.urgensi === 'TINGGI';
              return (
                <div
                  key={r.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isTinggi
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                          isTinggi
                            ? 'bg-rose-600 text-white'
                            : r.urgensi === 'SEDANG'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {r.urgensi}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {r.lokasi_tipe === 'KAMAR' ? `Kamar ${r.room_nomor}` : 'Area Bersama'}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-400 font-medium">{r.kategori}</span>
                    </div>

                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 font-mono">
                      {r.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">{r.deskripsi}</p>

                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Pelapor: {r.reporter_name}</span>
                    {r.jadwal_perbaikan && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Jadwal: {new Date(r.jadwal_perbaikan).toLocaleDateString('id-ID')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {openDamageReports.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1 opacity-70" />
                Tidak ada laporan kerusakan sarana yang terbuka.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
