# VideoKu — Versi 100% GRATIS (Cloudinary + Render)

Video disimpan di **Cloudinary** (kuota gratis ±25GB storage+bandwidth per bulan, selamanya, tanpa kartu kredit).
Server dihosting gratis di **Render**. Karena video tidak bergantung pada disk server, video tetap aman
walau server di-restart/redeploy — yang bisa "istirahat" hanya servernya (saat tidak ada yang akses),
bukan video-nya.

**Batasan yang perlu kamu tahu:**
- Kuota gratis Cloudinary ±25GB/bulan (storage + bandwidth gabung). Cukup untuk personal/tim kecil.
- Maks. 100MB per video (bisa diubah di kode, tapi makin besar makin cepat kuota habis).
- Server Render gratis "tidur" setelah 15 menit tidak ada yang akses. Saat dibuka lagi, loading pertama ±30-60 detik, setelah itu normal.
- Kalau kuota Cloudinary habis di suatu bulan, Cloudinary akan minta upgrade — tidak otomatis menagih kartu kredit (karena memang tidak diminta saat daftar).

---

## Langkah 1 — Daftar Cloudinary (lewat browser HP)

1. Buka **cloudinary.com** → Sign Up (gratis, tanpa kartu kredit).
2. Setelah masuk Dashboard, catat 3 nilai ini (langsung terlihat di halaman utama dashboard):
   - **Cloud Name**
   - **API Key**
   - **API Secret** (klik ikon mata untuk menampilkan)

## Langkah 2 — Upload kode ke GitHub (lewat browser HP)

1. Buka **github.com** → Sign Up kalau belum punya akun.
2. Klik **New repository**, kasih nama misalnya `video-platform-free`.
3. Di halaman repo kosong, klik **"uploading an existing file"** (atau Add file → Upload files).
4. Extract file zip yang saya berikan di HP kamu (pakai aplikasi pengelola file / ZIP extractor bawaan), lalu upload **semua isi folder** `video-platform-free` (termasuk folder `public`).
   - ⚠️ Jangan upload file `.env` kalau kamu sempat membuatnya — cukup `.env.example` saja. Kredensial Cloudinary nanti dimasukkan lewat pengaturan Render, bukan lewat file.
5. Klik **Commit changes**.

## Langkah 3 — Deploy ke Render (lewat browser HP)

1. Buka **render.com** → Sign Up pakai akun GitHub kamu.
2. Klik **New → Web Service**.
3. Pilih repo `video-platform-free` yang tadi di-upload.
4. Isi konfigurasi:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Scroll ke bagian **Environment Variables**, tambahkan 3 baris ini (isi dengan nilai dari Cloudinary tadi):
   ```
   CLOUDINARY_CLOUD_NAME = (isi dari dashboard Cloudinary)
   CLOUDINARY_API_KEY = (isi dari dashboard Cloudinary)
   CLOUDINARY_API_SECRET = (isi dari dashboard Cloudinary)
   ```
6. Klik **Create Web Service**. Tunggu proses build selesai (±1-3 menit).
7. Setelah selesai, Render kasih URL publik (misal `video-platform-free.onrender.com`) — buka itu di browser HP, website kamu sudah online dan bisa diakses siapa saja, gratis.

---

## Kalau nanti butuh lebih besar

Kalau suatu saat butuh kuota lebih besar/server tidak "tidur"/video lebih dari 100MB, tinggal:
- Upgrade Cloudinary (mulai berbayar), dan/atau
- Upgrade Render ke paket berbayar (~$7/bulan, server tidak tidur lagi).

Kode di proyek ini tidak perlu diubah — tinggal ganti paket di dashboard masing-masing layanan.
