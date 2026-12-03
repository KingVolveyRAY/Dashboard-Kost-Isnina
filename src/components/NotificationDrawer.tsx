import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Send,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { createWhatsAppWebUrl } from '../utils/whatsapp';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notificationLogs, openReport, setActiveTab } = useKost();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md glass-panel bg-white dark:bg-slate-950 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Notifikasi & WhatsApp Log</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Draf WhatsApp untuk laporan dan pengajuan baru.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200/50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {notificationLogs.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-60" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Belum ada aktivitas notifikasi</p>
                <p className="text-xs text-slate-400 mt-1">
                  Saat ada laporan WiFi atau kerusakan baru, sistem otomatis mencatat notifikasi di sini.
                </p>
              </div>
            ) : (
              notificationLogs.map((log) => {
                const isWifi = log.report_type === 'WIFI';
                const isSystem = log.report_type === 'SISTEM';
                const waUrl = createWhatsAppWebUrl(log.recipient_no, log.pesan);

                return (
                  <div
                    key={log.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 transition-shadow shadow-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        {isWifi ? (
                          <span className="flex items-center gap-1 font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                            <Wifi className="w-3.5 h-3.5" /> WiFi
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                            <Wrench className="w-3.5 h-3.5" /> {isSystem ? 'Pengajuan' : 'Kerusakan'}
                          </span>
                        )}
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 font-mono">
                          {new Date(log.waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          log.status === 'TERKIRIM'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {log.status === 'TERKIRIM' ? 'Terkirim (WA)' : 'Siap dibuka'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <p className="font-semibold text-slate-900 dark:text-white">Penerima: {log.recipient_nama}</p>
                      <p className="font-mono text-slate-500 text-[11px] mt-0.5">+{log.recipient_no}</p>
                    </div>

                    <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                      {log.pesan}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Buka di WhatsApp Web
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      {!isSystem && (
                        <button type="button" className="font-semibold text-slate-600 dark:text-slate-300"
                          onClick={() => {
                            openReport(isWifi ? 'WIFI' : 'KERUSAKAN', log.report_id);
                            onClose();
                          }}>
                          Lihat laporan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
            <span className="text-xs text-slate-500">Total: {notificationLogs.length} notifikasi</span>
            <button
              onClick={() => {
                setActiveTab('settings');
                onClose();
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Atur Nomor Ibu Kost →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
