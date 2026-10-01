# 🏢 Dashboard Pengelolaan & Pelaporan Kost Isnina UIN Jakarta

Aplikasi web modern berbasis React 19, TypeScript, Vite, dan Tailwind CSS untuk sistem manajemen, pemantauan okupansi, 11 router WiFi, pelaporan kerusakan, serta notifikasi WhatsApp otomatis bagi hunian **Kost Isnina**, dekat kampus **UIN Syarif Hidayatullah Jakarta (Ciputat)**.

---

## ✨ Fitur Utama

- **🗺️ Monitoring 58 Kamar Real-Time**:
  - Gedung A & B (Putra, Lantai 1–3)
  - Gedung C (Putri, Rumah 1 Level)
  - Gedung D (Putri, Lantai 1–3)
  - Gedung E (Putri, Lantai 1–3)
  - Paviliun Suites (Putri)
  - Dilengkapi nomor meteran listrik PLN, tipe AC / Non-AC, dan status okupansi (Kosong, Terisi, Penuh, Non-sewa Satpam).
- **📶 Monitoring 11 Zona WiFi**:
  - Router terisolasi per lantai dan gedung untuk mencegah bottle-neck bandwidth.
  - Fitur pelaporan gangguan WiFi dari penghuni + tombol *dukungan komplain* antar penghuni satu zona.
- **🛠️ Pelaporan & Penjadwalan Kerusakan (Ticketing)**:
  - Form pelaporan kerusakan kamar mandi, AC, fasilitas bersama.
  - Estimasi biaya, jadwal tukang, dan status penanganan (Baru, Dijadwalkan, Selesai).
- **📱 Notifikasi Otomatis WhatsApp (NTF-05)**:
  - Setiap komplain atau persetujuan kamar langsung diteruskan ke WhatsApp Pengelola (Ibu Hj. Isnina & Admin) secara otomatis.
- **🔐 Portal Multi-Peran**:
  - **Ibu Kost (Pemilik)** & **Admin Pengelola**: Kontrol penuh denah, data penghuni, penetapan biaya, persetujuan sewa.
  - **Penghuni Kost**: Akses nomor token listrik, riwayat sewa, form komplain cepat.
  - **Calon Penghuni Baru**: Formulir pendaftaran sewa kamar online mandiri.
- **⚡ Dual Mode Operasional**:
  - **Mode Fresh Start (Default)**: Bersih tanpa data dummy untuk penggunaan operasional nyata di lapangan.
  - **Mode Demo Simulasi**: Muat ulang 50+ data mahasiswa dan tiket uji coba kapan saja dengan 1 klik untuk presentasi.

---

## 🚀 Menjalankan Secara Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/KingVolveyRAY/Dashboard-Kost-Isnina.git
   cd Dashboard-Kost-Isnina
   ```

2. **Instalasi dependensi:**
   ```bash
   npm install
   ```

3. **Pengaturan variabel lingkungan:**
   Salin file `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   *Sesuaikan nomor WhatsApp pengelola dan mode data jika diperlukan.*

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:3000`.

5. **Build untuk produksi:**
   ```bash
   npm run build
   ```

---

## 🌐 Deployment

Proyek ini telah dikonfigurasi langsung untuk deploy ke:
- **Vercel**: Menggunakan [vercel.json](./vercel.json) dengan SPA rewrites.
- **Netlify**: Menggunakan [netlify.toml](./netlify.toml) & [public/_redirects](./public/_redirects).
- **Cloudflare Pages**: Otomatis mendukung `_redirects` dari folder `public/`.

---

## 📄 Lisensi
Hak Cipta © 2026 Kost Isnina UIN Syarif Hidayatullah Jakarta.
