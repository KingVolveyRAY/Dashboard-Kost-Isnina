import React, { useEffect, useState } from 'react';
import { Copy, ExternalLink, Printer, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useKost } from '../context/KostContext';
import type { Room } from '../types';

interface RoomQrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  room?: Room | null;
}

export function RoomQrCodeModal({ isOpen, onClose, room: initialRoom }: RoomQrCodeModalProps) {
  const { rooms, showToast } = useKost();
  const [selectedRoomId, setSelectedRoomId] = useState('');

  useEffect(() => {
    if (isOpen) setSelectedRoomId(initialRoom?.id || rooms[0]?.id || '');
  }, [isOpen, initialRoom?.id, rooms[0]?.id]);

  const room = rooms.find((entry) => entry.id === selectedRoomId) || initialRoom || rooms[0];
  if (!isOpen || !room) return null;
  const reportUrl = new URL('/lapor/kamar/' + encodeURIComponent(room.nomor), window.location.origin).href;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(reportUrl);
      showToast('Tautan laporan disalin.', 'success');
    } catch {
      showToast('Tautan belum tersalin. Buka tautan lalu salin dari bilah alamat.', 'error');
    }
  }

  return (
    <div className="room-qr-overlay fixed inset-0 z-50 grid place-items-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="qr-title" data-lenis-prevent
        className="glass-panel p-5 max-w-lg w-full max-h-[94dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="qr-title" className="flex items-center gap-2 font-bold"><QrCode size={20} /> QR laporan kamar</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Pindai untuk masuk dan membuka formulir laporan kamar.</p>
          </div>
          <button type="button" className="glass-icon-button shrink-0" aria-label="Tutup QR laporan kamar" onClick={onClose}><X size={18} /></button>
        </div>

        <label className="grid gap-1 mt-4 text-sm">Kamar
          <select className="glass-field" value={room.id} onChange={(event) => setSelectedRoomId(event.target.value)}>
            {rooms.map((entry) => <option key={entry.id} value={entry.id}>Kamar {entry.nomor} · {entry.block_code}</option>)}
          </select>
        </label>

        <div className="room-print-sheet mt-4 rounded-2xl border border-slate-300 p-5 text-center bg-white text-slate-950">
          <p className="text-xs font-bold">Kost Isnina UIN Jakarta</p>
          <h3 className="font-bold text-2xl my-2">Kamar {room.nomor}</h3>
          <QRCodeSVG value={reportUrl} size={172} level="M" marginSize={4} className="mx-auto" aria-label={'QR laporan kamar ' + room.nomor} />
          <p className="text-xs mt-2">Pindai untuk melaporkan kendala kamar.</p>
        </div>

        <div className="flex flex-wrap gap-2 pt-4">
          <button type="button" onClick={copyLink} className="glass-secondary"><Copy size={16} /> Salin tautan</button>
          <a href={reportUrl} target="_blank" rel="noreferrer" className="glass-secondary"><ExternalLink size={16} /> Buka formulir</a>
          <button type="button" onClick={() => window.print()} className="glass-primary"><Printer size={16} /> Cetak stiker</button>
        </div>
      </div>
    </div>
  );
}
