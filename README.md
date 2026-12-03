<div align="center">

<img src="./public/logo.jpg" alt="Logo Resmi Kost Isnina" width="180" style="border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); margin-bottom: 12px;" />

# 🏢 KOST ISNINA UIN JAKARTA
### Sistem Informasi Manajemen Hunian, Pemantauan Okupansi 58 Kamar, 11 Zona WiFi & Pelaporan Fasilitas Cerdas

[![React 19](https://img.shields.io/badge/React-19.0.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-Proprietary-emerald?style=for-the-badge)](./LICENSE)

<p align="center">
  <b>Solusi Digital Terpadu untuk Kost Isnina</b><br/>
  Hunian Mahasiswa & Mahasiswi UIN Syarif Hidayatullah Jakarta (Ciputat, Tangerang Selatan).
</p>

[✨ Fitur Utama](#-fitur-utama) • [Panduan instalasi](#pengembangan-lokal) • [Notifikasi](#notifikasi) • [Deployment](#deploy-ke-vercel)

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

- Denah kamar, kapasitas, nomor meter PLN, penempatan, mutasi, dan checkout.
- Pemantauan 11 zona WiFi dengan satu laporan aktif per zona dan dukungan +1 dari penghuni satu zona.
- Tiket kerusakan kamar atau fasilitas bersama dengan urgensi, status, jadwal teknisi, dan biaya.
- Stiker QR tiap kamar yang membuka formulir dashboard supaya laporan masuk ke database. Cetak ulang stiker yang masih mengarah langsung ke WhatsApp.
- Pendaftaran sewa dengan persetujuan pengelola dan cek status menggunakan kode pengajuan serta nomor WhatsApp.
- Liquid Glass dengan tema terang dan gelap, GSAP dan ScrollTrigger untuk judul, Motion untuk kartu, serta Lenis untuk scroll.

Pengelola melihat data operasional dan mengubah status laporan. Penghuni melihat penempatan sendiri, laporan kerusakan miliknya, dan laporan WiFi di zonanya. Pendaftar dapat melihat status pengajuan menggunakan kode pengajuan dan nomor WhatsApp.

## Pengembangan lokal

1. Gunakan Node.js 24 dan jalankan \`npm ci\`.
2. Salin \`.env.example\` ke \`.env.local\`. Isi \`KOST_ADMIN_EMAIL\` dan \`KOST_ADMIN_PASSWORD\` untuk membuat akun pengelola pertama. Kata sandi minimal 12 karakter. Akun pemilik opsional dibuat melalui pasangan variabel \`KOST_OWNER_*\` saat inisialisasi yang sama.
3. Jalankan \`npm run dev\` dan buka Vite pada port 3000. Gunakan \`npm run dev -- --port 3001\` bila port tersebut dipakai.
4. Jalankan \`npm test\`, \`npm run lint\`, dan \`npm run build\` untuk memvalidasi perubahan.

SQLite lokal dibuat saat API pertama kali diakses. Data default tersimpan di \`.local/kost.sqlite\`. Atur \`KOST_DB_PATH\` untuk memilih berkas lain. Untuk mencoba PostgreSQL dari Vite, isi \`DATABASE_URL\`; pengembangan dan produksi sebaiknya memakai database terpisah.

Variabel akun admin dan pemilik dibaca saat **inisialisasi database pertama**. Mengubah variabel itu setelah database dibuat tidak mengganti kata sandi akun yang sudah ada.

## Deploy ke Vercel

1. Sambungkan proyek Vercel ke repositori ini dan gunakan Node.js **24.x**.
2. Buat database PostgreSQL dan hubungkan ke proyek. Opsi terkelola termasuk [Neon di Vercel Marketplace](https://vercel.com/marketplace/neon).
3. Di **Project Settings → Environment Variables**, isi \`DATABASE_URL\` dan pasangan akun pengelola dari \`.env.example\`. Untuk Neon gunakan URL koneksi pooled dengan \`sslmode=verify-full\`. Pengguna database perlu izin membuat tabel ketika aplikasi diinisialisasi.
4. Isi \`KOST_PUBLIC_URL\` bila pesan WhatsApp harus memakai domain tetap. Jika kosong, tautan memakai origin yang menerima permintaan.
5. Deploy dan masuk dengan akun yang dibuat saat API pertama kali dibuka. Uji dua sesi pada deployment yang sama untuk memeriksa pembaruan status lintas perangkat. Gunakan database terpisah untuk Preview dan Production.

\`/api/kost\` menyimpan data bersama. Di Vercel, PostgreSQL wajib dan SQLite dipakai untuk pengembangan lokal. Perubahan yang bersamaan diproses di dalam transaksi. Tab yang aktif mengambil pembaruan dari server setiap empat detik serta saat kembali ke halaman. Respons sukses diberikan setelah data dikomit.

Data demo dan data operasional versi sebelumnya dapat masih berada di browser yang pernah digunakan. Catatan lama tersebut tidak diunggah otomatis. Cadangkan datanya sebelum browser direset. Pengelola dapat memasukkan kamar dan penghuni lewat **Impor Data Awal**. Impor memperbarui kamar dengan nomor yang sama dan mempertahankan kamar lain serta riwayat laporan. Pelamar baru memakai kode pengajuan dan nomor WhatsApp untuk cek status.

## Notifikasi

Laporan dan pengajuan membuat draf WhatsApp yang dapat dibuka oleh pengelola. Pengiriman pesan tetap diselesaikan di WhatsApp. Opsional, isi \`BREVO_API_KEY\` dan \`BREVO_SENDER_EMAIL\` pada server untuk mengirim email uji ke alamat akun pengelola melalui halaman Pengaturan.

## Uji PostgreSQL

\`npm test\` memakai database SQLite sementara secara bawaan. Untuk menjalankan uji yang sama pada database PostgreSQL **kosong dan khusus pengujian**, isi \`KOST_TEST_DATABASE_URL\`. Tes membuat dan mengisi tabel pengujian.

## 👥 Pengembang & Kontak

- **Fullstack Developer**: [Muhammad Rayhan Ramadhan](https://github.com/KingVolveyRAY)
- **Instansi / Lokasi**: Kost Isnina, Sekitar Kampus UIN Syarif Hidayatullah Jakarta, Ciputat, Tangerang Selatan.
- **Kontak Layanan**: WhatsApp `+62 857-7641-8145`

---

## 📄 Lisensi
Hak Cipta © 2026 Kost Isnina UIN Syarif Hidayatullah Jakarta. Seluruh hak cipta dilindungi undang-undang.
