import { describe, it, expect } from 'vitest'
import { adaKontak, sosialValid, tautanPeta, tautanTelepon } from './toko'

describe('tautanTelepon', () => {
  it('membersihkan spasi dan mempertahankan tanda plus', () => {
    expect(tautanTelepon('+62 812-0000 111')).toBe('tel:+628120000111')
  })

  it('mempertahankan nomor lokal tanpa plus', () => {
    expect(tautanTelepon('0812 0000 111')).toBe('tel:08120000111')
  })

  it('mengembalikan null jika tidak ada angka', () => {
    expect(tautanTelepon('')).toBeNull()
    expect(tautanTelepon(undefined)).toBeNull()
  })
})

describe('tautanPeta', () => {
  it('menyusun alamat pencarian peta yang aman', () => {
    expect(tautanPeta('Jl. Uji No. 1, Medan')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Jl.%20Uji%20No.%201%2C%20Medan',
    )
    expect(tautanPeta('  ')).toBeNull()
  })
})

describe('sosialValid dan adaKontak', () => {
  it('hanya memakai tautan http(s) yang punya nama', () => {
    const daftar = [
      { nama: 'Instagram', url: 'https://instagram.com/uji' },
      { nama: 'Salah', url: 'javascript:alert(1)' },
      { nama: '', url: 'https://x.com/uji' },
    ]
    expect(sosialValid(daftar)).toEqual([{ nama: 'Instagram', url: 'https://instagram.com/uji' }])
  })

  it('adaKontak benar jika salah satu kolom terisi', () => {
    expect(adaKontak({ alamat: '', telepon: '', email: 'toko@contoh.test', mediaSosial: [] })).toBe(true)
  })

  it('adaKontak salah jika semuanya kosong', () => {
    expect(adaKontak({ alamat: ' ', telepon: '', email: '', mediaSosial: [] })).toBe(false)
  })
})