<div align="center">

<img src="./public/logo.jpg" alt="Logo Resmi Kost Isnina" width="180" style="border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); margin-bottom: 12px;" />

# 🏢 KOST ISNINA UIN JAKARTA
### Sistem Informasi Manajemen Hunian, Pemantauan Okupansi 58 Kamar, 11 Zona WiFi & Pelaporan Fasilitas Cerdas

[![React 19](https://img.shields.io/badge/React-19.0.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Cloud_PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-Proprietary-emerald?style=for-the-badge)](./LICENSE)

<p align="center">
  <b>Solusi Digital Terpadu untuk Kost Isnina</b><br/>
  Hunian Mahasiswa & Mahasiswi UIN Syarif Hidayatullah Jakarta (Ciputat, Tangerang Selatan).
</p>

[✨ Fitur Utama](#-fitur-utama) • [🏗️ Arsitektur & Tech Stack](#%EF%B8%8F-tech-stack--arsitektur) • [🚀 Panduan Instalasi](#-panduan-instalasi--pengembangan-lokal) • [🔐 Hak Akses & Akun Demo](#-hak-akses--portal-multi-peran) • [📱 Integrasi WhatsApp & Brevo](#-integrasi-whatsapp--email-transaksional) • [🌐 Deployment](#-deployment-produksi)

---

</div>

## 📖 Tentang Kost Isnina

**Kost Isnina** adalah kompleks hunian kost strategis di sekitar kampus **Universitas Islam Negeri (UIN) Syarif Hidayatullah Jakarta**. Kompleks ini terdiri dari **5 gedung / blok hunian** dengan total kapasitas **58 kamar**:
- **Gedung A & B (Khusus Putra)**: Bangunan 3 lantai, kamar AC & Non-AC.
- **Gedung C (Khusus Putri)**: Format rumah tapak 1 level yang tenang dan asri.
- **Gedung D & E (Khusus Putri)**: Bangunan vertikal 3 lantai dengan sirkulasi udara optimal.
- **Paviliun Suites (Khusus Putri)**: Kamar ekstra luas berkapasitas hingga 3 orang dengan fasilitas privat.
- **Fasilitas Bersama**: Dapur bersama, mesin cuci otomatis lantai 4, area jemur kanopi, dan area parkir motor/mobil berpagar aman.

Sistem informasi berbasis web ini dirancang secara khusus untuk mengatasi kompleksitas operasional harian: mulai dari pencatatan sewa barang vs menghuni aktif, pemantauan 11 titik router WiFi terisolasi, pencatatan kWh meter listrik PLN mandiri tiap pintu, ticketing kerusakan sarana, hingga pendaftaran mandiri calon penghuni baru via web.

---

## ✨ Fitur Utama

### 1. 🗺️ Denah Interaktif & Monitoring Okupansi 58 Kamar
- **Matriks Okupansi Real-Time**: Status instan per kamar (*Kosong*, *Terisi Sebagian 1/2*, *Penuh 2/2 atau 3/3*, *Sewa Barang Saja*, *Dalam Perbaikan*, serta *Non-sewa Pos Satpam*).
- **Spesifikasi Lengkap**: Filter instan berdasarkan tipe (AC vs Non-AC), gedung (A, B, C, D, E, Paviliun), dan level lantai (Lantai 1–3 atau 1 Level).
- **Pencatatan Token PLN Mandiri**: Setiap kamar dilengkapi field nomor kWh meter listrik PLN 11–12 digit dengan tombol salin cepat ke clipboard.
- **Tindakan Cepat (Quick Actions)**: Alokasi penghuni baru, checkout instan, pengosongan kamar sekali klik, serta pengaturan status perbaikan.

### 2. 📶 Pemantauan & Crowdsourcing Gangguan 11 Router WiFi
- **11 Zona Terisolasi**: Router dipisah per lantai dan blok gedung guna mencegah *bandwidth bottleneck* antar penghuni.
- **Pelaporan Gangguan Cepat**: Pilihan jenis kendala (*Tidak Ada Koneksi*, *Koneksi Lambat*, *Sering Putus-Putus*).
- **Fitur Dukungan Komplain (+1)**: Penghuni satu zona WiFi dapat memberikan dukungan "+1" pada laporan tetangga sekamarnya, menghindari tiket ganda (*duplicate complaints*) sekaligus memberi sinyal urgensi tinggi bagi pengelola.

### 3. 🛠️ Ticketing Kerusakan Sarana & Prasarana
- **Cakupan Lokasi**: Kerusakan kamar pribadi (ranjang, lemari, kran/kamar mandi, stop kontak, AC) maupun fasilitas area bersama (mesin cuci Lt 4, dapur, kulkas, tandon air, pagar).
- **Klasifikasi Urgensi**: Rendah, Sedang, hingga Tinggi (Bocor kritis, korsleting listrik).
- **Siklus Hidup Tiket Lengkap**: Status `BARU` ➔ `DITERIMA` ➔ `DIJADWALKAN` ➔ `DIPROSES` ➔ `SELESAI` ➔ `DITOLAK`.
- **Manajemen Biaya & Tukang**: Pengelola dapat menetapkan tanggal jadwal tukang, catatan teknis, dan rincian estimasi biaya perbaikan.

### 4. 🖨️ Dynamic Room QR Code (Stiker Pintu Fisik)
- Modul pencetakan **QR Code Khusus Tiap Kamar**.
- Stiker dapat ditempel pada pintu fisik kamar kos. Ketika dipindai oleh kamera smartphone penghuni, sistem langsung membuka informasi nomor meteran PLN kamar tersebut, tautan lapor kerusakan, serta kontak darurat pengelola.

### 5. 👥 Pendaftaran Calon Penghuni Baru Mandiri (Self-Service)
- Calon mahasiswa/i dapat memilih kamar kosong yang sesuai dengan jenis kelamin (Putra otomatis dialokasikan ke Gedung A/B; Putri ke Gedung C/D/E/Paviliun).
- Formulir pendaftaran online mencakup biodata, nomor WhatsApp, kampus/jurusan, plat nomor kendaraan, dan opsi tipe kamar (AC/Non-AC).
- Pelacakan status mandiri (*Pending*, *Approved*, *Rejected*) dengan notifikasi WhatsApp konfirmasi instan ke Ibu Hj. Isnina.

### 6. 📱 Notifikasi WhatsApp Otomatis (NTF-05) & Brevo Email (AUTH-05)
- **WhatsApp Web & API Deep-link**: Generator format pesan WhatsApp otomatis berstandar operasional untuk setiap tiket baru dan persetujuan sewa.
- **Email Transaksional Brevo**: Siap digunakan untuk pengiriman email selamat datang penghuni baru dan reset kredensial akun.

### 7. ⚡ Dual-Mode Data Engine
- **Mode Fresh Start**: Database bersih tanpa data dummy untuk pemakaian nyata operasional lapangan.
- **Mode Demo Simulasi**: Muat ulang 50+ data mahasiswa realistis, riwayat okupansi, dan tiket kerusakan kapan saja dengan 1 klik untuk presentasi atau evaluasi.

### 8. 🌓 Desain Modern & Mode Tampilan Ganda (Dark/Light Mode)
- Desain antarmuka kelas dunia (*rich aesthetics*) dengan palet Deep Slate, aksen Emerald Green, dan Cyan Glow.
- Dukungan penuh Dark Mode dan Light Mode yang nyaman untuk mata pengelola di malam maupun siang hari.

---

## 🏗️ Tech Stack & Arsitektur

Platform ini dibangun dengan fondasi teknologi web modern berorientasi performa tinggi, keandalan luring (*offline-resilience*), dan kode bertipe aman (*strictly typed*).

| Layer / Kebutuhan | Teknologi | Versi | Alasan Pemilihan & Peran |
|---|---|---|---|
| **Framework Utama** | [React](https://react.dev/) | `^19.0.1` | Performa reaktif mutakhir dengan *Concurrent Rendering* dan manajemen state modular. |
| **Bahasa Pemrograman** | [TypeScript](https://www.typescriptlang.org/) | `^7.0.2` | Tipe data ketat (*strict typing*) untuk meminimalisir bug pada 58 entitas kamar dan relasi penghuni. |
| **Bundler & Build Tool** | [Vite](https://vitejs.dev/) | `^8.3.0` | Hot Module Replacement (HMR) sub-detik dan kompilasi *production bundle* optimal. |
| **Styling & Design System** | [Tailwind CSS](https://tailwindcss.com/) | `^4.3.3` | Mesin CSS generasi baru berbasis `@tailwindcss/vite`, performa tinggi tanpa konfigurasi rumit. |
| **Backend & Cloud Database** | [Supabase](https://supabase.com/) | `^2.117.2` | PostgreSQL terkelola dengan Row Level Security (RLS), sinkronisasi profil, dan otentikasi aman. |
| **Offline Resilience** | LocalStorage Engine | Native Web API | Menyimpan state secara lokal ketika koneksi Supabase terputus sehingga operasional kos tidak terganggu. |
| **Iconography** | [Lucide React](https://lucide.dev/) | `^0.546.0` | Set icon modern, konsisten, dan ringan (*tree-shakable*). |
| **Animasi & Interaksi** | [Motion](https://motion.dev/) | `^12.23.24` | Transisi halus pada modal, drawer, dan ambient lighting. |
| **Visualisasi Data** | [Recharts](https://recharts.org/) | `^3.10.1` | Grafik tren okupansi dan rasio pemeliharaan fasilitas. |
| **QR Code Engine** | [qrcode.react](https://www.npmjs.com/package/qrcode.react) | `^4.2.0` | Generator QR Code SVG/Canvas instan untuk stiker pintu kamar. |
| **Email Transaksional** | [Brevo API](https://www.brevo.com/) | REST API v3 | Integrasi pengiriman email transaksional untuk verifikasi dan notifikasi sistem. |
| **AI Capabilities** | [@google/genai](https://www.npmjs.com/package/@google/genai) | `^2.4.0` | Google GenAI SDK untuk integrasi analisis asisten pintar. |

---

## 🏛️ Diagram Alur Sistem (System Architecture)

```mermaid
graph TD
    User([Pengguna / Penghuni / Admin]) -->|Akses Web Browser| UI[React 19 + Tailwind v4 UI]
    
    subgraph Client Application
        UI --> Auth{Otentikasi & Role Guard}
        Auth -->|Pemilik / Admin| AdminPortal[Dashboard Pengelola & Denah 58 Kamar]
        Auth -->|Penghuni Aktif| TenantPortal[Portal Penghuni & Lapor Fasilitas]
        Auth -->|Calon Penghuni| RegPortal[Formulir Sewa Kamar Online]
        
        AdminPortal & TenantPortal & RegPortal --> Context[KostContext State Engine]
    end

    subgraph Data & Persistence Layer
        Context -->|Cloud Sync| Supabase[(Supabase Cloud PostgreSQL)]
        Context -->|Offline Fallback| Storage[(Browser LocalStorage Engine)]
    end

    subgraph External Notification Gateway
        Context -->|NTF-05| WA[WhatsApp Gateway Ibu Kost]
        Context -->|AUTH-05| Brevo[Brevo Transactional Email API]
    end
```

---

## 📁 Struktur Direktori Proyek

```plaintext
kost-isnina-uin-jakarta/
├── public/                     # Aset statis & file _redirects SPA
├── src/
│   ├── components/             # Komponen UI modular & Modal interaktif
│   │   ├── AddResidentModal.tsx    # Modal penempatan penghuni baru
│   │   ├── Navbar.tsx              # Bottom nav mobile-friendly
│   │   ├── NotificationDrawer.tsx  # Laci riwayat log notifikasi
│   │   ├── RegisterModal.tsx       # Formulir booking calon penghuni & cek status
│   │   ├── RoleSwitcherModal.tsx   # Pengalih peran instan (Mode pengujian)
│   │   ├── RoomDetailModal.tsx     # Modal detail kamar & aksi cepat (Quick Actions)
│   │   ├── RoomQrCodeModal.tsx     # Generator QR code stiker pintu
│   │   ├── Sidebar.tsx             # Navigasi utama desktop & mobile drawer
│   │   ├── TopHeader.tsx           # Bar atas dengan status koneksi & profil
│   │   └── UserProfileModal.tsx    # Modal profil akun pengguna aktif
│   ├── context/
│   │   └── KostContext.tsx         # Central state manager (Okupansi, Tiket, WiFi, Auth)
│   ├── data/
│   │   └── initialData.ts          # Dataset resmi 58 kamar, 11 WiFi, & data demo
│   ├── lib/
│   │   └── supabase.ts             # Klien Supabase & helper sinkronisasi database
│   ├── pages/                      # Tampilan antarmuka utama (Views)
│   │   ├── DamageReportsView.tsx   # Pelaporan & penjadwalan perbaikan sarana
│   │   ├── DashboardView.tsx       # Metrik ringkasan, okupansi & visualisasi
│   │   ├── FacilitiesView.tsx      # Token listrik PLN, kuota parkir, tata tertib
│   │   ├── ImportDataView.tsx      # Backup, ekspor, & impor data JSON/CSV
│   │   ├── LoginView.tsx           # Portal autentikasi login & registrasi akun
│   │   ├── RegisteredUsersView.tsx # Manajemen akun pengguna terdaftar (Admin)
│   │   ├── ResidentsView.tsx       # Data penghuni, mutasi pindah kamar & checkout
│   │   ├── RoomsView.tsx           # Katalog 58 kamar, denah blok & filter
│   │   ├── SettingsView.tsx        # Konfigurasi WhatsApp Ibu Kost & Brevo API
│   │   └── WifiReportsView.tsx     # Matriks 11 zona WiFi & dukungan tiket komplain
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces & custom types
│   ├── utils/
│   │   ├── brevo.ts                # Helper integrasi REST API Brevo
│   │   └── whatsapp.ts             # Generator URL & format pesan WhatsApp NTF-05
│   ├── App.tsx                     # Root router & layout wrapper
│   ├── main.tsx                    # Entry point React 19
│   └── index.css                   # Tailwind v4 import & token gaya dasar
├── supabase_schema.sql         # Skrip DDL PostgreSQL, RLS Policies & Triggers
├── netlify.toml                # Konfigurasi build & header Netlify
├── vercel.json                 # Konfigurasi rewrite SPA Vercel
├── vite.config.ts              # Konfigurasi Vite & Tailwind CSS plugin
└── package.json                # Dependensi proyek & skrip eksekusi
```

---

## 🚀 Panduan Instalasi & Pengembangan Lokal

### 1. Prasyarat Sistem
- **Node.js**: Versi `18.0.0` atau yang lebih baru (Disarankan LTS Node.js 20+).
- **npm** atau **bun**: Package manager bawaan.
- **Git**: Untuk cloning repositori.

### 2. Clone Repositori
```bash
git clone https://github.com/KingVolveyRAY/Dashboard-Kost-Isnina.git
cd Dashboard-Kost-Isnina
```

### 3. Instalasi Dependensi
```bash
npm install
```

### 4. Konfigurasi Variabel Lingkungan (`.env`)
Salin file konfigurasi contoh:
```bash
cp .env.example .env
```
Sesuaikan variabel lingkungan di dalam file `.env`:

| Variabel | Deskripsi | Default / Contoh |
|---|---|---|
| `VITE_SUPABASE_URL` | URL Proyek Supabase Cloud | `https://your-project.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Public Anon Key Supabase | `eyJhbGciOiJIUzI1NiIsInR5cCI...` |
| `VITE_OWNER_WHATSAPP` | Nomor WhatsApp Ibu Kost (Format internasional tanpa `+`) | `628131000622` |
| `VITE_ADMIN_WHATSAPP` | Nomor WhatsApp Admin Pengelola | `6285776418145` |
| `VITE_BREVO_API_KEY` | Kunci API Brevo Transactional Email | `xkeysib-...` |
| `VITE_BREVO_SENDER_EMAIL`| Email pengirim terverifikasi di Brevo | `admin@kostisnina.id` |
| `VITE_APP_ENV` | Mode operasional (`production` atau `development`) | `development` |

### 5. Setup Database Supabase *(Opsional, Mendukung Mode Offline)*
Jika ingin mengaktifkan sinkronisasi database awan:
1. Buat proyek baru di [Supabase Console](https://supabase.com).
2. Buka menu **SQL Editor**, salin seluruh isi file [`supabase_schema.sql`](./supabase_schema.sql), lalu jalankan skrip (*Run*).
3. Masukkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` ke file `.env` Anda.

> **Catatan**: Jika Supabase tidak dikonfigurasi, aplikasi tetap dapat berjalan 100% penuh menggunakan penyimpanan lokal *LocalStorage Resilience Engine*.

### 6. Menjalankan Server Pengembangan
```bash
npm run dev
```
Aplikasi akan aktif dan dapat diakses di browser pada alamat:
👉 **`http://localhost:3000`**

### 7. Pengecekan Type & Build Produksi
```bash
# Validasi Type Checking TypeScript:
npm run lint

# Kompilasi Bundle Produksi:
npm run build
```

---

## 🔐 Hak Akses & Portal Multi-Peran

Platform mengimplementasikan *Role-Based Access Control* (RBAC) yang memisahkan wewenang antara pengelola dan penghuni:

| Peran (Role) | Hak Akses & Kemampuan |
|---|---|
| 👑 **PEMILIK (Ibu Kost Hj. Isnina)** | Memantau seluruh okupansi 58 kamar, melihat laporan finansial sewa, menyetujui calon penghuni baru, memantau riwayat tiket perbaikan, dan menerima notifikasi WhatsApp otomatis. |
| 🛡️ **ADMIN (Pengelola Operasional)** | Menempatkan penghuni, mutasi pindah kamar, mencatat checkout, mengelola tiket WiFi & kerusakan, mengedit nomor kWh meter PLN, impor/ekspor data, serta mengelola akun terdaftar. |
| 🏠 **PENGHUNI (Mahasiswa/i Aktif)** | Melihat info spesifik kamar sewa, mengecek nomor token listrik PLN, melaporkan gangguan WiFi lantai bersangkutan, memberikan dukungan +1 pada laporan WiFi tetangga, serta mengajukan tiket kerusakan fasilitas kamar. |
| 📝 **CALON PENGHUNI** | Memilih kamar kosong berdasarkan gender secara mandiri, mendaftar sewa online, dan melacak status persetujuan secara real-time. |

---

## 📱 Integrasi WhatsApp & Email Transaksional

### 1. WhatsApp Automatic Notification Gateway (NTF-05)
Setiap kali terjadi aksi penting:
- Laporan Gangguan WiFi baru diajukan oleh penghuni.
- Laporan Kerusakan Fasilitas (Kamar / Area Bersama) diajukan.
- Calon penghuni baru mendaftar sewa kamar.

Sistem secara otomatis memformat pesan WhatsApp formal lengkap dengan timestamp, identitas pelapor, nomor kamar, rincian masalah, dan tautan langsung ke WhatsApp Ibu Kost Hj. Isnina (`+62 813-1000-0622`) atau Admin Rayhan (`+62 857-7641-8145`).

### 2. Brevo Transactional Email Integration (AUTH-05)
Terintegrasi langsung melalui REST API v3 Brevo untuk:
- Mengirimkan email konfirmasi selamat datang bagi penghuni baru yang disetujui.
- Pengaturan kunci API dan sender email langsung dari menu **Pengaturan & Integrasi**.

---

## 🌐 Deployment Produksi

Proyek ini telah dilengkapi konfigurasi deployment instan untuk berbagai platform hosting cloud modern:

### Deploy ke Vercel
Konfigurasi SPA rewrites tersedia di file [`vercel.json`](./vercel.json):
```bash
vercel --prod
```

### Deploy ke Netlify
Dikonfigurasi melalui [`netlify.toml`](./netlify.toml) dan file redirect [`public/_redirects`](./public/_redirects):
```bash
netlify deploy --prod
```

---

## 👥 Pengembang & Kontak

- **Fullstack Developer**: [Muhammad Rayhan Ramadhan](https://github.com/KingVolveyRAY)
- **Instansi / Lokasi**: Kost Isnina, Sekitar Kampus UIN Syarif Hidayatullah Jakarta, Ciputat, Tangerang Selatan.
- **Kontak Layanan**: WhatsApp `+62 857-7641-8145`

---

## 📄 Lisensi
Hak Cipta © 2026 Kost Isnina UIN Syarif Hidayatullah Jakarta. Seluruh hak cipta dilindungi undang-undang.
