import { GlassCard, RevealTitle } from '../components/GlassMotion';
import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Plus,
  RefreshCw,
  Send,
  ThumbsUp,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { WifiIssueType, WifiReportStatus, WifiZone } from '../types';
import { createWhatsAppWebUrl, formatWhatsAppMessage } from '../utils/whatsapp';

export const WifiReportsView: React.FC = () => {
  const {
    currentUser,
    wifiZones,
    wifiReports,
    rooms,
    addWifiReport,
    updateWifiReportStatus,
    supportWifiReport,
    getZoneStatus,
    whatsAppRecipients,
    showToast,
    isSaving,
    reportLink,
    setActiveTab,
  } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Determine user's default zone
  const userRoom = currentUser.kamar_nomor
    ? rooms.find((r) => r.nomor === currentUser.kamar_nomor)
    : null;
  const defaultZoneId = userRoom ? userRoom.wifi_zone_id : wifiZones[0]?.id || 'AB_LT1';

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(defaultZoneId);
  const [issueType, setIssueType] = useState<WifiIssueType>('LAMBAT');
  const [deskripsi, setDeskripsi] = useState('');

  // Status update modal for admin
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [editingVersion, setEditingVersion] = useState<string>();
  const [newStatus, setNewStatus] = useState<WifiReportStatus>('DITERIMA');
  const [catatanPenanganan, setCatatanPenanganan] = useState('');

  // Filter
  const [filterZone, setFilterZone] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Check if selected zone in form already has an open report (WIFI-05)
  const openReportsInSelectedZone = wifiReports.filter(
    (r) => r.wifi_zone_id === (isOwnerOrAdmin ? selectedZoneId : defaultZoneId) && ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)
  );

  const linkedId = reportLink?.tab === 'wifi' ? reportLink.id : undefined;
  const filteredReports = wifiReports.filter((r) => {
    if (linkedId) return r.id === linkedId;
    if (filterZone !== 'ALL' && r.wifi_zone_id !== filterZone) return false;
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi.trim()) {
      showToast('Mohon berikan rincian singkat gangguan', 'error');
      return;
    }

    const result = await addWifiReport(isOwnerOrAdmin ? selectedZoneId : defaultZoneId, issueType, deskripsi.trim());
    if (!result.success) return;
    setDeskripsi('');
    setShowForm(false);
  };

  const handleOpenEditStatus = (r: (typeof wifiReports)[0]) => {
    setEditingReportId(r.id);
    setEditingVersion(r.updated_at);
    setNewStatus(r.status);
    setCatatanPenanganan(r.catatan || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReportId) return;

    const result = await updateWifiReportStatus(editingReportId, newStatus, catatanPenanganan.trim(), editingVersion);
    if (result.success) setEditingReportId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {linkedId && <button type="button" className="glass-secondary" onClick={() => setActiveTab('wifi')}>Tampilkan semua laporan WiFi</button>}
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <RevealTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2" icon={<Wifi className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            }>Laporan & Pemantauan WiFi (11 Zona)</RevealTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pantau gangguan router dan dukung laporan aktif di zona Anda.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/30 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Buat Laporan Gangguan WiFi
        </button>
      </div>

      {/* 11 Zones Visual Status Matrix */}
      <GlassCard className="p-5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Kondisi Terkini 11 Router / Zona WiFi Kost
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">Status otomatis menyesuaikan tiket aktif</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {wifiZones.map((zone) => {
            const status = getZoneStatus(zone.id);
            const isGangguan = status === 'GANGGUAN';
            const count = wifiReports.filter(
              (r) => r.wifi_zone_id === zone.id && ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)
            ).length;

            return (
              <div
                key={zone.id}
                onClick={() => setFilterZone(zone.id === filterZone ? 'ALL' : zone.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                  filterZone === zone.id
                    ? 'ring-2 ring-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/50 border-emerald-500'
                    : isGangguan
                    ? 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 hover:bg-rose-100/60 dark:hover:bg-rose-900/40'
                    : 'bg-slate-50/60 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 dark:text-white truncate">{zone.nama}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isGangguan ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className={isGangguan ? 'text-rose-700 dark:text-rose-400 font-bold' : 'text-emerald-700 dark:text-emerald-400'}>
                    {isGangguan ? `${count} Gangguan` : 'Normal'}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 text-[10px]">
                    {zone.block_code} {zone.lantai ? `Lt ${zone.lantai}` : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Filter and List of Reports */}
      <GlassCard className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        {/* Filter bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Filter Zona:</span>
            <select
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
              className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium"
            >
              <option value="ALL">Semua Zona (11)</option>
              {wifiZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.nama}
                </option>
              ))}
            </select>

            <span className="font-semibold text-slate-700 dark:text-slate-300 ml-2">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium"
            >
              <option value="ALL">Semua Status</option>
              <option value="BARU">Baru</option>
              <option value="DITERIMA">Diterima</option>
              <option value="DIPROSES">Diproses</option>
              <option value="SELESAI">Selesai</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>

          <span className="text-slate-500 dark:text-slate-400">
            Ditemukan <strong className="text-slate-900 dark:text-white">{filteredReports.length}</strong> tiket laporan
          </span>
        </div>

        {/* Reports list */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredReports.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-60" />
              Tidak ada tiket laporan WiFi pada filter ini. Jaringan internet terpantau stabil!
            </div>
          ) : (
            filteredReports.map((report) => {
              const zone = wifiZones.find((z) => z.id === report.wifi_zone_id);
              const isSupportedByMe = report.pendukung_ids.includes(currentUser.id);
              const waText = formatWhatsAppMessage('WIFI', report, zone?.nama);
              const primaryRecipient = whatsAppRecipients.find((r) => r.aktif);
              const waUrl = primaryRecipient
                ? createWhatsAppWebUrl(primaryRecipient.no_whatsapp, waText)
                : '#';

              return (
                <div key={report.id} className="p-4 sm:p-5 hover:bg-slate-50/60 dark:hover:bg-slate-900/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/40">
                        {zone?.nama || report.wifi_zone_id}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Masalah: {report.jenis.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                        {new Date(report.created_at).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        WIB
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          report.status === 'BARU'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border dark:border-amber-800/40'
                            : report.status === 'DITERIMA'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/40'
                            : report.status === 'DIPROSES'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border dark:border-indigo-800/40'
                            : report.status === 'SELESAI'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border dark:border-emerald-800/40'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border dark:border-rose-800/40'
                        }`}
                      >
                        {report.status}
                      </span>

                      {isOwnerOrAdmin && (
                        <button
                          onClick={() => handleOpenEditStatus(report)}
                          className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                        >
                          Ubah Status
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {report.deskripsi}
                  </p>

                  {/* Resolution Notes */}
                  {report.catatan && (
                    <div className="mt-2 p-2.5 bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 rounded-xl text-xs text-emerald-900 dark:text-emerald-200">
                      <span className="font-bold block mb-0.5">Catatan Penanganan:</span>
                      {report.catatan}
                    </div>
                  )}

                  {/* Footer Bar: Reporter info, +1 support button & WhatsApp preview */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                      <span>
                        Pelapor: <strong className="text-slate-800 dark:text-slate-200">{report.reporter_name}</strong> (Km {report.reporter_room || '-'})
                      </span>

                      {/* +1 Support Button (WIFI-05) */}
                      {['BARU', 'DITERIMA', 'DIPROSES'].includes(report.status) && (
                        <button
                          disabled={isSaving || isSupportedByMe || report.reporter_id === currentUser.id}
                          onClick={() => void supportWifiReport(report.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            isSupportedByMe
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border dark:border-emerald-800/40'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300'
                          }`}
                          title="Dukung laporan ini jika Anda di zona yang sama juga mengalami gangguan"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>+1 Saya Juga Mengalami ({report.dukungan_count})</span>
                        </button>
                      )}
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Kirim Pesan WhatsApp Langsung
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </GlassCard>

      {/* WIFI REPORT CREATION MODAL (< 1 Minute Submission Form) */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <GlassCard className="bg-white dark:bg-slate-900 rounded-3xl sm:rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Lapor Gangguan WiFi</h2>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* WIFI-05: Warning if zone already has active reports */}
            {openReportsInSelectedZone.length > 0 && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 rounded-xl text-amber-900 dark:text-amber-200 text-xs">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  Zona ini sudah memiliki laporan terbuka!
                </div>
                <p className="mt-1 text-[11px]">
                  Penghuni lain sudah melaporkan masalah di zona ini. Anda dapat menambahkan <strong>dukungan (+1)</strong> pada tiket yang ada alih-alih membuat laporan baru ganda, agar penanganan lebih cepat.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Zona WiFi Router
                </label>
                <select
                  value={isOwnerOrAdmin ? selectedZoneId : defaultZoneId}
                  disabled={!isOwnerOrAdmin}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs font-semibold"
                >
                  {wifiZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nama} ({z.deskripsi})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                  Otomatis terisi sesuai kamar Anda ({currentUser.kamar_nomor ? `Kamar ${currentUser.kamar_nomor}` : 'Umum'})
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jenis Gangguan Koneksi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: 'TIDAK_ADA_KONEKSI', label: 'Tidak Ada Koneksi / RTO' },
                    { val: 'LAMBAT', label: 'Sangat Lambat' },
                    { val: 'PUTUS_PUTUS', label: 'Sering Putus-putus' },
                    { val: 'LAINNYA', label: 'Lainnya' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setIssueType(item.val as any)}
                      className={`p-2.5 sm:p-2 min-h-[44px] rounded-xl border text-left font-medium transition-all cursor-pointer ${
                        issueType === item.val
                          ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan Singkat
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Contoh: Sinyal bar penuh tapi tidak bisa browsing sama sekali sejak pukul 07.00 pagi..."
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs focus:border-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Draf WhatsApp tersedia untuk pengelola
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2.5 min-h-[44px] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                  disabled={isSaving}
                    className="px-4 py-2.5 min-h-[44px] bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl font-semibold shadow-md shadow-emerald-950/30 cursor-pointer"
                  >
                    Kirim Laporan
                  </button>
                </div>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* EDIT STATUS MODAL FOR ADMIN */}
      {editingReportId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <GlassCard className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Tindak Lanjut Laporan WiFi</h2>
            <form onSubmit={handleSaveStatus} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Penanganan</label>
                <select
                  aria-label="Status penanganan WiFi" value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="BARU">Baru</option>
                  <option value="DITERIMA">Diterima (Ditinjau)</option>
                  <option value="DIPROSES">Diproses (Restart/Teknisi ISP)</option>
                  <option value="SELESAI">Selesai (Normal Kembali)</option>
                  <option value="DITOLAK">Ditolak (Bukan Gangguan Kost)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Penanganan</label>
                <textarea
                  rows={3}
                  value={catatanPenanganan}
                  onChange={(e) => setCatatanPenanganan(e.target.value)}
                  placeholder="Mis: Router sudah direstart dan modem sudah normal kembali..."
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingReportId(null)}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-lg font-semibold shadow-md shadow-emerald-950/30 cursor-pointer"
                >
                  Simpan Status
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
