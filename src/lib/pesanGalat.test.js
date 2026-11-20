import { describe, it, expect } from 'vitest'
import { 
  pesanGalatSimpan,
  pesanGalatVarian,
  pesanGalatBarangMasuk,
  pesanGalatPenyesuaian,
  pesanGalatPenjualan,
  pesanGalatEdit,
  pesanGalatPembatalan,
  pesanGalatLaporan,
  pesanGalatDashboard,
  pesanGalatKatalog,
  pesanGalatPengguna,
  pesanGalatFoto,
 } from './pesanGalat'
 import { buatGalatFoto } from './gambarProduk'

describe('pesanGalatSimpan', () => {
  it('mengembalikan null jika tidak ada galat', () => {
    expect(pesanGalatSimpan(null, 'produk')).toBeNull()
  })

  it('pesan nama kembar memakai nama objek', () => {
    expect(pesanGalatSimpan({ code: '23505' }, 'kategori')).toBe('Kategori dengan nama itu sudah ada.')
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatSimpan({ code: '42501' }, 'produk')).toMatch(/tidak memiliki izin/i)
  })

  it('pesan untuk perubahan yang ditolak diam-diam oleh RLS', () => {
    expect(pesanGalatSimpan(new Error('Perubahan ditolak atau data tidak ditemukan.'), 'produk')).toMatch(
      /perubahan ditolak/i,
    )
  })

  it('pesan kendala jaringan', () => {
    expect(pesanGalatSimpan(new TypeError('Failed to fetch'), 'produk')).toMatch(/terhubung/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatSimpan({ code: 'XX000' }, 'produk')).toBe('Gagal menyimpan produk. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatVarian', () => {
  it('pesan untuk varian kembar', () => {
    expect(pesanGalatVarian({ code: '23505' })).toBe('Varian dengan ukuran dan warna itu sudah ada.')
  })

  it('pesan untuk varian yang punya riwayat', () => {
    expect(pesanGalatVarian({ code: '23503' })).toMatch(/sudah punya riwayat/i)
  })

  it('meneruskan galat lain ke pesan umum', () => {
    expect(pesanGalatVarian({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  describe('pesanGalatBarangMasuk', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatBarangMasuk({ code: '22023', message: 'Daftar barang masuk tidak boleh kosong' })).toBe(
      'Daftar barang masuk tidak boleh kosong',
    )
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatBarangMasuk({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan untuk varian atau pemasok yang tidak ditemukan', () => {
    expect(pesanGalatBarangMasuk({ code: '23503' })).toMatch(/tidak ditemukan/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatBarangMasuk({ code: 'XX000' })).toBe('Gagal mencatat barang masuk. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatPenyesuaian', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatPenyesuaian({ code: '22023', message: 'Alasan penyesuaian wajib diisi' })).toBe(
      'Alasan penyesuaian wajib diisi',
    )
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatPenyesuaian({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan untuk varian yang tidak ditemukan', () => {
    expect(pesanGalatPenyesuaian({ code: 'P0002' })).toMatch(/tidak ditemukan/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatPenyesuaian({ code: 'XX000' })).toBe('Gagal menyesuaikan stok. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatPenjualan', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(
      pesanGalatPenjualan({ code: '22023', message: 'Stok tidak cukup untuk Samba 42 / Hitam (tersisa 1)' }),
    ).toBe('Stok tidak cukup untuk Samba 42 / Hitam (tersisa 1)')
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatPenjualan({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan untuk varian yang tidak ditemukan', () => {
    expect(pesanGalatPenjualan({ code: 'P0002' })).toMatch(/tidak ditemukan/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatPenjualan({ code: 'XX000' })).toBe('Gagal menyimpan transaksi. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatEdit', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatEdit({ code: '22023', message: 'Hanya transaksi yang selesai yang dapat diedit' })).toBe(
      'Hanya transaksi yang selesai yang dapat diedit',
    )
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatEdit({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatEdit({ code: 'XX000' })).toBe('Gagal menyimpan perubahan. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatPembatalan', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatPembatalan({ code: '22023', message: 'Transaksi sudah dibatalkan' })).toBe(
      'Transaksi sudah dibatalkan',
    )
  })

  it('pesan khusus Owner untuk kode 42501', () => {
    expect(pesanGalatPembatalan({ code: '42501' })).toMatch(/hanya owner/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatPembatalan({ code: 'XX000' })).toBe('Gagal membatalkan transaksi. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatLaporan', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatLaporan({ code: '22023', message: 'Rentang tanggal tidak valid' })).toBe(
      'Rentang tanggal tidak valid',
    )
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatLaporan({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatLaporan({ code: 'XX000' })).toBe('Gagal memuat laporan. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatDashboard', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatDashboard({ code: '22023', message: 'Batas baris harus antara 1 dan 200' })).toBe(
      'Batas baris harus antara 1 dan 200',
    )
  })

  it('pesan izin untuk kode 42501', () => {
    expect(pesanGalatDashboard({ code: '42501' })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatDashboard({ code: 'XX000' })).toBe('Gagal memuat dashboard. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatKatalog', () => {
  it('pesan koneksi untuk galat jaringan', () => {
    expect(pesanGalatKatalog({ name: 'TypeError' })).toMatch(/tidak dapat terhubung/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatKatalog({ code: 'XX000' })).toBe('Gagal memuat katalog. Coba lagi beberapa saat.')
  })
})

describe('pesanGalatPengguna', () => {
  it('menampilkan pesan validasi dari database apa adanya', () => {
    expect(pesanGalatPengguna({ code: '22023', message: 'Izin pengguna hanya untuk Owner' })).toBe(
      'Izin pengguna hanya untuk Owner',
    )
  })

  it('menampilkan pesan dari fungsi pembuat akun untuk status 400 dan 409', () => {
    expect(pesanGalatPengguna({ status: 409, message: 'Email sudah terdaftar.' })).toBe('Email sudah terdaftar.')
    expect(pesanGalatPengguna({ status: 400, message: 'Password minimal 8 karakter.' })).toBe(
      'Password minimal 8 karakter.',
    )
  })

  it('pesan khusus Owner untuk 42501 dan status 401 atau 403', () => {
    expect(pesanGalatPengguna({ code: '42501' })).toMatch(/hanya owner/i)
    expect(pesanGalatPengguna({ status: 403, message: 'Forbidden' })).toMatch(/hanya owner/i)
  })

  it('pesan tidak ditemukan untuk P0002', () => {
    expect(pesanGalatPengguna({ code: 'P0002' })).toMatch(/tidak ditemukan/i)
  })

  it('pesan koneksi untuk galat jaringan', () => {
    expect(pesanGalatPengguna({ name: 'TypeError' })).toMatch(/tidak dapat terhubung/i)
  })

  it('pesan umum untuk galat lain, termasuk status 500', () => {
    expect(pesanGalatPengguna({ status: 500, message: 'internal' })).toBe(
      'Gagal memproses permintaan. Coba lagi beberapa saat.',
    )
  })
})

describe('pesanGalatFoto', () => {
  it('menampilkan pesan galat foto buatan sendiri apa adanya', () => {
    expect(pesanGalatFoto(buatGalatFoto('Foto tidak dapat dibaca. Coba berkas lain.'))).toBe(
      'Foto tidak dapat dibaca. Coba berkas lain.',
    )
  })

  it('pesan ukuran untuk status 413', () => {
    expect(pesanGalatFoto({ statusCode: '413' })).toBe('Ukuran foto melebihi batas 2 MB.')
  })

  it('pesan format untuk status 415', () => {
    expect(pesanGalatFoto({ status: 415 })).toMatch(/JPEG, PNG, atau WebP/)
  })

  it('pesan izin untuk status 401 dan 403', () => {
    expect(pesanGalatFoto({ statusCode: '403' })).toMatch(/tidak memiliki izin/i)
    expect(pesanGalatFoto({ status: 401 })).toMatch(/tidak memiliki izin/i)
  })

  it('pesan umum untuk galat lain', () => {
    expect(pesanGalatFoto({ statusCode: '500' })).toBe('Gagal mengunggah foto. Coba lagi beberapa saat.')
  })
})
})