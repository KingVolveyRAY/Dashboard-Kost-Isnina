import React, { useState } from 'react';
import { Database, Mail, MessageSquare, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { GlassCard, RevealTitle } from '../components/GlassMotion';
import { useKost } from '../context/KostContext';

export function SettingsView() {
  const {
    whatsAppRecipients: recipients, updateWhatsAppRecipients, storage, syncError, theme, toggleTheme,
    testEmail, isSaving,
  } = useKost();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'UTAMA' | 'CADANGAN'>('CADANGAN');
  const [sending, setSending] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const result = await updateWhatsAppRecipients([
      ...recipients, { id: crypto.randomUUID(), nama: name.trim(), no_whatsapp: phone, peran: role, aktif: true },
    ]);
    if (result.success) {
      setName('');
      setPhone('');
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <RevealTitle className="text-2xl font-bold dark:text-white">Pengaturan</RevealTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard className="p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-bold"><Database size={18} /> Penyimpanan</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {syncError || (storage === 'postgres' ? 'PostgreSQL terhubung.' : 'SQLite lokal terhubung.')}
          </p>
        </GlassCard>
        <GlassCard className="p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-bold">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />} Tema</h2>
          <button className="glass-secondary" type="button" onClick={toggleTheme}>
            {theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          </button>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <h2 className="flex items-center gap-2 font-bold"><MessageSquare size={18} /> Penerima WhatsApp</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Draf pesan tersedia di laci notifikasi. Buka WhatsApp untuk mengirimkannya.</p>
        <ul className="divide-y divide-slate-500/20">
          {recipients.map((recipient) => (
            <li key={recipient.id} className="flex items-center justify-between gap-3 py-3 flex-wrap">
              <div>
                <p className="font-semibold text-sm">{recipient.nama}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">+{recipient.no_whatsapp} · {recipient.peran}</p>
              </div>
              <div className="flex gap-2">
                <button className="glass-secondary" type="button" disabled={isSaving}
                  onClick={() => void updateWhatsAppRecipients(recipients.map((item) => item.id === recipient.id ? { ...item, aktif: !item.aktif } : item))}>
                  {recipient.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
                <button className="glass-icon-button" type="button" disabled={isSaving} aria-label={`Hapus ${recipient.nama}`}
                  onClick={() => void updateWhatsAppRecipients(recipients.filter((item) => item.id !== recipient.id))}>
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] items-end">
          <label className="grid gap-1 text-sm">Nama
            <input className="glass-field" value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label className="grid gap-1 text-sm">Nomor WhatsApp
            <input className="glass-field" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </label>
          <label className="grid gap-1 text-sm">Peran
            <select className="glass-field" value={role} onChange={(event) => setRole(event.target.value === 'UTAMA' ? 'UTAMA' : 'CADANGAN')}>
              <option value="UTAMA">Utama</option><option value="CADANGAN">Cadangan</option>
            </select>
          </label>
          <button disabled={isSaving} type="submit" className="glass-primary"><Plus size={17} /> Tambah</button>
        </form>
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h2 className="flex items-center gap-2 font-bold"><Mail size={18} /> Email Brevo</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Email uji dikirim ke alamat akun yang sedang masuk. Kredensial diatur di server.</p>
        <button type="button" disabled={sending} className="glass-secondary" onClick={async () => {
          setSending(true);
          await testEmail();
          setSending(false);
        }}>{sending ? 'Menghubungi Brevo…' : 'Kirim email uji'}</button>
      </GlassCard>
    </div>
  );
}
