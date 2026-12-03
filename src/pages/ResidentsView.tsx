import { GlassCard, RevealTitle } from '../components/GlassMotion';
import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Car,
  CheckCircle2,
  Clock,
  Filter,
  History,
  LogOut,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { Resident } from '../types';

export const ResidentsView: React.FC<{
  onOpenAddResident: () => void;
  onSelectRoom: (roomId: string) => void;
}> = ({ onOpenAddResident, onSelectRoom }) => {
  const {
    residents,
    occupancies,
    rooms,
    currentUser,
    checkoutResident,
    transferResidentRoom,
    getRoomOccupancy,
    showToast,
  } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  const [search, setSearch] = useState('');
  const [filterBlock, setFilterBlock] = useState('ALL');
  const [filterFloor, setFilterFloor] = useState('ALL');
  const [filterRoomStatus, setFilterRoomStatus] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'AKTIF' | 'CHECKOUT' | 'ALL'>('AKTIF');

  // Transfer room modal state
  const [transferResId, setTransferResId] = useState<string | null>(null);
  const [targetRoomId, setTargetRoomId] = useState<string>('');

  // Active vs checked out occupancies
  const residentRows = residents.map((res) => {
    const activeOcc = occupancies.find((o) => o.resident_id === res.id && o.tanggal_keluar === null);
    const pastOccs = occupancies.filter((o) => o.resident_id === res.id && o.tanggal_keluar !== null);
    const room = activeOcc ? rooms.find((r) => r.id === activeOcc.room_id) : null;
    const occInfo = room ? getRoomOccupancy(room.id) : null;
    return {
      res,
      activeOcc,
      pastOccs,
      room,
      occInfo,
      isCurrentlyActive: Boolean(activeOcc),
    };
  });

  const filteredResidentRows = residentRows.filter(({ res, room, occInfo, isCurrentlyActive }) => {
    // Status filter (active vs checkout)
    if (filterStatus === 'AKTIF' && !isCurrentlyActive) return false;
    if (filterStatus === 'CHECKOUT' && isCurrentlyActive) return false;

    // Block filter
    if (filterBlock !== 'ALL' && room?.block_code !== filterBlock) return false;

    // Floor filter
    if (filterFloor !== 'ALL') {
      if (!room) return false;
      if (filterFloor === 'NULL' && room.lantai !== null) return false;
      if (filterFloor !== 'NULL' && room.lantai !== Number(filterFloor)) return false;
    }

    // Room Status filter
    if (filterRoomStatus !== 'ALL') {
      if (!room || !occInfo) return false;
      if (filterRoomStatus === 'PENUH' && !occInfo.isFull) return false;
      if (filterRoomStatus === 'TERISI_SEBAGIAN' && (occInfo.isFull || occInfo.isBarangSaja || occInfo.count === 0)) return false;
      if (filterRoomStatus === 'BARANG_SAJA' && !occInfo.isBarangSaja) return false;
    }

    // Resident Type filter
    if (filterType !== 'ALL' && res.tipe !== filterType) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = res.nama.toLowerCase().includes(q);
      const matchRoom = room?.nomor.toLowerCase().includes(q);
      const matchFaculty = res.kampus_jurusan?.toLowerCase().includes(q);
      const matchPhone = res.no_hp.toLowerCase().includes(q);
      const matchPlate = res.kendaraan?.plat.toLowerCase().includes(q);
      const matchFloor = room?.lantai ? `lantai ${room.lantai}`.includes(q) || `lt ${room.lantai}`.includes(q) : false;
      if (!matchName && !matchRoom && !matchFaculty && !matchPhone && !matchPlate && !matchFloor) {
        return false;
      }
    }

    return true;
  });

  const handleOpenTransfer = (resId: string) => {
    setTransferResId(resId);
    // Find eligible rooms with capacity
    const eligible = rooms.filter((r) => {
      if (r.status_manual) return false;
      const occ = getRoomOccupancy(r.id);
      return occ.count < r.kapasitas;
    });
    if (eligible.length > 0) {
      setTargetRoomId(eligible[0].id);
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferResId || !targetRoomId) return;

    const res = await transferResidentRoom(transferResId, targetRoomId);
    if (res.success) {
      setTransferResId(null);
    } else {
      showToast(res.error || 'Gagal memindahkan kamar', 'error');
    }
  };

  // Rooms with capacity for transfer
  const eligibleRoomsForTransfer = rooms.filter((r) => {
    if (r.status_manual) return false;
    const occ = getRoomOccupancy(r.id);
    return occ.count < r.kapasitas;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <RevealTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Daftar & Penempatan Penghuni</RevealTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pengelolaan penghuni utama, pendamping sekamar, dan pencatatan masa sewa
          </p>
        </div>

        {isOwnerOrAdmin && (
          <button
            onClick={onOpenAddResident}
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            + Tambah Penghuni Baru
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <GlassCard className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 transition-colors">
        {/* Row 1: Search Bar & Status Tabs */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Box with Clear Button */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama penghuni, kamar (mis: 01, 31), kampus/jurusan, no. HP, atau plat nomor..."
              className="w-full pl-9 pr-9 py-2.5 sm:py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-emerald-500 focus:outline-hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md"
                title="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs shrink-0 self-start md:self-auto border dark:border-slate-800">
            <button
              onClick={() => setFilterStatus('AKTIF')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filterStatus === 'AKTIF'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Penghuni Aktif
            </button>
            <button
              onClick={() => setFilterStatus('CHECKOUT')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filterStatus === 'CHECKOUT'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Riwayat Checkout
            </button>
            <button
              onClick={() => setFilterStatus('ALL')}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua
            </button>
          </div>
        </div>

        {/* Row 2: Filter Dropdowns (Status Kamar, Lantai, Gedung, Peran) */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">Status Kamar:</span>
            <select
              value={filterRoomStatus}
              onChange={(e) => setFilterRoomStatus(e.target.value)}
              className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Semua Status Kamar</option>
              <option value="TERISI_SEBAGIAN">Terisi Sebagian (1/2)</option>
              <option value="PENUH">Kamar Penuh (2/2 atau 3/3)</option>
              <option value="BARANG_SAJA">Kamar Sewa Barang Saja</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">Lantai:</span>
            <select
              value={filterFloor}
              onChange={(e) => setFilterFloor(e.target.value)}
              className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Semua Lantai</option>
              <option value="1">Lantai 1</option>
              <option value="2">Lantai 2</option>
              <option value="3">Lantai 3</option>
              <option value="NULL">1 Level / Paviliun</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">Gedung:</span>
            <select
              value={filterBlock}
              onChange={(e) => setFilterBlock(e.target.value)}
              className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Semua Gedung</option>
              <option value="AB">A & B (Putra)</option>
              <option value="C">Gedung C (Putri)</option>
              <option value="D">Gedung D (Putri)</option>
              <option value="E">Gedung E (Putri)</option>
              <option value="PAV">Paviliun Suites (Putri)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">Peran:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Semua Peran</option>
              <option value="UTAMA">Utama (Akun)</option>
              <option value="PENDAMPING">Pendamping</option>
            </select>
          </div>
        </div>

        {/* Row 3: Results Summary and Reset */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <span>
            Menampilkan <strong className="text-slate-900 dark:text-white">{filteredResidentRows.length}</strong> data penghuni
            {search && (
              <span className="ml-1 text-slate-600 dark:text-slate-400">
                untuk pencarian <span className="font-semibold text-emerald-700 dark:text-emerald-400">"{search}"</span>
              </span>
            )}
          </span>
          {(search || filterBlock !== 'ALL' || filterFloor !== 'ALL' || filterRoomStatus !== 'ALL' || filterType !== 'ALL' || filterStatus !== 'AKTIF') && (
            <button
              onClick={() => {
                setSearch('');
                setFilterBlock('ALL');
                setFilterFloor('ALL');
                setFilterRoomStatus('ALL');
                setFilterType('ALL');
                setFilterStatus('AKTIF');
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
            >
              Reset Semua Filter
            </button>
          )}
        </div>
      </GlassCard>

      {/* Resident List */}
      <GlassCard className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="md:hidden px-4 py-2 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>💡 Geser tabel ke samping untuk info kamar & kontak</span>
          <span className="text-slate-400 text-[10px]">Swipe ➔</span>
        </div>
        <div className="overflow-x-auto touch-pan-x">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Nama Penghuni</th>
                <th className="py-3 px-3">Kamar</th>
                <th className="py-3 px-3">Gedung / Peruntukan</th>
                <th className="py-3 px-3">Tipe / Hunian</th>
                <th className="py-3 px-4">Kampus & Kontak</th>
                <th className="py-3 px-3">Kendaraan</th>
                <th className="py-3 px-3">Masa Huni</th>
                {isOwnerOrAdmin && <th className="py-3 px-4 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredResidentRows.map(({ res, room, occInfo, activeOcc, isCurrentlyActive }) => (
                <tr key={res.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 transition-colors">
                  {/* Name */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                          res.jenis_kelamin === 'L'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/50'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border dark:border-rose-800/50'
                        }`}
                      >
                        {res.nama ? res.nama.charAt(0) : 'P'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            {res.nama || '(Penghuni Pendamping)'}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                              res.tipe === 'UTAMA'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border dark:border-emerald-800/40'
                                : 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border dark:border-purple-800/40'
                            }`}
                          >
                            {res.tipe}
                          </span>
                        </div>
                        {res.keterangan && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-0.5">
                            {res.keterangan}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Room, Floor & Occupancy Status */}
                  <td className="py-3 px-3">
                    {room ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectRoom(room.id)}
                            className="font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-900 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 hover:text-emerald-800 dark:hover:text-emerald-300 px-2 py-0.5 rounded transition-colors text-xs border dark:border-slate-800 cursor-pointer"
                          >
                            Kamar {room.nomor}
                          </button>
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-mono border dark:border-slate-800">
                            {room.lantai ? `Lt ${room.lantai}` : '1 Level'}
                          </span>
                        </div>
                        {occInfo && (
                          <div className="flex items-center gap-1 text-[10px]">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                occInfo.isFull
                                  ? 'bg-indigo-600'
                                  : occInfo.isBarangSaja
                                  ? 'bg-purple-600'
                                  : 'bg-emerald-600'
                              }`}
                            />
                            <span className="text-slate-500 dark:text-slate-400 font-medium">
                              {occInfo.isBarangSaja
                                ? 'Barang Saja'
                                : occInfo.isFull
                                ? `Penuh (${occInfo.count}/${room.kapasitas})`
                                : `Terisi (${occInfo.count}/${room.kapasitas})`}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500 italic">Sudah Checkout</span>
                    )}
                  </td>

                  {/* Block / Gender */}
                  <td className="py-3 px-3">
                    <div className="text-slate-700 dark:text-slate-300 font-medium">
                      {room ? (
                        <>
                          <span>
                            {room.block_code === 'AB'
                              ? `Gedung ${room.gedung}`
                              : `Gedung ${room.block_code}`}
                          </span>
                          <span className="text-slate-400 dark:text-slate-500 block text-[11px]">
                            {room.block_code === 'AB' ? 'Khusus Putra' : 'Khusus Putri'}
                          </span>
                        </>
                      ) : (
                        '-'
                      )}
                    </div>
                  </td>

                  {/* Type / Occupancy */}
                  <td className="py-3 px-3">
                    <div className="space-y-0.5">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          room?.tipe === 'AC'
                            ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300 border dark:border-cyan-800/40'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border dark:border-slate-800'
                        }`}
                      >
                        {room?.tipe || '-'}
                      </span>
                      {activeOcc?.jenis_hunian === 'BARANG_SAJA' && (
                        <span className="block text-[10px] text-purple-700 dark:text-purple-300 font-semibold mt-0.5">
                          Barang Saja
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Campus & Contact */}
                  <td className="py-3 px-4">
                    <div className="space-y-0.5 text-slate-700 dark:text-slate-300">
                      <p className="font-medium truncate max-w-[200px]">
                        {res.kampus_jurusan || '-'}
                      </p>
                      <p className="font-mono text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {res.no_hp || '-'}
                      </p>
                    </div>
                  </td>

                  {/* Vehicle */}
                  <td className="py-3 px-3">
                    {res.kendaraan ? (
                      <div className="flex items-center gap-1 font-mono text-[11px]">
                        <Car className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{res.kendaraan.plat}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">-</span>
                    )}
                  </td>

                  {/* Dates */}
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {activeOcc ? (
                      <span>Masuk: {activeOcc.tanggal_masuk}</span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">Checkout</span>
                    )}
                  </td>

                  {/* Actions (Owner/Admin) */}
                  {isOwnerOrAdmin && (
                    <td className="py-3 px-4 text-right">
                      {isCurrentlyActive && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenTransfer(res.id)}
                            className="p-1 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer transition-colors"
                            title="Pindah Kamar"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Proses checkout untuk ${res.nama}?`)) {
                                checkoutResident(res.id);
                              }
                            }}
                            className="p-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer transition-colors"
                            title="Checkout"
                          >
                            <LogOut className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Transfer Room Modal */}
      {transferResId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <GlassCard className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Pindah Kamar Penghuni</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Pilih kamar baru yang memiliki kapasitas kosong
            </p>

            <form onSubmit={handleExecuteTransfer} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kamar Tujuan</label>
                {eligibleRoomsForTransfer.length === 0 ? (
                  <p className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-amber-800 dark:text-amber-200 text-xs">
                    Saat ini tidak ada kamar kosong yang tersedia untuk mutasi. Seluruh kamar sedang penuh atau dalam perbaikan.
                  </p>
                ) : (
                  <select
                    value={targetRoomId}
                    onChange={(e) => setTargetRoomId(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                    required
                  >
                    {eligibleRoomsForTransfer.map((r) => {
                      const occ = getRoomOccupancy(r.id);
                      return (
                        <option key={r.id} value={r.id}>
                          Kamar {r.nomor} ({r.block_code} · {r.tipe}) — Terisi {occ.count}/{r.kapasitas}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTransferResId(null)}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={eligibleRoomsForTransfer.length === 0}
                  className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-lg font-semibold shadow-md shadow-emerald-950/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Konfirmasi Pindah
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
