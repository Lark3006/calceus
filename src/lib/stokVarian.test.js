import { describe, it, expect } from 'vitest'
import {
  STOK_MAKS,
  ALASAN_MAKS,
  parseStokAkhir,
  hitungSelisih,
  formatSelisih,
  validasiPenyesuaian,
  statusStok,
  saringStok,
} from './stokVarian'

const data = [
  { id: '1', size: '42', color: 'Hitam', stock_quantity: 1, minimum_stock: 2, products: { product_name: 'Samba' } },
  { id: '2', size: '43', color: 'Putih', stock_quantity: 9, minimum_stock: 2, products: { product_name: 'Samba' } },
  { id: '3', size: '40', color: 'Hitam', stock_quantity: 0, minimum_stock: 0, products: { product_name: 'Air Force' } },
]
const ids = (daftar) => daftar.map((v) => v.id)

describe('parseStokAkhir', () => {
  it('menerima bilangan bulat dari 0 sampai batas', () => {
    expect(parseStokAkhir('0')).toBe(0)
    expect(parseStokAkhir(' 12 ')).toBe(12)
    expect(parseStokAkhir(String(STOK_MAKS))).toBe(STOK_MAKS)
  })

  it('menolak negatif, desimal, huruf, kosong, dan di atas batas', () => {
    for (const nilai of ['-1', '1.5', 'abc', '', null, String(STOK_MAKS + 1)]) {
      expect(parseStokAkhir(nilai)).toBeNull()
    }
  })
})

describe('selisih', () => {
  it('menghitung selisih naik dan turun', () => {
    expect(hitungSelisih(5, '10')).toBe(5)
    expect(hitungSelisih(5, '2')).toBe(-3)
  })

  it('mengembalikan null jika stok akhir tidak valid', () => {
    expect(hitungSelisih(5, 'abc')).toBeNull()
  })

  it('memformat selisih dengan tanda', () => {
    expect(formatSelisih(3)).toBe('+3')
    expect(formatSelisih(-2)).toBe('-2')
    expect(formatSelisih(0)).toBe('0')
    expect(formatSelisih(null)).toBe('-')
  })
})

describe('validasiPenyesuaian', () => {
  it('lolos untuk isian yang benar', () => {
    expect(validasiPenyesuaian({ stokAkhir: '10', alasan: 'hitung ulang' }, 5)).toEqual({})
  })

  it('menolak stok akhir yang tidak valid', () => {
    expect(validasiPenyesuaian({ stokAkhir: '', alasan: 'x' }, 5).stokAkhir).toBeTruthy()
  })

  it('menolak stok akhir yang sama dengan stok saat ini', () => {
    expect(validasiPenyesuaian({ stokAkhir: '5', alasan: 'x' }, 5).stokAkhir).toBeTruthy()
  })

  it('menolak alasan kosong atau terlalu panjang', () => {
    expect(validasiPenyesuaian({ stokAkhir: '6', alasan: '   ' }, 5).alasan).toBeTruthy()
    expect(validasiPenyesuaian({ stokAkhir: '6', alasan: 'a'.repeat(ALASAN_MAKS + 1) }, 5).alasan).toBeTruthy()
  })
})

describe('statusStok dan saringStok', () => {
  it('menentukan status menipis dan aman', () => {
    expect(statusStok(data[0])).toBe('menipis')
    expect(statusStok(data[1])).toBe('aman')
    expect(statusStok(data[2])).toBe('menipis')
  })

  it('menyaring berdasarkan nama produk, ukuran, atau warna', () => {
    expect(ids(saringStok(data, { kata: 'air' }))).toEqual(['3'])
    expect(ids(saringStok(data, { kata: 'putih' }))).toEqual(['2'])
    expect(ids(saringStok(data, { kata: '42' }))).toEqual(['1'])
  })

  it('menyaring varian yang menipis, juga bersama kata kunci', () => {
    expect(ids(saringStok(data, { hanyaMenipis: true }))).toEqual(['1', '3'])
    expect(ids(saringStok(data, { kata: 'samba', hanyaMenipis: true }))).toEqual(['1'])
  })
})