# Sprint 1: Review dan Retrospective

- Tanggal: 9 November 2026
- Peserta: Maulana, Fitrah, Zaky
- Tujuan Sprint 1: Persiapan pondasi website mulai dari persiapan github sampai authentikasi awal

## 1. Hasil per task

| No. | Task | PIC | Status | Bukti |
|---|---|---|---|---|
| 1 | Product Backlog, User Stories, prioritas | Zaky | [DIISI TIM] | [DIISI TIM] |
| 2 | GitHub Projects, Definition of Done, administrasi Scrum | Fitrah | [DIISI TIM] | [DIISI TIM] |
| 3 | Repository, branch, struktur proyek React + Vite | Maulana | Selesai | PR #29, #32 |
| 4 | Integrasi Tailwind CSS dan Supabase | Maulana | Selesai | PR #30, smoke test koneksi |
| 5 | Skema database berdasarkan ERD | Maulana | Sebagian | PR #31 (Migrasi 1); Migrasi 2 di Sprint 2 |
| 6 | Autentikasi Owner dan Employee | Maulana | Sebagian | PR #33 (login Owner); akun Pegawai menunggu Edge Function |
| 7 | Proteksi halaman dan hak akses awal (RBAC) | Maulana | Sebagian | PR #33; teruji dengan data tiruan, belum dengan Pegawai nyata |
| 8 | Pengujian autentikasi dan deployment awal | Fitrah + Maulana | Sebagian | 28 test otomatis; deployment awal di Vercel; login Owner di Vercel (dilaporkan Maulana) |
| 9 | Sprint Review dan Retrospective 1 | Fitrah + Tim | Dalam proses | Dokumen ini |

## 2. Bukti teknis

| Pekerjaan | PR | Merge commit |
|---|---|---|
| Repository dan struktur proyek | #29 | 9d0261c |
| Tailwind dan integrasi Supabase | #30 | d60f999 |
| Skema database dan keamanan dasar | #31 | 784f6ef |
| Routing dan pembersihan template | #32 | c47300a |
| Autentikasi dasar dan pelindung halaman | #33 | 2d2edf2 |

- 28 test otomatis lulus; lint dan build lolos.
- `npm audit --omit=dev`: 0 kerentanan. 4 temuan moderate hanya di rantai ESLint (dependency pengembangan), tidak diperbaiki dengan `--force`.
- Database: 13 tabel, 5 trigger, RLS aktif di 13 tabel, 5 policy; seluruh tabel menolak pengunjung tanpa login (HTTP 401).
- Uji manual login (dilaporkan Maulana): pengunjung dialihkan ke login, validasi form, password salah, login Owner, tetap masuk setelah muat ulang, keluar.
- Login Owner di URL Vercel berhasil (dilaporkan Maulana).

## 3. Demo yang ditampilkan

Demo dilakukan pada aplikasi yang sudah ter-deploy di Vercel.

1. **Halaman login:** form email dan password, dengan tampilkan atau sembunyikan password, validasi input, dan pesan error yang jelas.
2. **Login berhasil dengan akun Owner:** halaman setelah masuk menampilkan bahwa pengguna masuk sebagai Owner, beserta nama Owner.

Belum didemokan: peran Pegawai. Itu menunggu Edge Function `create-employee` di Sprint 2. Hasil demo dilaporkan oleh Maulana.

## 4. Masukan dari tim

Masukan dari Maulana:

- Lebih sering berkomunikasi dan saling berbagi kendala yang dihadapi, supaya masalah tidak menumpuk sampai hari terakhir sprint.
- Pekerjaan yang saling bergantung (misalnya Edge Function dan kerangka tata letak) dibahas sejak perencanaan sprint, supaya masuk ke daftar task.
- Pembagian beban perlu lebih merata, termasuk pengujian dan pengumpulan bukti.
- Area sensitif (RLS dan autentikasi) sebaiknya ditinjau silang oleh anggota lain sebelum di-merge.


## 5. Dibawa ke Sprint 2

- Migrasi 2: policy operasional, katalog publik lewat view aman, Storage gambar, fungsi atomik stok dan transaksi
- Edge Function `create-employee`, lalu pengujian peran Pegawai dengan akun nyata
- Kerangka tata letak aplikasi (sidebar menurut izin, topbar) dan komponen dasar
- Keputusan font, ikon, dan komponen antarmuka

Penyebab sisa pekerjaan:
- Bergantung pada fitur Sprint 2: Migrasi 2 dan pengujian per menu.
- Celah perencanaan: Edge Function dan kerangka tata letak belum ada di daftar task.
- Kapasitas: lima dari sembilan task Sprint 1 dikerjakan satu orang.

## 6. Retrospective

### Berjalan baik
- Pemeriksaan sebelum commit menangkap `.gitignore` yang tertimpa scaffold dan `.env.example` yang terisi nilai asli, sebelum masuk riwayat Git.
- Celah rancangan database diputuskan sebelum SQL ditulis.
- Setiap migrasi punya bukti verifikasi sebelum dilanjutkan.
- Perubahan dipecah menjadi PR kecil dengan commit per perubahan logis.
- Tambahan dari tim: [DIISI TIM]

### Kurang baik
- Beban tidak seimbang di satu orang; skema, autentikasi, dan RBAC tersisa di hari terakhir.
- Dua pekerjaan yang dibutuhkan tidak ada di daftar task (Edge Function, kerangka tata letak).
- Beberapa masalah kecil memakan waktu: berpindah ke `main` membuat `package.json` hilang dari folder, file test salah nama, peringatan editor yang menyesatkan.

## 7. Tindakan

| Tindakan | Penanggung jawab | Tenggat |
|---|---|---|
| Tambahkan Edge Function `create-employee` dan kerangka tata letak ke backlog Sprint 2 | Maulana | Kondisional |
| Definition of Done memuat lint, build, test, bukti tampilan, dan bukti deployment | Seluruh Tim | Kondisional |
| Tinjauan silang untuk area sensitif (RLS, autentikasi) sebelum merge | Seluruh Tim | Kondis