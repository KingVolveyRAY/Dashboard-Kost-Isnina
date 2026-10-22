import React, { useState } from 'react';
import {
  AlertCircle,
  Building,
  CheckCircle2,
  Clock,
  DoorOpen,
  GraduationCap,
  Home,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  User,
  UserCheck,
  UserPlus,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { BlockCode, OccupancyType, ResidentType } from '../types';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGender?: 'L' | 'P';
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  initialGender = 'L',
}) => {
  const { rooms, registerNewResidentApplicant, getRoomOccupancy, pendingApprovals, residents, occupancies } = useKost();

  const [activeTab, setActiveTab] = useState<'DAFTAR' | 'CEK_STATUS'>('DAFTAR');

  // Form State
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [email, setEmail] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>(initialGender);
  const [kampusJurusan, setKampusJurusan] = useState('UIN Syarif Hidayatullah Jakarta');
  const [tipeKamarFilter, setTipeKamarFilter] = useState<'ALL' | 'AC' | 'NON_AC'>('ALL');
  const [targetRoomId, setTargetRoomId] = useState('');
  const [tipePenghuni, setTipePenghuni] = useState<ResidentType>('UTAMA');
  const [jenisHunian, setJenisHunian] = useState<OccupancyType>('MENGHUNI');
  const [jenisKendaraan, setJenisKendaraan] = useState<'NONE' | 'MOTOR' | 'MOBIL'>('MOTOR');
  const [platNomor, setPlatNomor] = useState('');
  const [password, setPassword] = useState('');
  const [catatan, setCatatan] = useState('');

  // Status Check State
  const [checkQuery, setCheckQuery] = useState('');
  const [checkResult, setCheckResult] = useState<{
    found: boolean;
    type?: 'APPROVED' | 'PENDING' | 'REJECTED';
    data?: any;
    message?: string;
  } | null>(null);

  // Success Confirmation State
  const [registeredSuccess, setRegisteredSuccess] = useState<{
    nama: string;
    kamarNomor: string;
    gedung: string;
    noHp: string;
    tipe: string;
    approvalId: string;
  } | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Filter available rooms based on selected gender & room type
  const availableRooms = rooms.filter((r) => {
    if (r.status_manual === 'NON_SEWA' || r.status_manual === 'PERBAIKAN') return false;

    // Gender check:
    // Putra -> Gedung A & B (block_code: 'AB')
    // Putri -> Gedung C, D, E, PAV
    const isPutraRoom = r.block_code === 'AB';
    if (jenisKelamin === 'L' && !isPutraRoom) return false;
    if (jenisKelamin === 'P' && isPutraRoom) return false;

    if (tipeKamarFilter !== 'ALL' && r.tipe !== tipeKamarFilter) return false;

    // Check capacity
    const occ = getRoomOccupancy(r.id);
    return occ.count < r.kapasitas;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!nama.trim()) {
      setErrorMessage('Nama lengkap wajib diisi');
      return;
    }

    if (!noHp.trim()) {
      setErrorMessage('Nomor WhatsApp wajib diisi untuk konfirmasi');
      return;
    }

    if (!targetRoomId) {
      setErrorMessage('Silakan pilih kamar yang diinginkan');
      return;
    }

    const targetRoom = rooms.find((r) => r.id === targetRoomId);
    if (!targetRoom) {
      setErrorMessage('Kamar tidak valid');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = registerNewResidentApplicant({
        nama,
        email: email || `${nama.toLowerCase().replace(/\s+/g, '')}@mhs.uinjkt.ac.id`,
        no_hp: noHp,
        jenis_kelamin: jenisKelamin,
        kampus_jurusan: kampusJurusan,
        target_room_id: targetRoomId,
        tipe: tipePenghuni,
        jenis_hunian: jenisHunian,
        password: password || '123456',
        catatan,
        kendaraan:
          jenisKendaraan !== 'NONE'
            ? {
                jenis: jenisKendaraan,
                plat: platNomor.trim().toUpperCase() || 'Belum ada plat',
              }
            : undefined,
      });

      setIsSubmitting(false);

      if (res.success && res.approvalId) {
        setRegisteredSuccess({
          nama,
          kamarNomor: targetRoom.nomor,
          gedung: targetRoom.block_code,
          noHp,
          tipe: targetRoom.tipe,
          approvalId: res.approvalId,
        });
      } else {
        setErrorMessage(res.error || 'Pendaftaran gagal');
      }
    }, 300);
  };

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const query = checkQuery.trim().toLowerCase();
    if (!query) return;

    // 1. Check pending approvals
    const pending = pendingApprovals.find(
      (p) =>
        p.email.toLowerCase() === query ||
        p.no_hp.replace(/\D/g, '') === query.replace(/\D/g, '') ||
        p.nama.toLowerCase().includes(query)
    );

    if (pending) {
      setCheckResult({
        found: true,
        type: 'PENDING',
        data: pending,
        message: `Pendaftaran atas nama ${pending.nama} untuk Kamar ${pending.target_room_nomor} (Gedung ${pending.target_room_block}) sedang MENUNGGU VERIFIKASI Ibu Kost.`,
      });
      return;
    }

    // 2. Check already approved & active residents
    const active = residents.find(
      (r) =>
        r.email?.toLowerCase() === query ||
        r.no_hp.replace(/\D/g, '') === query.replace(/\D/g, '') ||
        r.nama.toLowerCase().includes(query)
    );

    if (active) {
      const occ = occupancies.find((o) => o.resident_id === active.id && o.tanggal_keluar === null);
      const room = occ ? rooms.find((rm) => rm.id === occ.room_id) : null;
      setCheckResult({
        found: true,
        type: 'APPROVED',
        data: { ...active, room },
        message: `Selamat! Pendaftaran atas nama ${active.nama} telah DISETUJUI dan aktif di Kamar ${room?.nomor || '??'}. Anda sudah bisa login ke dashboard penghuni!`,
      });
      return;
    }

    setCheckResult({
      found: false,
      message: 'Data pendaftaran tidak ditemukan. Pastikan nomor WhatsApp atau nama yang Anda masukkan sesuai saat mendaftar.',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92dvh] sm:max-h-[92vh] overflow-y-auto transition-colors">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/logo.jpg"
              alt="Kost Isnina Logo"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl object-contain bg-white p-1 shadow-md shadow-emerald-950/20 border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                Pendaftaran Penghuni Kost Isnina
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                Hunian Mahasiswa & Mahasiswi UIN Syarif Hidayatullah Jakarta
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Daftar vs Cek Status */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mt-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('DAFTAR');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'DAFTAR'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Formulir Pendaftaran Baru
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('CEK_STATUS');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'CEK_STATUS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Cek Status Pendaftaran
          </button>
        </div>

        {/* TAB 1: FORMULIR PENDAFTARAN */}
        {activeTab === 'DAFTAR' && (
          <div className="mt-5">
            {registeredSuccess ? (
              /* Success Screen */
              <div className="text-center py-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950/10">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-1 rounded-full">
                    Pendaftaran Berhasil Dikirim!
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                    Terima Kasih, {registeredSuccess.nama}!
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto mt-1">
                    Permohonan sewa Kamar <strong>{registeredSuccess.kamarNomor}</strong> ({registeredSuccess.tipe} · Gedung {registeredSuccess.gedung}) telah masuk ke antrean persetujuan Ibu Hj. Isnina.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-left max-w-md mx-auto space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Nomor Registrasi:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">#{registeredSuccess.approvalId.slice(-6).toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Kamar Pilihan:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">Kamar {registeredSuccess.kamarNomor} (Gedung {registeredSuccess.gedung})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">WhatsApp Pelapor:</span>
                    <span className="font-mono text-slate-900 dark:text-white">{registeredSuccess.noHp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status Permohonan:</span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                      <Clock className="w-3 h-3" /> Menunggu Persetujuan
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${(import.meta.env?.VITE_OWNER_WHATSAPP || '628131000622').replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Halo Ibu Hj. Isnina, saya telah mengajukan pendaftaran sewa Kamar ${registeredSuccess.kamarNomor} di Kost Isnina atas nama ${registeredSuccess.nama} (${registeredSuccess.noHp}). Mohon info proses verifikasi & survei kamar. Terima kasih!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Konfirmasi ke WhatsApp Ibu Kost
                  </a>
                  <button
                    onClick={() => {
                      setRegisteredSuccess(null);
                      onClose();
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Tutup & Kembali
                  </button>
                </div>
              </div>
            ) : (
              /* Registration Form */
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {errorMessage && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 rounded-xl flex items-start gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Gender Selector: Crucial for building assignment */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    1. Jenis Kelamin (Penempatan Gedung Putra / Putri) *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setJenisKelamin('L');
                        setTargetRoomId('');
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        jenisKelamin === 'L'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/50 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>Putra (Laki-laki)</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300">
                          Gedung A & B
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Kamar 01–24 (Jl. Kertamukti, Pisangan Ciputat)
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setJenisKelamin('P');
                        setTargetRoomId('');
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        jenisKelamin === 'P'
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-2 ring-rose-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>Putri (Perempuan)</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-300">
                          Gedung C, D, E & Pav
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Kamar 25–58 (Jl. Pesanggrahan, dekat pintu barat UIN)
                      </p>
                    </button>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nama Lengkap (sesuai KTP/KTM) *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Contoh: Muhammad Ihsan"
                        className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-emerald-500"
                        required
                      />
                      <User className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nomor WhatsApp Aktif *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={noHp}
                        onChange={(e) => setNoHp(e.target.value)}
                        placeholder="08123456789 atau +62812..."
                        className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-base sm:text-xs outline-none focus:border-emerald-500"
                        required
                      />
                      <Phone className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Mahasiswa
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@mhs.uinjkt.ac.id"
                        className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-emerald-500"
                      />
                      <Mail className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Kampus, Fakultas & Jurusan
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={kampusJurusan}
                        onChange={(e) => setKampusJurusan(e.target.value)}
                        placeholder="Misal: UIN Jakarta - Fakultas Sains & Teknologi"
                        className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-emerald-500"
                      />
                      <GraduationCap className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                    </div>
                  </div>
                </div>

                {/* Room Selector with Type Filter */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 dark:text-slate-200">
                      2. Pilih Kamar yang Tersedia *
                    </label>
                    {/* Filter AC vs Non-AC */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setTipeKamarFilter('ALL')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                          tipeKamarFilter === 'ALL'
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                        }`}
                      >
                        Semua ({availableRooms.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipeKamarFilter('AC')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                          tipeKamarFilter === 'AC'
                            ? 'bg-cyan-600 text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                        }`}
                      >
                        Tipe AC
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipeKamarFilter('NON_AC')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                          tipeKamarFilter === 'NON_AC'
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                        }`}
                      >
                        Non-AC
                      </button>
                    </div>
                  </div>

                  <select
                    value={targetRoomId}
                    onChange={(e) => setTargetRoomId(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-500 cursor-pointer"
                    required
                  >
                    <option value="">-- Pilih Kamar (Menampilkan Kamar Siap Sewa) --</option>
                    {availableRooms.map((r) => {
                      const occ = getRoomOccupancy(r.id);
                      const sisaSlot = r.kapasitas - occ.count;
                      return (
                        <option key={r.id} value={r.id}>
                          Kamar {r.nomor} · Gedung {r.block_code}{r.lantai ? ` Lt ${r.lantai}` : ''} · [{r.tipe}] (Sisa {sisaSlot} slot kosong)
                        </option>
                      );
                    })}
                  </select>

                  {availableRooms.length === 0 && (
                    <p className="text-rose-600 dark:text-rose-400 text-[11px]">
                      Kamar untuk kategori ini sedang penuh. Silakan ganti tipe kamar atau hubungi Ibu Kost untuk informasi waiting list.
                    </p>
                  )}
                </div>

                {/* Additional Info: Role, Vehicle, PIN */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Peran Penghuni
                    </label>
                    <select
                      value={tipePenghuni}
                      onChange={(e) => setTipePenghuni(e.target.value as ResidentType)}
                      className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                    >
                      <option value="UTAMA">Penghuni Utama</option>
                      <option value="PENDAMPING">Pendamping / Sekamar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Kendaraan Pribadi
                    </label>
                    <select
                      value={jenisKendaraan}
                      onChange={(e) => setJenisKendaraan(e.target.value as any)}
                      className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                    >
                      <option value="MOTOR">Sepeda Motor</option>
                      <option value="NONE">Tidak Membawa Kendaraan</option>
                      <option value="MOBIL">Mobil (Parkir Terbatas)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {jenisKendaraan !== 'NONE' ? 'Plat Nomor Kendaraan' : 'PIN Akses Login'}
                    </label>
                    {jenisKendaraan !== 'NONE' ? (
                      <input
                        type="text"
                        value={platNomor}
                        onChange={(e) => setPlatNomor(e.target.value)}
                        placeholder="Contoh: B 1234 XYZ"
                        className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono uppercase text-base sm:text-xs"
                      />
                    ) : (
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Default: 123456"
                        className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                      />
                    )}
                  </div>
                </div>

                {/* Password input if vehicle is selected */}
                {jenisKendaraan !== 'NONE' && (
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Buat PIN / Password Akses Dashboard (6 karakter)
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Default PIN: 123456"
                        className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-emerald-500"
                      />
                      <Lock className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Catatan Tambahan / Tanggal Rencana Mulai Masuk
                  </label>
                  <textarea
                    rows={2}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Contoh: Rencana masuk tanggal 10 Oktober, mohon dibantu info pembayaran DP sewa."
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || availableRooms.length === 0}
                    className="w-full min-h-[48px] py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:scale-[0.99] text-white rounded-xl text-sm sm:text-xs font-bold shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Kirim Permohonan Pendaftaran Sewa</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Setelah pendaftaran dikirim, Ibu Hj. Isnina akan memverifikasi berkas dan menghubungi Anda via WhatsApp.
                  </p>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: CEK STATUS PENDAFTARAN */}
        {activeTab === 'CEK_STATUS' && (
          <div className="mt-5 space-y-4 text-xs">
            <form onSubmit={handleCheckStatus} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Masukkan Nomor WhatsApp atau Nama Anda saat mendaftar:
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={checkQuery}
                      onChange={(e) => setCheckQuery(e.target.value)}
                      placeholder="Contoh: 08123456789 atau nama Anda"
                      className="w-full p-2.5 pl-8 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs outline-none focus:border-indigo-500"
                      required
                    />
                    <Search className="w-4 h-4 absolute left-2.5 top-3.5 sm:top-3 text-slate-400" />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    Periksa
                  </button>
                </div>
              </div>
            </form>

            {checkResult && (
              <div className="p-4 rounded-2xl border transition-all animate-in fade-in duration-150 space-y-3">
                {checkResult.found ? (
                  checkResult.type === 'APPROVED' ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Pendaftaran Telah Disetujui!</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {checkResult.message}
                      </p>
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200">
                        Gunakan nomor kamar atau nomor WhatsApp Anda untuk masuk di halaman login utama.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                        <Clock className="w-5 h-5" />
                        <span>Menunggu Konfirmasi Pengelola</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {checkResult.message}
                      </p>
                      <a
                        href={`https://wa.me/${(import.meta.env?.VITE_OWNER_WHATSAPP || '628131000622').replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[11px] mt-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Hubungi Ibu Kost via WhatsApp
                      </a>
                    </div>
                  )
                ) : (
                  <div className="text-slate-500 dark:text-slate-400 space-y-1">
                    <p className="font-semibold text-rose-600 dark:text-rose-400">Data Tidak Ditemukan</p>
                    <p>{checkResult.message}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
