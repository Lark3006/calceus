import { describe, it, expect } from 'vitest'
import { formatRupiah, formatTanggal } from './format'

// Intl memakai spasi tak terputus (NBSP) setelah "Rp"; disamakan agar test stabil
const rapikan = (teks) => teks.replace(/\u00a0/g, ' ')

describe('formatRupiah', () => {
  it('memformat bilangan bulat ke Rupiah', () => {
    expect(rapikan(formatRupiah(1799000))).toBe('Rp 1.799.000')
  })

  it('menerima angka berbentuk teks dari database', () => {
    expect(rapikan(formatRupiah('100000.00'))).toBe('Rp 100.000')
  })

  it('memformat nol', () => {
    expect(rapikan(formatRupiah(0))).toBe('Rp 0')
  })

  it('mengembalikan tanda strip untuk nilai kosong atau bukan angka', () => {
    expect(formatRupiah(null)).toBe('-')
    expect(formatRupiah(undefined)).toBe('-')
    expect(formatRupiah('abc')).toBe('-')
  })

  describe('formatTanggal', () => {
  it('mengembalikan tanda strip untuk nilai kosong atau tidak valid', () => {
    expect(formatTanggal(null)).toBe('-')
    expect(formatTanggal('bukan-tanggal')).toBe('-')
  })

  it('memformat tanggal yang valid', () => {
    expect(formatTanggal('2026-11-13T02:00:00Z')).toContain('2026')
  })
})
})