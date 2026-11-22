# Sprint 2: Review dan Retrospective

Periode: 10–15 November 2026  
Proyek: Calceus (Sistem Manajemen UMKM Toko Sepatu), Kelompok 4  
Penyusun draf: Maulana. Bagian lain diisi anggota tim.

## 1. Tujuan sprint

Membangun fondasi pengelolaan data dan stok: pembuatan akun pegawai, kerangka tata letak, kebijakan akses database untuk produk, halaman Data Produk, Barang Masuk, Manajemen Stok, dan fungsi database untuk penjualan.

## 2. Capaian

| Item | Status | PR | Bukti |
|---|---|---|---|
| Edge Function create-employee | Selesai | #35 (merge aecceee) | 9 test validasi; uji: tanpa token 401, password pendek 400, Owner membuat pegawai 201, email dobel 409, token Pegawai 403 |
| Kerangka tata letak (Sidebar, AppShell, menu menurut izin) | Selesai | #36 (merge 59148a7) | Tangkapan layar: Owner 8 menu; pegawai uji hanya Dashboard dan Pengaturan |
| Migrasi 2a: kebijakan produk, kategori, merek, varian; view katalog; bucket gambar | Selesai | #37 (merge 7befd55) | Pengunjung: view 200, tabel dasar 401; stok langsung ditolak 403 (42501) bahkan untuk Owner; pegawai ditolak menulis |
| Halaman Data Produk (daftar, tambah, ubah, aktif/nonaktif, varian) | [SELESAI / BELUM] | [#..] | [uji browser] |
| Migrasi 2b: barang masuk dan penyesuaian stok | [SELESAI / BELUM] | [#..] | Uji database 23 hasil sesuai harapan |
| Halaman Barang Masuk | [SELESAI / BELUM] | [#..] | 147 test lulus; uji browser sesuai (dilaporkan) |
| Halaman Manajemen Stok | [SELESAI / BELUM] | [#..] | [angka test], uji browser sesuai (dilaporkan) |
| Migrasi 2c: fungsi penjualan (create_sale, edit_sale, cancel_sale) | [SELESAI / BELUM] | [#..] | Skrip uji sesuai harapan (dilaporkan) |

## 3. Pengujian

- Uji otomatis (npm test): [jumlah akhir sprint] lulus, tanggal [..]
- Skrip uji SQL (dibatalkan otomatis): 2b [hasil], 2c [hasil]
- Uji browser: [ringkas skenario dan hasil]
- Ukuran bundle: bundel utama sekitar 480 kB setelah pemuatan malas per rute

Belum diuji pada akhir sprint:

- Unggah gambar produk ke bucket product-images (bucket dibuat, unggah belum dibangun)

## 4. Keputusan teknis penting

- Akun pegawai dibuat lewat Edge Function; kunci rahasia hanya di server; peran selalu pegawai.
- Perubahan stok hanya lewat fungsi database; klien tidak dapat mengubah stok langsung.
- Produk dinonaktifkan, bukan dihapus; stock_movements hanya-tambah.
- Harga produk bilangan bulat Rupiah; kategori dan merek dapat dibuat dari formulir produk.
- Dependency dipin ke versi tertentu; halaman dimuat malas per rute.

## 5. Kejadian proses

- Tiga commit kerangka tata letak sempat terbuat di cabang main lokal, lalu dipindahkan ke cabang fitur; main lokal dikembalikan ke origin/main. Tidak pernah di-push langsung.
- Kejadian serupa terulang pada Data Produk tahap A (perintah pembuatan cabang terulang dua kali) dan ditangani dengan cara yang sama.
- Satu test gagal pada tahap varian (tombol Varian tidak ditemukan) dan diperbaiki.
- [tambahkan kejadian lain yang benar-benar terjadi]

## 6. Belum selesai / dibawa ke sprint berikutnya

- Layar Manajemen Pengguna (Edge Function sudah ada), dibawa ke Sprint 3
- Unggah gambar produk
- Laporan, dashboard, katalog publik antarmuka, dan kasir (direncanakan Sprint 3)

## 7. Retrospective

Berjalan baik:

- Pembuktian di database sebelum membangun antarmuka (skrip uji yang dibatalkan otomatis).
- PR kecil per fitur dengan deskripsi terstruktur.

Perlu diperbaiki:

- Pengecekan cabang aktif sebelum commit belum menjadi kebiasaan.
- Beban pengembangan menumpuk pada satu orang.

Tindakan:

- Aktifkan perlindungan cabang main di GitHub dan hook pre-commit lokal. [penanggung jawab] [tenggat]
- 

## 8. Masukan anggota

- Maulana: -
- Zaky: [DIISI TIM]
- Fitrah: [DIISI TIM]