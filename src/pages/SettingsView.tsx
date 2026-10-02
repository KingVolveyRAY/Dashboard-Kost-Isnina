import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Send,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { WhatsAppRecipient } from '../types';
import { getBrevoApiKey, getBrevoSenderEmail, sendBrevoEmail } from '../utils/brevo';

export const SettingsView: React.FC = () => {
  const {
    whatsAppRecipients,
    updateWhatsAppRecipients,
    notificationLogs,
    resetAllData,
    clearAllDummyData,
    residents,
    showToast,
    theme,
    toggleTheme,
    isSupabaseActive,
  } = useKost();

  const [recipients, setRecipients] = useState<WhatsAppRecipient[]>(whatsAppRecipients);
  const [newNama, setNewNama] = useState('');
  const [newPhone, setNewPhone] = useState('628');
  const [newPeran, setNewPeran] = useState<'UTAMA' | 'CADANGAN'>('CADANGAN');

  // Brevo state
  const [brevoApiKey, setBrevoApiKey] = useState(getBrevoApiKey());
  const [brevoSenderEmail, setBrevoSenderEmail] = useState(getBrevoSenderEmail());
  const [isSendingBrevo, setIsSendingBrevo] = useState(false);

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

  const handleSaveBrevo = () => {
    localStorage.setItem('kost_brevo_api_key', brevoApiKey);
    localStorage.setItem('kost_brevo_sender_email', brevoSenderEmail);
    showToast('Konfigurasi Brevo berhasil disimpan!', 'success');
  };

  const handleTestBrevo = async () => {
    setIsSendingBrevo(true);
    try {
      const res = await sendBrevoEmail({
        to: [{ email: brevoSenderEmail || 'admin@kostisnina.id', name: 'Pengelola Kost Isnina' }],
        subject: 'Uji Coba Notifikasi Email Kost Isnina',
        htmlContent: '<p>Halo! Ini adalah email uji coba dari integrasi Brevo sistem Dashboard Kost Isnina.</p>',
        apiKey: brevoApiKey,
        senderEmail: brevoSenderEmail,
      });

      if (res.success) {
        showToast('Tes email transaksional Brevo berhasil terkirim / tersimulasi!', 'success');
      } else {
        showToast(res.error || 'Gagal mengirim email tes Brevo', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal mengirim email Brevo', 'error');
    } finally {
      setIsSendingBrevo(false);
    }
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
            Kunci API dapat disimpan di browser ini atau diatur permanen di variabel environment <code>VITE_BREVO_API_KEY</code>.
          </span>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handleSaveBrevo}
              className="px-3.5 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan
            </button>
            <button
              onClick={handleTestBrevo}
              disabled={isSendingBrevo}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSendingBrevo ? 'Mengirim...' : 'Kirim Uji Coba'}
            </button>
          </div>
        </div>
      </div>

      {/* DATABASE & STORAGE STATUS */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Status Basis Data & Sinkronisasi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kelola koneksi cloud Supabase dan pembersihan data operasional kost
            </p>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              isSupabaseActive
                ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-800'
                : 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 border-amber-200 dark:border-amber-800'
            }`}
          >
            {isSupabaseActive ? 'Supabase Cloud Terhubung' : 'Penyimpanan Lokal Aktif'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Kondisi Data Operasional
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {residents.length} Penghuni Terdaftar
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Sistem saat ini berada dalam kondisi murni operasional nyata (tanpa data simulasi dummy). Seluruh 58 kamar fisik dan 11 zona WiFi aktif siap digunakan.
              </p>
            </div>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    'Konfirmasi: Bersihkan seluruh data penghuni dan laporan transaksional? 58 kamar fisik akan dikosongkan dan siap digunakan operasional.'
                  )
                ) {
                  clearAllDummyData();
                }
              }}
              className="w-full py-2 px-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Bersihkan Data Transaksional
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Pengaturan Supabase Cloud
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Untuk menghubungkan ke PostgreSQL Supabase, masukkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di file <code>.env</code> Anda, lalu jalankan skrip <code>supabase_schema.sql</code> di SQL Editor Supabase.
              </p>
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 font-mono">
              Status: {isSupabaseActive ? 'ONLINE (Database Siap)' : 'STANDBY (Menggunakan Local Storage)'}
            </div>
          </div>
        </div>
      </div>

      {/* DANGEROUS ZONE: FACTORY RESET */}
      <div className="p-5 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition-colors">
        <div>
          <h3 className="font-bold text-rose-900 dark:text-rose-200 text-sm">Reset ke Kondisi Awal Bersih (58 Kamar)</h3>
          <p className="text-rose-700 dark:text-rose-300/80 mt-0.5">
            Mengembalikan seluruh kamar (01–58) ke status kosong dan akun pengelola utama siap pakai.
          </p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Apakah Anda yakin ingin me-reset semua data ke pengaturan awal?')) {
              resetAllData();
            }
          }}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold shadow-xs transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Reset Data Awal
        </button>
      </div>
    </div>
  );
};
