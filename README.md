# NISCALA

Aplikasi katalog dan pemesanan coffee shop NISCALA. Frontend React menampilkan menu kopi dan pastry dari REST API NestJS. Pengelolaan menu melalui halaman Admin menggunakan JWT, Prisma ORM, dan PostgreSQL.

## Menjalankan aplikasi

1. Jalankan PostgreSQL lokal. Di pgAdmin, buat login role `niscala_app` dengan password dan aktifkan **Can login?** serta **Create databases?**. Buat database `niscala` dengan owner `niscala_app`. Prisma Migrate memakai hak membuat database untuk basis data sementara saat menjalankan `migrate dev`.
2. Dari folder utama proyek, buat `backend/.env` dan isi konfigurasi berikut dengan password lokal Anda. Gunakan percent-encoding untuk karakter khusus pada password, misalnya `@` menjadi `%40`. Git mengabaikan file ini.

   ```dotenv
   DATABASE_URL="postgresql://niscala_app:PASSWORD_ANDA@127.0.0.1:5432/niscala?schema=public"
   JWT_SECRET="GANTI_DENGAN_HASIL_PERINTAH_DI_BAWAH"
   ```

   Jalankan `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` untuk membuat nilai `JWT_SECRET`.

3. Jalankan backend dari terminal pertama. Migrasi membuat tabel `Produk` dan `users` serta memasukkan enam menu awal.

   ```sh
   cd backend
   npm ci
   npx prisma migrate dev
   npx prisma generate
   npm run start:dev -- --env-file .env
   ```

4. Jalankan frontend dari folder utama proyek di terminal kedua.

   ```sh
   npm ci
   npm run dev
   ```

Buka `http://localhost:5173` untuk katalog. Klik **Admin**, buat akun, lalu masuk untuk mengelola menu. Endpoint `POST /auth/register` dan `POST /auth/login` menerima `email` dan `password`. Gunakan `accessToken` dari login pada header `Authorization: Bearer <token>` untuk menambah, mengubah, dan menghapus produk.

## Bab 12 · Testing dan optimisasi performa

Jalankan `npm test` dari folder utama. Jest menjalankan enam unit test dengan pola Arrange–Act–Assert. Kedua fungsi dipakai langsung oleh katalog dan ringkasan pesanan.

| Fungsi | Kontrak | Kasus uji |
| --- | --- | --- |
| `hitungTotal(keranjang)` | Menjumlahkan `harga × jumlah` untuk seluruh baris tanpa mengubah keranjang. Keranjang tanpa item menghasilkan 0. | Beberapa item dengan kuantitas berbeda, item gratis, keranjang kosong. |
| `filterProduk(produk, kategori)` | Memilih produk yang cocok dengan kategori, mempertahankan urutan dan isi daftar asal. Pilihan `Semua` menampilkan seluruh produk, kategori yang tidak dikenal menghasilkan daftar kosong. | Filter Kopi tanpa mutasi, pilihan Semua, kategori Teh yang tidak tersedia. |

### Audit halaman utama

Lighthouse 13.7.0 dijalankan melalui CLI dengan Chrome, preset mobile dan throttling bawaan. Kedua audit membuka halaman utama di `http://localhost:5173/` pada build produksi Vite dengan backend yang sama dan enam produk tersedia. Untuk baseline, folder `img/` disalin ke `dist/img/` agar URL JPG versi awal dapat dimuat oleh preview produksi. Build hasil optimisasi menyertakan aset WebP secara otomatis.

Untuk mengulang audit, jalankan backend seperti pada petunjuk di atas, lalu jalankan `npm run build` dan `npm run preview -- --host localhost --port 5173 --strictPort` dari folder utama. Port 5173 harus tersedia dan sesuai dengan origin yang diizinkan oleh CORS backend.

| Metrik | Sebelum | Sesudah |
| --- | ---: | ---: |
| Skor Performance | 95/100 | 100/100 |
| First Contentful Paint | 1,5 dtk | 0,9 dtk |
| Largest Contentful Paint | 2,9 dtk | 1,9 dtk |
| Speed Index | 1,5 dtk | 0,9 dtk |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Total transfer selama audit | 537 KiB | 186 KiB |

Temuan audit awal dan perubahan yang diterapkan:

1. **Pengiriman gambar.** Lighthouse memperkirakan penghematan 233 KiB. Enam gambar bawaan dikompresi ke WebP dengan lebar maksimal 480 px, dari 457 KiB menjadi 119 KiB untuk seluruh set aset. Gambar kartu memakai `loading="lazy"` agar pemuatannya dapat ditunda sampai mendekati viewport. Audit mencatat enam permintaan gambar sebelum optimisasi dan lima sesudahnya, serta tidak lagi menandai peluang penghematan ukuran gambar.
2. **Permintaan yang menghambat render.** Bootstrap berasal dari CDN saat baseline. CSS Bootstrap sekarang dibundel bersama CSS aplikasi agar browser tidak perlu membuka koneksi ke CDN. Estimasi waktu penghambatan turun dari 930 ms menjadi 300 ms.
3. **Penemuan gambar LCP.** Gambar utama dimuat langsung dengan `fetchpriority="high"` dan ukuran intrinsik. LCP turun sekitar satu detik. Lighthouse masih menandai penemuan gambar LCP karena markup gambar muncul setelah aplikasi React berjalan.

Angka di atas berasal dari satu run per versi. Ukuran aset gambar mengacu pada semua foto katalog, sedangkan total transfer mengacu pada permintaan yang tercatat selama audit halaman utama.

### Bukti pengerjaan

- [Hasil Jest · 6 test lulus](docs/screenshots/bab12-unit-test.png)
- [Lighthouse sebelum optimisasi](docs/screenshots/bab12-lighthouse-sebelum.png)
- [Lighthouse sesudah optimisasi](docs/screenshots/bab12-lighthouse-sesudah.png)
- [Tampilan desktop · 1440 px](docs/screenshots/bab12-desktop.png)
- [Tampilan mobile · 390 px](docs/screenshots/bab12-mobile.png)

## REST API Produk

| Metode | Endpoint | Operasi |
| --- | --- | --- |
| GET | `/produk` | Tampilkan semua produk |
| GET | `/produk/:id` | Tampilkan satu produk |
| POST | `/produk` | Tambahkan produk |
| PATCH | `/produk/:id` | Ubah produk |
| DELETE | `/produk/:id` | Hapus produk |

Contoh permintaan ada di [produk.http](backend/produk.http). Untuk menguji persistensi, buat produk, catat ID pada respons, mulai ulang backend, lalu ambil produk dengan `GET /produk/:id`. Gunakan ID dari respons tersebut juga untuk mencoba PATCH dan DELETE.

## Fitur

- Menampilkan katalog kopi dan pastry NISCALA dengan data menu yang relevan.
- Memfilter menu menurut kategori.
- Melihat detail menu dan menambah item ke ringkasan pesanan.
- Mengaitkan pesanan dengan nomor meja melalui URL QR, misalnya `/?meja=5`.
- Menampilkan contoh ulasan pelanggan dalam bahasa Indonesia secara asinkron dengan status loading, sukses, error, dan tombol coba lagi.
- Mengarahkan pesanan take away ke kasir.
- Tampilan responsif yang melanjutkan identitas visual project sebelumnya.

## Struktur

```text
src/
├── components/  # Komponen UI React
├── data/        # Data awal menu
├── App.jsx      # State dan komposisi aplikasi
└── main.jsx     # Entry point React
img/             # Foto menu
```

Data menu tersimpan di PostgreSQL. Ringkasan pesanan disimpan sementara di browser.

## Bukti tugas

### Bab 10 — PostgreSQL dan Prisma

| Bukti | Screenshot |
| --- | --- |
| Database `niscala` dan role `niscala_app` di pgAdmin | [Setup PostgreSQL](docs/screenshots/bab10-postgresql.png) |
| Model `Produk`, status migrasi, dan pembacaan tabel | [Schema dan migrasi](docs/screenshots/bab10-schema-migrasi.png) |
| Provider dan registrasinya di modul Produk | [PrismaService](docs/screenshots/bab10-prisma-service.png) |
| CRUD HTTP dan data yang tetap ada setelah backend dimulai ulang | [CRUD dan persistensi](docs/screenshots/bab10-crud-persistensi.png) |
| Katalog desktop (1440 × 1050) | [Desktop](docs/screenshots/bab10-desktop.png) |
| Katalog mobile (390 × 844) | [Mobile](docs/screenshots/bab10-mobile.png) |

### Konsumsi API

Aplikasi mengambil enam contoh ulasan berbahasa Indonesia dari `src/data/ulasan.json`. Data contoh mencakup menu dan suasana NISCALA.

Fungsi `ambilUlasan()` pada `src/hooks/useUlasan.js` mengambil data menggunakan `fetch()`, lalu mengatur status `loading`, `success`, atau `error`. Komponen `src/components/UlasanSection.jsx` menampilkan spinner saat loading, daftar kartu ulasan saat berhasil, serta pesan gagal dan tombol **Coba Lagi** saat terjadi error.

### Screenshot

Simpan tangkapan layar berikut di `docs/screenshots/`:

- `ulasan-loading.png` — spinner dan teks “Memuat ulasan...”.
- `ulasan-success.png` — kartu ulasan yang berhasil dimuat.
- `ulasan-error.png` — pesan gagal dan tombol “Coba Lagi”.

### Repository

https://github.com/ErleazarRamadhan/pemrograman_web

## Draf menu AI (Pekan 13)

Tambahkan `GROQ_API_KEY=...` di `backend/.env` dan mulai ulang backend. Key dapat dibuat di [Groq Console](https://console.groq.com/keys). Secara opsional, isi `GROQ_MODEL` jika model bawaan `llama-3.1-8b-instant` tidak tersedia pada akun.

Masuk ke Admin, isi catatan menu, lalu pilih **Buat draf AI**. Periksa dan lengkapi form, kemudian klik **Tambah** untuk menyimpan. Tanpa key, fitur tambah manual tetap tersedia.

[Diagram dan rancangan](docs/Rancangan-Pekan-13.md) · [Laporan dan bukti pengujian (PDF)](docs/Tugas-Pekan-13-Integrasi-AI.pdf)
