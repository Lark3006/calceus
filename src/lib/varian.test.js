import { describe, it, expect } from 'vitest'
import { urutkanVarian, adaVarianKembar } from './varian'

describe('urutkanVarian', () => {
  it('mengurutkan ukuran secara numerik', () => {
    const hasil = urutkanVarian([
      { size: '42', color: 'Hitam' },
      { size: '8', color: 'Hitam' },
      { size: '36', color: 'Hitam' },
    ])
    expect(hasil.map((v) => v.size)).toEqual(['8', '36', '42'])
  })

  it('mengurutkan warna untuk ukuran yang sama', () => {
    const hasil = urutkanVarian([
      { size: '42', color: 'Putih' },
      { size: '42', color: 'Hitam' },
    ])
    expect(hasil.map((v) => v.color)).toEqual(['Hitam', 'Putih'])
  })
})

describe('adaVarianKembar', () => {
  const daftar = [{ id: 'v1', size: '42', color: 'Hitam' }]

  it('mengenali varian kembar tanpa membedakan huruf besar kecil dan spasi', () => {
    expect(adaVarianKembar(daftar, ' 42 ', 'hitam')).toBe(true)
    expect(adaVarianKembar(daftar, '42', 'Putih')).toBe(false)
  })

  it('mengabaikan varian yang sedang diubah', () => {
    expect(adaVarianKembar(daftar, '42', 'Hitam', 'v1')).toBe(false)
  })
})