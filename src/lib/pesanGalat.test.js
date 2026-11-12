import { describe, it, expect } from 'vitest'
import { pesanGalatSimpan } from './pesanGalat'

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