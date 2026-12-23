# Sport-Facility • BINUS Sport

Proyek kuliah untuk reservasi fasilitas olahraga. Mahasiswa dapat memilih slot, memindahkan jadwal, dan membatalkan booking. Admin dapat mengatur fasilitas, memeriksa jadwal, serta mengunduh laporan CSV.

## Isi proyek

- `frontend/` berisi antarmuka React dengan TanStack Start dan Vite. Konfigurasi default dalam salinan ini memakai MySQL. Kode di `src/mysql/` menghubungkan antarmuka asli ke layanan lokal.
- `backend/` berisi Express, autentikasi dan skrip aktivasi dua akun demo.
- `database/sportweb.sql` berisi lima tabel, empat fasilitas, satu profil contoh tanpa password aktif, dan tiga booking dummy. Tanggal booking mengikuti tanggal impor.

## Instalasi pertama di Windows

Gunakan Node.js 24, npm, dan MySQL atau MariaDB XAMPP. Siapkan ruang untuk dependensi. Jangan menjalankan dua salinan pada port yang sama.

1. Aktifkan MySQL di XAMPP. Jika memakai phpMyAdmin, aktifkan Apache juga.
2. Di phpMyAdmin buat database **kosong** bernama `sportweb_demo` dengan karakter utf8mb4. Pilih database itu, buka Import, lalu pilih `database/sportweb.sql`. Impor sekali saja. Jangan impor ke database lama.
3. Buka terminal PowerShell di folder utama proyek dan jalankan perintah berikut.

```powershell
cd backend
npm.cmd ci
Copy-Item .env.example .env -NoClobber
```

4. Sesuaikan DB_USER, DB_PASSWORD dan DB_PORT di `backend/.env` dengan MySQL lokal. Nilai bawaan untuk XAMPP lokal menggunakan root tanpa sandi. Untuk server lain gunakan akun terbatas. Jika JWT_SECRET kosong, sesi berakhir saat backend dimulai ulang.
5. Di terminal yang sama, aktifkan kedua akun demo satu kali. Simpan password acak yang muncul secara pribadi. Skrip hanya berjalan pada database lokal sportweb_demo dan tidak menimpa akun yang telah aktif.

```powershell
npm.cmd run demo
npm.cmd start
```

6. Buka terminal kedua di folder utama dan jalankan berikut.

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

7. Buka [Sportweb](http://localhost:5174/login). Gunakan `mahasiswa@example.invalid` untuk melihat booking contoh atau `admin@example.invalid` untuk [panel admin](http://localhost:5174/admin). Password berasal dari langkah 5. Backend memakai port 5000 dan MySQL memakai 3306 secara default.

Untuk pemakaian berikutnya, nyalakan MySQL, jalankan `npm.cmd start` di backend dan `npm.cmd run dev` di frontend. Gunakan Ctrl+C untuk menghentikan masing-masing proses.

## OTP dan reset password lokal

Mode demo menyimpan pesan terakhir di folder pengguna Windows. Tekan Win+R, ketik `%USERPROFILE%\Sportweb-Mail` lalu Enter. OTP.txt memuat kode yang berlaku 10 menit. Reset.txt memuat tautan yang berlaku 15 menit. Tidak ada email yang dikirim. Jangan membagikan isi folder tersebut. Akun demo bisa langsung login setelah aktivasi.

## Kolaborasi GitHub

Clone repo dengan `git clone https://github.com/cherii-source/Sport-Facility.git`, lalu masuk ke folder `Sport-Facility`. Buat branch untuk perubahan dan ajukan pull request ke `main`. Jangan commit file .env asli, password, atau hasil ekspor database pribadi.

## Sebelum deploy

Paket ini untuk demo lokal. GitHub menyimpan kode dan contoh SQL saja. Untuk Vercel, siapkan runtime TanStack Start yang mendukung fungsi server. Modul server frontend saat ini memerlukan backend di folder sebelah serta akses langsung ke MySQL. Proxy Vite hanya aktif untuk pengembangan. Siapkan endpoint HTTPS, routing /api, koneksi database terkelola, rahasia di environment server, dan pengiriman email yang sesuai sebelum dibuka ke internet. Jangan unggah file lokal berisi sandi, kode verifikasi, atau token.
