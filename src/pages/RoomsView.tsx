import { GlassCard, RevealTitle } from '../components/GlassMotion';
import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Filter,
  Layers,
  Plus,
  QrCode,
  Search,
  Sparkles,
  UserPlus,
  Users,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { BlockCode, Room, RoomType } from '../types';

export const RoomsView: React.FC<{
  onSelectRoom: (roomId: string) => void;
  onOpenAddResident: (roomId?: string) => void;
  onOpenQrCode?: (room: Room) => void;
}> = ({ onSelectRoom, onOpenAddResident, onOpenQrCode }) => {
  const { rooms, currentUser, getRoomOccupancy, getZoneStatus, wifiZones, updateRoom, showToast } =
    useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Filters
  const [search, setSearch] = useState('');
  const [filterBlock, setFilterBlock] = useState<string>('ALL');
  const [filterFloor, setFilterFloor] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // New room modal state
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newRoomBlock, setNewRoomBlock] = useState<BlockCode>('AB');
  const [newRoomBuilding, setNewRoomBuilding] = useState<'A' | 'B'>('A');
  const [newRoomFloor, setNewRoomFloor] = useState<string>('1');
  const [newRoomType, setNewRoomType] = useState<RoomType>('AC');
  const [newRoomCap, setNewRoomCap] = useState(2);
  const [newRoomMeter, setNewRoomMeter] = useState('');

  const filteredRooms = rooms.filter((r) => {
    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchNum = r.nomor.toLowerCase().includes(q);
      const occ = getRoomOccupancy(r.id);
      const matchRes = occ.residents.some((res) => res.nama.toLowerCase().includes(q));
      if (!matchNum && !matchRes) return false;
    }

    // Block filter
    if (filterBlock !== 'ALL' && r.block_code !== filterBlock) return false;

    // Floor filter
    if (filterFloor !== 'ALL') {
      if (filterFloor === 'NULL' && r.lantai !== null) return false;
      if (filterFloor !== 'NULL' && r.lantai !== Number(filterFloor)) return false;
    }

    // Type filter
    if (filterType !== 'ALL' && r.tipe !== filterType) return false;

    // Status filter
    if (filterStatus !== 'ALL') {
      const occ = getRoomOccupancy(r.id);
      if (filterStatus === 'KOSONG' && occ.statusLabel !== 'Kosong') return false;
      if (filterStatus === 'TERISI' && !['Terisi', 'Penuh'].includes(occ.statusLabel)) return false;
      if (filterStatus === 'PENUH' && occ.statusLabel !== 'Penuh') return false;
      if (filterStatus === 'BARANG_SAJA' && !occ.isBarangSaja) return false;
      if (filterStatus === 'NON_SEWA' && occ.statusLabel !== 'Non-sewa') return false;
      if (filterStatus === 'PERBAIKAN' && occ.statusLabel !== 'Perbaikan') return false;
    }

    return true;
  });

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNumber.trim()) {
      showToast('Nomor kamar harus diisi', 'error');
      return;
    }

    // Check duplicate
    if (rooms.some((r) => r.nomor === newRoomNumber.trim())) {
      showToast(`Nomor kamar ${newRoomNumber} sudah digunakan`, 'error');
      return;
    }

    let targetZoneId = 'AB_LT1';
    if (newRoomBlock === 'AB') {
      targetZoneId = newRoomFloor === '1' ? 'AB_LT1' : newRoomFloor === '2' ? 'AB_LT2' : 'AB_LT3';
    } else if (newRoomBlock === 'C') {
      targetZoneId = 'C_ALL';
    } else if (newRoomBlock === 'D') {
      targetZoneId = newRoomFloor === '1' ? 'D_LT1' : newRoomFloor === '2' ? 'D_LT2' : 'D_LT3';
    } else if (newRoomBlock === 'E') {
      targetZoneId = newRoomFloor === '1' ? 'E_LT1' : newRoomFloor === '2' ? 'E_LT2' : 'E_LT3';
    } else {
      targetZoneId = 'PAV';
    }

    const newRoom: Room = {
      id: crypto.randomUUID(),
      nomor: newRoomNumber.trim(),
      block_code: newRoomBlock,
      gedung: newRoomBlock === 'AB' ? newRoomBuilding : null,
      lantai: newRoomBlock === 'C' || newRoomBlock === 'PAV' ? null : Number(newRoomFloor),
      wifi_zone_id: targetZoneId,
      tipe: newRoomType,
      kapasitas: newRoomCap,
      status_manual: null,
      nomor_meter_listrik: newRoomMeter.trim() || undefined,
    };

    // We can add it using context
    const result = await updateRoom(newRoom.id, newRoom);
    if (result.success) setShowAddRoomModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <RevealTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Daftar & Manajemen Kamar</RevealTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total {rooms.length} kamar terdata · Pemantauan kapasitas, tipe, dan meter listrik
          </p>
        </div>

        {isOwnerOrAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenQrCode?.(rooms[0])}
              className="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Lihat dan cetak stiker QR code pintu kamar"
            >
              <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              QR Pintu Kamar
            </button>
            <button
              onClick={() => onOpenAddResident()}
              className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              + Tempatkan Penghuni
            </button>
            <button
              onClick={() => setShowAddRoomModal(true)}
              className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Kamar
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      {/* Filter and Search Bar */}
      <GlassCard className="p-3.5 sm:p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor kamar / penghuni..."
              className="w-full pl-9 pr-3 py-2.5 sm:py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Block Selector */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto text-xs pb-1 sm:pb-0 touch-pan-x">
            <span className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">Gedung:</span>
            <select
              value={filterBlock}
              onChange={(e) => setFilterBlock(e.target.value)}
              className="p-2 sm:p-1.5 min-h-[38px] sm:min-h-0 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Blok</option>
              <option value="AB">A & B (Putra)</option>
              <option value="C">Gedung C (Putri)</option>
              <option value="D">Gedung D (Putri)</option>
              <option value="E">Gedung E (Putri)</option>
              <option value="PAV">Paviliun Suites (Putri)</option>
            </select>

            <span className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap ml-1 sm:ml-2">Lantai:</span>
            <select
              value={filterFloor}
              onChange={(e) => setFilterFloor(e.target.value)}
              className="p-2 sm:p-1.5 min-h-[38px] sm:min-h-0 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Lantai</option>
              <option value="1">Lantai 1</option>
              <option value="2">Lantai 2</option>
              <option value="3">Lantai 3</option>
              <option value="NULL">1 Level / Paviliun</option>
            </select>

            <span className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap ml-1 sm:ml-2">Tipe:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="p-2 sm:p-1.5 min-h-[38px] sm:min-h-0 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="AC">AC (26 Kamar)</option>
              <option value="NON_AC">Non-AC (32 Kamar)</option>
            </select>

            <span className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap ml-1 sm:ml-2">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="p-2 sm:p-1.5 min-h-[38px] sm:min-h-0 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Status</option>
              <option value="KOSONG">Kosong (Tersedia)</option>
              <option value="TERISI">Terisi (≥ 1 orang)</option>
              <option value="PENUH">Penuh (Kapasitas Maks)</option>
              <option value="BARANG_SAJA">Barang Saja</option>
              <option value="NON_SEWA">Non-sewa (Satpam)</option>
              <option value="PERBAIKAN">Dalam Perbaikan</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <span>
            Menampilkan <strong className="text-slate-900 dark:text-white">{filteredRooms.length}</strong> dari {rooms.length} kamar
          </span>
          {(search || filterBlock !== 'ALL' || filterFloor !== 'ALL' || filterType !== 'ALL' || filterStatus !== 'ALL') && (
            <button
              onClick={() => {
                setSearch('');
                setFilterBlock('ALL');
                setFilterFloor('ALL');
                setFilterType('ALL');
                setFilterStatus('ALL');
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </GlassCard>

      {/* Mobile Card List (Optimized for Android Touch & Thumb Scrolling) */}
      <div className="md:hidden space-y-3">
        {filteredRooms.map((room) => {
          const occ = getRoomOccupancy(room.id);
          const zone = wifiZones.find((z) => z.id === room.wifi_zone_id);
          const zoneStatus = zone ? getZoneStatus(zone.id) : 'NORMAL';

          return (
            <div
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-500/50 active:scale-[0.99] transition-all cursor-pointer space-y-2.5"
            >
              {/* Card Header: Room Number, Type, & Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-base text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                    Kamar {room.nomor}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-md font-bold uppercase ${
                      room.tipe === 'AC'
                        ? 'bg-cyan-100 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {room.tipe}
                  </span>
                  {room.status_manual === 'NON_SEWA' && (
                    <span className="text-[10px] bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 rounded font-medium">
                      Satpam
                    </span>
                  )}
                  {occ.isBarangSaja && (
                    <span className="text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 px-1.5 py-0.5 rounded font-medium">
                      Barang
                    </span>
                  )}
                </div>

                {/* Status Pill */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      occ.statusLabel === 'Kosong'
                        ? 'bg-emerald-500'
                        : occ.statusLabel === 'Penuh'
                        ? 'bg-rose-500'
                        : occ.statusLabel === 'Terisi'
                        ? 'bg-indigo-600'
                        : occ.statusLabel === 'Non-sewa'
                        ? 'bg-slate-400'
                        : 'bg-blue-500'
                    }`}
                  />
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {occ.statusLabel}
                  </span>
                  {occ.statusLabel !== 'Non-sewa' && (
                    <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">
                      ({occ.count}/{room.kapasitas})
                    </span>
                  )}
                </div>
              </div>

              {/* Building & Floor & Meter PLN */}
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <div>
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] block uppercase font-medium">Lokasi</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {room.block_code === 'AB'
                      ? `Gedung ${room.gedung} Lt ${room.lantai || 1}`
                      : room.block_code === 'PAV'
                      ? 'Paviliun Suites'
                      : `Gedung ${room.block_code}${room.lantai ? ` Lt ${room.lantai}` : ''}`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] block uppercase font-medium">Meter Listrik PLN</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {room.nomor_meter_listrik || '-'}
                  </span>
                </div>
              </div>

              {/* Occupants & WiFi & Actions */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <div className="flex-1 truncate mr-2">
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] block uppercase font-medium">Penghuni Aktif</span>
                  {occ.residents.length === 0 ? (
                    <span className="text-slate-400 dark:text-slate-500 italic text-[11px]">
                      {room.status_manual === 'NON_SEWA' ? 'Pos Satpam Kost' : 'Belum terisi'}
                    </span>
                  ) : (
                    <span className="font-medium text-slate-900 dark:text-white truncate block">
                      {occ.residents.map((r) => r.nama).join(', ')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenQrCode?.(room);
                    }}
                    className="p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                    title="QR Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRoom(room.id);
                    }}
                    className="px-3 py-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl font-bold text-xs min-h-[38px] flex items-center justify-center cursor-pointer"
                  >
                    Detail →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View (>= md breakpoint) */}
      <GlassCard className="hidden md:block bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">No. Kamar</th>
                <th className="py-3 px-3">Gedung / Blok</th>
                <th className="py-3 px-3">Lantai</th>
                <th className="py-3 px-3">Tipe</th>
                <th className="py-3 px-4">Okupansi</th>
                <th className="py-3 px-4">Penghuni Aktif</th>
                <th className="py-3 px-3">WiFi Zona</th>
                <th className="py-3 px-3">Meter PLN</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRooms.map((room) => {
                const occ = getRoomOccupancy(room.id);
                const zone = wifiZones.find((z) => z.id === room.wifi_zone_id);
                const zoneStatus = zone ? getZoneStatus(zone.id) : 'NORMAL';

                return (
                  <tr
                    key={room.id}
                    onClick={() => onSelectRoom(room.id)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border dark:border-slate-800">
                          {room.nomor}
                        </span>
                        {room.status_manual === 'NON_SEWA' && (
                          <span className="text-[10px] bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.2 rounded font-medium">
                            Satpam
                          </span>
                        )}
                        {occ.isBarangSaja && (
                          <span className="text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 px-1.5 py-0.2 rounded font-medium border dark:border-purple-800/40">
                            Barang
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                      {room.block_code === 'AB'
                        ? `Gedung ${room.gedung} (Putra)`
                        : room.block_code === 'PAV'
                        ? 'Paviliun (Putri)'
                        : `Gedung ${room.block_code} (Putri)`}
                    </td>

                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400 font-mono">
                      {room.lantai ? `Lantai ${room.lantai}` : '1 Level'}
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          room.tipe === 'AC'
                            ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300 border dark:border-cyan-800/40'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border dark:border-slate-800'
                        }`}
                      >
                        {room.tipe}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            occ.statusLabel === 'Kosong'
                              ? 'bg-emerald-500'
                              : occ.statusLabel === 'Penuh'
                              ? 'bg-indigo-600'
                              : occ.statusLabel === 'Non-sewa'
                              ? 'bg-slate-400'
                              : 'bg-blue-500'
                          }`}
                        />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {occ.statusLabel}
                        </span>
                        {occ.statusLabel !== 'Non-sewa' && (
                          <span className="text-slate-400 dark:text-slate-500 font-mono">
                            ({occ.count}/{room.kapasitas})
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">
                      {occ.residents.length === 0 ? (
                        <span className="text-slate-400 dark:text-slate-500 italic">
                          {room.status_manual === 'NON_SEWA' ? 'Pos Satpam Kost' : 'Belum terisi'}
                        </span>
                      ) : (
                        <div className="space-y-0.5">
                          {occ.residents.map((r) => (
                            <span key={r.id} className="block text-slate-900 dark:text-white font-medium">
                              {r.nama || '(Pendamping)'}
                              {r.tipe === 'PENDAMPING' && (
                                <span className="text-[10px] text-purple-600 dark:text-purple-400 ml-1">(Pendamping)</span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            zoneStatus === 'NORMAL' ? 'bg-emerald-500' : 'bg-rose-500 animate-ping'
                          }`}
                        />
                        <span className="text-slate-600 dark:text-slate-400 truncate max-w-[120px]">
                          {zone?.nama}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {room.nomor_meter_listrik || '-'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenQrCode?.(room);
                          }}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg transition-colors cursor-pointer"
                          title={`Lihat & Cetak QR Code Kamar ${room.nomor}`}
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRoom(room.id);
                          }}
                          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer"
                        >
                          Detail →
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Tambah Kamar Baru</h2>
            <form onSubmit={handleCreateRoom} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Kamar</label>
                  <input
                    type="text"
                    value={newRoomNumber}
                    onChange={(e) => setNewRoomNumber(e.target.value)}
                    placeholder="Mis: 59"
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Blok / Gedung</label>
                  <select
                    value={newRoomBlock}
                    onChange={(e) => setNewRoomBlock(e.target.value as any)}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                  >
                    <option value="AB">A & B (Putra)</option>
                    <option value="C">Gedung C (Putri)</option>
                    <option value="D">Gedung D (Putri)</option>
                    <option value="E">Gedung E (Putri)</option>
                    <option value="PAV">Paviliun Suites (Putri)</option>
                  </select>
                </div>
              </div>

              {newRoomBlock === 'AB' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Atribut Gedung</label>
                  <select
                    value={newRoomBuilding}
                    onChange={(e) => setNewRoomBuilding(e.target.value as any)}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                  >
                    <option value="A">Gedung A</option>
                    <option value="B">Gedung B</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Lantai</label>
                  <select
                    value={newRoomFloor}
                    onChange={(e) => setNewRoomFloor(e.target.value)}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                    disabled={newRoomBlock === 'C' || newRoomBlock === 'PAV'}
                  >
                    <option value="1">Lantai 1</option>
                    <option value="2">Lantai 2</option>
                    <option value="3">Lantai 3</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe</label>
                  <select
                    value={newRoomType}
                    onChange={(e) => setNewRoomType(e.target.value as any)}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                  >
                    <option value="AC">AC</option>
                    <option value="NON_AC">Non-AC</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kapasitas</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={newRoomCap}
                    onChange={(e) => setNewRoomCap(Number(e.target.value))}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nomor Meter Token Listrik PLN
                </label>
                <input
                  type="text"
                  value={newRoomMeter}
                  onChange={(e) => setNewRoomMeter(e.target.value)}
                  placeholder="Contoh: 1420556659"
                  className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2.5 min-h-[44px] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 min-h-[44px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Simpan Kamar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
