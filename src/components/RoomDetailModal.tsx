import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  Copy,
  DoorOpen,
  Edit,
  Key,
  LogOut,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { Room } from '../types';

interface RoomDetailModalProps {
  roomId: string | null;
  onClose: () => void;
  onOpenAddResident?: (roomId: string) => void;
  onOpenQrCode?: (room: Room) => void;
}

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  roomId,
  onClose,
  onOpenAddResident,
  onOpenQrCode,
}) => {
  const {
    rooms,
    residents,
    occupancies,
    wifiZones,
    currentUser,
    getRoomOccupancy,
    getZoneStatus,
    updateRoom,
    markRoomVacant,
    checkoutResident,
    showToast,
    setActiveTab,
  } = useKost();

  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingVacant, setIsConfirmingVacant] = useState(false);
  const [showQuickActionsDropdown, setShowQuickActionsDropdown] = useState(false);
  const [meterInput, setMeterInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [statusManualInput, setStatusManualInput] = useState<'PERBAIKAN' | 'NON_SEWA' | null>(null);

  if (!roomId) return null;

  const room = rooms.find((r) => r.id === roomId);
  if (!room) return null;

  const occInfo = getRoomOccupancy(room.id);
  const zone = wifiZones.find((z) => z.id === room.wifi_zone_id);
  const zoneStatus = zone ? getZoneStatus(zone.id) : 'NORMAL';

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';
  const isMyRoom = currentUser.kamar_nomor === room.nomor;

  const startEdit = () => {
    setMeterInput(room.nomor_meter_listrik || '');
    setNotesInput(room.keterangan || '');
    setStatusManualInput(room.status_manual);
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await updateRoom(room.id, {
      nomor_meter_listrik: meterInput.trim(),
      keterangan: notesInput.trim(),
      status_manual: statusManualInput,
    });
    if (result.success) setIsEditing(false);
  };

  const copyMeterNumber = () => {
    if (room.nomor_meter_listrik) {
      navigator.clipboard.writeText(room.nomor_meter_listrik);
      showToast('Nomor meter PLN disalin ke clipboard!', 'success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl sm:rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto text-slate-800 dark:text-slate-100 transition-colors">
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 sm:pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                Kamar {room.nomor}
              </span>
              <span
                className={`text-[11px] sm:text-xs px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                  room.tipe === 'AC' ? 'bg-cyan-100 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {room.tipe}
              </span>
              {room.block_code === 'AB' && (
                <span className="text-[11px] sm:text-xs px-2 py-0.5 rounded-md font-medium bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Gedung {room.gedung || 'A/B'}
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              Blok: {room.block_code === 'AB' ? 'Gedung A & B (Putra)' : room.block_code === 'PAV' ? 'Paviliun Suites (Putri)' : `Gedung ${room.block_code} (Putri)`}
              {' · '}
              {room.lantai ? `Lantai ${room.lantai}` : 'Satu Level (Tanpa Lantai)'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Actions Dropdown Menu */}
            {isOwnerOrAdmin && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowQuickActionsDropdown(!showQuickActionsDropdown)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-colors cursor-pointer"
                  title="Menu Aksi Cepat Kamar"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="inline text-xs font-bold">Aksi Cepat</span>
                  <span className="text-[10px] text-emerald-700">▾</span>
                </button>

                {showQuickActionsDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowQuickActionsDropdown(false)}
                    />
                    <div
                      className="absolute right-0 mt-1.5 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                      onClick={() => setShowQuickActionsDropdown(false)}
                    >
                      <div className="px-3 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Quick Actions Menu
                      </div>

                      {/* 1. Assign Resident Option */}
                      <button
                        type="button"
                        disabled={occInfo.isFull && room.status_manual === null}
                        onClick={() => {
                          if (room.status_manual) {
                            updateRoom(room.id, { status_manual: null });
                          }
                          onClose();
                          onOpenAddResident?.(room.id);
                        }}
                        className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-800 dark:text-slate-200 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">Assign Resident</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {occInfo.isFull ? 'Kapasitas penuh (2/2)' : 'Tempatkan penghuni di kamar ini'}
                          </div>
                        </div>
                      </button>

                      {/* 2. Mark Room as Vacant Option */}
                      <button
                        type="button"
                        disabled={occInfo.count === 0 && room.status_manual === null}
                        onClick={() => setIsConfirmingVacant(true)}
                        className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-800 dark:text-slate-200 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer"
                      >
                        <DoorOpen className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">Mark Room as Vacant</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {occInfo.count === 0 && room.status_manual === null
                              ? 'Kamar sudah berstatus kosong'
                              : 'Kosongkan kamar dan checkout penghuni'}
                          </div>
                        </div>
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                      {/* 3. Toggle Status Perbaikan */}
                      <button
                        type="button"
                        onClick={() => {
                          const newStatus = room.status_manual === 'PERBAIKAN' ? null : 'PERBAIKAN';
                          updateRoom(room.id, { status_manual: newStatus });
                        }}
                        className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>{room.status_manual === 'PERBAIKAN' ? 'Selesai Perbaikan (Normal)' : 'Tandai Dalam Perbaikan'}</span>
                      </button>

                      {/* 4. QR Lapor WhatsApp */}
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenQrCode?.(room);
                        }}
                        className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Lihat QR Lapor WhatsApp</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">Status Okupansi</span>
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  occInfo.statusLabel === 'Kosong'
                    ? 'bg-emerald-500'
                    : occInfo.statusLabel === 'Non-sewa'
                    ? 'bg-slate-400'
                    : occInfo.statusLabel === 'Perbaikan'
                    ? 'bg-amber-500'
                    : 'bg-indigo-600'
                }`}
              />
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{occInfo.statusLabel}</span>
              {occInfo.statusLabel !== 'Non-sewa' && (
                <span className="font-mono text-slate-600 dark:text-slate-400 font-semibold">
                  ({occInfo.count}/{room.kapasitas})
                </span>
              )}
            </div>
            {occInfo.isBarangSaja && (
              <span className="mt-1 inline-block text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950/60 px-2 py-0.5 rounded-md">
                Kamar Barang Saja
              </span>
            )}
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">Koneksi WiFi ({zone?.nama})</span>
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  zoneStatus === 'NORMAL' ? 'bg-emerald-500' : 'bg-rose-500 animate-ping'
                }`}
              />
              <span
                className={`font-bold text-sm ${
                  zoneStatus === 'NORMAL' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {zoneStatus === 'NORMAL' ? 'Normal' : 'Ada Gangguan'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 truncate">{zone?.nama}</span>
          </div>
        </div>

        {/* Token Listrik PLN Section (FAC-03) */}
        {(isOwnerOrAdmin || isMyRoom) && (
          <div className="mt-4 p-3.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-bold text-amber-900 dark:text-amber-200">Nomor Meter Token Listrik PLN</span>
              </div>
              {room.nomor_meter_listrik && (
                <button
                  onClick={copyMeterNumber}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:text-amber-950 bg-white/80 dark:bg-slate-800 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-700 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Salin
                </button>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-mono text-base font-bold text-slate-900 dark:text-white tracking-wider">
                {room.nomor_meter_listrik || 'Belum diisi oleh Admin'}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Isi mandiri oleh penghuni</span>
            </div>
          </div>
        )}

        {/* Quick Actions Section (Aksi Cepat Pengelola) */}
        {isOwnerOrAdmin && (
          <div className="mt-4 p-3.5 bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-slate-50 dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-slate-900 border border-emerald-200/90 dark:border-emerald-800/50 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
                  Quick Actions (Aksi Cepat)
                </span>
              </div>
              <span className="text-[10px] font-semibold bg-emerald-100/90 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                1-Klik Pengelola
              </span>
            </div>

            {/* Confirmation Banner for Mark Room as Vacant */}
            {isConfirmingVacant ? (
              <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl animate-in fade-in duration-150">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-rose-900">
                      Konfirmasi Kosongkan Kamar {room.nomor}?
                    </p>
                    <p className="text-rose-700 text-[11px] mt-0.5 leading-relaxed">
                      {occInfo.count > 0 ? (
                        <>
                          Seluruh penghuni aktif (<strong>{occInfo.count} orang</strong>:{' '}
                          {occInfo.residents.map((r) => r.nama).join(', ')}) akan otomatis dicatat checkout.
                        </>
                      ) : (
                        'Status khusus (Perbaikan/Non-sewa) akan direset ke normal.'
                      )}{' '}
                      Status kamar akan langsung diperbarui menjadi <strong>Kosong</strong>.
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          markRoomVacant(room.id);
                          setIsConfirmingVacant(false);
                        }}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ya, Kosongkan Kamar
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsConfirmingVacant(false)}
                        className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg font-medium text-xs cursor-pointer transition-colors"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {/* 1. Direct Assign Resident Button */}
                  <button
                    type="button"
                    disabled={occInfo.isFull && room.status_manual === null}
                    onClick={() => {
                      if (room.status_manual) {
                        updateRoom(room.id, { status_manual: null });
                      }
                      onClose();
                      onOpenAddResident?.(room.id);
                    }}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                      occInfo.isFull && room.status_manual === null
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 hover:shadow-xs active:scale-[0.98]'
                    }`}
                    title={occInfo.isFull ? 'Kamar sudah terisi penuh' : 'Tempatkan penghuni baru ke kamar ini'}
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>{occInfo.isFull ? 'Kamar Penuh' : 'Assign Resident'}</span>
                  </button>

                  {/* 2. Direct Mark Room as Vacant Button */}
                  <button
                    type="button"
                    disabled={occInfo.count === 0 && room.status_manual === null}
                    onClick={() => setIsConfirmingVacant(true)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                      occInfo.count === 0 && room.status_manual === null
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : 'bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 hover:border-rose-400 active:scale-[0.98]'
                    }`}
                    title={
                      occInfo.count === 0 && room.status_manual === null
                        ? 'Kamar saat ini sudah berstatus kosong'
                        : 'Checkout seluruh penghuni dan set status kamar ke Kosong'
                    }
                  >
                    <DoorOpen className="w-4 h-4 shrink-0" />
                    <span>
                      {occInfo.count === 0 && room.status_manual === null
                        ? 'Sudah Kosong'
                        : 'Mark Room as Vacant'}
                    </span>
                  </button>
                </div>

                {/* Secondary Quick Action Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                  <span className="text-slate-500 font-medium">Opsi Cepat:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newStatus = room.status_manual === 'PERBAIKAN' ? null : 'PERBAIKAN';
                      updateRoom(room.id, { status_manual: newStatus });
                    }}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                      room.status_manual === 'PERBAIKAN'
                        ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Wrench className="w-3 h-3 text-amber-600" />
                    {room.status_manual === 'PERBAIKAN' ? 'Selesai Perbaikan' : 'Set Perbaikan'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const newStatus = room.status_manual === 'NON_SEWA' ? null : 'NON_SEWA';
                      updateRoom(room.id, { status_manual: newStatus });
                    }}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                      room.status_manual === 'NON_SEWA'
                        ? 'bg-slate-700 text-white border-slate-700 font-bold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldAlert className="w-3 h-3 text-slate-500" />
                    {room.status_manual === 'NON_SEWA' ? 'Bukan Non-Sewa' : 'Set Pos Satpam'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Residents list */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              Penghuni Kamar Saat Ini ({occInfo.residents.length})
            </h3>
            {isOwnerOrAdmin && !occInfo.isFull && room.status_manual === null && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAddResident?.(room.id);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                + Tambah Penghuni
              </button>
            )}
          </div>

          {occInfo.residents.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center bg-slate-50/50 dark:bg-slate-800/40">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {room.status_manual === 'NON_SEWA'
                  ? 'Kamar ini difungsikan untuk pos satpam / non-sewa.'
                  : 'Kamar ini saat ini belum memiliki penghuni aktif (Kosong).'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {occInfo.residents.map((res) => {
                const occ = occInfo.occupancies.find((o) => o.resident_id === res.id);
                return (
                  <div
                    key={res.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 flex items-start justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {res.nama || '(Penghuni Pendamping)'}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                            res.tipe === 'UTAMA'
                              ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                              : 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300'
                          }`}
                        >
                          {res.tipe}
                        </span>
                        {occ?.jenis_hunian === 'BARANG_SAJA' && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                            Barang Saja
                          </span>
                        )}
                      </div>

                      {/* Details visible only to Owner/Admin or self */}
                      {isOwnerOrAdmin && (
                        <div className="mt-1 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {res.kampus_jurusan && <p>🎓 {res.kampus_jurusan}</p>}
                          {res.no_hp && <p className="font-mono">📱 {res.no_hp}</p>}
                          {res.keterangan && <p className="italic text-slate-600 dark:text-slate-300">📝 {res.keterangan}</p>}
                          {res.kendaraan && (
                            <p>
                              🚗 {res.kendaraan.jenis}: {res.kendaraan.plat}
                            </p>
                          )}
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">
                            Masuk sejak: {occ?.tanggal_masuk || '-'}
                          </p>
                        </div>
                      )}
                    </div>

                    {isOwnerOrAdmin && (
                      <button
                        onClick={() => {
                          if (window.confirm(`Catat checkout untuk penghuni ${res.nama}?`)) {
                            checkoutResident(res.id);
                          }
                        }}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 flex items-center gap-1 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
                        title="Checkout Penghuni"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                        Checkout
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Note / Keterangan */}
        {room.keterangan && !isEditing && (
          <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-0.5">Catatan Kamar:</span>
            {room.keterangan}
          </div>
        )}

        {/* Edit Form for Admin */}
        {isEditing && (
          <form onSubmit={handleSaveEdit} className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-300 dark:border-slate-700 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Ubah Pengaturan Kamar</h4>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nomor Meter Listrik Token PLN
              </label>
              <input
                type="text"
                value={meterInput}
                onChange={(e) => setMeterInput(e.target.value)}
                placeholder="Contoh: 1420556601"
                className="w-full text-base sm:text-xs font-mono p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status Khusus
              </label>
              <select
                value={statusManualInput || ''}
                onChange={(e) => setStatusManualInput((e.target.value || null) as any)}
                className="w-full text-base sm:text-xs p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Normal (Sesuai Hunian)</option>
                <option value="PERBAIKAN" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Dalam Perbaikan (Manual)</option>
                <option value="NON_SEWA" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Non-sewa (Kamar Satpam/Fasilitas)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Catatan Kamar
              </label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Mis: Kamar kosong / Sewa barang saja"
                className="w-full text-base sm:text-xs p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-2 min-h-[40px] text-xs text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[40px] text-xs bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-semibold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        )}

        {/* Modal Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenQrCode?.(room);
              }}
              className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 min-h-[40px] rounded-xl font-bold transition-colors cursor-pointer shadow-2xs"
              title="Lihat dan cetak QR laporan kamar"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              QR Lapor WhatsApp
            </button>

            {isOwnerOrAdmin && !isEditing && (
              <button
                onClick={startEdit}
                className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 px-3.5 py-2 min-h-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-medium cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit Info
              </button>
            )}
            <button
              onClick={() => {
                onClose();
                setActiveTab('damage');
              }}
              className="flex items-center gap-1 text-xs text-rose-700 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 border border-rose-200 dark:border-rose-900/60 px-3.5 py-2 min-h-[40px] rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 font-medium cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              Lapor Kerusakan
            </button>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-semibold px-4 py-2 min-h-[40px] bg-slate-900 dark:bg-slate-800 text-white rounded-xl hover:bg-slate-800 dark:hover:bg-slate-700 border border-transparent dark:border-slate-700 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
