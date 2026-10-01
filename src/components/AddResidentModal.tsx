import React, { useState } from 'react';
import { AlertCircle, UserPlus, X } from 'lucide-react';
import { useKost } from '../context/KostContext';
import { Room } from '../types';

interface AddResidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRoomId?: string | null;
}

export const AddResidentModal: React.FC<AddResidentModalProps> = ({
  isOpen,
  onClose,
  defaultRoomId,
}) => {
  const { rooms, getRoomOccupancy, addResident, showToast } = useKost();

  const [roomId, setRoomId] = useState<string>(defaultRoomId || rooms[0]?.id || '');
  const [nama, setNama] = useState('');
  const [tipe, setTipe] = useState<'UTAMA' | 'PENDAMPING'>('UTAMA');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [jenisHunian, setJenisHunian] = useState<'MENGHUNI' | 'BARANG_SAJA'>('MENGHUNI');
  const [noHp, setNoHp] = useState('+628');
  const [email, setEmail] = useState('');
  const [kampusJurusan, setKampusJurusan] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [hasVehicle, setHasVehicle] = useState(false);
  const [vehicleType, setVehicleType] = useState<'MOTOR' | 'MOBIL'>('MOTOR');
  const [vehiclePlate, setVehiclePlate] = useState('B ');

  React.useEffect(() => {
    if (defaultRoomId && isOpen) {
      setRoomId(defaultRoomId);
      const targetRoom = rooms.find((r) => r.id === defaultRoomId);
      if (targetRoom) {
        if (targetRoom.block_code === 'AB') {
          setJenisKelamin('L');
        } else {
          setJenisKelamin('P');
        }
      }
    }
  }, [defaultRoomId, isOpen, rooms]);

  if (!isOpen) return null;

  // Filter rooms that have capacity
  const eligibleRooms = rooms.filter((r) => {
    if (r.status_manual === 'NON_SEWA' || r.status_manual === 'PERBAIKAN') return false;
    const occ = getRoomOccupancy(r.id);
    return occ.count < r.kapasitas || jenisHunian === 'BARANG_SAJA';
  });

  const selectedRoom = rooms.find((r) => r.id === roomId);

  // Check gender match
  const isPutraBlock = selectedRoom?.block_code === 'AB';
  const isPutriBlock = selectedRoom && ['C', 'D', 'E', 'PAV'].includes(selectedRoom.block_code);
  const hasGenderMismatch =
    (isPutraBlock && jenisKelamin === 'P') || (isPutriBlock && jenisKelamin === 'L');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tipe === 'UTAMA' && !nama.trim()) {
      showToast('Nama penghuni utama wajib diisi', 'error');
      return;
    }

    const resData = {
      nama: nama.trim() || (tipe === 'PENDAMPING' ? 'Penghuni Pendamping' : 'Penghuni Baru'),
      tipe,
      no_hp: noHp.trim(),
      email: email.trim() || undefined,
      jenis_kelamin: jenisKelamin,
      kampus_jurusan: kampusJurusan.trim() || undefined,
      keterangan: keterangan.trim() || undefined,
      kendaraan: hasVehicle ? { jenis: vehicleType, plat: vehiclePlate.trim() } : undefined,
    };

    const res = addResident(resData, roomId, jenisHunian);
    if (res.success) {
      onClose();
      // Reset form
      setNama('');
      setKeterangan('');
      setKampusJurusan('');
    } else {
      showToast(res.error || 'Gagal menambahkan penghuni', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Input Data Penghuni Baru</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Room Selector */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Pilih Kamar Tujuan (Kapasitas Tersedia)
            </label>
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs font-medium"
              required
            >
              {eligibleRooms.map((r) => {
                const occ = getRoomOccupancy(r.id);
                return (
                  <option key={r.id} value={r.id}>
                    Kamar {r.nomor} ({r.block_code} · {r.tipe}) — Terisi {occ.count}/{r.kapasitas} orang
                  </option>
                );
              })}
            </select>
          </div>

          {/* Gender warning if mismatch */}
          {hasGenderMismatch && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2 text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Peringatan Kesesuaian Peruntukan Gedung</p>
                <p className="mt-0.5 text-[11px]">
                  {isPutraBlock
                    ? 'Kamar ini berada di Gedung A & B (Khusus Putra). Anda memilih jenis kelamin Perempuan.'
                    : 'Kamar ini berada di Gedung Khusus Putri. Anda memilih jenis kelamin Laki-laki.'}
                  Admin dapat mengesampingkan jika ada kondisi khusus.
                </p>
              </div>
            </div>
          )}

          {/* Resident Type & Occupancy Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tipe Penghuni</label>
              <select
                value={tipe}
                onChange={(e) => setTipe(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="UTAMA">Penghuni Utama (Punya Akun)</option>
                <option value="PENDAMPING">Penghuni Pendamping (Tanpa Akun)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Hunian</label>
              <select
                value={jenisHunian}
                onChange={(e) => setJenisHunian(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="MENGHUNI">Menghuni (Tinggal Aktif)</option>
                <option value="BARANG_SAJA">Barang Saja (Gudang/Simpan)</option>
              </select>
            </div>
          </div>

          {/* Name & Gender */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Nama Lengkap {tipe === 'PENDAMPING' && '(Boleh Keterangan)'}
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder={tipe === 'PENDAMPING' ? 'Mis: Adik dari Siti' : 'Nama Mahasiswa/i'}
                className="w-full p-2 border border-slate-300 rounded-lg"
                required={tipe === 'UTAMA'}
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gender</label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="L">Laki-laki (Putra)</option>
                <option value="P">Perempuan (Putri)</option>
              </select>
            </div>
          </div>

          {/* Contact (Phone & Email) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">No. WhatsApp</label>
              <input
                type="text"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
                placeholder="+62812345678"
                className="w-full p-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email {tipe === 'PENDAMPING' && '(Opsional)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Campus / Faculty */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Kampus / Fakultas / Jurusan (UIN Jakarta)
            </label>
            <input
              type="text"
              value={kampusJurusan}
              onChange={(e) => setKampusJurusan(e.target.value)}
              placeholder="Mis: UIN Jakarta - Fakultas Kedokteran (FKIK)"
              className="w-full p-2 border border-slate-300 rounded-lg"
            />
          </div>

          {/* Notes for companion */}
          {tipe === 'PENDAMPING' && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Keterangan Relasi Pendamping
              </label>
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Mis: Teman sekelas dari Farhan, sekamar selama skripsi"
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
          )}

          {/* Vehicle Checkbox for Parking Tracking */}
          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
              <input
                type="checkbox"
                checked={hasVehicle}
                onChange={(e) => setHasVehicle(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Membawa Kendaraan (Parkir Motor ±30 / Mobil Maks. 2)
            </label>

            {hasVehicle && (
              <div className="mt-2.5 grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jenis Kendaraan
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as any)}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  >
                    <option value="MOTOR">Motor (Kapasitas ±30)</option>
                    <option value="MOBIL">Mobil (Maks. 2)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Nomor Plat
                  </label>
                  <input
                    type="text"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                    placeholder="B 1234 XYZ"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-semibold shadow-xs"
            >
              Simpan & Tempatkan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
