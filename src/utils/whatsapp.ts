import { DamageReport, NotificationLog, WhatsAppRecipient, WifiReport } from '../types';

export function formatWhatsAppMessage(
  type: 'WIFI' | 'KERUSAKAN',
  report: WifiReport | DamageReport,
  zoneName?: string
): string {
  const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  if (type === 'WIFI') {
    const r = report as WifiReport;
    return `*🔔 [NOTIFIKASI KOST ISNINA]*
*Laporan Gangguan WiFi Baru*
----------------------------------
📍 *Zona:* ${zoneName || r.wifi_zone_id}
👤 *Pelapor:* ${r.reporter_name} (Kamar ${r.reporter_room || '-'})
⚠️ *Jenis Masalah:* ${r.jenis.replace(/_/g, ' ')}
📝 *Keterangan:* ${r.deskripsi}
🕒 *Waktu:* ${dateStr}, ${timeStr} WIB

👉 *Buka Dashboard untuk Tindak Lanjut:*
https://kostisnina.id/laporan/wifi/${r.id}`;
  } else {
    const r = report as DamageReport;
    const isTinggi = r.urgensi === 'TINGGI';
    const urgencyBadge = isTinggi ? '🔴 *[URGENSI TINGGI - SEGERA DITANGANI]*' : `🟡 Urgensi: ${r.urgensi}`;
    const lokasi = r.lokasi_tipe === 'KAMAR' ? `Kamar ${r.room_nomor} (${r.lokasi_detail})` : `Area Bersama - ${r.lokasi_detail}`;

    return `*🔔 [NOTIFIKASI KOST ISNINA]*
*Laporan Kerusakan Fasilitas*
----------------------------------
${urgencyBadge}
📍 *Lokasi:* ${lokasi}
🔧 *Kategori:* ${r.kategori}
👤 *Pelapor:* ${r.reporter_name} (Kamar ${r.reporter_room || '-'})
📝 *Deskripsi:* ${r.deskripsi}
🕒 *Waktu:* ${dateStr}, ${timeStr} WIB

👉 *Buka Dashboard untuk Jadwalkan / Tangani:*
https://kostisnina.id/laporan/kerusakan/${r.id}`;
  }
}

export function createWhatsAppWebUrl(phone: string, text: string): string {
  // normalize phone (e.g. +62 or 08 to 628)
  let cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.slice(1);
  }
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function dispatchWhatsAppNotification(
  type: 'WIFI' | 'KERUSAKAN',
  report: WifiReport | DamageReport,
  recipients: WhatsAppRecipient[],
  zoneName?: string
): NotificationLog[] {
  const activeRecipients = recipients.filter((r) => r.aktif);
  const logs: NotificationLog[] = [];

  for (const r of activeRecipients) {
    const message = formatWhatsAppMessage(type, report, zoneName);
    logs.push({
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      report_type: type,
      report_id: report.id,
      recipient_nama: r.nama,
      recipient_no: r.no_whatsapp,
      channel: 'WHATSAPP',
      pesan: message,
      status: 'TERKIRIM',
      waktu: new Date().toISOString(),
    });
  }

  return logs;
}
