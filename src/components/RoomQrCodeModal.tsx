import React, { useRef, useState } from 'react';
import { Copy, Download, MessageCircle, Printer, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useKost } from '../context/KostContext';
import { Room } from '../types';

interface RoomQrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  room?: Room | null;
}

export const RoomQrCodeModal: React.FC<RoomQrCodeModalProps> = ({
  isOpen,
  onClose,
  room: initialRoom,
}) => {
  const { rooms, whatsAppRecipients, showToast } = useKost();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialRoom?.id || rooms[0]?.id || ''
  );
  const printRef = useRef<HTMLDivElement>(null);

  // Sync selected room if prop changes
  React.useEffect(() => {
    if (initialRoom) {
      setSelectedRoomId(initialRoom.id);
    }
  }, [initialRoom]);

  if (!isOpen) return null;

  const currentRoom = initialRoom || rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  if (!currentRoom) return null;

  // Get active WhatsApp recipient (Ibu Kost)
  const primaryRecipient = whatsAppRecipients.find((r) => r.aktif) || {
    no_whatsapp: (import.meta.env?.VITE_OWNER_WHATSAPP || '628131000622').replace(/\D/g, ''),
    nama: 'Ibu Hj. Isnina',
  };

  // Pre-filled WhatsApp message format as defined in PRD
  const prefilledText = `Halo Ibu Hj. Isnina, saya penghuni Kamar ${currentRoom.nomor} (Gedung ${currentRoom.block_code} · ${currentRoom.tipe}). Saya ingin melaporkan kendala/kerusakan fasilitas kamar:\n\n- Kategori Masalah: \n- Deskripsi Kerusakan: \n- Tingkat Urgensi (Mendesak/Biasa): \n\nMohon bantuannya untuk ditindaklanjuti. Terima kasih!`;

  // WhatsApp Click-to-Chat URL
  const waUrl = `https://wa.me/${primaryRecipient.no_whatsapp}?text=${encodeURIComponent(
    prefilledText
  )}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(waUrl);
    showToast('Link WhatsApp pelaporan berhasil disalin!', 'success');
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(prefilledText);
    showToast('Template pesan WhatsApp disalin ke clipboard!', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[95vh] overflow-y-auto text-slate-800 dark:text-slate-100 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">QR Code Lapor Kendala Kamar</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pindai kamera HP untuk otomatis membuka WhatsApp pelaporan ke Ibu Kost
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Switcher if opened generally */}
        {!initialRoom && (
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Pilih Kamar yang Ingin Dibuat QR-nya:
            </label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-colors"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                  Kamar {r.nomor} ({r.block_code} · {r.tipe} · {r.lantai ? `Lt ${r.lantai}` : '1 Level'})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Printable Stiker Card Area */}
        <div
          ref={printRef}
          className="mt-5 p-6 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/80 dark:to-slate-900 rounded-2xl border-2 border-dashed border-emerald-500/50 text-center space-y-4 shadow-xs"
        >
          {/* Header Brand for Door Sticker */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold tracking-wider uppercase mb-1">
              <span>Kost Isnina UIN Jakarta</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              KAMAR {currentRoom.nomor}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Gedung {currentRoom.block_code} · {currentRoom.lantai ? `Lantai ${currentRoom.lantai}` : 'Satu Level'} · {currentRoom.tipe}
            </p>
          </div>

          {/* QR Code Container */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 inline-block">
            <QRCodeSVG
              value={waUrl}
              size={180}
              level="H"
              includeMargin={false}
              className="mx-auto"
            />
          </div>

          {/* Instructions */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              PINDAI UNTUK LAPOR FASILITAS / KERUSAKAN
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
              Scan barcode menggunakan kamera WhatsApp atau aplikasi scanner HP Anda untuk langsung terhubung dengan pengelola.
            </p>
          </div>

          {/* Meta Info on Sticker */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Tujuan: {primaryRecipient.nama}</span>
            <span>+{primaryRecipient.no_whatsapp}</span>
          </div>
        </div>

        {/* Message Preview */}
        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Format Template WhatsApp:</span>
            <button
              onClick={handleCopyText}
              className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3" /> Salin Pesan
            </button>
          </div>
          <pre className="font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-wrap bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 max-h-24 overflow-y-auto leading-relaxed">
            {prefilledText}
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin Link WA
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Buka WhatsApp
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer border border-transparent dark:border-slate-700"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Stiker
            </button>
            <button
              onClick={onClose}
              className="px-3 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-medium transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
