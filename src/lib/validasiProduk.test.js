import { describe, it, expect } from 'vitest'
import { parseHarga, validasiFormProduk, siapkanPayloadProduk, HARGA_MAKS } from './validasiProduk'

const valid = {
  product_name: 'Air Force 1',
  category_id: 'k1',
  brand_id: 'm1',
  sale_price: '1799000',
  description: '',
}

describe('parseHarga', () => {
  it('menerima bilangan bulat dengan atau tanpa titik ribuan', () => {
    expect(parseHarga('1799000')).toBe(1799000)
    expect(parseHarga('1.799.000')).toBe(1799000)
    expect(parseHarga(' 500 ')).toBe(500)
  })

  it('menolak desimal, koma, huruf, negatif, dan pola ribuan yang salah', () => {
    for (const nilai of ['12,5', '12.5', '1.79.000', 'abc', '-5', '', null]) {
      expect(parseHarga(nilai)).toBeNull()
    }
  })

  it('menolak nilai di atas batas kolom database', () => {
    expect(parseHarga(String(HARGA_MAKS))).toBe(HARGA_MAKS)
    expect(parseHarga(String(HARGA_MAKS + 1))).toBeNull()
  })
})

describe('validasiFormProduk', () => {
  it('lolos untuk isian yang benar', () => {
    expect(validasiFormProduk(valid)).toEqual({})
  })

  it('menolak form kosong pada kolom wajib', () => {
    expect(Object.keys(validasiFormProduk({})).sort()).toEqual([
      'brand_id',
      'category_id',
      'product_name',
      'sale_price',
    ])
  })

  it('menolak harga nol', () => {
    expect(validasiFormProduk({ ...valid, sale_price: '0' }).sale_price).toBeTruthy()
  })

  it('menolak nama lebih dari 150 karakter', () => {
    expect(validasiFormProduk({ ...valid, product_name: 'a'.repeat(151) }).product_name).toBeTruthy()
  })

  it('menolak deskripsi lebih dari 1000 karakter', () => {
    expect(validasiFormProduk({ ...valid, description: 'a'.repeat(1001) }).description).toBeTruthy()
  })
})

describe('siapkanPayloadProduk', () => {
  it('merapikan nama dan mengubah harga menjadi angka', () => {
    expect(
      siapkanPayloadProduk({ ...valid, product_name: '  Air Force 1 ', sale_price: '1.799.000' }),
    ).toEqual({
      product_name: 'Air Force 1',
      category_id: 'k1',
      brand_id: 'm1',
      sale_price: 1799000,
      description: null,
    })
  })

  it('menyimpan deskripsi kosong sebagai null', () => {
    expect(siapkanPayloadProduk({ ...valid, description: '   ' }).description).toBeNull()
    expect(siapkanPayloadProduk({ ...valid, description: 'Ringan' }).description).toBe('Ringan')
  })
})