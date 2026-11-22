# Sprint 3: Review dan Retrospective

Periode: 16–20 November 2026  
Proyek: Calceus (Sistem Manajemen UMKM Toko Sepatu), Kelompok 4  
Penyusun draf: Maulana. Bagian lain diisi anggota tim.

## 1. Tujuan sprint

Menyelesaikan alur transaksi dan pelaporan: kasir, riwayat transaksi dengan ubah dan batal, laporan penjualan, dashboard, dan katalog publik. Pengelolaan pegawai oleh Owner semula masuk daftar yang boleh dipotong, tetapi dikembalikan ke sprint ini karena inti RBAC proyek (Owner mengelola pegawai dan izin) tidak bisa diuji lewat antarmuka tanpa layar tersebut.

## 2. Capaian

| Item | Status | PR | Bukti |
|---|---|---|---|
| Migrasi 2c: penjualan (create_sale, edit_sale, cancel_sale) | [SELESAI / BELUM] | [#..] | [hasil skrip uji] |
| Halaman kasir dan riwayat | [SELESAI / BELUM] | [#..] | [uji browser] |
| Ubah dan batalkan transaksi (batal hanya Owner) | [SELESAI / BELUM] | [#..] | [uji browser] |
| Migrasi 3a: fungsi laporan dan dashboard (hanya baca) | [SELESAI / BELUM] | [#..] | [verifikasi, skrip uji 20 pemeriksaan] |
| Halaman Laporan | [SELESAI / BELUM] | [#..] | [uji browser] |
| Dashboard | [SELESAI / BELUM] | [#..] | [uji browser] |
| Grafik penjualan (Recharts 3.10.1) | [SELESAI / BELUM] | [#..] | [uji browser] |
| Katalog publik | [SELESAI / BELUM] | [#..] | [uji tanpa login] |
| Migrasi 3b: pengelolaan pegawai | [SELESAI / BELUM] | [#..] | [verifikasi, skrip uji 18 pemeriksaan] |
| Halaman Manajemen Pengguna | [SELESAI / BELUM] | [#..] | [uji browser] |

## 3. Pengujian

Hanya yang benar-benar dijalankan. Tulis `[BELUM DIUJI]` bila belum.

- Uji otomatis (npm test): [jumlah] lulus dari [jumlah], tanggal [..]
- Skrip uji SQL (dibatalkan otomatis): 2c [hasil], 3a [hasil], 3b [hasil]
- Pemeriksaan akhir database (stok vs riwayat, total vs item, transaksi dibatalkan, RLS): [hasil]
- Akses pengunjung ke tabel dasar ditolak (13 tabel), view katalog terbuka: [hasil]
- Uji browser: [ringkas skenario dan hasil]
- npm audit (dependency produksi): [hasil]

Belum diuji / batasan yang diketahui:

- Tampilan foto produk dengan data nyata (unggah gambar belum dibangun): [BELUM DIUJI]
- Perilaku akun pegawai yang dinonaktifkan pada sesi yang sedang berjalan: [hasil atau BELUM DIUJI]
- Akses langsung ke /katalog di Vercel: [hasil]
- Kinerja laporan pada data yang sangat besar: [BELUM DIUJI]

## 4. Keputusan teknis penting

- Laporan dan dashboard memakai fungsi database hanya-baca (SECURITY INVOKER) agar RLS tetap berlaku.
- Fungsi pengelolaan pegawai memakai SECURITY DEFINER dengan pemeriksaan Owner di baris pertama dan search_path kosong; izin users tidak dapat diberikan ke pegawai.
- Pendapatan penjualan, bukan laba bersih; transaksi yang dibatalkan tidak dihitung; hari dihitung menurut WIB.
- Perubahan stok hanya lewat fungsi database; edit transaksi membalik pergerakan lama lalu membuat yang baru.
- Recharts 3.10.1 dipilih, bukan 3.11.0 yang baru terbit sehari sebelumnya.
- Katalog mengambil data berhalaman karena batas baris per permintaan.
- Pegawai baru dibuat tanpa izin; izin diatur terpisah.

## 5. Kejadian proses

- Commit fitur sempat terbuat di cabang main lokal (dua kali), dipindahkan ke cabang fitur sebelum ada push; main di GitHub tidak pernah menerima push langsung.
- Panduan pengembangan dari asisten AI sempat memuat angka yang keliru (hitungan test, jumlah pemeriksaan skrip, path menu Dashboard); ketahuan lewat pengecekan di terminal dan diperbaiki. Angka di dokumen ini berasal dari terminal tim.
- Beban pengembangan menumpuk pada satu orang. [tambahkan bila ada kejadian lain]

## 6. Belum selesai / dibawa ke sprint berikutnya

- Unggah gambar produk
- Ekspor laporan
- Ganti password oleh pegawai sendiri; layar Pengaturan
- Reset password pegawai oleh Owner (sementara lewat dashboard Supabase)
- Perlindungan cabang main di GitHub dan hook pre-commit lokal
- [item lain yang benar-benar belum selesai]

## 7. Retrospective

Berjalan baik:

- Uji berlapis: unit test, skrip SQL yang dibatalkan otomatis, dan uji browser.
- Semua perubahan stok dan transaksi lewat fungsi database.
- PR kecil dengan deskripsi terstruktur (Isi, Sudah diuji, Belum diuji, Perlu ditinjau manual).

Perlu diperbaiki:

- Beban kerja tidak merata; fitur wajib bertambah di tengah sprint.
- Insiden commit di cabang main lokal.
- Dokumentasi dan pengujian tim bergantung pada sedikit orang.

Tindakan:

- Aktifkan perlindungan cabang main di GitHub. [penanggung jawab] [tenggat]
- Bagi tugas pengujian UAT kepada QA. [penanggung jawab] [tenggat]
- Verifikasi alur terhadap wireframe oleh System Analyst. [penanggung jawab] [tenggat]

## 8. Masukan anggota

- Maulana: [DIISI]
- Zaky: [DIISI TIM]
- Fitrah: [DIISI TIM]