import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  DoorOpen,
  Eye,
  EyeOff,
  Home,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  Users,
  Wifi,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { RegisterModal } from '../components/RegisterModal';

export const LoginView: React.FC = () => {
  const {
    loginWithCredentials,
    signUpWithCredentials,
    isSupabaseActive,
    rooms,
    getRoomOccupancy,
  } = useKost();

  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register Form State
  const [regNama, setRegNama] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNoHp, setRegNoHp] = useState('628');
  const [regRole, setRegRole] = useState<'PENGHUNI' | 'ADMIN'>('PENGHUNI');
  const [regKamarNomor, setRegKamarNomor] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Filter and sort available rooms for registration
  const sortedRooms = [...rooms]
    .filter((r) => r.status_manual !== 'NON_SEWA')
    .sort((a, b) => parseInt(a.nomor, 10) - parseInt(b.nomor, 10));

  const selectedRoomObj = regKamarNomor ? rooms.find((r) => r.nomor === regKamarNomor) : null;
  const selectedOccInfo = selectedRoomObj ? getRoomOccupancy(selectedRoomObj.id) : null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      const res = await loginWithCredentials(identifier, password);
      if (!res.success) {
        setErrorMsg(res.error || 'Login gagal. Periksa kembali email/nomor kamar dan password Anda.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan sistem saat login.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok dengan password yang dimasukkan.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Password wajib minimal 6 karakter.');
      return;
    }

    if (regRole === 'PENGHUNI' && !regKamarNomor) {
      setErrorMsg('Silakan pilih nomor kamar kost yang Anda tempati.');
      return;
    }

    if (regRole === 'PENGHUNI' && regKamarNomor) {
      const room = rooms.find((r) => r.nomor === regKamarNomor);
      if (room) {
        const occ = getRoomOccupancy(room.id);
        if (occ.count >= room.kapasitas) {
          setErrorMsg(`Kamar ${room.nomor} sudah penuh (${room.kapasitas}/${room.kapasitas} orang). Silakan pilih kamar lain.`);
          return;
        }
      }
    }

    setIsLoading(true);
    try {
      const res = await signUpWithCredentials(regEmail, regPassword, {
        nama: regNama,
        no_hp: regNoHp,
        role: regRole,
        kamar_nomor: regRole === 'PENGHUNI' && regKamarNomor ? regKamarNomor.padStart(2, '0') : undefined,
      });

      if (!res.success) {
        setErrorMsg(res.error || 'Gagal mendaftar akun baru.');
      } else {
        setSuccessMsg('Pendaftaran berhasil! Akun Anda kini aktif.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kendala saat registrasi akun.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-white relative overflow-hidden">
      {/* Background Decorative Ambient Blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Simple Brand Bar */}
      <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md px-6 py-4 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Kost Isnina Logo"
              className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shadow-lg shadow-emerald-950/40 border border-slate-700/60"
            />
            <div>
              <h1 className="text-base font-black text-white tracking-tight leading-none">
                KOST ISNINA
              </h1>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide mt-0.5">
                UIN Syarif Hidayatullah Jakarta
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400">
            {isSupabaseActive ? (
              <span className="flex items-center gap-1.5 bg-emerald-950/70 text-emerald-300 px-3 py-1 rounded-full border border-emerald-800/60">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                Cloud Supabase Aktif
              </span>
            ) : (
              <span className="flex items-center gap-1.5 bg-slate-800/80 text-slate-300 px-3 py-1 rounded-full border border-slate-700/60">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Sistem Terpadu 58 Kamar
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Auth Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 z-10 flex flex-col lg:flex-row items-center justify-center gap-10">
        {/* Left Column: Kost Information */}
        <div className="w-full lg:w-1/2 space-y-6 text-left">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="Logo Resmi Kost Isnina"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-contain bg-white p-1 shadow-xl shadow-emerald-950/40 border border-emerald-500/30"
            />
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Portal Resmi Pengelolaan & Pelaporan Kost</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Selamat Datang di <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Kost Isnina
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
              Sistem informasi manajemen hunian mahasiswa UIN Syarif Hidayatullah Jakarta. Monitoring 58 kamar, 11 zona WiFi router terisolir, dan notifikasi pelaporan fasilitas langsung ke pengelola.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-slate-800/60 backdrop-blur-xs rounded-xl border border-slate-700/50">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <Layers className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">58 Kamar</span>
              </div>
              <p className="text-[11px] text-slate-400">Putra (Gedung A/B) & Putri (C/D/E/Pav)</p>
            </div>

            <div className="p-3 bg-slate-800/60 backdrop-blur-xs rounded-xl border border-slate-700/50">
              <div className="flex items-center gap-2 text-cyan-400 mb-1">
                <Wifi className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">11 Router WiFi</span>
              </div>
              <p className="text-[11px] text-slate-400">Terisolasi per lantai dan gedung</p>
            </div>

            <div className="p-3 bg-slate-800/60 backdrop-blur-xs rounded-xl border border-slate-700/50 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 text-purple-400 mb-1">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">WhatsApp Auto</span>
              </div>
              <p className="text-[11px] text-slate-400">Diteruskan instan ke WhatsApp pengelola</p>
            </div>
          </div>

          {/* Info cards */}
          <div className="space-y-2 pt-1 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Penghuni Kost:</strong> Lapor kerusakan fasilitas kamar, pantau status tiket, cek nomor meter PLN, dan lapor kendala WiFi.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Pengelola (Ibu Kost & Admin):</strong> Kelola alokasi kamar sewa, data penghuni, penetapan biaya servis, dan pemantauan router.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Card */}
        <div className="w-full lg:w-1/2 max-w-md">
          <div className="bg-slate-950/80 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-5">
            {/* Calon Penghuni Sewa Kamar CTA */}
            <div className="p-3.5 bg-gradient-to-r from-emerald-950/70 via-teal-950/70 to-slate-900 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3 text-xs shadow-md">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <p className="font-bold text-emerald-300">Calon Penghuni Baru?</p>
                </div>
                <p className="text-[11px] text-slate-400">Pilih kamar kosong & booking sewa online</p>
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterModalOpen(true)}
                className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl font-bold shadow-md shadow-emerald-950/40 shrink-0 cursor-pointer flex items-center gap-1.5 text-xs transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Daftar Sewa
              </button>
            </div>

            {/* Auth Mode Toggle Tabs (Masuk vs Daftar) */}
            <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('LOGIN');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMode === 'LOGIN'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                Masuk ke Akun
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('REGISTER');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMode === 'REGISTER'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Daftar Akun Baru
              </button>
            </div>

            {/* Alert / Notifications */}
            {errorMsg && (
              <div className="p-3 bg-rose-950/70 border border-rose-800/80 rounded-xl text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-950/70 border border-emerald-800/80 rounded-xl text-emerald-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{successMsg}</p>
              </div>
            )}

            {/* ===================== TAB 1: FORM LOGIN ===================== */}
            {authMode === 'LOGIN' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Email / Nomor Kamar / No. WhatsApp
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Contoh: rayhanramadan402@gmail.com atau kamar 01"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-3 sm:py-2.5 pl-3.5 pr-10 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none transition-all"
                      required
                    />
                    <div className="absolute right-3 top-3.5 sm:top-2.5 text-slate-500">
                      <Mail className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Gunakan email terdaftar atau nomor kamar Anda untuk masuk.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Password Akun
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password akun Anda"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-3 sm:py-2.5 pl-3.5 pr-10 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 sm:top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[44px] py-3 sm:py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white rounded-xl text-sm sm:text-xs font-bold shadow-lg shadow-emerald-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Masuk ke Sistem</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* ===================== TAB 2: FORM REGISTER ===================== */}
            {authMode === 'REGISTER' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={regNama}
                      onChange={(e) => setRegNama(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 pl-9 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none"
                      required
                    />
                    <div className="absolute left-3 top-3 sm:top-2.5 text-slate-500">
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Alamat Email (Untuk Login)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 pl-9 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none"
                      required
                    />
                    <div className="absolute left-3 top-3 sm:top-2.5 text-slate-500">
                      <Mail className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      No. WhatsApp
                    </label>
                    <input
                      type="text"
                      value={regNoHp}
                      onChange={(e) => setRegNoHp(e.target.value)}
                      placeholder="628xxxxxxxxxx"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Peran Akun
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 text-base sm:text-xs text-white outline-none"
                    >
                      <option value="PENGHUNI">Penghuni Kost</option>
                      <option value="ADMIN">Admin Pengelola</option>
                    </select>
                  </div>
                </div>

                {regRole === 'PENGHUNI' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-300">
                        Pilih Nomor Kamar yang Anda Tempati <span className="text-emerald-400">*</span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-medium">Otomatis sinkron ke Admin & Pemilik</span>
                    </div>

                    <div className="relative">
                      <select
                        value={regKamarNomor}
                        onChange={(e) => setRegKamarNomor(e.target.value)}
                        required={regRole === 'PENGHUNI'}
                        className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 pl-8 text-base sm:text-xs text-white outline-none cursor-pointer"
                      >
                        <option value="">-- Pilih Kamar Anda (58 Kamar) --</option>
                        {sortedRooms.map((r) => {
                          const occ = getRoomOccupancy(r.id);
                          const current = occ.count;
                          const cap = r.kapasitas;
                          const isFull = current >= cap;
                          const bld =
                            r.block_code === 'AB'
                              ? `Gedung ${r.gedung} Lt ${r.lantai}`
                              : `Gedung ${r.block_code}${r.lantai ? ` Lt ${r.lantai}` : ''}`;

                          let statusBadge = '';
                          if (isFull) {
                            statusBadge = `[PENUH ${current}/${cap}]`;
                          } else if (current > 0) {
                            statusBadge = `[Terisi ${current}/${cap} orang]`;
                          } else {
                            statusBadge = `[Kosong 0/${cap}]`;
                          }

                          return (
                            <option
                              key={r.id}
                              value={r.nomor}
                              disabled={isFull}
                              className={isFull ? 'text-slate-500' : 'text-slate-100'}
                            >
                              Kamar {r.nomor} ({bld} · {r.tipe}) — {statusBadge}
                            </option>
                          );
                        })}
                      </select>
                      <div className="absolute left-2.5 top-3 sm:top-2.5 text-slate-500 pointer-events-none">
                        <DoorOpen className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Dynamic Capacity Feedback */}
                    {selectedRoomObj && (
                      <div
                        className={`mt-2 p-2.5 rounded-xl border text-xs flex items-start gap-2.5 animate-in fade-in duration-150 ${
                          selectedOccInfo && selectedOccInfo.count > 0
                            ? 'bg-amber-950/40 border-amber-800/60 text-amber-200'
                            : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                        }`}
                      >
                        <DoorOpen className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                        <div className="leading-snug">
                          {selectedOccInfo && selectedOccInfo.count > 0 ? (
                            <div>
                              <p className="font-semibold text-white">
                                Kamar {selectedRoomObj.nomor} saat ini telah terisi{' '}
                                <span className="text-amber-400 font-bold">
                                  {selectedOccInfo.count}/{selectedRoomObj.kapasitas} orang
                                </span>
                                {selectedOccInfo.residents.length > 0 && (
                                  <span className="text-slate-300 font-normal">
                                    {' '}(atas nama {selectedOccInfo.residents.map((res) => res.nama).join(', ')})
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-amber-300/90 mt-0.5">
                                Anda mendaftar sebagai teman sekamar (penghuni ke-2). Data otomatis terhubung di dasbor pengelola.
                              </p>
                            </div>
                          ) : (
                            <div>
                              <p className="font-semibold text-white">
                                Kamar {selectedRoomObj.nomor} tersedia (Kapasitas {selectedRoomObj.kapasitas} orang).
                              </p>
                              <p className="text-[11px] text-emerald-300/90 mt-0.5">
                                Anda akan terdaftar sebagai penghuni utama kamar ini.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Password (Min. 6 Karakter)
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Buat password akun Anda"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 pr-9 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-3 top-3 sm:top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Konfirmasi Password
                  </label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 sm:py-2 px-3 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none"
                    required
                    minLength={6}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[44px] py-3 sm:py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white rounded-xl text-sm sm:text-xs font-bold shadow-lg shadow-emerald-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Daftar Akun dengan Email</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Help / WhatsApp Contact */}
            <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5 border-t border-slate-800/80">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Butuh bantuan akses? Hubungi Admin Rayhan di</span>
              <a
                href="https://wa.me/6285776418145"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 font-semibold hover:underline"
              >
                +62 857-7641-8145
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Register Modal for Prospective Residents */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-4 px-6 text-xs text-slate-400 z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>© 2026 Kost Isnina UIN Syarif Hidayatullah Jakarta · Seluruh Hak Cipta Dilindungi</p>
          <p className="text-slate-400 font-mono text-[11px]">
            Admin: Muhammad Rayhan Ramadhan · 58 Kamar · 11 Router WiFi
          </p>
        </div>
      </footer>
    </div>
  );
};
