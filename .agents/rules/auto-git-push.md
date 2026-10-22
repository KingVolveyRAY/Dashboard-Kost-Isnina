# Auto Git Push Policy

Setiap kali menyelesaikan tugas, perbaikan bug, penambahan fitur, atau modifikasi file:
1. Jalankan verifikasi linting (`npm run lint`) dan build (`npm run build`).
2. Lakukan `git add .` dan commit dengan pesan yang deskriptif dan profesional.
3. Otomatis `git push origin main` langsung ke remote GitHub tanpa perlu meminta konfirmasi atau menunggu perintah pengguna terlebih dahulu.
