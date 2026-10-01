import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  Info,
  KeyRound,
  Layers,
  Lock,
  MessageCircle,
  Phone,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wifi,
  Wrench,
  Zap,
  UserPlus,
  RefreshCw,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { RegisterModal } from '../components/RegisterModal';

export const LoginView: React.FC = () => {
  const {
    users,
    loginAsUser,
    loginWithCredentials,
    rooms,
    residents,
    clearAllDummyData,
    loadDemoData,
  } = useKost();

  const [activeRoleTab, setActiveRoleTab] = useState<'PENGHUNI' | 'PENGELOLA'>('PENGHUNI');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const isFreshStart = residents.length === 0;

  // Pre-configured demo users
  const pemilikUser = users.find((u) => u.role === 'PEMILIK') || users[0];
  const adminUser = users.find((u) => u.role === 'ADMIN') || users[1];
  const farhanUser = users.find((u) => u.kamar_nomor === '01') || users[2];
  const auliaUser = users.find((u) => u.kamar_nomor === '31') || users[3];

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      const res = loginWithCredentials(identifier, password);
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Login gagal. Periksa kembali data Anda.');
      }
    }, 250);
  };

  const handleDemoLogin = (user: typeof users[0]) => {
    setErrorMsg(null);
    loginAsUser(user);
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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/30">
              <Home className="w-5 h-5" />
            </div>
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
            <span className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Sistem Aktif 58 Kamar
            </span>
          </div>
        </div>
      </header>

      {/* Main Login Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 z-10 flex flex-col lg:flex-row items-center justify-center gap-10">
        {/* Left Column: Kost Information & Features Overview */}
        <div className="w-full lg:w-1/2 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Portal Resmi Pengelolaan & Pelaporan Kost</span>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Selamat Datang di <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Kost Isnina
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
              Hunian mahasiswa & mahasiswi strategis dekat kampus UIN Jakarta. Dilengkapi fasilitas modern, monitoring okupansi, 11 zona WiFi, dan notifikasi kerusakan instan ke WhatsApp Ibu Kost.
            </p>
          </div>

          {/* Quick Metrics Badges */}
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
                <span className="text-xs font-bold uppercase">11 Zona WiFi</span>
              </div>
              <p className="text-[11px] text-slate-400">Router terisolir per lantai & gedung</p>
            </div>

            <div className="p-3 bg-slate-800/60 backdrop-blur-xs rounded-xl border border-slate-700/50 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 text-purple-400 mb-1">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">WhatsApp Bot</span>
              </div>
              <p className="text-[11px] text-slate-400">Laporan otomatis diteruskan &lt; 1 menit</p>
            </div>
          </div>

          {/* Highlight Cards */}
          <div className="space-y-2 pt-1 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Penghuni Kost:</strong> Akses nomor token meter PLN, lapor gangguan WiFi, dan lapor kerusakan sarana kamar via WhatsApp.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Ibu Kost & Admin:</strong> Kontrol penuh denah 58 kamar, penetapan penghuni, pemantauan router WiFi, dan pengaturan biaya perbaikan.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Login Box */}
        <div className="w-full lg:w-1/2 max-w-md">
          <div className="bg-slate-950/80 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
            {/* Fresh Start Notice if active */}
            {isFreshStart && (
              <div className="p-3 bg-blue-950/70 border border-blue-800/80 rounded-2xl text-blue-200 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-blue-300">
                  <CheckCircle2 className="w-4 h-4 text-blue-400" />
                  Mode Fresh Start Aktif (Data Bersih)
                </div>
                <p className="text-[11px] text-blue-200/80">
                  Seluruh kamar berstatus kosong tanpa data dummy. Masuk sebagai Ibu Kost / Admin untuk konfigurasi, atau gunakan tombol di bawah untuk mendaftarkan calon penghuni.
                </p>
              </div>
            )}

            {/* Calon Penghuni Kost Baru CTA */}
            <div className="p-3.5 bg-gradient-to-r from-emerald-950/70 via-teal-950/70 to-slate-900 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3 text-xs shadow-md">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <p className="font-bold text-emerald-300">Calon Penghuni Kost Baru?</p>
                </div>
                <p className="text-[11px] text-slate-400">Pilih kamar kosong & daftar sewa online</p>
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

            {/* Header Tabs: Penghuni vs Pengelola */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Pilih Kategori Masuk
                </span>
                <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/50">
                  Portal Resmi
                </span>
              </div>

              <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoleTab('PENGHUNI');
                    setErrorMsg(null);
                    setIdentifier('01');
                  }}
                  className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeRoleTab === 'PENGHUNI'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Penghuni Kost
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveRoleTab('PENGELOLA');
                    setErrorMsg(null);
                    setIdentifier('isnina.owner@kostisnina.id');
                  }}
                  className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeRoleTab === 'PENGELOLA'
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Ibu Kost / Admin
                </button>
              </div>
            </div>

            {/* Error Message if any */}
            {errorMsg && (
              <div className="p-3 bg-rose-950/70 border border-rose-800/80 rounded-xl text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleFormLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {activeRoleTab === 'PENGHUNI'
                    ? 'Nomor Kamar / WhatsApp / Email'
                    : 'Email Akun Pengelola / Nomor HP'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      activeRoleTab === 'PENGHUNI'
                        ? 'Contoh: 01, 31, atau no WhatsApp'
                        : 'Contoh: isnina.owner@kostisnina.id'
                    }
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 pl-3.5 pr-10 text-xs text-white placeholder:text-slate-500 outline-none transition-all"
                    required
                  />
                  <div className="absolute right-3 top-2.5 text-slate-500">
                    {activeRoleTab === 'PENGHUNI' ? (
                      <Home className="w-4 h-4" />
                    ) : (
                      <Shield className="w-4 h-4" />
                    )}
                  </div>
                </div>
                {activeRoleTab === 'PENGHUNI' && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Cukup ketik nomor kamar Anda (mis: <span className="text-emerald-400 font-mono font-bold cursor-pointer hover:underline" onClick={() => setIdentifier('01')}>01</span> atau <span className="text-emerald-400 font-mono font-bold cursor-pointer hover:underline" onClick={() => setIdentifier('31')}>31</span>)
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    PIN / Password Akses
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Default demo: <strong>123456</strong>
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan PIN atau password Anda"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2.5 pl-3.5 pr-10 text-xs text-white placeholder:text-slate-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeRoleTab === 'PENGHUNI'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/50'
                    : 'bg-purple-600 hover:bg-purple-500 shadow-purple-950/50'
                }`}
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      Masuk ke Dashboard {activeRoleTab === 'PENGHUNI' ? 'Penghuni' : 'Pengelola'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Quick 1-Click Demo Profiles */}
            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  Masuk Cepat Demo (1-Klik)
                </span>
                <span className="text-[10px] text-slate-400">Tanpa ketik</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* 1. Ibu Kost */}
                <button
                  type="button"
                  onClick={() => handleDemoLogin(pemilikUser)}
                  className="p-2.5 bg-slate-900/90 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-600/50 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-purple-400 uppercase">Pemilik</span>
                    <span className="text-slate-400 group-hover:text-purple-400">→</span>
                  </div>
                  <p className="font-bold text-white text-xs mt-0.5 truncate">Ibu Hj. Isnina</p>
                  <p className="text-[10px] text-slate-400 truncate">Owner Kost 58 Kamar</p>
                </button>

                {/* 2. Admin Pengelola */}
                <button
                  type="button"
                  onClick={() => handleDemoLogin(adminUser)}
                  className="p-2.5 bg-slate-900/90 hover:bg-blue-950/50 border border-slate-800 hover:border-blue-600/50 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-400 uppercase">Admin</span>
                    <span className="text-slate-400 group-hover:text-blue-400">→</span>
                  </div>
                  <p className="font-bold text-white text-xs mt-0.5 truncate">Budi Santoso</p>
                  <p className="text-[10px] text-slate-400 truncate">Pengelola Lapangan</p>
                </button>

                {/* 3 & 4. Only show mock student logins when not in Fresh Start mode */}
                {!isFreshStart && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin(farhanUser)}
                      className="p-2.5 bg-slate-900/90 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-600/50 rounded-xl text-left transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase">Putra</span>
                        <span className="text-slate-400 group-hover:text-emerald-400">→</span>
                      </div>
                      <p className="font-bold text-white text-xs mt-0.5 truncate">Farhan Maulana</p>
                      <p className="text-[10px] text-slate-400 truncate">Kamar 01 (Gedung A Lt 1)</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDemoLogin(auliaUser)}
                      className="p-2.5 bg-slate-900/90 hover:bg-teal-950/50 border border-slate-800 hover:border-teal-600/50 rounded-xl text-left transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-teal-400 uppercase">Putri</span>
                        <span className="text-slate-400 group-hover:text-teal-400">→</span>
                      </div>
                      <p className="font-bold text-white text-xs mt-0.5 truncate">Aulia Rahmawati</p>
                      <p className="text-[10px] text-slate-400 truncate">Kamar 31 (Gedung D Lt 1)</p>
                    </button>
                  </>
                )}
              </div>
              {isFreshStart && (
                <p className="text-[10.5px] text-slate-400 text-center pt-0.5">
                  Operasional nyata aktif (58 kamar siap disewa). Penghuni baru login menggunakan nomor kamar setelah terdaftar.
                </p>
              )}
            </div>

            {/* Operational Mode Quick Switcher (Fresh Start vs Demo Data) */}
            <div className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  Mode Data Sistem
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    isFreshStart
                      ? 'bg-blue-900/60 text-blue-300 border border-blue-700/60'
                      : 'bg-emerald-900/60 text-emerald-300 border border-emerald-700/60'
                  }`}
                >
                  {isFreshStart ? 'Fresh Start (Bersih)' : 'Demo Simulasi (50+)'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Aktifkan Mode Fresh Start: Seluruh data dummy penghuni & laporan akan dibersihkan agar website siap dipakai normal?')) {
                      clearAllDummyData();
                    }
                  }}
                  className={`py-1.5 px-2 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isFreshStart
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                  title="Bersihkan semua data dummy penghuni & laporan"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Fresh Start (Bersih)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Muat kembali data demo simulasi (50+ mahasiswa & laporan)?')) {
                      loadDemoData();
                    }
                  }}
                  className={`py-1.5 px-2 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    !isFreshStart
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                  title="Muat data simulasi uji coba"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Muat Data Demo</span>
                </button>
              </div>
            </div>

            {/* Help / WhatsApp Contact */}
            <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Butuh bantuan akses? Hubungi Ibu Kost di</span>
              <a
                href="https://wa.me/6281298765432"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 font-semibold hover:underline"
              >
                +62 812-9876-5432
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
            58 Kamar · 11 Router WiFi · Notifikasi Otomatis WhatsApp
          </p>
        </div>
      </footer>
    </div>
  );
};
