import { describe, it, expect } from 'vitest'
import { parseMinimum, validasiFormVarian, siapkanPayloadVarian, MINIMUM_MAKS } from './validasiVarian'

const valid = { size: '42', color: 'Hitam', minimum_stock: '2' }

describe('parseMinimum', () => {
  it('menerima bilangan bulat 0 atau lebih', () => {
    expect(parseMinimum('0')).toBe(0)
    expect(parseMinimum('12')).toBe(12)
    expect(parseMinimum(' 3 ')).toBe(3)
  })

  it('menolak desimal, negatif, huruf, kosong, dan nilai di atas batas', () => {
    for (const nilai of ['1.5', '-1', 'abc', '', null, String(MINIMUM_MAKS + 1)]) {
      expect(parseMinimum(nilai)).toBeNull()
    }
  })
})

describe('validasiFormVarian', () => {
  it('lolos untuk isian yang benar', () => {
    expect(validasiFormVarian(valid)).toEqual({})
  })

  it('menolak ukuran dan warna kosong', () => {
    const hasil = validasiFormVarian({ ...valid, size: ' ', color: '' })
    expect(hasil.size).toBeTruthy()
    expect(hasil.color).toBeTruthy()
  })

  it('menolak ukuran dan warna yang terlalu panjang', () => {
    const hasil = validasiFormVarian({ ...valid, size: 'a'.repeat(21), color: 'a'.repeat(31) })
    expect(hasil.size).toBeTruthy()
    expect(hasil.color).toBeTruthy()
  })

  it('menolak batas minimum yang tidak valid', () => {
    expect(validasiFormVarian({ ...valid, minimum_stock: '-2' }).minimum_stock).toBeTruthy()
  })
})

describe('siapkanPayloadVarian', () => {
  it('merapikan teks dan mengubah batas minimum menjadi angka', () => {
    expect(siapkanPayloadVarian({ size: ' 42 ', color: ' Hitam ', minimum_stock: '2' })).toEqual({
      size: '42',
      color: 'Hitam',
      minimum_stock: 2,
    })
  })
})