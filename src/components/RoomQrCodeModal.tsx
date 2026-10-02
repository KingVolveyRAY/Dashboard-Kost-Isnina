import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  Printer,
  QrCode,
  Share2,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { Room } from '../types';

interface RoomQrCodeModalProps {
  room: Room | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RoomQrCodeModal: React.FC<RoomQrCodeModalProps> = ({ room, isOpen, onClose }) => {
  const { whatsAppRecipients, rooms, showToast } = useKost();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(room?.id || rooms[0]?.id || '');
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const currentRoom = rooms.find((r) => r.id === (room ? room.id : selectedRoomId)) || rooms[0];

  // Get active WhatsApp recipient (Ibu Kost)
  const primaryRecipient = whatsAppRecipients.find((r) => r.aktif) || {
    no_whatsapp: (import.meta.env?.VITE_OWNER_WHATSAPP || '628131000622').replace(/\D/g, ''),
    nama: 'Ibu Hj. Isnina',
  };

  let cleanPhone = primaryRecipient.no_whatsapp.replace(/\D/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.slice(1);
  }

  // Pre-filled WhatsApp report message specific to this room
  const prefilledMessage = `*🔔 [LAPOR KENDALA KAMAR ${currentRoom.nomor}]*
Halo ${primaryRecipient.nama} (Pengelola Kost Isnina),
Saya penghuni *Kamar ${currentRoom.nomor}* (Gedung ${currentRoom.block_code}${currentRoom.lantai ? ` Lantai ${currentRoom.lantai}` : ''}, Tipe ${currentRoom.tipe}).

Saya ingin melaporkan kendala/kerusakan berikut:
• Kategori: [Pilih: Air / Listrik / AC / Kasur / Lemari / Pintu / WiFi / Lainnya]
• Rincian Kerusakan: 
• Tingkat Urgensi: [Rendah / Sedang / Mendesak]

Mohon bantuan pengecekan atau penjadwalan teknisinya ya Bu/Pak. Terima kasih!`;

  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(prefilledMessage)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(waUrl);
    setCopied(true);
    showToast('Tautan WhatsApp untuk Kamar ' + currentRoom.nomor + ' berhasil disalin!', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">QR Code Lapor Kendala Kamar</h2>
              <p className="text-xs text-slate-500">
                Pindai kamera HP untuk otomatis membuka WhatsApp pelaporan ke Ibu Kost
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Switcher if opened generally */}
        {!room && (
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pilih Kamar yang Ingin Dibuat QR-nya:
            </label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-xl text-xs bg-white font-medium"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Kamar {r.nomor} ({r.block_code} · {r.tipe} · {r.lantai ? `Lt ${r.lantai}` : '1 Level'})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Printable Stiker Card Area */}
        <div
          ref={printRef}
          className="mt-5 p-6 bg-gradient-to-b from-slate-50 to-white rounded-2xl border-2 border-dashed border-emerald-500/50 text-center space-y-4 shadow-xs"
        >
          {/* Header Brand for Door Sticker */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold tracking-wider uppercase mb-1">
              <span>Kost Isnina UIN Jakarta</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 font-mono tracking-tight">
              KAMAR {currentRoom.nomor}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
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

          {/* Sticker Instructions */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800">
              Pindai / Scan untuk Lapor Kerusakan atau Kendala
            </p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
              Kamera HP akan otomatis membuka WhatsApp dengan format laporan terisi nomor kamar Anda.
            </p>
          </div>

          {/* Footer of sticker */}
          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Penerima: {primaryRecipient.nama}</span>
            <span>+{cleanPhone}</span>
          </div>
        </div>

        {/* Pre-filled Message Preview */}
        <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <span className="font-semibold text-slate-700 block mb-1">Pratinjau Pesan Otomatis WhatsApp:</span>
          <pre className="font-mono text-[11px] text-slate-600 whitespace-pre-wrap bg-white p-2.5 rounded-lg border border-slate-100 max-h-24 overflow-y-auto leading-relaxed">
            {prefilledMessage}
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Tautan Disalin!' : 'Salin Tautan WA'}
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Cetak stiker pintu kamar"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Stiker
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Uji Buka di WhatsApp
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={onClose}
              className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
