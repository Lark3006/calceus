import { describe, it, expect } from 'vitest'
import {
  BATAS_BERKAS_MASUK,
  buatGalatFoto,
  ekstensiDariTipe,
  hitungUkuranBaru,
  namaBerkasUnik,
  pathDariUrl,
  validasiBerkasGambar,
} from './gambarProduk'

describe('validasiBerkasGambar', () => {
  it('menerima JPEG, PNG, dan WebP', () => {
    expect(validasiBerkasGambar({ type: 'image/jpeg', size: 1000 })).toBeNull()
    expect(validasiBerkasGambar({ type: 'image/png', size: 1000 })).toBeNull()
    expect(validasiBerkasGambar({ type: 'image/webp', size: 1000 })).toBeNull()
  })

  it('menolak format lain, termasuk SVG dan GIF', () => {
    expect(validasiBerkasGambar({ type: 'image/gif', size: 1000 })).toMatch(/JPEG, PNG, atau WebP/)
    expect(validasiBerkasGambar({ type: 'image/svg+xml', size: 1000 })).toBeTruthy()
    expect(validasiBerkasGambar(null)).toBeTruthy()
  })

  it('menolak berkas yang lebih dari 15 MB', () => {
    expect(validasiBerkasGambar({ type: 'image/png', size: BATAS_BERKAS_MASUK + 1 })).toMatch(/15 MB/)
  })
})

describe('hitungUkuranBaru', () => {
  it('mengecilkan foto lanskap ke sisi terpanjang 1600', () => {
    expect(hitungUkuranBaru(4000, 3000)).toEqual({ lebar: 1600, tinggi: 1200 })
  })

  it('mengecilkan foto potret ke sisi terpanjang 1600', () => {
    expect(hitungUkuranBaru(3000, 4000)).toEqual({ lebar: 1200, tinggi: 1600 })
  })

  it('tidak memperbesar foto yang sudah kecil', () => {
    expect(hitungUkuranBaru(800, 600)).toEqual({ lebar: 800, tinggi: 600 })
  })
})

describe('nama dan alamat berkas', () => {
  it('menentukan ekstensi dari tipe', () => {
    expect(ekstensiDariTipe('image/jpeg')).toBe('jpg')
    expect(ekstensiDariTipe('image/png')).toBe('png')
    expect(ekstensiDariTipe('image/webp')).toBe('webp')
    expect(ekstensiDariTipe('text/plain')).toBe('bin')
  })

  it('menyusun nama berkas unik dengan ekstensi', () => {
    expect(namaBerkasUnik('image/webp', 'abc-123')).toBe('abc-123.webp')
  })

  const dasar = 'https://abc.supabase.co/storage/v1/object/public/product-images/'

  it('mengambil path dari alamat publik bucket', () => {
    expect(pathDariUrl(`${dasar}abc.webp`, dasar)).toBe('abc.webp')
  })

  it('mengembalikan null untuk alamat di luar bucket atau kosong', () => {
    expect(pathDariUrl('https://lain.example/foto.jpg', dasar)).toBeNull()
    expect(pathDariUrl(null, dasar)).toBeNull()
  })

  it('membuang query string dari alamat', () => {
    expect(pathDariUrl(`${dasar}abc.webp?t=1`, dasar)).toBe('abc.webp')
  })
})

describe('buatGalatFoto', () => {
  it('membuat galat bernama GalatFoto dengan pesannya', () => {
    const galat = buatGalatFoto('Foto tidak dapat dibaca.')
    expect(galat.name).toBe('GalatFoto')
    expect(galat.message).toBe('Foto tidak dapat dibaca.')
  })
})