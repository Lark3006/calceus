import { describe, it, expect } from 'vitest'
import { formatRupiah, formatTanggal, formatSingkat } from './format'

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

describe('formatSingkat', () => {
  it('menampilkan angka kecil apa adanya dan ribuan dengan rb', () => {
    expect(formatSingkat(0)).toBe('0')
    expect(formatSingkat(950)).toBe('950')
    expect(formatSingkat(250000)).toBe('250 rb')
    expect(formatSingkat(1500)).toBe('1,5 rb')
  })

  it('menampilkan jutaan dengan jt dan miliar dengan M', () => {
    expect(formatSingkat(1500000)).toBe('1,5 jt')
    expect(formatSingkat(2000000)).toBe('2 jt')
    expect(formatSingkat(1200000000)).toBe('1,2 M')
  })

  it('menganggap nilai yang tidak valid sebagai nol', () => {
    expect(formatSingkat('abc')).toBe('0')
    expect(formatSingkat(undefined)).toBe('0')
  })
})
})