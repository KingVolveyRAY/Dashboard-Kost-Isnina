import { GlassCard, RevealTitle } from '../components/GlassMotion';
import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Filter,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import {
  BlockCode,
  DamageLocationType,
  DamageReport,
  DamageReportStatus,
  DamageUrgency,
} from '../types';
import { createWhatsAppWebUrl, formatWhatsAppMessage } from '../utils/whatsapp';

export const DamageReportsView: React.FC = () => {
  const {
    currentUser,
    rooms,
    damageReports,
    addDamageReport,
    updateDamageReportStatus,
    whatsAppRecipients,
    showToast,
    isSaving,
    reportLink,
    setActiveTab,
  } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Modal create report
  const [showCreateModal, setShowCreateModal] = useState(Boolean(reportLink?.roomNumber));
  const [lokasiTipe, setLokasiTipe] = useState<DamageLocationType>('KAMAR');
  const [targetRoomNomor, setTargetRoomNomor] = useState((isOwnerOrAdmin ? rooms.find((room) => room.nomor === reportLink?.roomNumber)?.nomor : currentUser.kamar_nomor) || '01');
  const ownRoom = rooms.find((room) => room.nomor === currentUser.kamar_nomor);
  const [blockCode, setBlockCode] = useState<BlockCode>(ownRoom?.block_code || 'AB');
  const [lokasiDetail, setLokasiDetail] = useState('');
  const [kategori, setKategori] = useState('Kamar Mandi / Kran Air');
  const [deskripsi, setDeskripsi] = useState('');
  const [urgensi, setUrgensi] = useState<DamageUrgency>('SEDANG');

  // Status update modal for admin
  const [editingReport, setEditingReport] = useState<DamageReport | null>(null);
  const [updateStatus, setUpdateStatus] = useState<DamageReportStatus>('DITERIMA');
  const [updateCatatan, setUpdateCatatan] = useState('');
  const [updateJadwal, setUpdateJadwal] = useState('');
  const [updateBiaya, setUpdateBiaya] = useState<string>('');

  // Filters
  const [filterUrgency, setFilterUrgency] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterLocation, setFilterLocation] = useState<string>('ALL');

  const selectedRoom = isOwnerOrAdmin ? rooms.find((r) => r.nomor === targetRoomNomor) : ownRoom;
  const isACRoom = selectedRoom?.tipe === 'AC';

  const kamarCategories = [
    'Ranjang / Kasur',
    'Lemari Pakaian',
    'Meja Belajar / Kursi',
    'Gorden / Jendela',
    'Kamar Mandi / Kran Air',
    'Listrik / Lampu / Stop Kontak',
    ...(isACRoom ? ['AC (Air Conditioner)'] : []),
    'Kunci Pintu / Engsel',
    'Lainnya',
  ];

  const areaBersamaCategories = [
    'Mesin Cuci Bersama (Lt 4)',
    'Dapur Bersama & Kompor (Lt 4)',
    'Kulkas Bersama (Lt 1)',
    'Area Jemur Pakaian (Lt 4)',
    'Lampu / Kelistrikan Lorong',
    'Saluran Air & Tandon Utama',
    'Parkiran Motor & Mobil',
    'Pagar & Keamanan',
    'Lainnya',
  ];

  const currentCategories = lokasiTipe === 'KAMAR' ? kamarCategories : areaBersamaCategories;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lokasiTipe === 'KAMAR' && !selectedRoom) {
      showToast('Pilih kamar yang tercatat untuk membuat laporan.', 'error');
      return;
    }
    if (!deskripsi.trim()) {
      showToast('Mohon berikan deskripsi kerusakan fasilitas', 'error');
      return;
    }

    const room = lokasiTipe === 'KAMAR' ? selectedRoom : undefined;
    const finalBlockCode = room?.block_code || (!isOwnerOrAdmin ? ownRoom?.block_code : blockCode) || blockCode;

    const result = await addDamageReport({
      reporter_id: currentUser.id,
      reporter_name: currentUser.nama,
      reporter_room: currentUser.kamar_nomor,
      lokasi_tipe: lokasiTipe,
      room_id: room?.id,
      room_nomor: room?.nomor,
      block_code: finalBlockCode,
      lokasi_detail:
        lokasiTipe === 'KAMAR'
          ? lokasiDetail.trim() || 'Fasilitas Kamar'
          : lokasiDetail.trim() || 'Fasilitas Area Bersama',
      kategori,
      deskripsi: deskripsi.trim(),
      urgensi,
    });

    if (!result.success) return;
    if (reportLink?.roomNumber) setActiveTab('damage');
    setShowCreateModal(false);
    setDeskripsi('');
    setLokasiDetail('');
  };

  const handleOpenEdit = (r: DamageReport) => {
    setEditingReport(r);
    setUpdateStatus(r.status);
    setUpdateCatatan(r.catatan || '');
    setUpdateJadwal(r.jadwal_perbaikan || '');
    setUpdateBiaya(r.biaya != null ? String(r.biaya) : '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;

    const result = await updateDamageReportStatus(editingReport.id, updateStatus, {
      catatan: updateCatatan.trim(),
      jadwal_perbaikan: updateJadwal,
      biaya: updateBiaya === '' ? null : Number(updateBiaya),
    }, editingReport.updated_at);
    if (result.success) setEditingReport(null);
  };

  const linkedId = reportLink?.tab === 'damage' ? reportLink.id : undefined;
  const filteredReports = damageReports
    .filter((r) => {
      if (linkedId) return r.id === linkedId;
      if (filterUrgency !== 'ALL' && r.urgensi !== filterUrgency) return false;
      if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
      if (filterLocation !== 'ALL' && r.lokasi_tipe !== filterLocation) return false;
      return true;
    })
    .sort((a, b) => {
      // Sort open high-urgency reports first
      if (a.urgensi === 'TINGGI' && b.urgensi !== 'TINGGI') return -1;
      if (b.urgensi === 'TINGGI' && a.urgensi !== 'TINGGI') return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="space-y-6 pb-12">
      {reportLink?.roomNumber && !isOwnerOrAdmin && reportLink.roomNumber !== ownRoom?.nomor && (
        <p className="glass-error mb-3" role="status">
          QR mengarah ke Kamar {reportLink.roomNumber}. {ownRoom ? 'Formulir memakai kamar yang tercatat pada akun Anda.' : 'Hubungi pengelola untuk mencatat penempatan kamar.'}
        </p>
      )}
      {linkedId && <button type="button" className="glass-secondary" onClick={() => setActiveTab('damage')}>Tampilkan semua laporan kerusakan</button>}
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <RevealTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2" icon={<Wrench className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            }>Laporan Kerusakan Sarana Prasarana</RevealTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Penanganan kerusakan fasilitas kamar dan area bersama dengan jadwal, biaya, dan WhatsApp alert
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/30 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Lapor Kerusakan Baru
        </button>
      </div>

      {/* Filter and stats */}
      <GlassCard className="p-4 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs transition-colors">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Filter Urgensi:</span>
          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Urgensi</option>
            <option value="TINGGI">Tinggi (Kritis / Bocor / Korslet)</option>
            <option value="SEDANG">Sedang</option>
            <option value="RENDAH">Rendah</option>
          </select>

          <span className="font-semibold text-slate-700 dark:text-slate-300 ml-2">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Status</option>
            <option value="BARU">Baru</option>
            <option value="DITERIMA">Diterima</option>
            <option value="DIJADWALKAN">Dijadwalkan</option>
            <option value="DIPROSES">Diproses</option>
            <option value="SELESAI">Selesai</option>
            <option value="DITOLAK">Ditolak</option>
          </select>

          <span className="font-semibold text-slate-700 dark:text-slate-300 ml-2">Lokasi:</span>
          <select
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Lokasi</option>
            <option value="KAMAR">Kamar Pribadi</option>
            <option value="AREA_BERSAMA">Area Bersama (Lt 4 / Dapur / Mesin Cuci)</option>
          </select>
        </div>

        <span className="text-slate-500 dark:text-slate-400">
          Menampilkan <strong className="text-slate-900 dark:text-white">{filteredReports.length}</strong> tiket laporan
        </span>
      </GlassCard>

      {/* Reports Grid */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <GlassCard className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400 text-xs transition-colors">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-60" />
            Tidak ada laporan kerusakan pada filter yang dipilih. Seluruh fasilitas terawat dengan baik!
          </GlassCard>
        ) : (
          filteredReports.map((report) => {
            const isTinggi = report.urgensi === 'TINGGI';
            const isSedang = report.urgensi === 'SEDANG';
            const waText = formatWhatsAppMessage('KERUSAKAN', report);
            const primaryRecipient = whatsAppRecipients.find((r) => r.aktif);
            const waUrl = primaryRecipient
              ? createWhatsAppWebUrl(primaryRecipient.no_whatsapp, waText)
              : '#';

            return (
              <div
                key={report.id}
                className={`bg-white dark:bg-slate-950/80 rounded-2xl border p-5 shadow-xs transition-all space-y-3 ${
                  isTinggi
                    ? 'border-rose-300 dark:border-rose-800/80 ring-1 ring-rose-200 dark:ring-rose-900/40 bg-rose-50/20 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                        isTinggi
                          ? 'bg-rose-600 text-white'
                          : isSedang
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border dark:border-amber-800/40'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border dark:border-slate-800'
                      }`}
                    >
                      Urgensi: {report.urgensi}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {report.lokasi_tipe === 'KAMAR'
                        ? `Kamar ${report.room_nomor}`
                        : `Area Bersama (${report.block_code})`}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{report.kategori}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        report.status === 'BARU'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border dark:border-amber-800/40'
                          : report.status === 'DITERIMA'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/40'
                          : report.status === 'DIJADWALKAN'
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border dark:border-purple-800/40'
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
                        onClick={() => handleOpenEdit(report)}
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                      >
                        Kelola Status
                      </button>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Lokasi: {report.lokasi_detail}
                  </p>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {report.deskripsi}
                  </p>
                </div>

                {/* Schedule & Notes */}
                {(report.jadwal_perbaikan || report.catatan || report.biaya != null) && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    {report.jadwal_perbaikan && (
                      <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        Jadwal Teknisi:{' '}
                        {new Date(report.jadwal_perbaikan.includes('T')
                          ? report.jadwal_perbaikan.replace(/Z$/, '+00:00').replace(/^(.*T\d{2}:\d{2}(?::\d{2})?)$/, '$1+07:00')
                          : report.jadwal_perbaikan + 'T00:00:00+07:00').toLocaleString('id-ID', {
                          timeZone: 'Asia/Jakarta',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        WIB
                      </div>
                    )}
                    {report.catatan && (
                      <p className="text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">Catatan Pengelola:</strong> {report.catatan}
                      </p>
                    )}
                    {report.biaya && isOwnerOrAdmin && (
                      <p className="text-slate-600 dark:text-slate-400 font-mono">
                        Estimasi Biaya: Rp {report.biaya.toLocaleString('id-ID')}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>
                      Pelapor: <strong className="text-slate-800 dark:text-slate-200">{report.reporter_name}</strong>
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="font-mono text-[11px]">
                      {new Date(report.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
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
      {/* CREATE DAMAGE REPORT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <GlassCard className="bg-white dark:bg-slate-900 rounded-3xl sm:rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Formulir Laporan Kerusakan</h2>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {/* Location Type Selector */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Lokasi Kerusakan</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLokasiTipe('KAMAR');
                      setKategori('Kamar Mandi / Kran Air');
                    }}
                    className={`p-2.5 min-h-[44px] rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      lokasiTipe === 'KAMAR'
                        ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Kamar Pribadi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLokasiTipe('AREA_BERSAMA');
                      setKategori('Mesin Cuci Bersama (Lt 4)');
                    }}
                    className={`p-2.5 min-h-[44px] rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      lokasiTipe === 'AREA_BERSAMA'
                        ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Fasilitas Area Bersama
                  </button>
                </div>
              </div>

              {/* Room or Building selection */}
              {lokasiTipe === 'KAMAR' ? (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor Kamar {currentUser.role === 'PENGHUNI' && currentUser.kamar_nomor ? '(Kamar Anda)' : ''}
                  </label>
                  {currentUser.role === 'PENGHUNI' && currentUser.kamar_nomor ? (
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-800 dark:text-slate-100 text-base sm:text-xs flex items-center justify-between">
                      <span>Kamar {currentUser.kamar_nomor}</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-semibold">Otomatis terhubung ke akun Anda</span>
                    </div>
                  ) : (
                    <select
                      value={isOwnerOrAdmin ? targetRoomNomor : ownRoom?.nomor || ''}
                        disabled={!isOwnerOrAdmin}
                      onChange={(e) => setTargetRoomNomor(e.target.value)}
                      className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-base sm:text-xs"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.nomor}>
                          Kamar {r.nomor} ({r.block_code} · {r.tipe})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Gedung / Lokasi</label>
                  <select
                    value={isOwnerOrAdmin ? blockCode : ownRoom?.block_code || blockCode}
                        disabled={!isOwnerOrAdmin}
                    onChange={(e) => setBlockCode(e.target.value as any)}
                    className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                  >
                    <option value="AB">Gedung A & B (Putra)</option>
                    <option value="C">Gedung C (Putri)</option>
                    <option value="D">Gedung D (Putri)</option>
                    <option value="E">Gedung E (Putri)</option>
                    <option value="PAV">Paviliun Suites</option>
                  </select>
                </div>
              )}

              {/* Category */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kategori Masalah</label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                >
                  {currentCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location Detail */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Detail Titik Lokasi
                </label>
                <input
                  type="text"
                  value={lokasiDetail}
                  onChange={(e) => setLokasiDetail(e.target.value)}
                  placeholder={
                    lokasiTipe === 'KAMAR'
                      ? 'Mis: Dekat jendela samping / kamar mandi dalam'
                      : 'Mis: Lantai 4 area mesin cuci nomor 1'
                  }
                  className="w-full p-2.5 sm:p-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs"
                />
              </div>

              {/* Urgency */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tingkat Urgensi Perbaikan
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUrgensi('RENDAH')}
                    className={`p-2.5 sm:p-2 min-h-[44px] rounded-xl border text-center font-medium cursor-pointer transition-colors ${
                      urgensi === 'RENDAH'
                        ? 'border-slate-800 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Rendah
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgensi('SEDANG')}
                    className={`p-2.5 sm:p-2 min-h-[44px] rounded-xl border text-center font-medium cursor-pointer transition-colors ${
                      urgensi === 'SEDANG'
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Sedang
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgensi('TINGGI')}
                    className={`p-2.5 sm:p-2 min-h-[44px] rounded-xl border text-center font-medium cursor-pointer transition-colors ${
                      urgensi === 'TINGGI'
                        ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Tinggi (Kritis)
                  </button>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 block">
                  Tinggi = Mengganggu kebutuhan dasar utama (mis. air mati, listrik korslet).
                </span>
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deskripsi Lengkap Kerusakan
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan secara rinci kondisi kerusakan agar teknisi membawa peralatan yang tepat..."
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base sm:text-xs focus:border-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Draf WhatsApp tersedia untuk pengelola
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 min-h-[44px] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                  disabled={isSaving}
                    className="px-4 py-2.5 min-h-[44px] bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl font-semibold shadow-md shadow-emerald-950/30 cursor-pointer"
                  >
                    Kirim Laporan Kerusakan
                  </button>
                </div>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* EDIT STATUS MODAL FOR ADMIN / OWNER */}
      {editingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <GlassCard className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Tindak Lanjut Kerusakan</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-3">
              {editingReport.kategori} · {editingReport.lokasi_detail}
            </p>

            <form onSubmit={handleSaveStatus} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Perbaikan</label>
                <select
                  aria-label="Status perbaikan" value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="BARU">Baru</option>
                  <option value="DITERIMA">Diterima (Sudah Dicek)</option>
                  <option value="DIJADWALKAN">Dijadwalkan (Tukang/Sparepart)</option>
                  <option value="DIPROSES">Diproses (Sedang Diperbaiki)</option>
                  <option value="SELESAI">Selesai (Sudah Beres)</option>
                  <option value="DITOLAK">Ditolak</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jadwal Kunjungan Teknisi (WIB)
                </label>
                <input
                  type="datetime-local" aria-label="Jadwal kunjungan teknisi (WIB)"
                  value={updateJadwal.length === 10 ? updateJadwal + 'T09:00' : updateJadwal}
                  onChange={(e) => setUpdateJadwal(e.target.value)}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Catatan Tindak Lanjut
                </label>
                <textarea
                  rows={2}
                  value={updateCatatan}
                  onChange={(e) => setUpdateCatatan(e.target.value)}
                  placeholder="Mis: Sparepart kran sudah dibeli, tukang datang besok pagi..."
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Estimasi / Realisasi Biaya Perbaikan (Rp)
                </label>
                <input
                  type="number"
                  value={updateBiaya}
                  onChange={(e) => setUpdateBiaya(e.target.value)}
                  placeholder="Mis: 150000"
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingReport(null)}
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
