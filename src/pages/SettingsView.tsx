import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Send,
  Shield,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { WhatsAppRecipient } from '../types';

export const SettingsView: React.FC = () => {
  const {
    whatsAppRecipients,
    updateWhatsAppRecipients,
    notificationLogs,
    resetAllData,
    clearAllDummyData,
    loadDemoData,
    residents,
    showToast,
    theme,
    toggleTheme,
  } = useKost();

  const [recipients, setRecipients] = useState<WhatsAppRecipient[]>(whatsAppRecipients);
  const [newNama, setNewNama] = useState('');
  const [newPhone, setNewPhone] = useState('628');
  const [newPeran, setNewPeran] = useState<'UTAMA' | 'CADANGAN'>('CADANGAN');

  // Brevo state mock
  const [brevoApiKey, setBrevoApiKey] = useState('xkeysib-demo-token-brevo-live');
  const [brevoSenderEmail, setBrevoSenderEmail] = useState('notifikasi@kostisnina.id');
  const [isBrevoConnected, setIsBrevoConnected] = useState(true);

  const handleSaveRecipients = () => {
    updateWhatsAppRecipients(recipients);
  };

  const handleAddRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNama.trim() || !newPhone.trim()) {
      showToast('Nama dan nomor WhatsApp wajib diisi', 'error');
      return;
    }

    const cleanPhone = newPhone.replace(/\D/g, '');
    const newRcp: WhatsAppRecipient = {
      id: `rcp_${Date.now()}`,
      nama: newNama.trim(),
      no_whatsapp: cleanPhone,
      peran: newPeran,
      aktif: true,
    };

    const updated = [...recipients, newRcp];
    setRecipients(updated);
    updateWhatsAppRecipients(updated);
    setNewNama('');
    setNewPhone('628');
  };

  const handleToggleRecipient = (id: string) => {
    const updated = recipients.map((r) => (r.id === id ? { ...r, aktif: !r.aktif } : r));
    setRecipients(updated);
    updateWhatsAppRecipients(updated);
  };

  const handleDeleteRecipient = (id: string) => {
    if (recipients.length <= 1) {
      showToast('Minimal harus ada 1 nomor penerima notifikasi WhatsApp', 'warning');
      return;
    }
    const updated = recipients.filter((r) => r.id !== id);
    setRecipients(updated);
    updateWhatsAppRecipients(updated);
  };

  const handleTestBrevo = () => {
    showToast('Tes email transaksional Brevo berhasil disimulasikan ke inbox pengelola!', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Pengaturan Notifikasi, Tema & Integrasi
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Kelola nomor WhatsApp Ibu Kost (NTF-05), tema tampilan gelap/terang, dan email transaksional Brevo (AUTH-05)
        </p>
      </div>

      {/* THEME TOGGLE CARD (DARK MODE / LIGHT MODE) */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-5 h-5 text-emerald-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
              Tema Tampilan Aplikasi (Dark Mode / Light Mode)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sesuaikan palet warna dashboard dalam agar senada dengan halaman login yang elegan
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Mode Aktif: {theme === 'dark' ? 'Dark Mode 🌙' : 'Light Mode ☀️'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => {
              if (theme !== 'light') toggleTheme();
            }}
            className={`p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
              theme === 'light'
                ? 'border-emerald-500 bg-emerald-50/60 dark:bg-slate-900 ring-2 ring-emerald-500/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-slate-800 text-amber-600 flex items-center justify-center font-bold">
                <Sun className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="font-bold text-xs text-slate-900 dark:text-white">Light Mode (Terang)</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Bersih, segar, dan kontras tinggi</div>
              </div>
            </div>
            {theme === 'light' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">Aktif</span>
            )}
          </button>

          <button
            onClick={() => {
              if (theme !== 'dark') toggleTheme();
            }}
            className={`p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
              theme === 'dark'
                ? 'border-emerald-500 bg-slate-900 text-white ring-2 ring-emerald-500/30 shadow-md shadow-emerald-950/30'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 text-emerald-400 flex items-center justify-center font-bold">
                <Moon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="font-bold text-xs text-slate-900 dark:text-white">Dark Mode (Gelap)</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Palet deep slate & emerald login</div>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">Aktif</span>
            )}
          </button>
        </div>
      </div>

      {/* NTF-05: WHATSAPP RECIPIENT SETTINGS */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Penerima Notifikasi WhatsApp Otomatis (Ibu Kost)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Setiap laporan baru (WiFi & Kerusakan) akan otomatis terkirim ke nomor di bawah ini
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Jalur WhatsApp Aktif
          </span>
        </div>

        {/* Existing recipients */}
        <div className="space-y-2.5">
          {recipients.map((rcp) => (
            <div
              key={rcp.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex items-center justify-between gap-3 text-xs transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${
                    rcp.peran === 'UTAMA'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                  }`}
                >
                  {rcp.peran === 'UTAMA' ? 'IK' : 'ADM'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{rcp.nama}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                        rcp.peran === 'UTAMA'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                      }`}
                    >
                      {rcp.peran}
                    </span>
                  </div>
                  <p className="font-mono text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    +{rcp.no_whatsapp}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleRecipient(rcp.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    rcp.aktif
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {rcp.aktif ? 'Aktif' : 'Non-Aktif'}
                </button>
                <button
                  onClick={() => handleDeleteRecipient(rcp.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  title="Hapus Penerima"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add new recipient form */}
        <form onSubmit={handleAddRecipient} className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
          <input
            type="text"
            value={newNama}
            onChange={(e) => setNewNama(e.target.value)}
            placeholder="Nama Penerima (Mis: Pak Satpam)"
            className="p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="62812345678"
            className="p-2 border border-slate-300 dark:border-slate-700 rounded-lg font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          <select
            value={newPeran}
            onChange={(e) => setNewPeran(e.target.value as any)}
            className="p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="CADANGAN">Peran: Cadangan</option>
            <option value="UTAMA">Peran: Utama</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold rounded-lg flex items-center justify-center gap-1 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        </form>
      </div>

      {/* AUTH-05: BREVO TRANSACTIONAL EMAIL SETTINGS */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Email Transaksional (Brevo SMTP / API)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Digunakan untuk undangan aktivasi akun penghuni utama, verifikasi email, dan reset password (AUTH-05)
            </p>
          </div>
          <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800">
            Terhubung ke Brevo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Brevo API Key (Pluggable Interface)
            </label>
            <input
              type="password"
              value={brevoApiKey}
              onChange={(e) => setBrevoApiKey(e.target.value)}
              className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl font-mono bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sender Email Terverifikasi
            </label>
            <input
              type="email"
              value={brevoSenderEmail}
              onChange={(e) => setBrevoSenderEmail(e.target.value)}
              className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Pengirim email dienkapsulasi di balik antarmuka agar mudah disesuaikan ke penyedia lain.
          </span>
          <button
            onClick={handleTestBrevo}
            className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Kirim Uji Coba Email
          </button>
        </div>
      </div>

      {/* DATABASE & OPERATIONAL MODE MANAGEMENT */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Manajemen Basis Data & Mode Operasional
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih mode penggunaan: Operasional Nyata (Fresh Start tanpa data dummy) atau Simulasi Demo
            </p>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              residents.length === 0
                ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border-blue-200 dark:border-blue-800'
                : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-800'
            }`}
          >
            {residents.length === 0 ? 'Mode Fresh Start (Bersih)' : `Mode Demo (${residents.length} Penghuni)`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option 1: Fresh Start */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Mode Fresh Start (Operasional Nyata)
                </span>
                {residents.length === 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">Aktif</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Membersihkan seluruh penghuni dummy, penempatan kamar, laporan kerusakan, dan antrean simulasi. Seluruh 58 kamar fisik dan 11 zona WiFi tetap utuh dan siap digunakan di lapangan.
              </p>
            </div>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    'Konfirmasi Fresh Start: Seluruh data penghuni dummy dan laporan akan dibersihkan sehingga kamar berstatus kosong dan siap dipakai untuk kost nyata. Lanjutkan?'
                  )
                ) {
                  clearAllDummyData();
                }
              }}
              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Aktifkan Fresh Start (Kosongkan Data Dummy)
            </button>
          </div>

          {/* Option 2: Load Demo Simulation */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Mode Demo (Simulasi 50+ Mahasiswa)
                </span>
                {residents.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">Aktif</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Mengisi kembali sistem dengan 50+ data mahasiswa UIN Jakarta, 11 zona WiFi, tiket kerusakan kamar mandi/AC, dan simulasi antrean pendaftaran untuk keperluan uji coba fitur.
              </p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Muat data simulasi demo (50+ mahasiswa & laporan uji coba)?')) {
                  loadDemoData();
                }
              }}
              className="w-full py-2 px-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Muat Ulang Data Demo Simulasi
            </button>
          </div>
        </div>
      </div>

      {/* DANGEROUS ZONE: FACTORY RESET */}
      <div className="p-5 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition-colors">
        <div>
          <h3 className="font-bold text-rose-900 dark:text-rose-200 text-sm">Reset ke Data Acuan Asli (58 Kamar)</h3>
          <p className="text-rose-700 dark:text-rose-300/80 mt-0.5">
            Mengembalikan seluruh kamar (01–58), penghuni UIN Jakarta, 11 zona WiFi, dan laporan kerusakan ke kondisi awal PRD.
          </p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Apakah Anda yakin ingin me-reset semua data ke pengaturan awal PRD?')) {
              resetAllData();
            }
          }}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold shadow-xs transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Reset Data Pabrik
        </button>
      </div>
    </div>
  );
};
