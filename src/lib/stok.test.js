import { describe, it, expect } from 'vitest'
import { ringkasStok } from './stok'

describe('ringkasStok', () => {
  it('mengembalikan nol jika tidak ada varian', () => {
    expect(ringkasStok([])).toEqual({ jumlahVarian: 0, total: 0, menipis: 0 })
    expect(ringkasStok(undefined)).toEqual({ jumlahVarian: 0, total: 0, menipis: 0 })
  })

  it('menjumlahkan stok seluruh varian', () => {
    const varian = [
      { stock_quantity: 3, minimum_stock: 1 },
      { stock_quantity: 4, minimum_stock: 1 },
    ]
    expect(ringkasStok(varian).total).toBe(7)
  })

  it('menganggap stok sama dengan batas minimum sebagai menipis', () => {
    expect(ringkasStok([{ stock_quantity: 2, minimum_stock: 2 }]).menipis).toBe(1)
  })

  it('tidak menganggap stok di atas batas minimum sebagai menipis', () => {
    expect(ringkasStok([{ stock_quantity: 3, minimum_stock: 2 }]).menipis).toBe(0)
  })

  it('menganggap nilai kosong sebagai nol', () => {
    expect(ringkasStok([{ stock_quantity: null, minimum_stock: null }])).toEqual({
      jumlahVarian: 1,
      total: 0,
      menipis: 1,
    })
  })
})