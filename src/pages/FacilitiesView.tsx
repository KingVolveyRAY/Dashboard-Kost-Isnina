import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Info,
  Layers,
  Refrigerator,
  Sparkles,
  SunMedium,
  UtensilsCrossed,
  WashingMachine,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';

export const FacilitiesView: React.FC = () => {
  const { currentUser, rooms, residents, occupancies, updateRoom, showToast } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Find user's own room for token info
  const myRoom = currentUser.kamar_nomor
    ? rooms.find((r) => r.nomor === currentUser.kamar_nomor)
    : null;

  const [isEditingMeter, setIsEditingMeter] = useState(false);
  const [meterInput, setMeterInput] = useState('');

  const handleStartEditMeter = () => {
    setMeterInput(myRoom?.nomor_meter_listrik || '');
    setIsEditingMeter(true);
  };

  const handleSaveMeter = () => {
    if (!myRoom) return;
    const cleanMeter = meterInput.trim();
    updateRoom(myRoom.id, { nomor_meter_listrik: cleanMeter || undefined });
    setIsEditingMeter(false);
    showToast(
      cleanMeter
        ? `Nomor kWh meter PLN Kamar ${myRoom.nomor} berhasil diperbarui!`
        : `Nomor kWh meter PLN Kamar ${myRoom.nomor} telah dikosongkan.`,
      'success'
    );
  };

  // Parking data: associate vehicle with active room occupancy
  const vehiclesWithTenants = residents
    .filter((res) => res.kendaraan)
    .map((res) => {
      const activeOcc = occupancies.find(
        (o) => o.resident_id === res.id && o.tanggal_keluar === null
      );
      const room = activeOcc ? rooms.find((r) => r.id === activeOcc.room_id) : null;
      return {
        ...res,
        roomNumber: room ? `Kamar ${room.nomor}` : res.keterangan || '-',
      };
    });

  const motorList = residents.filter((r) => r.kendaraan?.jenis === 'MOTOR');
  const mobilList = residents.filter((r) => r.kendaraan?.jenis === 'MOBIL');

  const copyMeter = (num: string) => {
    navigator.clipboard.writeText(num);
    showToast('Nomor meter token disalin ke clipboard!', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Fasilitas Bersama, Parkir & Token Listrik
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Tata tertib penggunaan sarana, kuota parkiran, dan panduan pengisian token listrik mandiri
        </p>
      </div>

      {/* FAC-03: TOKEN LISTRIK PLN SECTION */}
      <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-5 shadow-xs space-y-3 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Panduan Token Listrik Mandiri Tiap Kamar</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Setiap kamar memiliki kWh meter PLN masing-masing. Listrik diisi mandiri oleh penghuni.
            </p>
          </div>
        </div>

        {/* If tenant, show their specific meter with self-service edit */}
        {!isOwnerOrAdmin && myRoom && (
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-amber-300 dark:border-amber-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Nomor Meter Kamar Anda ({myRoom.nomor})
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 font-semibold">
                  Input Mandiri Penghuni
                </span>
              </div>

              {isEditingMeter ? (
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={meterInput}
                    onChange={(e) => setMeterInput(e.target.value)}
                    placeholder="Contoh: 1420556678 (11-12 digit)"
                    className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-amber-400 dark:border-amber-700 rounded-lg text-sm font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 min-w-[200px]"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveMeter}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Simpan
                  </button>
                  <button
                    onClick={() => setIsEditingMeter(false)}
                    className="px-2.5 py-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold font-mono text-slate-900 dark:text-white tracking-wider">
                    {myRoom.nomor_meter_listrik || (
                      <span className="text-sm font-normal text-amber-600 dark:text-amber-400 italic">
                        Belum diisi (Klik "Input No. Meter" untuk mengisi)
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>

            {!isEditingMeter && (
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {myRoom.nomor_meter_listrik && (
                  <button
                    onClick={() => copyMeter(myRoom.nomor_meter_listrik!)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Salin
                  </button>
                )}
                <button
                  onClick={handleStartEditMeter}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                  {myRoom.nomor_meter_listrik ? 'Ubah No. Meter' : 'Input No. Meter'}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 bg-white/70 dark:bg-slate-900/80 p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/50">
          <p className="font-semibold text-slate-900 dark:text-white">Cara Memasukkan Token Listrik:</p>
          <ol className="list-decimal list-inside space-y-0.5 text-slate-600 dark:text-slate-300">
            <li>Beli token PLN (20 digit) via m-Banking, marketplace, atau minimarket terdekat.</li>
            <li>Ketik 20 angka kode token pada keypad kWh meter di depan kamar Anda.</li>
            <li>Tekan tombol tanda panah / tombol Enter (warna merah/hijau).</li>
            <li>Jika layar menampilkan kata "BENAR", kuota kWh listrik berhasil ditambahkan.</li>
          </ol>
        </div>
      </div>

      {/* FAC-04: PARKING STATUS (MOTOR 30, MOBIL 2) */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Status & Kuota Parkiran Kost Khusus Penghuni
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kapasitas: Motor ±30 kendaraan · Mobil maksimal 2 kendaraan
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                mobilList.length >= 2
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border dark:border-rose-800/40'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border dark:border-emerald-800/40'
              }`}
            >
              Parkir Mobil: {mobilList.length}/2 {mobilList.length >= 2 ? '(Penuh)' : '(Tersedia)'}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/40">
              Parkir Motor: {motorList.length}/30
            </span>
          </div>
        </div>

        {/* Progress bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Slot Mobil Terdaftar</span>
              <span className="font-mono text-slate-900 dark:text-white">{mobilList.length} / 2 slot</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  mobilList.length >= 2 ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min((mobilList.length / 2) * 100, 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              {mobilList.length > 0 ? (
                <span>
                  Plat: {mobilList.map((m) => `${m.kendaraan?.plat} (${m.nama})`).join(', ')}
                </span>
              ) : (
                <span>Tidak ada mobil terparkir saat ini.</span>
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Slot Sepeda Motor Terdaftar</span>
              <span className="font-mono text-slate-900 dark:text-white">{motorList.length} / 30 slot</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all"
                style={{ width: `${Math.min((motorList.length / 30) * 100, 100)}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block pt-1">
              Sisa slot tersedia: {Math.max(30 - motorList.length, 0)} motor. Harap pasang kunci ganda.
            </span>
          </div>
        </div>
      </div>

      {/* FAC-01 & FAC-02: FASILITAS BERSAMA & TATA TERTIB */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Lantai 4: Cuci, Jemur & Dapur */}
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border dark:border-blue-800/40">
            <WashingMachine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Lantai 4: Area Cuci & Jemuran</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Khusus gedung bertingkat A&B, D, dan E</p>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-1">
            <p className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              Tersedia mesin cuci otomatis bersama untuk seluruh penghuni.
            </p>
            <p className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              Area jemur pakaian beratap kanopi transparan (aman saat hujan).
            </p>
            <p className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <strong>Aturan:</strong> Harap segera angkat jemuran kering maksimal 24 jam agar gantungan cukup bagi penghuni lain.
            </p>
          </div>
        </div>

        {/* Lantai 4: Dapur Bersama */}
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center border dark:border-amber-800/40">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Lantai 4: Dapur Bersama</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pantry, kompor gas & wastafel cuci piring</p>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-1">
            <p className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              Gas elpiji disiapkan oleh pengelola kost.
            </p>
            <p className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <strong>Aturan:</strong> Wajib mencuci peralatan masak & piring sendiri setelah selesai digunakan.
            </p>
            <p className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              Pastikan kenop kompor selalu tertutup rapat demi keamanan kebakaran.
            </p>
          </div>
        </div>

        {/* Lantai 1: Kulkas Bersama */}
        <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center border dark:border-purple-800/40">
            <Refrigerator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Lantai 1: Kulkas Bersama</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Penyimpanan minuman & bahan makanan dingin</p>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-1">
            <p className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              Kulkas 2 pintu di koridor lantai 1 untuk seluruh penghuni.
            </p>
            <p className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <strong>Aturan Label:</strong> Semua makanan/minuman WAJIB diberi label nama & nomor kamar dengan spidol/selotip.
            </p>
            <p className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              Pembersihan kulkas berkala setiap hari Minggu (makanan basi akan dibuang).
            </p>
          </div>
        </div>
      </div>

      {/* PENGUMUMAN DARI IBU KOST */}
      <div className="bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pengumuman & Pemberitahuan Ibu Kost</h2>
        </div>

        <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
          <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
            <span>Pemeliharaan Tangki Tandon Air Bersih Berkala</span>
            <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">1 Oktober 2026</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            Diberitahukan kepada seluruh penghuni Gedung A, B, C, D, E, dan Paviliun bahwa pembersihan tandon air dijadwalkan pada hari Sabtu pukul 09.00 - 11.00 WIB. Aliran air akan dimatikan sementara selama kuras tangki berlangsung.
          </p>
        </div>
      </div>
    </div>
  );
};
